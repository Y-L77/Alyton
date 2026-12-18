CREATE TABLE users (
 id TEXT PRIMARY KEY, principal TEXT UNIQUE, name TEXT UNIQUE COLLATE NOCASE NOT NULL,
 created INTEGER NOT NULL, bio TEXT NOT NULL DEFAULT '', avatar TEXT NOT NULL DEFAULT 'moon',
 prefs TEXT NOT NULL DEFAULT '{}', hidden INTEGER NOT NULL DEFAULT 0,
 consent INTEGER NOT NULL DEFAULT 0, suspended INTEGER NOT NULL DEFAULT 0,
 rating INTEGER NOT NULL DEFAULT 1500, rated INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE games (
 id TEXT PRIMARY KEY, white TEXT NOT NULL, black TEXT, mode TEXT NOT NULL, pool TEXT,
 state TEXT NOT NULL, rev INTEGER NOT NULL, phase TEXT NOT NULL, result TEXT,
 created INTEGER NOT NULL, updated INTEGER NOT NULL, target TEXT, observe INTEGER NOT NULL DEFAULT 0,
 consent INTEGER NOT NULL DEFAULT 0, follow TEXT UNIQUE
);
--> statement-breakpoint
CREATE INDEX games_white ON games(white,updated);
--> statement-breakpoint
CREATE INDEX games_black ON games(black,updated);
--> statement-breakpoint
CREATE INDEX games_queue ON games(phase,pool,created);
--> statement-breakpoint
CREATE TABLE friends (sender TEXT NOT NULL, recipient TEXT NOT NULL, accepted INTEGER DEFAULT 0, PRIMARY KEY(sender,recipient));
--> statement-breakpoint
CREATE TABLE ratings (game TEXT NOT NULL, player TEXT NOT NULL, stamp INTEGER NOT NULL, old INTEGER NOT NULL, delta INTEGER NOT NULL, PRIMARY KEY(game,player));
--> statement-breakpoint
CREATE TABLE reports (id TEXT PRIMARY KEY, author TEXT NOT NULL, body TEXT NOT NULL, stamp INTEGER NOT NULL, done INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE config (id TEXT PRIMARY KEY, data TEXT NOT NULL, changed INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE limits (id TEXT PRIMARY KEY, hits INTEGER NOT NULL, untiltime INTEGER NOT NULL);
