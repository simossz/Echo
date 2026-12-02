'use strict';

const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('suggest')
    .setDescription('Share an idea or feedback with the community')
    .addStringOption((option) => option.setName('idea').setDescription('Your idea or feedback').setRequired(true).setMaxLength(1000))
    .addBooleanOption((option) => option.setName('anonymous').setDescription('Post anonymously? (default: no)')),

  async execute(interaction) {
    const { db, logger } = interaction.client.services;
    const text = interaction.options.getString('idea');
    const anonymous = interaction.options.getBoolean('anonymous') || false;
    const settings = db.guilds.ensure(interaction.guildId);
    const target = interaction.guild.channels.cache.get(settings.suggestions_channel_id) || interaction.channel;

    try {
      const suggestion = db.suggestions.create(interaction.guildId, interaction.user.id, target.id, text, null, anonymous);
      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId(`suggest:up:${suggestion.id}`).setLabel('👍').setStyle(ButtonStyle.Secondary),
        new ButtonBuilder().setCustomId(`suggest:down:${suggestion.id}`).setLabel('👎').setStyle(ButtonStyle.Secondary),
      );

      const message = await target.send({
        embeds: [embed({
          title: 'Suggestion',
          description: `> ${text}`,
          color: COLORS.primary,
          author: {
            name: anonymous ? 'Anonymous member' : `${interaction.user.tag} suggests`,
            iconURL: anonymous ? undefined : interaction.user.displayAvatarURL(),
          },
          fields: [{ name: 'Votes', value: '👍 0 · 👎 0', inline: true }],
          footerText: `Suggestion #${suggestion.id}`,
        })],
        components: [row],
      });

      db.raw.prepare('UPDATE suggestions SET message_id = ? WHERE id = ?').run(message.id, suggestion.id);

      return interaction.reply({
        embeds: [embed({
          title: 'Suggestion posted',
          description: `Your idea is live in <#${target.id}>. The community can now vote on it.`,
          color: COLORS.success,
        })],
        ephemeral: true,
      });
    } catch (error) {
      logger.error('Suggestion posting failed:', error);
      return interaction.reply({
        embeds: [embed({ title: 'Could not post suggestion', description: 'Check that Echo can write in the Suggestions channel.', color: COLORS.error })],
        ephemeral: true,
      });
    }
  },
};
