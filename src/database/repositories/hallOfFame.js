'use strict';

module.exports = (db) => ({
  /** Insert a new entry. Returns false when this message was already archived. */
  create(guildId, sourceMessageId, channelId, authorId, content, reactionCount) {
    const result = db.prepare(`INSERT OR IGNORE INTO hall_of_fame
      (guild_id, source_message_id, channel_id, author_id, content, reaction_count)
      VALUES (?, ?, ?, ?, ?, ?)`)
      .run(guildId, sourceMessageId, channelId, authorId, content, reactionCount);
    return result.changes > 0 ? this.getBySource(guildId, sourceMessageId) : null;
  },

  getBySource(guildId, sourceMessageId) {
    return db.prepare('SELECT * FROM hall_of_fame WHERE guild_id = ? AND source_message_id = ?')
      .get(guildId, sourceMessageId);
  },

  remove(id) {
    db.prepare('DELETE FROM hall_of_fame WHERE id = ?').run(id);
  },

  setBoardMessage(id, boardMessageId) {
    db.prepare('UPDATE hall_of_fame SET board_message_id = ? WHERE id = ?').run(boardMessageId, id);
  },

  top(guildId, since, limit = 5) {
    return db.prepare(`SELECT * FROM hall_of_fame WHERE guild_id = ? AND created_at >= ?
      ORDER BY reaction_count DESC LIMIT ?`).all(guildId, since, limit);
  },

  count(guildId, since) {
    return db.prepare('SELECT COUNT(*) AS total FROM hall_of_fame WHERE guild_id = ? AND created_at >= ?')
      .get(guildId, since).total;
  },
});
