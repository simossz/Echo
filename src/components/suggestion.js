'use strict';

const { EmbedBuilder } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

async function handle(interaction) {
  const { db, logger } = interaction.client.services;
  const match = /^suggest:(up|down):(\d+)$/.exec(interaction.customId);
  if (!match) return;

  const kind = match[1];
  const id = Number(match[2]);

  try {
    const suggestion = db.suggestions.get(id);
    if (!suggestion) {
      return interaction.reply({ content: 'This suggestion no longer exists.', ephemeral: true });
    }

    if (db.suggestions.voteOf(id, interaction.user.id)) {
      return interaction.reply({
        embeds: [embed({ title: 'Already voted', description: 'You have already voted on this suggestion.', color: COLORS.warning })],
        ephemeral: true,
      });
    }

    db.suggestions.recordVote(id, interaction.user.id, kind);
    const updated = db.suggestions.vote(id, kind === 'up' ? 1 : -1);

    const original = interaction.message.embeds[0];
    if (original) {
      const builder = EmbedBuilder.from(original);
      builder.setFields(
        ...builder.toJSON().fields.map((field) => field.name === 'Votes'
          ? { name: 'Votes', value: `👍 ${updated.upvotes} · 👎 ${updated.downvotes}`, inline: true }
          : field),
      );
      await interaction.message.edit({ embeds: [builder] });
    }

    return interaction.reply({
      embeds: [embed({ title: 'Vote recorded', description: `You voted **${kind === 'up' ? 'yes' : 'no'}**. Thanks for the input!`, color: COLORS.success })],
      ephemeral: true,
    });
  } catch (error) {
    logger.error('Suggestion vote failed:', error);
    const payload = { content: 'I could not record your vote. Please try again.', ephemeral: true };
    if (interaction.deferred || interaction.replied) return interaction.editReply(payload);
    return interaction.reply(payload);
  }
}

module.exports = { prefix: 'suggest:', handle };
