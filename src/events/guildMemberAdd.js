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