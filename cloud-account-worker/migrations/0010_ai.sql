-- "Nexus-KI" (src/ai.js): how much of the free daily allowance is used, and how often each address asked today (only a hash that changes every day).
CREATE TABLE IF NOT EXISTS ai_day (day TEXT PRIMARY KEY, used INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS ai_who (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL, minute INTEGER NOT NULL, m INTEGER NOT NULL, PRIMARY KEY (day, who));
