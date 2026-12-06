'use strict';

const {
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

async function handle(interaction) {
  const { client } = interaction;
  const { db, logger } = client.services;
  const customId = interaction.customId;

  try {
    if (customId.startsWith('welcome:start:')) {
      const guildId = customId.split(':')[2];
      const modal = new ModalBuilder()
        .setCustomId(`welcome:modal:${guildId}`)
        .setTitle('Say hello')
        .addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('answer')
            .setLabel('Your answer')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Tell the community a little about yourself…')
            .setMinLength(3)
            .setMaxLength(600)
            .setRequired(true),
        ));
      return interaction.showModal(modal);
    }

    if (customId.startsWith('welcome:modal:')) {
      // This interaction happens in DMs, so the guild is taken from the customId.
      const guildId = customId.split(':')[2];
      const guild = client.guilds.cache.get(guildId);
      const answer = interaction.fields.getTextInputValue('answer').trim();

      if (!guild) {
        return interaction.reply({
          content: 'I can no longer find that server. Please contact a moderator.',
          ephemeral: true,
        });
      }

      const settings = db.guilds.ensure(guildId);
      const channel = guild.channels.cache.get(settings.welcome_channel_id);
      if (!channel) {
        return interaction.reply({
          content: 'This server has not configured a welcome channel yet. Ask an administrator to run `/setup`.',
          ephemeral: true,
        });
      }

      await channel.send({
        embeds: [embed({
          title: 'A new voice joins Echo',
          description: `> ${answer}`,
          color: COLORS.success,
          author: {
            name: `${interaction.user.tag} says hello`,
            iconURL: interaction.user.displayAvatarURL(),
          },
          fields: [{ name: 'Welcome them', value: `Give <@${interaction.user.id}> a warm welcome!`, inline: false }],
          footerText: 'Bounced from the interactive welcome',
        })],
      });

      return interaction.reply({
        embeds: [embed({
          title: 'Thanks for introducing yourself!',
          description: `Your answer is now live in **${channel.name}**. Welcome aboard.`,
          color: COLORS.success,
        })],
        ephemeral: true,
      });
    }
  } catch (error) {
    logger.error('Welcome component failed:', error);
    const payload = { content: 'I could not share your introduction. Please try again.', ephemeral: true };
    if (interaction.deferred || interaction.replied) return interaction.editReply(payload);
    return interaction.reply(payload);
  }
}

module.exports = { prefix: 'welcome:', handle };
