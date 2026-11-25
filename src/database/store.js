'use strict';

/**
 * Assembles all repositories around a single SQLite connection.
 * The returned object is attached to `client.services.db` at startup.
 */
function createStore(database, config) {
  return {