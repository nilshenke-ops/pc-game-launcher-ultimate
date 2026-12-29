-- "Angemeldete Geräte" of an account and signed-out ones (see src/devices.js). The Worker also creates these objects on first use.
CREATE TABLE IF NOT EXISTS sync_devices (hash TEXT PRIMARY KEY, user TEXT NOT NULL, dev TEXT, info TEXT, place TEXT, region TEXT, country TEXT, at INTEGER NOT NULL, seen INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sync_devices_user ON sync_devices (user);
CREATE TABLE IF NOT EXISTS sync_out (user TEXT NOT NULL, dev TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (user, dev));
