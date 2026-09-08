-- D1 schema for the KLMA Foundation signup list.
--
-- Apply with:
--   npx wrangler d1 execute klma-signups --local  --file=./schema.sql   # dev
--   npx wrangler d1 execute klma-signups --remote --file=./schema.sql   # production
--
-- Safe to re-run: every statement is IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS subscribers (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  -- Stored lower-cased and trimmed by the Function, so UNIQUE actually means unique.
  email           TEXT NOT NULL UNIQUE,
  created_at      TEXT NOT NULL DEFAULT (datetime('now')),
  -- Salted SHA-256 of the IP. We never store the address itself.
  ip_hash         TEXT,
  country         TEXT,
  referrer        TEXT,
  user_agent      TEXT,
  -- Set this rather than deleting the row, so a re-signup doesn't silently
  -- resurrect someone who asked to be removed.
  unsubscribed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_subscribers_created_at ON subscribers (created_at);

-- Every attempt, successful or not. Used only for rate limiting, and pruned
-- by the statement at the bottom of this file.
CREATE TABLE IF NOT EXISTS signup_attempts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  ip_hash    TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_signup_attempts_lookup
  ON signup_attempts (ip_hash, created_at);

-- Housekeeping. Nothing calls this automatically; run it now and then, or
-- add a Cron Trigger if the table ever gets big enough to notice.
--   DELETE FROM signup_attempts WHERE created_at < datetime('now', '-7 days');
