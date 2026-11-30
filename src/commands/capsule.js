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