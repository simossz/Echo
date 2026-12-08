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