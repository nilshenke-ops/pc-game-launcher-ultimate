-- Which push address belongs to an allowed device of "PC einschalten" (see src/wake.js). The Worker also creates it on first use.
CREATE TABLE IF NOT EXISTS wake_push (hash TEXT PRIMARY KEY, user TEXT NOT NULL, token TEXT NOT NULL);
