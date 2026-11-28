'use strict';

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };

function createLogger(config) {
  const threshold = LEVELS[config.logLevel] ?? LEVELS.info;

  function emit(level, message, meta) {
    if (LEVELS[level] < threshold) return;
    const stamp = new Date().toISOString();
    const tag = level.toUpperCase().padEnd(5);
    const line = `[${stamp}] ${tag} ${message}`;
    const target = level === 'error' ? console.error : level === 'warn' ? console.warn : console.log;

    if (meta !== undefined) {
      target(line, meta);
    } else {
      target(line);
    }
  }

  return {
    debug: (message, meta) => emit('debug', message, meta),
    info: (message, meta) => emit('info', message, meta),
    warn: (message, meta) => emit('warn', message, meta),
    error: (message, meta) => emit('error', message, meta),
  };
}

module.exports = { createLogger };
