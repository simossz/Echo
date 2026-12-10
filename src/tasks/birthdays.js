'use strict';

const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, localDayKey } = require('../utils/time');

async function tick(client, date, settings, guild) {
  if (!matchesClock(date, settings.birthday_time)) return;

  const { db, logger } = client.services;
  const key = `birthdays:${guild.id}:${localDayKey(date)}`;
  if (!db.taskState.claim(key, 'posted')) return;

  const day = date.getDate();
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  const birthdays = db.birthdays.onDate(guild.id, day, month);
  const anniversaries = db.memberJoins.anniversariesOn(guild.id, day, month, year);
  if (!birthdays.length && !anniversaries.length) return;

  const channelId = settings.welcome_channel_id || settings.history_channel_id;
  const channel = channelId && guild.channels.cache.get(channelId);
  if (!channel) {
    logger.warn(`Birthday channel missing for guild ${guild.id}`);
    return;
  }

  const lines = [
    ...birthdays.map((entry) => {
      const age = entry.year ? ` — turning ${year - entry.year}` : '';
      return `🎂 Happy birthday, <@${entry.user_id}>${age}!`;
    }),
    ...anniversaries.map((entry) => {
      const years = year - Number(entry.joined_at.slice(0, 4));
      return `🎉 <@${entry.user_id}> has been part of this community for ${years} year${years === 1 ? '' : 's'}!`;
    }),
  ];

  try {
    await channel.send({
      embeds: [embed({
        title: 'Today we celebrate',
        description: lines.join('\n'),
        color: COLORS.gold,
        footerText: 'Celebrations by Echo',
      })],
    });
    logger.info(`Posted celebrations in guild ${guild.id}`);
  } catch (error) {
    logger.error(`Birthday post failed in guild ${guild.id}:`, error);
  }
}

module.exports = { tick };
