'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { REST, Routes } = require('discord.js');
require('dotenv').config();

const { token, clientId, guildId } = require('../src/config');

const commands = [];
const commandsDir = path.join(__dirname, '..', 'src', 'commands');
for (const file of fs.readdirSync(commandsDir).filter((name) => name.endsWith('.js') && name !== 'index.js')) {
  const command = require(path.join(commandsDir, file));
  if (command?.data) commands.push(command.data.toJSON());
}

if (!token || !clientId) {
  console.error('DISCORD_TOKEN and CLIENT_ID are required to deploy commands.');
  process.exit(1);
}

const rest = new REST({ version: '10' }).setToken(token);
const route = guildId
  ? Routes.applicationGuildCommands(clientId, guildId)
  : Routes.applicationCommands(clientId);

(async () => {
  try {
    console.log(`Registering ${commands.length} slash commands ${guildId ? 'in dev guild' : 'globally'}…`);
    await rest.put(route, { body: commands });
    console.log('Slash commands registered successfully.');
  } catch (error) {
    console.error('Failed to register slash commands:', error);
    process.exit(1);
  }
})();
