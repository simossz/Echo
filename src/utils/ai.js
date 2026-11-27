'use strict';

/**
 * AI adapter for /recap.
 *
 * If OPENAI_API_KEY is configured, messages are summarized through the chat
 * completions API using Node 18+ global fetch. Otherwise a deterministic
 * extractive fallback is used so the bot works with zero external services.
 *
 * To plug in another provider, replace `callProvider()` below.
 */
function createAIService(config, logger) {
  async function callProvider(messages) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.openaiApiKey}`,
      },
      body: JSON.stringify({
        model: config.openaiModel,
        temperature: 0.4,
        max_tokens: 500,
        messages: [
          {
            role: 'system',
            content: 'You summarize Discord conversations for community members in clean, friendly English bullet points. Be concise and factual. Return only bullet points.',
          },
          {
            role: 'user',
            content: messages.map((m) => `${m.author}: ${m.content}`).join('\n').slice(0, 12000),
          },
        ],
      }),
    });

    if (!response.ok) throw new Error(`AI provider returned ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  }

  function fallback(messages) {
    const ranked = messages
      .filter((m) => m.content && m.content.length > 3)
      .map((m) => ({ ...m, score: (m.reactions || 0) * 20 + Math.min(m.content.length, 300) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    if (!ranked.length) return '- No messages were available to summarize.';
    return ranked
      .map((m) => {
        const text = m.content.replace(/\s+/g, ' ').trim().slice(0, 180);
        const suffix = text.length < m.content.trim().length ? '…' : '';
        return `- **${m.author}**: ${text}${suffix}`;
      })
      .join('\n');
  }

  return {
    async summarize(messages) {
      if (config.openaiApiKey) {
        try {
          const result = await callProvider(messages);
          if (result) return result;
        } catch (error) {
          logger.warn('AI provider failed, using extractive fallback:', error.message);
        }
      }
      return fallback(messages);
    },
  };
}

module.exports = { createAIService };
