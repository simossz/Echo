'use strict';

const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, localDayKey } = require('../utils/time');

async function tick(client, date, settings, guild) {
  if (!matchesClock(date, settings.birthday_time)) return;

  const { db, logger } = client.services;
  const key = `birthdays:${guild.id}:${localDayKey(date)}`;
  if (!db.taskState.claim(key, 'posted')) return;
