'use strict';

module.exports = (db) => ({
  ensureWeek(guildId, weekStart, options) {
    const insert = db.prepare(`INSERT OR IGNORE INTO checkins (guild_id, week_start, option_key, votes)
      VALUES (?, ?, ?, 0)`);
    for (const option of options) insert.run(guildId, weekStart, option.key);
    return this.week(guildId, weekStart);
  },

  week(guildId, weekStart) {
    return db.prepare('SELECT * FROM checkins WHERE guild_id = ? AND week_start = ? ORDER BY id')
      .all(guildId, weekStart);
  },

  exists(guildId, weekStart) {
    return db.prepare('SELECT 1 FROM checkins WHERE guild_id = ? AND week_start = ? LIMIT 1')
      .get(guildId, weekStart) !== undefined;
  },
