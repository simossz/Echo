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

  vote(guildId, weekStart, optionKey) {
    const result = db.prepare(`UPDATE checkins SET votes = votes + 1
      WHERE guild_id = ? AND week_start = ? AND option_key = ?`)
      .run(guildId, weekStart, optionKey);
    return result.changes > 0;
  },

  /** Round-robin rate-limit: one vote per user per option per week. */
  hasVoted(guildId, weekStart, userId, optionKey) {
    return db.prepare(`SELECT 1 FROM checkin_votes
      WHERE guild_id = ? AND week_start = ? AND user_id = ? AND option_key = ? LIMIT 1`)
      .get(guildId, weekStart, userId, optionKey) !== undefined;
  },

  recordVote(guildId, weekStart, userId, optionKey) {
    db.prepare(`INSERT OR IGNORE INTO checkin_votes (guild_id, week_start, user_id, option_key)
      VALUES (?, ?, ?, ?)`).run(guildId, weekStart, userId, optionKey);
  },
});
