'use strict';

module.exports = (db, config) => ({
  /** Return settings for a guild, creating a default row on first use. */
  ensure(guildId) {