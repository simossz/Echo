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
  checkin_day             INTEGER NOT NULL DEFAULT 1,
  checkin_time            TEXT NOT NULL DEFAULT '15:00',
  birthday_time           TEXT NOT NULL DEFAULT '09:00',
  welcome_question        TEXT NOT NULL DEFAULT 'What made you join this community?',
  setup_complete          INTEGER NOT NULL DEFAULT 0,
  updated_at              TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS birthdays (
  guild_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  day         INTEGER NOT NULL,
  month       INTEGER NOT NULL,
  year        INTEGER,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS member_joins (
  guild_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  joined_at   TEXT NOT NULL,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS introductions (
  guild_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  answer      TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS capsules (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  channel_id  TEXT NOT NULL,
  message     TEXT NOT NULL,
  deliver_at  INTEGER NOT NULL,
  delivered   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_capsules_due ON capsules (delivered, deliver_at);

CREATE TABLE IF NOT EXISTS kudos (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id    TEXT NOT NULL,
  sender_id   TEXT NOT NULL,
  recipient_id TEXT NOT NULL,
  channel_id  TEXT NOT NULL,
  message_id  TEXT,
  message     TEXT NOT NULL,
  anonymous   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_kudos_guild ON kudos (guild_id, created_at);

CREATE TABLE IF NOT EXISTS hall_of_fame (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id         TEXT NOT NULL,
  source_message_id TEXT NOT NULL,
  channel_id       TEXT NOT NULL,
  author_id        TEXT NOT NULL,
  content          TEXT,
  reaction_count   INTEGER NOT NULL DEFAULT 0,
  board_message_id TEXT,
  created_at       TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (guild_id, source_message_id)
);
CREATE INDEX IF NOT EXISTS idx_hof_guild ON hall_of_fame (guild_id, created_at);

CREATE TABLE IF NOT EXISTS suggestions (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id    TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  channel_id  TEXT NOT NULL,
  message_id  TEXT,
  text        TEXT NOT NULL,
  anonymous   INTEGER NOT NULL DEFAULT 0,
  upvotes     INTEGER NOT NULL DEFAULT 0,
  downvotes   INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS checkins (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id    TEXT NOT NULL,
  week_start  TEXT NOT NULL,
  option_key  TEXT NOT NULL,
  votes       INTEGER NOT NULL DEFAULT 0,
  UNIQUE (guild_id, week_start, option_key)
);

CREATE TABLE IF NOT EXISTS suggestion_votes (
  suggestion_id INTEGER NOT NULL,
  user_id       TEXT NOT NULL,
  vote          TEXT NOT NULL,
  PRIMARY KEY (suggestion_id, user_id)
);

CREATE TABLE IF NOT EXISTS checkin_votes (
  guild_id    TEXT NOT NULL,
  week_start  TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  option_key  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (guild_id, week_start, user_id, option_key)
);

CREATE TABLE IF NOT EXISTS activity (
  guild_id    TEXT NOT NULL,
  channel_id  TEXT NOT NULL,
  user_id     TEXT NOT NULL,
  day         TEXT NOT NULL,
  count       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (guild_id, channel_id, user_id, day)
);
CREATE INDEX IF NOT EXISTS idx_activity_day ON activity (guild_id, day);

CREATE TABLE IF NOT EXISTS task_state (
  key         TEXT PRIMARY KEY,
  value       TEXT NOT NULL,
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
