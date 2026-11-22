'use strict';

module.exports = (db) => ({
  create(guildId, senderId, recipientId, channelId, message, messageId, anonymous) {
    const info = db.prepare(`INSERT INTO kudos
      (guild_id, sender_id, recipient_id, channel_id, message, message_id, anonymous)