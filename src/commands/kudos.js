'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kudos')
    .setDescription('Send appreciation to another member')
    .addUserOption((option) => option.setName('member').setDescription('Who deserves the kudos?').setRequired(true))
    .addStringOption((option) => option.setName('message').setDescription('Your appreciation message').setRequired(true).setMaxLength(500))
    .addBooleanOption((option) => option.setName('anonymous').setDescription('Hide your identity? (default: no)')),

  async execute(interaction) {
    const { db, logger } = interaction.client.services;
    const recipient = interaction.options.getUser('member');
    const message = interaction.options.getString('message');
    const anonymous = interaction.options.getBoolean('anonymous') || false;