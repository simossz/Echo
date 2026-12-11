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