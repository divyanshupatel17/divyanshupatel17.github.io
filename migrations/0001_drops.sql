CREATE TABLE drops (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  line TEXT NOT NULL DEFAULT '',
  gate TEXT NOT NULL DEFAULT 'paste_follow',
  kind TEXT NOT NULL DEFAULT 'file',
  file_key TEXT,
  file_name TEXT,
  file_type TEXT,
  file_size INTEGER,
  link_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  created_by TEXT NOT NULL DEFAULT 'owner',
  note TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  published_at TEXT
);

CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  type TEXT NOT NULL,
  post_id TEXT,
  post_user TEXT,
  country TEXT,
  device TEXT,
  ts TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX events_code_type ON events (code, type);
CREATE INDEX events_ts ON events (ts);
