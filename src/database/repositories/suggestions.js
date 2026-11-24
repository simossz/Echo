'use strict';

module.exports = (db) => ({
  create(guildId, userId, channelId, text, messageId, anonymous) {
    const info = db.prepare(`INSERT INTO suggestions (guild_id, user_id, channel_id, text, message_id, anonymous)
      VALUES (?, ?, ?, ?, ?, ?)`).run(guildId, userId, channelId, text, messageId ?? null, anonymous ? 1 : 0);
    return this.get(info.lastInsertRowid);
  },

  get(id) {
    return db.prepare('SELECT * FROM suggestions WHERE id = ?').get(id);
  },

  vote(id, delta) {
    const column = delta > 0 ? 'upvotes' : 'downvotes';
    db.prepare(`UPDATE suggestions SET ${column} = ${column} + 1 WHERE id = ?`).run(id);
    return this.get(id);
  },

  voteOf(id, userId) {
    return db.prepare('SELECT vote FROM suggestion_votes WHERE suggestion_id = ? AND user_id = ?')
      .get(id, userId)?.vote ?? null;
  },

  recordVote(id, userId, vote) {
    db.prepare(`INSERT INTO suggestion_votes (suggestion_id, user_id, vote) VALUES (?, ?, ?)
      ON CONFLICT(suggestion_id, user_id) DO UPDATE SET vote = excluded.vote`)
      .run(id, userId, vote);
  },

  count(guildId, since) {
    return db.prepare('SELECT COUNT(*) AS total FROM suggestions WHERE guild_id = ? AND created_at >= ?')
      .get(guildId, since).total;
  },
});
