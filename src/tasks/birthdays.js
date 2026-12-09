'use strict';

const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, localDayKey } = require('../utils/time');

async function tick(client, date, settings, guild) {