'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', 'src');
const folders = ['commands', 'components', 'events', 'tasks'];

for (const folder of folders) {
  const dir = path.join(root, folder);