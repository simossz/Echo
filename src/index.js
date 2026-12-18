'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {
  Client,
  Collection,
  GatewayIntentBits,
  Partials,
} = require('discord.js');

const config = require('./config');
const { createLogger } = require('./utils/logger');
const { initDatabase } = require('./database');
const { createStore } = require('./database/store');
const { createAIService } = require('./utils/ai');
const { createWikiService } = require('./services/wiki');
const { startScheduler } = require('./tasks');

const logger = createLogger(config);

if (!config.token) {
  logger.error('DISCORD_TOKEN is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction, Partials.GuildMember],
});

// Shared services, reachable from every handler via `interaction.client.services`.
client.services = {
  config,
  logger,
  db: createStore(initDatabase(config, logger), config),
  ai: createAIService(config, logger),
  wiki: createWikiService(logger),
};

client.commands = new Collection();
client.components = new Collection();

/** Load modules from a folder and call a registration function on each. */
function loadModules(folder, register) {
  const dir = path.join(__dirname, folder);
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.js'))) {
    const module = require(path.join(dir, file));
    register(module);
  }
}

loadModules('commands', (command) => {
  if (command?.data?.name) client.commands.set(command.data.name, command);
});
loadModules('components', (component) => {
  if (component?.prefix) client.components.set(component.prefix, component);
});

loadModules('events', (event) => {
  if (!event?.name) return;
  const handler = async (...args) => {
    try {
      await event.execute(...args, client);
    } catch (error) {
      logger.error(`Unhandled error in event ${event.name}:`, error);
    }
  };
  if (event.once) client.once(event.name, handler);
  else client.on(event.name, handler);
});

startScheduler(client);

process.on('unhandledRejection', (error) => logger.error('Unhandled rejection:', error));
process.on('uncaughtException', (error) => logger.error('Uncaught exception:', error));

client.login(config.token).catch((error) => {
  logger.error('Failed to log in:', error);
  process.exit(1);
});
