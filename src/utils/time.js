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
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4));
  const firstDayNumber = (firstThursday.getUTCDay() + 6) % 7;
  firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDayNumber + 3);
  const week = 1 + Math.round((target - firstThursday) / (7 * 24 * 60 * 60 * 1000));
  return `${target.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** YYYY-MM-DD using the wall-clock values of a Date (timezone-safe for schedulers). */
function localDayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Start of the week (Monday) as YYYY-MM-DD. */
function weekStartKey(date) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = (copy.getDay() + 6) % 7;
  copy.setDate(copy.getDate() - day);
  return localDayKey(copy);
}

/**
 * Parse a quick interval used by /capsule.
 * Supports: 1d, 7d, 1w, 1m, 2h, or a JS Date-parseable string.
 * Returns null when invalid.
 */
function parseFuture(value) {
  if (!value) return null;
  const match = /^(\d+)\s*(m|h|d|w|mo)$/i.exec(String(value).trim());
  if (match) {
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    const multipliers = {
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
      w: 7 * 24 * 60 * 60 * 1000,
      mo: 30 * 24 * 60 * 60 * 1000,
    };
    return new Date(Date.now() + amount * multipliers[unit]);
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function formatDuration(ms) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? '' : 's'}`;
}

module.exports = {
  discordTimestamp,
  matchesClock,
  isoWeekKey,
  localDayKey,
  weekStartKey,
  parseFuture,
  formatDuration,
};
