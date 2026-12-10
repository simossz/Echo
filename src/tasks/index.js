'use strict';

const cron = require('node-cron');
const { localDayKey } = require('../utils/time');
const onThisDay = require('./onThisDay');
const birthdays = require('./birthdays');
const capsules = require('./capsules');
const checkin = require('./checkin');

/** Build a Date whose wall-clock fields match the configured timezone. */
function zonedDate(timeZone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  return new Date(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
}

function startScheduler(client) {
  const { config, logger, db } = client.services;

  // A single minute tick drives every automation. Each task has its own guard
  // (time match + task_state claim), so settings can change at runtime without
  // needing to recreate cron jobs.
  cron.schedule('* * * * *', async () => {
    const date = zonedDate(config.timezone);

    for (const guild of client.guilds.cache.values()) {
      const settings = db.guilds.ensure(guild.id);
      for (const [name, task] of Object.entries({ onThisDay, birthdays, checkin })) {
        try {
          await task.tick(client, date, settings, guild);
        } catch (error) {
          logger.error(`Task ${name} failed in guild ${guild.id}:`, error);
        }
      }
    }

    try {
      await capsules.tick(client);
    } catch (error) {
      logger.error('Capsule task failed:', error);
    }

    // Keep activity data bounded: retain 400 days for yearly Wrapped.
    if (date.getHours() === 0 && date.getMinutes() === 0) {
      const key = `activity:prune:${localDayKey(date)}`;
      if (db.taskState.claim(key, 'done')) {
        const cutoff = new Date(date);
        cutoff.setDate(cutoff.getDate() - 400);
        const removed = db.activity.prune(localDayKey(cutoff));
        logger.info(`Pruned ${removed} old activity rows`);
      }
    }
  });

  logger.info(`Scheduler started (timezone: ${config.timezone})`);
}

module.exports = { startScheduler, zonedDate };
