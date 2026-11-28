'use strict';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

function createLogger(config) {
  const threshold = LEVELS[config.logLevel] ?? LEVELS.info;
