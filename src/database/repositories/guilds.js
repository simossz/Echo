'use strict';

module.exports = (db, config) => ({
  /** Return settings for a guild, creating a default row on first use. */
  ensure(guildId) {
    db.prepare('INSERT OR IGNORE INTO guild_settings (guild_id, hof_threshold, hof_emoji, recap_limit, onthisday_time, checkin_day, checkin_time, birthday_time, welcome_question) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(
        guildId,
        config.defaults.hofThreshold,
        config.defaults.hofEmoji,
        config.defaults.recapLimit,
        config.defaults.onThisDayTime,
        config.defaults.checkinDay,
        config.defaults.checkinTime,
        config.defaults.birthdayTime,
        config.defaults.welcomeQuestion,
      );
    return this.get(guildId);
  },

  get(guildId) {
    return db.prepare('SELECT * FROM guild_settings WHERE guild_id = ?').get(guildId);
  },

  set(guildId, patch) {
    const allowed = [
      'welcome_channel_id', 'kudos_channel_id', 'hof_channel_id',
      'history_channel_id', 'checkin_channel_id', 'suggestions_channel_id',
      'hof_threshold', 'hof_emoji', 'recap_limit', 'onthisday_time',
      'checkin_day', 'checkin_time', 'birthday_time', 'welcome_question',
      'setup_complete',
    ];
    const entries = Object.entries(patch).filter(([key]) => allowed.includes(key));
    if (!entries.length) return this.ensure(guildId);

    this.ensure(guildId);
    const columns = entries.map(([key]) => `${key} = ?`).join(', ');
    db.prepare(`UPDATE guild_settings SET ${columns}, updated_at = datetime('now') WHERE guild_id = ?`)
      .run(...entries.map(([, value]) => value), guildId);
    return this.get(guildId);
  },
});
