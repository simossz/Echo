'use strict';

/**
 * AI adapter for /recap.
 *
 * If OPENAI_API_KEY is configured, messages are summarized through the chat
 * completions API using Node 18+ global fetch. Otherwise a deterministic
 * extractive fallback is used so the bot works with zero external services.
 *