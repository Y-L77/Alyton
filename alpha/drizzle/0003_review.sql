ALTER TABLE users ADD COLUMN premium INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE review_pass (
 player TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 game TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX review_pass_game ON review_pass(game);
--> statement-breakpoint
CREATE TABLE premium_events (
 id TEXT PRIMARY KEY, player TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 stamp INTEGER NOT NULL, enabled INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX premium_changes ON premium_events(player,stamp);
