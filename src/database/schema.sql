-- Echo database schema. Every table is scoped by guild_id so the same file can
-- serve many servers and be reused by a future web dashboard.

CREATE TABLE IF NOT EXISTS guild_settings (
  guild_id                TEXT PRIMARY KEY,
  welcome_channel_id      TEXT,
  kudos_channel_id        TEXT,
  hof_channel_id          TEXT,
  history_channel_id      TEXT,
  checkin_channel_id      TEXT,
  suggestions_channel_id  TEXT,
  hof_threshold           INTEGER NOT NULL DEFAULT 10,
  hof_emoji               TEXT NOT NULL DEFAULT '⭐',
  recap_limit             INTEGER NOT NULL DEFAULT 50,
  onthisday_time          TEXT NOT NULL DEFAULT '09:00',