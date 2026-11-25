'use strict';

module.exports = (db) => ({
  get(key) {
    return db.prepare('SELECT value FROM task_state WHERE key = ?').get(key)?.value ?? null;
  },
