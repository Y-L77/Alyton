CREATE TABLE game_moves (
 game TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 ply INTEGER NOT NULL, actor TEXT NOT NULL, elapsed INTEGER NOT NULL,
 position_key TEXT NOT NULL, event TEXT NOT NULL,
 PRIMARY KEY(game,ply)
);
--> statement-breakpoint
CREATE INDEX move_counts ON game_moves(game,position_key);
--> statement-breakpoint
CREATE INDEX rating_series ON ratings(player,stamp);
--> statement-breakpoint
CREATE INDEX game_activity ON games(phase,updated);
--> statement-breakpoint
ALTER TABLE users ADD COLUMN terms INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE users ADD COLUMN reset_at INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE rating_resets (player TEXT NOT NULL, stamp INTEGER NOT NULL, previous INTEGER NOT NULL, games INTEGER NOT NULL, PRIMARY KEY(player,stamp));
