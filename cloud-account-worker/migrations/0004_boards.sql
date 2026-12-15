-- Community soundboards (see src/boards.js). The Worker also creates these objects on first use.
CREATE TABLE IF NOT EXISTS boards (id TEXT PRIMARY KEY, user TEXT NOT NULL, title TEXT NOT NULL, descr TEXT NOT NULL, category TEXT NOT NULL, sounds TEXT NOT NULL, created_at TEXT NOT NULL, reports INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS board_reports (board_id TEXT NOT NULL, user TEXT NOT NULL, PRIMARY KEY (board_id, user));
