'use strict';

const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { parseFuture, discordTimestamp, formatDuration } = require('../utils/time');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('capsule')
    .setDescription('Send a message to a future date or quick interval')
    .addStringOption((option) => option.setName('message').setDescription('The message to seal in the capsule').setRequired(true).setMaxLength(1000))
    .addChannelOption((option) => option.setName('channel').setDescription('Where Echo should reopen the capsule').setRequired(true).addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement))
    .addStringOption((option) => option
      .setName('when')
      .setDescription('Quick interval (ignored if datetime is provided)')
      .addChoices(
        { name: 'In 1 day', value: '1d' },
        { name: 'In 1 week', value: '1w' },
        { name: 'In 1 month', value: '1mo' },
      ))
    .addStringOption((option) => option.setName('datetime').setDescription('Exact date/time, e.g. 2027-01-01T12:00:00Z')),

  async execute(interaction) {
    const { db, logger } = interaction.client.services;
    const message = interaction.options.getString('message');
    const channel = interaction.options.getChannel('channel');
    const when = interaction.options.getString('when');
    const datetime = interaction.options.getString('datetime');
    const deliverAt = parseFuture(datetime || when);

    if (!deliverAt || deliverAt.getTime() <= Date.now()) {
      return interaction.reply({
        embeds: [embed({ title: 'Invalid date', description: 'Choose a future date or a valid interval.', color: COLORS.error })],
        ephemeral: true,
      });
    }

    try {
      const capsule = db.capsules.create(interaction.guildId, interaction.user.id, channel.id, message, deliverAt.getTime());
      return interaction.reply({
        embeds: [embed({
          title: 'Capsule sealed',
          description: `Echo will reopen it in <#${channel.id}> ${discordTimestamp(deliverAt)} (${formatDuration(deliverAt.getTime() - Date.now())}).`,
          color: COLORS.success,
          footerText: `Capsule #${capsule.id}`,
        })],
        ephemeral: true,
      });
    } catch (error) {
      logger.error('Capsule creation failed:', error);
      return interaction.reply({
        embeds: [embed({ title: 'Could not seal capsule', description: 'Something went wrong. Please try again.', color: COLORS.error })],
        ephemeral: true,
      });
    }
  },
};
