'use strict';

const { weekStartKey } = require('../utils/time');
const { embed, COLORS } = require('../utils/embeds');
const { buildResults } = require('../tasks/checkin');

async function handle(interaction) {
  const { db, logger } = interaction.client.services;
  const customId = interaction.customId;
  const week = weekStartKey(new Date());

  try {
    if (customId.startsWith('checkin:vote:')) {
      const key = customId.split(':')[2];
      if (db.checkins.hasVoted(interaction.guildId, week, interaction.user.id, key)) {
        return interaction.reply({
          embeds: [embed({ title: 'Already voted', description: 'You have already picked an option this week. Thanks for checking in!', color: COLORS.warning })],
          ephemeral: true,
        });