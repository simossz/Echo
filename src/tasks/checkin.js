'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, weekStartKey } = require('../utils/time');

const OPTIONS = [
  { key: 'great', label: 'Great', emoji: '✨' },
  { key: 'good', label: 'Good', emoji: '🙂' },