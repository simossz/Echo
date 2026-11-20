'use strict';

module.exports = (db) => ({
  record(guildId, channelId, userId) {
    const day = new Date().toISOString().slice(0, 10);
    db.prepare(`INSERT INTO activity (guild_id, channel_id, user_id, day, count)
      VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(guild_id, channel_id, user_id, day) DO UPDATE SET count = count + 1`)
      .run(guildId, channelId, userId, day);
  },

  topChannels(guildId, since, limit = 5) {
    return db.prepare(`SELECT channel_id, SUM(count) AS total FROM activity
      WHERE guild_id = ? AND day >= ? GROUP BY channel_id ORDER BY total DESC LIMIT ?`)
      .all(guildId, since, limit);
  },

  topAuthors(guildId, since, limit = 5) {
    return db.prepare(`SELECT user_id, SUM(count) AS total FROM activity
      WHERE guild_id = ? AND day >= ? GROUP BY user_id ORDER BY total DESC LIMIT ?`)
      .all(guildId, since, limit);
  },

  total(guildId, since) {
    return db.prepare('SELECT COALESCE(SUM(count), 0) AS total FROM activity WHERE guild_id = ? AND day >= ?')
      .get(guildId, since).total;
  },

  prune(before) {
    return db.prepare('DELETE FROM activity WHERE day < ?').run(before).changes;
  },
});
