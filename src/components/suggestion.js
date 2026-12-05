'use strict';

const { EmbedBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

async function handle(interaction) {
  const { db, logger } = interaction.client.services;
  const match = /^suggest:(up|down):(\d+)$/.exec(interaction.customId);
  if (!match) return;

  const kind = match[1];
  const id = Number(match[2]);