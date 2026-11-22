'use strict';

module.exports = (db) => ({
  create(guildId, senderId, recipientId, channelId, message, messageId, anonymous) {
    const info = db.prepare(`INSERT INTO kudos
      (guild_id, sender_id, recipient_id, channel_id, message, message_id, anonymous)
      VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(guildId, senderId, recipientId, channelId, message, messageId ?? null, anonymous ? 1 : 0);
    return this.get(info.lastInsertRowid);
  },

  get(id) {
    return db.prepare('SELECT * FROM kudos WHERE id = ?').get(id);
  },

  totals(guildId, since) {
    const row = db.prepare('SELECT COUNT(*) AS total FROM kudos WHERE guild_id = ? AND created_at >= ?')
      .get(guildId, since);
    return row.total;
  },

  topRecipients(guildId, since, limit = 5) {
    return db.prepare(`SELECT recipient_id, COUNT(*) AS total FROM kudos
      WHERE guild_id = ? AND created_at >= ? GROUP BY recipient_id ORDER BY total DESC LIMIT ?`)
      .all(guildId, since, limit);
  },
});
