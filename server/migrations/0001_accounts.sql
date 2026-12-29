-- Times are milliseconds since 1970.
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created INTEGER NOT NULL
);

-- Only a hash of the cookie is stored, so a copy of this table can't be used to sign in.
CREATE TABLE sessions (
  hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  seen INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX sessions_user ON sessions(user_id);
CREATE INDEX sessions_expires ON sessions(expires);

-- One row per address: its latest code, wrong tries for that code, and emails sent since `since`.
CREATE TABLE codes (
  email TEXT PRIMARY KEY,
  hash TEXT,
  expires INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  sent INTEGER NOT NULL,
  since INTEGER NOT NULL
);
CREATE INDEX codes_since ON codes(since);

-- The same key/value pairs as a Wortbahn backup file. `rev` grows by one with every save.
CREATE TABLE progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rev INTEGER NOT NULL,
  data TEXT NOT NULL,
  updated INTEGER NOT NULL
);
