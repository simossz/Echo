'use strict';

const crypto = require('node:crypto');
const { REST, Routes } = require('discord.js');

/**
 * Register slash commands only when their definitions actually changed.
 * Called once from the ready event, so normal restarts never re-PUT commands.
 */
async function syncCommands(client) {
  const { config, logger, db } = client.services;
  if (!config.token || !config.clientId) {
    logger.warn('Command sync skipped: DISCORD_TOKEN or CLIENT_ID is missing.');
    return;
  }

  const definitions = [...client.commands.values()].map((command) => command.data.toJSON());
  const hash = crypto.createHash('sha1').update(JSON.stringify(definitions)).digest('hex');
  const key = `commands:sync:${config.guildId || 'global'}`;
  if (db.taskState.get(key) === hash) return;

  const rest = new REST({ version: '10' }).setToken(config.token);
  const route = config.guildId
    ? Routes.applicationGuildCommands(config.clientId, config.guildId)
    : Routes.applicationCommands(config.clientId);

  try {
    await rest.put(route, { body: definitions });
    db.taskState.set(key, hash);
    logger.info(`Registered ${definitions.length} slash commands ${config.guildId ? 'in guild ' + config.guildId : 'globally'}`);
  } catch (error) {
    logger.error('Slash command registration failed. Check CLIENT_ID, DISCORD_TOKEN and the applications.commands invite scope:', error);
  }
}

module.exports = { syncCommands };
