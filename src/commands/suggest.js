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