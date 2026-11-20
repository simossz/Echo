'use strict';

module.exports = (db) => ({
  set(guildId, userId, day, month, year) {
    db.prepare(`INSERT INTO birthdays (guild_id, user_id, day, month, year)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET day = excluded.day, month = excluded.month,
        year = excluded.year, created_at = datetime('now')`)