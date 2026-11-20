'use strict';

module.exports = (db) => ({
  set(guildId, userId, day, month, year) {
    db.prepare(`INSERT INTO birthdays (guild_id, user_id, day, month, year)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET day = excluded.day, month = excluded.month,
        year = excluded.year, created_at = datetime('now')`)
      .run(guildId, userId, day, month, year ?? null);
  },

  remove(guildId, userId) {
    return db.prepare('DELETE FROM birthdays WHERE guild_id = ? AND user_id = ?')
      .run(guildId, userId).changes > 0;
  },

  get(guildId, userId) {
    return db.prepare('SELECT * FROM birthdays WHERE guild_id = ? AND user_id = ?')
      .get(guildId, userId);
  },

  list(guildId) {
    return db.prepare('SELECT * FROM birthdays WHERE guild_id = ? ORDER BY month, day')
      .all(guildId);
  },

  onDate(guildId, day, month) {
    return db.prepare('SELECT * FROM birthdays WHERE guild_id = ? AND day = ? AND month = ?')
      .all(guildId, day, month);
  },

  count(guildId) {
    return db.prepare('SELECT COUNT(*) AS total FROM birthdays WHERE guild_id = ?')
      .get(guildId).total;
  },
});
