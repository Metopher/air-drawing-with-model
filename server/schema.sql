-- AirDraw database schema.
-- Run once:  psql -d airdraw -f server/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,              -- "salt:hash" from Node's scrypt, never the password itself
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per signed-in browser. The random token is stored in an httpOnly cookie.
CREATE TABLE IF NOT EXISTS sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);

-- Saved drawings. The PNG is stored in the database, so no file storage is needed.
CREATE TABLE IF NOT EXISTS drawings (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title      TEXT NOT NULL,
  image      BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS drawings_user_id_idx ON drawings (user_id, created_at DESC);
