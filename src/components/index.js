'use strict';

/** Route a component interaction to the matching prefix handler. */
async function routeComponent(interaction) {
  const handlers = [...interaction.client.components.values()]
    .sort((a, b) => b.prefix.length - a.prefix.length);