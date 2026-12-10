'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, weekStartKey } = require('../utils/time');

const OPTIONS = [
  { key: 'great', label: 'Great', emoji: '✨' },
  { key: 'good', label: 'Good', emoji: '🙂' },
  { key: 'okay', label: 'Okay', emoji: '😐' },
  { key: 'rough', label: 'Rough', emoji: '🌧️' },
];

function buildQuestion(guildName) {
  return embed({
    title: 'Weekly Echo Check-in',
    description: 'How is the community feeling this week? Pick one button — your answer is anonymous and aggregated.',
    color: COLORS.primary,
    fields: [{ name: 'Your week', value: 'One click, no spam. Results are shared when you ask for them.' }],
    footerText: `${guildName} · weekly check-in`,
  });
}

function buttons() {
  return new ActionRowBuilder().addComponents(
    ...OPTIONS.map((option) => new ButtonBuilder()
      .setCustomId(`checkin:vote:${option.key}`)
      .setLabel(`${option.emoji} ${option.label}`)
      .setStyle(ButtonStyle.Secondary)),
  );
}

function buildResults(guildName, rows) {
  const total = rows.reduce((sum, row) => sum + row.votes, 0);
  const body = rows.map((row) => {
    const option = OPTIONS.find((item) => item.key === row.option_key);
    const pct = total ? Math.round((row.votes / total) * 100) : 0;
    const filled = Math.round(pct / 10);
    const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);
    return `${option?.emoji || '•'} **${option?.label || row.option_key}** — ${row.votes} (${pct}%)\n\`${bar}\``;
  }).join('\n\n');

  return embed({
    title: 'Echo Check-in Results',
    description: total ? body : 'No votes yet this week.',
    color: COLORS.purple,
    fields: [{ name: 'Total responses', value: String(total), inline: true }],
    footerText: `${guildName} · anonymous aggregate`,
  });
}

async function tick(client, date, settings, guild) {
  if (date.getDay() !== settings.checkin_day) return;
  if (!matchesClock(date, settings.checkin_time)) return;

  const { db, logger } = client.services;
  const week = weekStartKey(date);
  if (!db.taskState.claim(`checkin:${guild.id}:${week}`, 'posted')) return;

  const channel = guild.channels.cache.get(settings.checkin_channel_id);
  if (!channel) {
    logger.warn(`Check-in channel missing for guild ${guild.id}`);
    return;
  }

  db.checkins.ensureWeek(guild.id, week, OPTIONS);
  const row = new ActionRowBuilder().addComponents(
    ...buttons().components,
    new ButtonBuilder().setCustomId('checkin:results').setLabel('Show results').setStyle(ButtonStyle.Primary),
  );

  try {
    await channel.send({ embeds: [buildQuestion(guild.name)], components: [row] });
    logger.info(`Posted weekly check-in in guild ${guild.id}`);
  } catch (error) {
    logger.error(`Check-in post failed in guild ${guild.id}:`, error);
  }
}

module.exports = { OPTIONS, tick, buildResults };
