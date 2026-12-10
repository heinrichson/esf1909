CREATE TABLE news (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  title        TEXT NOT NULL,
  body         TEXT NOT NULL,
  author       TEXT NOT NULL DEFAULT '',
  published_at TEXT NOT NULL,                       -- YYYY-MM-DD
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX news_published ON news(published_at DESC);

CREATE TABLE events (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  location    TEXT NOT NULL DEFAULT '',
  start       TEXT NOT NULL,                        -- YYYY-MM-DD or YYYY-MM-DDTHH:MM
  end         TEXT,
  all_day     INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX events_start ON events(start);

CREATE TABLE messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  message    TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  handled    INTEGER NOT NULL DEFAULT 0
);
