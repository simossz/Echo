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