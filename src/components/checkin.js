'use strict';

const { weekStartKey } = require('../utils/time');
const { embed, COLORS } = require('../utils/embeds');
const { buildResults } = require('../tasks/checkin');

async function handle(interaction) {
  const { db, logger } = interaction.client.services;
  const customId = interaction.customId;
  const week = weekStartKey(new Date());