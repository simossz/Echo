'use strict';

const { ActivityType } = require('discord.js');

module.exports = {
  name: 'ready',
  once: true,
  execute(client) {
    const { logger, db } = client.services;
    logger.info(`Logged in as ${client.user.tag}`);
    client.user.setActivity('/recap · Echo remembers', { type: ActivityType.Playing });

    const guilds = client.guilds.cache.size;