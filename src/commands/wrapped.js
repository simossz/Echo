'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wrapped')
    .setDescription('Generate a Spotify-Wrapped-style recap for this server')
    .addStringOption((option) => option
      .setName('period')
      .setDescription('Time window')
      .setRequired(true)
      .addChoices(
        { name: 'Last 30 days', value: 'month' },
        { name: 'Last 12 months', value: 'year' },
      ))
    .addBooleanOption((option) => option.setName('public').setDescription('Share in this channel? (default: only you)')),

  async execute(interaction) {
    const { db } = interaction.client.services;
    const period = interaction.options.getString('period');