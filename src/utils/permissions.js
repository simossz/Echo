'use strict';

const { PermissionFlagsBits } = require('discord.js');

function isAdmin(member) {
  return Boolean(member?.permissions?.has(PermissionFlagsBits.Administrator));
}

module.exports = { isAdmin };
