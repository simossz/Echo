'use strict';

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
  ModalBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

const CHANNEL_KEYS = [
  ['welcome_channel_id', 'Welcome Channel'],
  ['kudos_channel_id', 'Kudos Channel'],
  ['hof_channel_id', 'Hall of Fame Channel'],
  ['history_channel_id', 'Daily History Channel'],
  ['checkin_channel_id', 'Check-in Channel'],
  ['suggestions_channel_id', 'Suggestions Channel'],
];

const NUMBER_KEYS = [
  ['hof_threshold', 'Hall of Fame Threshold'],
  ['recap_limit', 'Recap Limit'],
];

const TEXT_KEYS = [
  ['hof_emoji', 'Hall of Fame Emoji'],
  ['welcome_question', 'Welcome Question'],
];

const CLOCK_KEYS = [
  ['onthisday_time', 'On This Day Time'],
  ['checkin_time', 'Weekly Check-in Time'],
  ['birthday_time', 'Birthday Greeting Time'],
];

const DAY_KEY = ['checkin_day', 'Check-in Day of Week'];
const ALL_LABELS = Object.fromEntries([...CHANNEL_KEYS, ...NUMBER_KEYS, ...TEXT_KEYS, ...CLOCK_KEYS, DAY_KEY]);

function channelName(settings, key) {