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