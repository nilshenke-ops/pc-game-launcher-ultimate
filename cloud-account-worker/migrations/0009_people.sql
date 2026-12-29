-- "Freunde finden" (see src/people.js). The Worker also creates these objects on first use.
CREATE TABLE IF NOT EXISTS people (user TEXT PRIMARY KEY, name TEXT, hidden INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS friend_asks (sender TEXT NOT NULL, target TEXT NOT NULL, code TEXT NOT NULL, state TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (sender, target));
