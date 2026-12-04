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
  const id = settings[key];
  return id ? `<#${id}>` : 'Not set';
}

/** Build the main settings panel (embed + select menu row). */
function buildPanel(settings) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('setup:menu')
    .setPlaceholder('Choose what to configure…')
    .addOptions(
      ...CHANNEL_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key] ? 'configured' : 'not set'}`).setValue(`channel:${key}`)),
      ...NUMBER_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key]}`).setValue(`number:${key}`)),
      ...TEXT_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription('Edit this value').setValue(`text:${key}`)),
      ...CLOCK_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key]}`).setValue(`clock:${key}`)),
      new StringSelectMenuOptionBuilder().setLabel('Check-in Day of Week').setDescription(`Current: ${settings.checkin_day}`).setValue('day:checkin_day'),
      new StringSelectMenuOptionBuilder().setLabel('Finish setup').setDescription('Save and close this panel').setValue('finish'),
    );
