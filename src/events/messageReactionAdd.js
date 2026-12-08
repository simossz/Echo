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