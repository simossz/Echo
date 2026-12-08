'use strict';

module.exports = {
  name: 'messageCreate',
  async execute(message, client) {
    if (message.author.bot || !message.guild) return;
    const { db } = client.services;
    db.activity.record(message.guild.id, message.channel.id, message.author.id);
  },
};
