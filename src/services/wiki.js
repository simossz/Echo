'use strict';

/**
 * Wikimedia "On This Day" client.
 * Free, no API key required. See https://api.wikimedia.org/wiki/Core_REST_API
 */
function createWikiService(logger) {
  return {
    async onThisDay(day, month) {
      const url = `https://api.wikimedia.org/core/v1/wikipedia/en/onthisday/selected/${month}/${day}`;
      try {
        const response = await fetch(url, {
          headers: { 'User-Agent': 'EchoDiscordBot/1.0 (community memory bot)' },
        });
        if (!response.ok) throw new Error(`Wikimedia returned ${response.status}`);
        const data = await response.json();
        const events = data.selected || [];
        if (!events.length) return null;
        const picked = events[Math.floor(Math.random() * events.length)];
        return {
          year: picked.year,
          text: picked.text,
          pages: (picked.pages || []).slice(0, 3),
        };
      } catch (error) {
        logger.warn('On This Day fetch failed:', error.message);
        return null;
      }
    },
  };
}

module.exports = { createWikiService };
