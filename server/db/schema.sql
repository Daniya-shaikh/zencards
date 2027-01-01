-- Zencards database schema (PostgreSQL).
-- The server runs this file every time it starts. It is safe to run again
-- because every statement uses IF NOT EXISTS (or does nothing the second time).

-- People who can log in.
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         VARCHAR(254) NOT NULL,
  name          VARCHAR(100) NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,                 -- an Argon2id hash, never the password itself
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- one account per email address, ignoring upper and lower case
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_key ON users (lower(email));

-- One row per logged-in browser. The browser holds a random token; the database
-- only keeps a hash of it, so a leaked database can not be used to log in.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

-- The cards. Every card belongs to exactly one user.
CREATE TABLE IF NOT EXISTS cards (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,

  -- a card must have a real title, not an empty or all-spaces one
  title       VARCHAR(200) NOT NULL CHECK (char_length(btrim(title)) > 0),
  description TEXT NOT NULL DEFAULT '' CHECK (char_length(description) <= 2000),

  -- the board column the card is in (called "column" in the API)
  status      TEXT NOT NULL DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),

  important   BOOLEAN NOT NULL DEFAULT FALSE,
  due_date    TIMESTAMPTZ,                       -- NULL means "no due date"

  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Upgrade for databases made by Task 03, where cards had no owner yet.
-- Those old test cards have nobody to belong to, so they are removed.
ALTER TABLE cards ADD COLUMN IF NOT EXISTS user_id INTEGER REFERENCES users (id) ON DELETE CASCADE;
DELETE FROM cards WHERE user_id IS NULL;
ALTER TABLE cards ALTER COLUMN user_id SET NOT NULL;

-- the board page lists one user's cards column by column, oldest first
CREATE INDEX IF NOT EXISTS cards_user_status_created_idx ON cards (user_id, status, created_at);
