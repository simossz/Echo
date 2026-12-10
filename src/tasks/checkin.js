'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');
const { matchesClock, weekStartKey } = require('../utils/time');

const OPTIONS = [
  { key: 'great', label: 'Great', emoji: '✨' },
  { key: 'good', label: 'Good', emoji: '🙂' },
  { key: 'okay', label: 'Okay', emoji: '😐' },
  { key: 'rough', label: 'Rough', emoji: '🌧️' },
];

function buildQuestion(guildName) {
  return embed({
    title: 'Weekly Echo Check-in',
    description: 'How is the community feeling this week? Pick one button — your answer is anonymous and aggregated.',
    color: COLORS.primary,
    fields: [{ name: 'Your week', value: 'One click, no spam. Results are shared when you ask for them.' }],
    footerText: `${guildName} · weekly check-in`,
  });
}

function buttons() {
  return new ActionRowBuilder().addComponents(
    ...OPTIONS.map((option) => new ButtonBuilder()
      .setCustomId(`checkin:vote:${option.key}`)