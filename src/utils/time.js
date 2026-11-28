'use strict';

/** Discord relative timestamp for a Date or epoch milliseconds. */
function discordTimestamp(date, style = 'R') {
  const seconds = Math.floor((date instanceof Date ? date.getTime() : date) / 1000);
  return `<t:${seconds}:${style}>`;
}

/** True when a "HH:MM" string matches the given Date (local/UTC as configured by caller). */
function matchesClock(date, hhmm) {