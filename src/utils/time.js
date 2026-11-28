'use strict';

/** Discord relative timestamp for a Date or epoch milliseconds. */
function discordTimestamp(date, style = 'R') {
  const seconds = Math.floor((date instanceof Date ? date.getTime() : date) / 1000);
  return `<t:${seconds}:${style}>`;
}

/** True when a "HH:MM" string matches the given Date (local/UTC as configured by caller). */
function matchesClock(date, hhmm) {
  if (!/^\d{2}:\d{2}$/.test(hhmm || '')) return false;
  const [hour, minute] = hhmm.split(':').map(Number);
  return date.getHours() === hour && date.getMinutes() === minute;
}

/** ISO week key, e.g. "2026-W51", used to dedupe weekly tasks. */
function isoWeekKey(date) {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNumber = (target.getUTCDay() + 6) % 7;
  target.setUTCDate(target.getUTCDate() - dayNumber + 3);