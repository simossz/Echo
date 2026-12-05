'use strict';

const {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
  ModalBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');
const { embed, COLORS } = require('../utils/embeds');

const CHANNEL_KEYS = [
  ['welcome_channel_id', 'Welcome Channel'],
  ['kudos_channel_id', 'Kudos Channel'],
  ['hof_channel_id', 'Hall of Fame Channel'],
  ['history_channel_id', 'Daily History Channel'],
  ['checkin_channel_id', 'Check-in Channel'],
  ['suggestions_channel_id', 'Suggestions Channel'],
];

const NUMBER_KEYS = [
  ['hof_threshold', 'Hall of Fame Threshold'],
  ['recap_limit', 'Recap Limit'],
];

const TEXT_KEYS = [
  ['hof_emoji', 'Hall of Fame Emoji'],
  ['welcome_question', 'Welcome Question'],
];

const CLOCK_KEYS = [
  ['onthisday_time', 'On This Day Time'],
  ['checkin_time', 'Weekly Check-in Time'],
  ['birthday_time', 'Birthday Greeting Time'],
];

const DAY_KEY = ['checkin_day', 'Check-in Day of Week'];
const ALL_LABELS = Object.fromEntries([...CHANNEL_KEYS, ...NUMBER_KEYS, ...TEXT_KEYS, ...CLOCK_KEYS, DAY_KEY]);

function channelName(settings, key) {
  const id = settings[key];
  return id ? `<#${id}>` : 'Not set';
}

/** Build the main settings panel (embed + select menu row). */
function buildPanel(settings) {
  const menu = new StringSelectMenuBuilder()
    .setCustomId('setup:menu')
    .setPlaceholder('Choose what to configure…')
    .addOptions(
      ...CHANNEL_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key] ? 'configured' : 'not set'}`).setValue(`channel:${key}`)),
      ...NUMBER_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key]}`).setValue(`number:${key}`)),
      ...TEXT_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription('Edit this value').setValue(`text:${key}`)),
      ...CLOCK_KEYS.map(([key, label]) => new StringSelectMenuOptionBuilder()
        .setLabel(label).setDescription(`Current: ${settings[key]}`).setValue(`clock:${key}`)),
      new StringSelectMenuOptionBuilder().setLabel('Check-in Day of Week').setDescription(`Current: ${settings.checkin_day}`).setValue('day:checkin_day'),
      new StringSelectMenuOptionBuilder().setLabel('Finish setup').setDescription('Save and close this panel').setValue('finish'),
    );

  const summary = [
    `**Welcome** ${channelName(settings, 'welcome_channel_id')}`,
    `**Kudos** ${channelName(settings, 'kudos_channel_id')}`,
    `**Hall of Fame** ${channelName(settings, 'hof_channel_id')} (${settings.hof_emoji} × ${settings.hof_threshold})`,
    `**Daily History** ${channelName(settings, 'history_channel_id')}`,
    `**Check-in** ${channelName(settings, 'checkin_channel_id')} · ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][settings.checkin_day]} ${settings.checkin_time}`,
    `**Suggestions** ${channelName(settings, 'suggestions_channel_id')}`,
    `**On This Day** ${settings.onthisday_time} · **Birthdays** ${settings.birthday_time} · **Recap** ${settings.recap_limit} msgs`,
    '',
    `Status: ${settings.setup_complete ? '✅ Setup complete' : '🟡 In progress'}`,
  ].join('\n');

  return {
    embeds: [embed({
      title: 'Echo Setup',
      description: 'Pick a setting below to configure it for this server. All changes are saved immediately and can be changed later.',
      color: COLORS.primary,
      fields: [{ name: 'Current configuration', value: summary }],
      footerText: 'Echo setup · changes are saved per server',
    })],
    components: [new ActionRowBuilder().addComponents(menu)],
  };
}

