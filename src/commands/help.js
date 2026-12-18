'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('See every Echo command and what it does'),

  async execute(interaction) {
    const commands = [...interaction.client.commands.values()]
      .filter((command) => command.data.name !== 'help')
      .sort((a, b) => a.data.name.localeCompare(b.data.name));

    const manual = commands.map((command) => `\`/${command.data.name}\` — ${command.data.description}`).join('\n');
    const automatic = [
      'Interactive welcome for new members',
      'Birthday and server-anniversary greetings',
      'Daily "On This Day" from Wikimedia',
      'Time capsule delivery at the chosen time',
      'Weekly community check-in with anonymous results',
      'Hall of Fame when a message reaches the reaction threshold',
    ].map((line) => `• ${line}`).join('\n');

    return interaction.reply({
      embeds: [embed({
        title: 'Echo Help',
        description: 'Echo turns conversation into community memory. Most features run automatically; these are the commands you can use.',
        color: COLORS.primary,
        fields: [
          { name: 'Commands', value: manual || 'No commands are available yet.' },
          { name: 'Running automatically', value: automatic },
          { name: 'First time here?', value: 'An administrator only needs to run `/setup` once to choose channels, thresholds, and schedules.' },
        ],
        footerText: 'Echo · community memory',
      })],
      ephemeral: true,
    });
  },
};
