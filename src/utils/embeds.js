'use strict';

const { EmbedBuilder } = require('discord.js');

const COLORS = {
  primary: 0x5865f2,
  success: 0x57f287,
  warning: 0xfee75c,
  error: 0xed4245,
  gold: 0xf1c40f,
  purple: 0x9b59b6,
};

/** Build an embed with Echo's default accent color and footer. */
function embed(options = {}) {
  const builder = new EmbedBuilder()
    .setColor(options.color ?? COLORS.primary)
    .setTimestamp(options.timestamp ?? new Date());

  if (options.title) builder.setTitle(options.title);
  if (options.description) builder.setDescription(options.description);
  if (options.url) builder.setURL(options.url);
  if (options.author) builder.setAuthor(options.author);
  if (options.footer !== false) {
    builder.setFooter({ text: options.footerText || 'Echo · community memory' });
  }
  if (options.fields?.length) builder.addFields(options.fields);
  if (options.thumbnail) builder.setThumbnail(options.thumbnail);
  if (options.image) builder.setImage(options.image);

  return builder;
}

const success = (title, description) =>
  embed({ title, description, color: COLORS.success });

const error = (title, description) =>
  embed({ title, description, color: COLORS.error });

const info = (title, description) =>
  embed({ title, description, color: COLORS.primary });

module.exports = { COLORS, embed, success, error, info };