function showModal(interaction, key, type) {
  const input = new TextInputBuilder()
    .setCustomId('value')
    .setLabel(ALL_LABELS[key] || key)
    .setStyle(TextInputStyle.Short)
    .setRequired(true);

  if (type === 'number' && key === 'hof_threshold') {
    input.setPlaceholder('e.g. 10 (minimum 2)').setValue(String(interaction.client.services.db.guilds.get(interaction.guildId)?.hof_threshold ?? 10));
  } else if (type === 'number') {
    input.setPlaceholder('e.g. 50 (5–100)').setValue(String(interaction.client.services.db.guilds.get(interaction.guildId)?.recap_limit ?? 50));
  } else if (type === 'day') {
    input.setPlaceholder('0 = Sunday … 6 = Saturday').setValue(String(interaction.client.services.db.guilds.get(interaction.guildId)?.checkin_day ?? 1));
  } else if (type === 'clock') {
    input.setPlaceholder('HH:MM, e.g. 09:00').setValue(interaction.client.services.db.guilds.get(interaction.guildId)?.[key] || '09:00');
  } else {
    input.setPlaceholder(key === 'hof_emoji' ? 'e.g. ⭐' : 'Type your question').setValue(interaction.client.services.db.guilds.get(interaction.guildId)?.[key] || '');
  }

  const modal = new ModalBuilder()
    .setCustomId(`setup:modal:${key}`)
    .setTitle(ALL_LABELS[key] || 'Edit value')
    .addComponents(new ActionRowBuilder().addComponents(input));

  return interaction.showModal(modal);
}

async function handle(interaction) {
  const { db, logger } = interaction.client.services;
  const customId = interaction.customId;

  try {
    if (customId === 'setup:menu') {
      const [type, key] = interaction.values[0].split(':');
      if (type === 'finish') {
        db.guilds.set(interaction.guildId, { setup_complete: 1 });
        const settings = db.guilds.get(interaction.guildId);
        return interaction.update({
          content: '✅ Setup complete. Echo is ready.',
          ...buildPanel(settings),
          components: [],
        });
      }
      if (type === 'channel') {
        const selector = new ChannelSelectMenuBuilder()
          .setCustomId(`setup:channel:${key}`)
          .setPlaceholder('Select a text channel…')
          .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement);
        return interaction.update({
          content: `Select the channel for **${ALL_LABELS[key]}**.`,
          embeds: [],
          components: [new ActionRowBuilder().addComponents(selector)],
        });
      }
      return showModal(interaction, key, type);
    }

    if (customId.startsWith('setup:channel:')) {
      const key = customId.split(':')[2];
      const channelId = interaction.values[0];
      db.guilds.set(interaction.guildId, { [key]: channelId });
      return interaction.update({ content: `Saved ${ALL_LABELS[key]}.`, ...buildPanel(db.guilds.get(interaction.guildId)) });
    }

    if (customId.startsWith('setup:modal:')) {
      const key = customId.split(':')[2];
      const value = interaction.fields.getTextInputValue('value').trim();
      let patch;

      if (key === 'hof_threshold') {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed) || parsed < 2 || parsed > 50) {
          return interaction.reply({ content: 'Please enter a number between 2 and 50 (never 1).', ephemeral: true });
        }
        patch = { hof_threshold: parsed };
      } else if (key === 'recap_limit') {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed) || parsed < 5 || parsed > 100) {
          return interaction.reply({ content: 'Please enter a number between 5 and 100.', ephemeral: true });
        }
        patch = { recap_limit: parsed };
      } else if (key === 'checkin_day') {
        const parsed = Number.parseInt(value, 10);
        if (!Number.isFinite(parsed) || parsed < 0 || parsed > 6) {
          return interaction.reply({ content: 'Please enter a day from 0 (Sunday) to 6 (Saturday).', ephemeral: true });
        }
        patch = { checkin_day: parsed };
      } else if (['onthisday_time', 'checkin_time', 'birthday_time'].includes(key)) {
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
          return interaction.reply({ content: 'Use the 24-hour format HH:MM, for example 09:00.', ephemeral: true });
        }
        patch = { [key]: value };
      } else {
        if (!value) return interaction.reply({ content: 'The value cannot be empty.', ephemeral: true });
        patch = { [key]: value.slice(0, 200) };
      }

      db.guilds.set(interaction.guildId, patch);
      return interaction.update({ content: `Saved **${ALL_LABELS[key]}**.`, ...buildPanel(db.guilds.get(interaction.guildId)) });
    }
  } catch (error) {
    logger.error('Setup component failed:', error);
    const message = { content: 'Something went wrong while saving. Please run `/setup` again.', ephemeral: true, components: [], embeds: [] };
    if (interaction.deferred || interaction.replied) return interaction.editReply(message);
    return interaction.reply(message);
  }
}

module.exports = { prefix: 'setup:', handle, buildPanel };
