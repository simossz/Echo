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
      }
      db.checkins.recordVote(interaction.guildId, week, interaction.user.id, key);
      db.checkins.vote(interaction.guildId, week, key);
      return interaction.reply({
        embeds: [embed({ title: 'Vote recorded', description: 'Your answer was added anonymously. Use **Show results** to see the current summary.', color: COLORS.success })],
        ephemeral: true,
      });
    }

    if (customId === 'checkin:results') {
      const rows = db.checkins.week(interaction.guildId, week);
      return interaction.reply({ embeds: [buildResults(interaction.guild.name, rows)], ephemeral: true });
    }
  } catch (error) {
    logger.error('Check-in component failed:', error);
    const payload = { content: 'I could not record that vote. Please try again.', ephemeral: true };
    if (interaction.deferred || interaction.replied) return interaction.editReply(payload);
    return interaction.reply(payload);
  }
}

module.exports = { prefix: 'checkin:', handle };
