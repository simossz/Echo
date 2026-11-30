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
      const day = interaction.options.getInteger('day');
      const month = interaction.options.getInteger('month');
      const year = interaction.options.getInteger('year');

      const check = new Date(year || 2000, month - 1, day);
      if (check.getMonth() !== month - 1 || check.getDate() !== day) {
        return interaction.reply({
          embeds: [embed({ title: 'Invalid date', description: 'That day and month do not form a real date. Please check your input.', color: COLORS.error })],
          ephemeral: true,
        });
      }

      db.birthdays.set(interaction.guildId, interaction.user.id, day, month, year);
      return interaction.reply({
        embeds: [embed({
          title: 'Birthday saved',
          description: `Echo will wish you a happy birthday on **${day}/${month}**${year ? ` (you turn ${new Date().getFullYear() - year} that year)` : ''}.`,
          color: COLORS.success,
        })],
        ephemeral: true,
      });
    }

    if (subcommand === 'remove') {
      const removed = db.birthdays.remove(interaction.guildId, interaction.user.id);
      return interaction.reply({
        embeds: [embed({
          title: removed ? 'Birthday removed' : 'No birthday stored',
          description: removed ? 'Your birthday is no longer registered in this server.' : 'You had not registered a birthday here.',
          color: removed ? COLORS.success : COLORS.warning,
        })],
        ephemeral: true,
      });
    }

    const list = db.birthdays.list(interaction.guildId);
    const body = list.length
      ? list.slice(0, 20).map((entry) => `**${String(entry.day).padStart(2, '0')}/${String(entry.month).padStart(2, '0')}** — <@${entry.user_id}>`).join('\n')
      : 'No birthdays registered yet. Use `/birthday set` to add yours.';

    return interaction.reply({
      embeds: [embed({
        title: 'Community birthdays',
        description: body,
        color: COLORS.primary,
        footerText: `${list.length} registered${list.length > 20 ? ' · showing first 20' : ''}`,
      })],
      ephemeral: true,
    });
  },
};
