'use strict';

const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  name: 'messageReactionAdd',
  async execute(reaction, user, client) {
    if (user.bot) return;
    try {
      if (reaction.partial) await reaction.fetch();
    } catch {
      return;
    }
    const message = reaction.message;
    if (!message.guild) return;

    const { db, logger } = client.services;
    const settings = db.guilds.ensure(message.guild.id);
    if (reaction.emoji.name !== settings.hof_emoji) return;

    const count = reaction.count;
    if (count < settings.hof_threshold) return;
    if (db.hallOfFame.getBySource(message.guild.id, message.id)) return;

    let fullMessage = message;
    try {
      if (fullMessage.partial) fullMessage = await fullMessage.fetch();
    } catch (error) {
      logger.debug('Could not fetch partial Hall of Fame message:', error.message);
      return;
    }

    const content = fullMessage.content?.trim() || '(attachment or image)';
    const entry = db.hallOfFame.create(
      message.guild.id,
      message.id,
      message.channel.id,
      fullMessage.author.id,
      content,
      count,
    );
    if (!entry) return; // Another reaction won the race.

    const board = message.guild.channels.cache.get(settings.hof_channel_id);
    if (!board) {
      // Roll back so the message can be archived once a board channel exists.
      db.hallOfFame.remove(entry.id);
      logger.warn(`Hall of Fame channel is not configured for guild ${message.guild.id}`);
      return;
    }

    try {
      const sent = await board.send({
        embeds: [embed({
          title: 'Hall of Fame',
          description: `> ${content.slice(0, 1000)}`,
          color: COLORS.gold,
          author: { name: fullMessage.author.tag, iconURL: fullMessage.author.displayAvatarURL() },
          fields: [
            { name: 'Reactions', value: `${settings.hof_emoji} ${count}`, inline: true },
            { name: 'Original', value: `[Jump to message](${fullMessage.url})`, inline: true },
          ],
          footerText: 'Saved automatically by Echo',
        })],
      });
      db.hallOfFame.setBoardMessage(entry.id, sent.id);
    } catch (error) {
      db.hallOfFame.remove(entry.id);
      logger.error('Could not post to Hall of Fame:', error);
    }
  },
};
