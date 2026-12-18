'use strict';

/**
 * Assembles all repositories around a single SQLite connection.
 * The returned object is attached to `client.services.db` at startup.
 */
function createStore(database, config) {
  return {
    raw: database,
    guilds: require('./repositories/guilds')(database, config),
    birthdays: require('./repositories/birthdays')(database),
    memberJoins: require('./repositories/memberJoins')(database),
    introductions: require('./repositories/introductions')(database),
    capsules: require('./repositories/capsules')(database),
    kudos: require('./repositories/kudos')(database),
    hallOfFame: require('./repositories/hallOfFame')(database),
    suggestions: require('./repositories/suggestions')(database),
    checkins: require('./repositories/checkins')(database),
    activity: require('./repositories/activity')(database),
    taskState: require('./repositories/taskState')(database),
  };
}

module.exports = { createStore };
