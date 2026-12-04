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