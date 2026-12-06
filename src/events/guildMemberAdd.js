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