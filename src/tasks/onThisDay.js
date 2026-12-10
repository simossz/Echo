'use strict';

const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, localDayKey } = require('../utils/time');

async function tick(client, date, settings, guild) {
  if (!matchesClock(date, settings.onthisday_time)) return;

  const { db, logger, wiki } = client.services;
  const key = `onthisday:${guild.id}:${localDayKey(date)}`;