'use strict';

module.exports = (db) => ({
  record(guildId, channelId, userId) {
    const day = new Date().toISOString().slice(0, 10);
    db.prepare(`INSERT INTO activity (guild_id, channel_id, user_id, day, count)
      VALUES (?, ?, ?, ?, 1)
      ON CONFLICT(guild_id, channel_id, user_id, day) DO UPDATE SET count = count + 1`)
      .run(guildId, channelId, userId, day);
  },