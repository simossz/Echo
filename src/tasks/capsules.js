'use strict';

const { embed, COLORS } = require('../utils/embeds');

async function tick(client) {
  const { db, logger } = client.services;
  const due = db.capsules.due(Date.now());
  if (!due.length) return;

  for (const capsule of due) {
    try {
      const guild = client.guilds.cache.get(capsule.guild_id);
      const channel = guild?.channels.cache.get(capsule.channel_id);
      if (!guild || !channel) continue; // Leave it queued until the channel exists again.

      await channel.send({
        content: `<@${capsule.user_id}>`,
        embeds: [embed({
          title: 'A time capsule was opened',
          description: `> ${capsule.message}`,
          color: COLORS.purple,
          fields: [{ name: 'Sealed by', value: `<@${capsule.user_id}>`, inline: true }],
          footerText: `Echo capsule #${capsule.id} · ${new Date(capsule.deliver_at).toUTCString()}`,
        })],
      });
      db.capsules.markDelivered(capsule.id);
      logger.info(`Delivered capsule #${capsule.id} in guild ${capsule.guild_id}`);
    } catch (error) {
      logger.error(`Capsule #${capsule.id} delivery failed:`, error);
    }
  }
}

module.exports = { tick };
