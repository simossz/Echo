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
    return db.prepare('SELECT * FROM capsules WHERE delivered = 0 AND deliver_at <= ? ORDER BY deliver_at')
      .all(now);
  },

  markDelivered(id) {
    db.prepare('UPDATE capsules SET delivered = 1 WHERE id = ?').run(id);
  },

  countForUser(guildId, userId) {