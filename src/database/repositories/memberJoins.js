'use strict';

module.exports = (db) => ({
  record(guildId, userId, joinedAt) {
    db.prepare(`INSERT INTO member_joins (guild_id, user_id, joined_at) VALUES (?, ?, ?)
      ON CONFLICT(guild_id, user_id) DO UPDATE SET joined_at = excluded.joined_at`)
      .run(guildId, userId, joinedAt);
  },
