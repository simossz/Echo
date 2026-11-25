'use strict';

module.exports = (db) => ({
  get(key) {
    return db.prepare('SELECT value FROM task_state WHERE key = ?').get(key)?.value ?? null;
  },

  set(key, value) {
    db.prepare(`INSERT INTO task_state (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`)
      .run(key, String(value));
  },

  claim(key, value) {
    const existing = this.get(key);
    if (existing === String(value)) return false;
    this.set(key, value);
    return true;
  },
});
