'use strict';

const {
  ActionRowBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

async function handle(interaction) {
  const { client } = interaction;
  const { db, logger } = client.services;
  const customId = interaction.customId;

  try {
    if (customId.startsWith('welcome:start:')) {
      const guildId = customId.split(':')[2];
      const modal = new ModalBuilder()
        .setCustomId(`welcome:modal:${guildId}`)
        .setTitle('Say hello')
        .addComponents(new ActionRowBuilder().addComponents(
          new TextInputBuilder()
            .setCustomId('answer')
            .setLabel('Your answer')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Tell the community a little about yourself…')
            .setMinLength(3)
            .setMaxLength(600)
            .setRequired(true),