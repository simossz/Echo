'use strict';

const { routeComponent } = require('../components');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    const { logger } = client.services;

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);