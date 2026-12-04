'use strict';

/** Route a component interaction to the matching prefix handler. */
async function routeComponent(interaction) {
  const handlers = [...interaction.client.components.values()]
    .sort((a, b) => b.prefix.length - a.prefix.length);
  const handler = handlers.find((candidate) => interaction.customId.startsWith(candidate.prefix));
  if (!handler) return;
  await handler.handle(interaction);
}

module.exports = { routeComponent };
