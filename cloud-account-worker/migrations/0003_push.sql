-- Lock-screen notifications without the PC (see src/push.js). The Worker also creates these objects on first use.
CREATE TABLE IF NOT EXISTS push_keys (id INTEGER PRIMARY KEY, pub TEXT NOT NULL, priv TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS push_devices (hash TEXT PRIMARY KEY, user TEXT NOT NULL, sub TEXT NOT NULL, rules TEXT NOT NULL, tz TEXT NOT NULL, updated_at TEXT NOT NULL);
