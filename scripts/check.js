/**
 * Lightweight syntax check for every JavaScript file in the repository.
 * Keeps CI simple without introducing a linter dependency.
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');