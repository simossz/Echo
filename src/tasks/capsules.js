'use strict';

const { embed, COLORS } = require('../utils/embeds');

async function tick(client) {
  const { db, logger } = client.services;
  const due = db.capsules.due(Date.now());
  if (!due.length) return;