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