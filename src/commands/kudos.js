'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kudos')
    .setDescription('Send appreciation to another member')
    .addUserOption((option) => option.setName('member').setDescription('Who deserves the kudos?').setRequired(true))
    .addStringOption((option) => option.setName('message').setDescription('Your appreciation message').setRequired(true).setMaxLength(500))
    .addBooleanOption((option) => option.setName('anonymous').setDescription('Hide your identity? (default: no)')),

  async execute(interaction) {
    const { db, logger } = interaction.client.services;
    const recipient = interaction.options.getUser('member');
    const message = interaction.options.getString('message');
    const anonymous = interaction.options.getBoolean('anonymous') || false;
    const settings = db.guilds.ensure(interaction.guildId);
    const target = interaction.guild.channels.cache.get(settings.kudos_channel_id) || interaction.channel;

    const kudosEmbed = embed({
      title: 'Kudos',
      description: `> ${message}`,
      color: COLORS.gold,
      author: {
        name: anonymous ? 'Anonymous member' : `${interaction.user.tag} gives kudos`,
        iconURL: anonymous ? undefined : interaction.user.displayAvatarURL(),
      },
      fields: [{ name: 'To', value: `<@${recipient.id}>`, inline: true }],
      footerText: `Sent via /kudos${anonymous ? ' · anonymous' : ''}`,
    });

    try {
      const sent = await target.send({ embeds: [kudosEmbed] });
      db.kudos.create(interaction.guildId, interaction.user.id, recipient.id, target.id, message, sent.id, anonymous);
      return interaction.reply({
        embeds: [embed({
          title: 'Kudos delivered',
          description: `Your appreciation for <@${recipient.id}> was posted${anonymous ? ' anonymously' : ''} in <#${target.id}>.`,
          color: COLORS.success,
        })],
        ephemeral: true,
      });
    } catch (error) {
      logger.error('Kudos posting failed:', error);
      return interaction.reply({
        embeds: [embed({ title: 'Could not send kudos', description: 'Check that Echo can write in the Kudos channel.', color: COLORS.error })],
        ephemeral: true,
      });
    }
  },
};
