'use strict';

module.exports = (db) => ({
  create(guildId, userId, channelId, message, deliverAt) {
    const info = db.prepare(`INSERT INTO capsules (guild_id, user_id, channel_id, message, deliver_at)
      VALUES (?, ?, ?, ?, ?)`).run(guildId, userId, channelId, message, deliverAt);
    return this.get(info.lastInsertRowid);
  },

  get(id) {
    return db.prepare('SELECT * FROM capsules WHERE id = ?').get(id);
  },

  due(now) {