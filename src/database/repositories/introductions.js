'use strict';

module.exports = (db) => ({
  has(guildId, userId) {
    return db.prepare('SELECT 1 FROM introductions WHERE guild_id = ? AND user_id = ? LIMIT 1')
      .get(guildId, userId) !== undefined;
  },

  get(guildId, userId) {
    return db.prepare('SELECT * FROM introductions WHERE guild_id = ? AND user_id = ?')
      .get(guildId, userId);
  },

  /** Returns false when this member already introduced themselves in this guild. */
  record(guildId, userId, answer) {
    return db.prepare(`INSERT OR IGNORE INTO introductions (guild_id, user_id, answer)
      VALUES (?, ?, ?)`).run(guildId, userId, answer).changes > 0;
  },
});
