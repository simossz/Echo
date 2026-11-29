'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('birthday')
    .setDescription('Manage your birthday and see the community list')
    .addSubcommand((sub) => sub
      .setName('set')
      .setDescription('Register or update your birthday')
      .addIntegerOption((option) => option.setName('day').setDescription('Day of month (1-31)').setMinValue(1).setMaxValue(31).setRequired(true))
      .addIntegerOption((option) => option.setName('month').setDescription('Month (1-12)').setMinValue(1).setMaxValue(12).setRequired(true))
      .addIntegerOption((option) => option.setName('year').setDescription('Birth year (optional)').setMinValue(1900).setMaxValue(new Date().getFullYear())))
    .addSubcommand((sub) => sub
      .setName('remove')
      .setDescription('Remove your birthday from Echo'))
    .addSubcommand((sub) => sub
      .setName('list')
      .setDescription('List all registered birthdays in this server')),

  async execute(interaction) {
    const { db } = interaction.client.services;
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === 'set') {