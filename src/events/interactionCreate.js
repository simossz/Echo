'use strict';

const { routeComponent } = require('../components');
const { embed, COLORS } = require('../utils/embeds');

module.exports = {
  name: 'interactionCreate',
  async execute(interaction, client) {
    const { logger } = client.services;

    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      try {
        await command.execute(interaction);
      } catch (error) {
        logger.error(`Command /${interaction.commandName} failed:`, error);
        const payload = {
          embeds: [embed({
            title: 'Something went wrong',
            description: 'Echo could not complete that command. Please try again in a moment.',
            color: COLORS.error,
          })],
          ephemeral: true,
        };
        if (interaction.deferred || interaction.replied) await interaction.editReply(payload);
        else await interaction.reply(payload);
      }
      return;
    }

    const isComponent = interaction.isButton()
      || interaction.isStringSelectMenu()
      || interaction.isChannelSelectMenu()
      || interaction.isModalSubmit();

    if (isComponent) {
      try {
        await routeComponent(interaction);
      } catch (error) {
        logger.error(`Component ${interaction.customId} failed:`, error);
        const payload = {
          content: 'That interaction expired or could not be completed. Please try again.',
          ephemeral: true,
          components: [],
        };
        if (interaction.deferred || interaction.replied) await interaction.editReply(payload);
        else await interaction.reply(payload);
      }
    }
  },
};
