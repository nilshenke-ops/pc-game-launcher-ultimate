-- "Mit Code anmelden" (see src/handover.js). The Worker also creates it on first use.
CREATE TABLE IF NOT EXISTS handover (id TEXT PRIMARY KEY, user TEXT NOT NULL, box TEXT NOT NULL, until INTEGER NOT NULL);
