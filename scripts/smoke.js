'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'src');
const folders = ['commands', 'components', 'events', 'tasks'];

for (const folder of folders) {
  const dir = path.join(root, folder);
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.js'))) {
    const module = require(path.join(dir, file));
    if (module.data?.toJSON) module.data.toJSON();
    console.log(`ok  ${folder}/${file}`);
  }
}
require(path.join(root, 'utils', 'ai'));
require(path.join(root, 'services', 'wiki'));

// In-memory repository smoke test.
const Database = require('better-sqlite3');
const config = require('../src/config');
const { createStore } = require('../src/database/store');
const db = new Database(':memory:');
db.exec(fs.readFileSync(path.join(root, 'database', 'schema.sql'), 'utf8'));
const store = createStore(db, config);
const settings = store.guilds.ensure('g1');
if (settings.hof_threshold !== 10) throw new Error('default settings failed');
store.guilds.set('g1', { hof_threshold: 7 });
if (store.guilds.get('g1').hof_threshold !== 7) throw new Error('settings update failed');
store.birthdays.set('g1', 'u1', 18, 12, 1995);
if (store.birthdays.onDate('g1', 18, 12).length !== 1) throw new Error('birthdays failed');
if (!store.introductions.record('g1', 'u1', 'hello')) throw new Error('introduction failed');
if (store.introductions.record('g1', 'u1', 'again')) throw new Error('one-time introduction guard failed');
store.capsules.create('g1', 'u1', 'c1', 'hello', Date.now() - 1);
if (store.capsules.due(Date.now()).length !== 1) throw new Error('capsules failed');
if (!store.hallOfFame.create('g1', 'm1', 'c1', 'u1', 'great', 7)) throw new Error('hall of fame failed');
if (store.hallOfFame.create('g1', 'm1', 'c1', 'u1', 'great', 7)) throw new Error('hall of fame duplicate guard failed');
store.checkins.ensureWeek('g1', '2026-01-05', [{ key: 'great' }]);
store.checkins.vote('g1', '2026-01-05', 'great');
if (store.checkins.week('g1', '2026-01-05')[0].votes !== 1) throw new Error('checkins failed');
console.log('Database smoke test passed.');
console.log('Smoke test passed.');
