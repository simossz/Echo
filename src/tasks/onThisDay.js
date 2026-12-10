'use strict';

const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, localDayKey } = require('../utils/time');

async function tick(client, date, settings, guild) {
  if (!matchesClock(date, settings.onthisday_time)) return;

  const { db, logger, wiki } = client.services;
  const key = `onthisday:${guild.id}:${localDayKey(date)}`;
  if (!db.taskState.claim(key, 'posted')) return;

  const channelId = settings.history_channel_id || settings.welcome_channel_id;
  const channel = channelId && guild.channels.cache.get(channelId);
  if (!channel) {
    logger.warn(`On This Day channel missing for guild ${guild.id}`);
    return;
  }

  const event = await wiki.onThisDay(date.getDate(), date.getMonth() + 1);
  const description = event
    ? `**${event.year}** — ${event.text}${event.pages.length ? `\n\n*Source: ${event.pages.map((page) => page.title || page.description || 'Wikipedia').join(', ')}*` : ''}`
    : 'Today\'s historical event is temporarily unavailable. Echo will try again tomorrow.';

  try {
    await channel.send({
      embeds: [embed({
        title: 'On This Day',
        description,
        color: COLORS.warning,
        footerText: `${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} · via Wikimedia`,
      })],
    });
    logger.info(`Posted On This Day in guild ${guild.id}`);
  } catch (error) {
    logger.error(`On This Day post failed in guild ${guild.id}:`, error);
  }
}

module.exports = { tick };
