-- Optional Cloudflare D1 SQL Schema for NAWADIR BD
-- Automatically initialized if NAWADIR_DB D1 binding is connected.
CREATE TABLE IF NOT EXISTS kv_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
