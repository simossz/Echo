'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { isAdmin } = require('../utils/permissions');
const { buildPanel } = require('../components/setup');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Configure Echo for this server (administrators only)')
    .setDefaultMemberPermissions(0n),

  async execute(interaction) {
    if (!isAdmin(interaction.member)) {
      return interaction.reply({
        embeds: [embed({
          title: 'Admin only',
          description: 'Only server administrators can change Echo settings.',
          color: COLORS.error,
        })],
        ephemeral: true,
      });
    }

    const { db } = interaction.client.services;
    const settings = db.guilds.ensure(interaction.guildId);
    return interaction.reply({ ...buildPanel(settings), ephemeral: true });
  },
};
