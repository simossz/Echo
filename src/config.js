'use strict';

require('dotenv').config();

function intEnv(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  // When set, slash commands are registered only in this guild (instant updates).
  guildId: process.env.GUILD_ID || null,
  ownerId: process.env.OWNER_ID || null,

  databasePath: process.env.DATABASE_PATH || './data/echo.db',
  timezone: process.env.TIMEZONE || 'UTC',
  logLevel: (process.env.LOG_LEVEL || 'info').toLowerCase(),

  openaiApiKey: process.env.OPENAI_API_KEY || null,
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Sensible defaults applied to every new guild. Stored per guild in the DB.
  defaults: {
    hofThreshold: 10,
    hofEmoji: '⭐',
    recapLimit: 50,
    onThisDayTime: '09:00',
    checkinDay: 1, // Monday (0 = Sunday)
    checkinTime: '15:00',
    birthdayTime: '09:00',
    welcomeQuestion: 'What made you join this community?',
  },
};

module.exports = config;
