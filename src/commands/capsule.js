'use strict';

const { SlashCommandBuilder, ChannelType } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { parseFuture, discordTimestamp, formatDuration } = require('../utils/time');

module.exports = {