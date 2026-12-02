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
    const isPublic = interaction.options.getBoolean('public') || false;
    const days = period === 'year' ? 365 : 30;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const guildId = interaction.guildId;

    const messages = db.activity.total(guildId, since);
    const kudos = db.kudos.totals(guildId, since);
    const hof = db.hallOfFame.count(guildId, since);
    const suggestions = db.suggestions.count(guildId, since);
    const birthdays = db.birthdays.count(guildId);

    const channels = db.activity.topChannels(guildId, since, 5)
      .map((row, index) => `${index + 1}. <#${row.channel_id}> — ${row.total} messages`)
      .join('\n') || 'No activity recorded yet.';

    const authors = db.activity.topAuthors(guildId, since, 5)
      .map((row, index) => `${index + 1}. <@${row.user_id}> — ${row.total} messages`)
      .join('\n') || 'No activity recorded yet.';

    const highlights = db.hallOfFame.top(guildId, since, 3)
      .map((row) => `• ${row.reaction_count} ⭐ — ${(row.content || '').replace(/\s+/g, ' ').slice(0, 90)}`)
      .join('\n') || 'No Hall of Fame entries in this period.';

    const wrapped = embed({
      title: `Echo Wrapped · ${period === 'year' ? 'This year' : 'Last 30 days'}`,
      description: `Here is what this community created together over the last **${days} days**.`,
      color: COLORS.purple,
      fields: [
        { name: '💬 Messages', value: String(messages), inline: true },
        { name: '🏆 Kudos sent', value: String(kudos), inline: true },
        { name: '⭐ Hall of Fame', value: String(hof), inline: true },
        { name: '💡 Suggestions', value: String(suggestions), inline: true },
        { name: '🎂 Birthdays tracked', value: String(birthdays), inline: true },
        { name: '📢 Top channels', value: channels },
        { name: '✍️ Most active members', value: authors },
        { name: '✨ Hall of Fame highlights', value: highlights },
      ],
      footerText: `Echo Wrapped · ${interaction.guild.name}`,
    });

    return interaction.reply({ embeds: [wrapped], ephemeral: !isPublic });
  },
};
