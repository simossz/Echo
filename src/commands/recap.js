'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('recap')
    .setDescription('Summarize recent messages in this channel (only you can see it)')
    .addIntegerOption((option) => option
      .setName('limit')
      .setDescription('How many recent messages to read (default: configured, max 100)')
      .setMinValue(5)
      .setMaxValue(100)),

  async execute(interaction) {
    const { db, ai, config, logger } = interaction.client.services;
    const settings = db.guilds.ensure(interaction.guildId);
    const limit = interaction.options.getInteger('limit') || settings.recap_limit || config.defaults.recapLimit;

    await interaction.deferReply({ ephemeral: true });

    try {
      const fetched = await interaction.channel.messages.fetch({ limit: Math.min(limit, 100) });
      const messages = fetched
        .filter((message) => !message.author.bot && message.content?.trim())
        .reverse()
        .map((message) => ({
          author: message.member?.displayName || message.author.username,
          content: message.content,
          reactions: message.reactions.cache.reduce((total, reaction) => total + reaction.count, 0),
        }));

      const summary = await ai.summarize(messages);
      await interaction.editReply({
        embeds: [embed({
          title: 'What did I miss?',
          description: summary,
          color: COLORS.primary,
          footerText: `Echo recap · last ${messages.length} messages`,
        })],
      });
    } catch (error) {
      logger.error('Recap failed:', error);
      await interaction.editReply({
        embeds: [embed({
          title: 'Recap unavailable',
          description: 'I could not read this channel right now. Please try again in a moment.',
          color: COLORS.error,
        })],
      });
    }
  },
};
