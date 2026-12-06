'use strict';

const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  name: 'guildMemberAdd',
  async execute(member, client) {
    const { db, logger } = client.services;
    db.guilds.ensure(member.guild.id);
    db.memberJoins.record(
      member.guild.id,
      member.id,
      (member.joinedAt || new Date()).toISOString(),
    );

    const settings = db.guilds.get(member.guild.id);
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`welcome:start:${member.guild.id}`)
        .setLabel('Introduce yourself')
        .setStyle(ButtonStyle.Primary),
    );

    try {
      await member.send({
        embeds: [embed({
          title: `Welcome to ${member.guild.name}!`,
          description: `Glad to have you here. ${settings.welcome_question}\n\nTap the button below and Echo will bounce your answer into the welcome channel.`,
          color: COLORS.primary,
          footerText: 'Your answer is only posted if you press the button',
        })],
        components: [row],
      });
    } catch {
      // DMs may be disabled. That is fine — the automatic greeting still works.
      logger.debug(`Could not DM new member ${member.id}`);
    }
  },
};
