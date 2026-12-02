'use strict';

const { SlashCommandBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { isAdmin } = require('../utils/permissions');
const { buildPanel } = require('../components/setup');
