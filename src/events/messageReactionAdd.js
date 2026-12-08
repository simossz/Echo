'use strict';

const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  name: 'messageReactionAdd',
  async execute(reaction, user, client) {
    if (user.bot) return;
    try {