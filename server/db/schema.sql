-- Zencards database schema (PostgreSQL).
-- The server runs this file every time it starts. It is safe to run again
-- because every statement uses IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS cards (
  -- the database hands out ids itself, so clients can never choose or clash on one
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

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

-- the board page lists cards column by column, oldest first
CREATE INDEX IF NOT EXISTS cards_status_created_idx ON cards (status, created_at);
