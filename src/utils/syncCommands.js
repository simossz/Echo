'use strict';

const crypto = require('node:crypto');
const { REST, Routes } = require('discord.js');

/**
 * Register slash commands only when their definitions actually changed.
 * Called once from the clientReady event, so normal restarts never re-PUT commands.
 */
async function syncCommands(client) {
  const { config, logger, db } = client.services;
  if (!config.token) {
    logger.warn('Command sync skipped: DISCORD_TOKEN is missing.');
    return;
  }

  const definitions = [...client.commands.values()].map((command) => command.data.toJSON());
  const hash = crypto.createHash('sha1').update(JSON.stringify(definitions)).digest('hex');
  const key = `commands:sync:${config.guildId || 'global'}`;
  if (db.taskState.get(key) === hash) return;

  // CLIENT_ID is optional: the bot application ID is available on the client.
  const applicationId = config.clientId || client.application?.id;
  if (!applicationId) {
    logger.error('Command sync failed: no application ID available. Set CLIENT_ID in the environment.');
    return;
  }

  try {
    const rest = new REST({ version: '10' }).setToken(config.token);
    const route = config.guildId
      ? Routes.applicationGuildCommands(applicationId, config.guildId)
      : Routes.applicationCommands(applicationId);

    logger.info(`Registering ${definitions.length} slash commands ${config.guildId ? `in guild ${config.guildId}` : 'globally'}…`);
    await rest.put(route, { body: definitions });
    db.taskState.set(key, hash);
    logger.info(`Registered ${definitions.length} slash commands successfully.`);
  } catch (error) {
    logger.error('Slash command registration failed. Check the bot permissions and the applications.commands invite scope:', error);
  }
}

module.exports = { syncCommands };
