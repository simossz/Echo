/**
 * Lightweight syntax check for every JavaScript file in the repository.
 * Keeps CI simple without introducing a linter dependency.
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.js') ? [full] : [];
  });
}

const root = path.resolve(__dirname, '..');
const files = [...walk(path.join(root, 'src')), ...walk(path.join(root, 'scripts'))];

for (const file of files) {
  execFileSync(process.execPath, ['--check', file], { stdio: 'inherit' });
}

console.log(`Syntax OK (${files.length} files).`);
