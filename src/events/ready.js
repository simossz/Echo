'use strict';

const { ActivityType } = require('discord.js');
const { syncCommands } = require('../utils/syncCommands');

module.exports = {
  name: 'clientReady',
  once: true,
  async execute(client) {
    const { logger, db } = client.services;
    logger.info(`Logged in as ${client.user.tag}`);
    client.user.setActivity('/help · Echo remembers', { type: ActivityType.Playing });

    const guilds = client.guilds.cache.size;
    logger.info(`Serving ${guilds} guild${guilds === 1 ? '' : 's'}`);
    // Ensure a settings row exists for every guild seen at startup.
    for (const guild of client.guilds.cache.values()) db.guilds.ensure(guild.id);

    // Idempotent: only writes to Discord when command definitions changed.
    await syncCommands(client);
  },
};
