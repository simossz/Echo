'use strict';

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

function disabledButton(guildId) {
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId(`welcome:start:${guildId}`)
      .setLabel('Already introduced')
      .setStyle(ButtonStyle.Success)
      .setDisabled(true),
  );
}

async function handle(interaction) {
  const { client } = interaction;
  const { db, logger } = client.services;
  const customId = interaction.customId;

  try {
    if (customId.startsWith('welcome:start:')) {
      const guildId = customId.split(':')[2];

      if (db.introductions.has(guildId, interaction.user.id)) {
        try {
          await interaction.message?.edit({ components: [disabledButton(guildId)] });
        } catch {
          // The DM may be too old to edit; the guard still blocks a second answer.
        }
        return interaction.reply({
          embeds: [embed({
            title: 'Already introduced',
            description: 'You have already introduced yourself in this server. No need to do it twice — thanks for being here!',
            color: COLORS.warning,
          })],
          ephemeral: true,
        });
      }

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

      if (db.introductions.has(guildId, interaction.user.id)) {
        return interaction.reply({
          embeds: [embed({
            title: 'Already introduced',
            description: 'Your introduction is already live in the server.',
            color: COLORS.warning,
          })],
          ephemeral: true,
        });
      }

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

      const posted = await channel.send({
        embeds: [embed({
          title: 'A new voice joins Echo',
          description: `> ${answer}`,
          color: COLORS.gold,
          author: {
            name: `${interaction.user.tag} says hello`,
            iconURL: interaction.user.displayAvatarURL(),
          },
          fields: [{ name: 'Welcome them', value: `Give <@${interaction.user.id}> a warm welcome!`, inline: false }],
          footerText: 'Bounced from the interactive welcome',
        })],
      });

      try {
        await posted.react('👋');
      } catch {
        // Missing reaction permission must not block the introduction itself.
        logger.debug(`Could not react to welcome message in guild ${guildId}`);
      }

      db.introductions.record(guildId, interaction.user.id, answer);

      try {
        await interaction.message?.edit({ components: [disabledButton(guildId)] });
      } catch {
        // Non-fatal: the database guard still prevents a second introduction.
      }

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
