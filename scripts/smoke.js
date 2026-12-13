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