-- "PC einschalten": allowed devices and accounts (see src/wake.js). The Worker also creates these objects on first use.
CREATE TABLE IF NOT EXISTS wake_pcs (user TEXT PRIMARY KEY, name TEXT NOT NULL, box TEXT NOT NULL, wrap TEXT NOT NULL, rekeyed INTEGER NOT NULL DEFAULT 0, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS wake_devices (id TEXT PRIMARY KEY, user TEXT NOT NULL, hash TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, name TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL, used_at INTEGER);
CREATE INDEX IF NOT EXISTS wake_devices_user ON wake_devices (user);
CREATE TABLE IF NOT EXISTS wake_shares (id TEXT PRIMARY KEY, owner TEXT NOT NULL, user TEXT NOT NULL, state TEXT NOT NULL, wrap TEXT NOT NULL, at INTEGER NOT NULL, used_at INTEGER, UNIQUE (owner, user));
CREATE INDEX IF NOT EXISTS wake_shares_user ON wake_shares (user);
CREATE TABLE IF NOT EXISTS wake_tickets (hash TEXT PRIMARY KEY, user TEXT NOT NULL, device TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS wake_events (user TEXT NOT NULL, at INTEGER NOT NULL, who TEXT NOT NULL);
