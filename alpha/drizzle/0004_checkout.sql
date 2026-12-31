CREATE TABLE premium_orders (
 session TEXT PRIMARY KEY,
 player TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 price TEXT NOT NULL,
 amount INTEGER NOT NULL,
 currency TEXT NOT NULL,
 url TEXT NOT NULL,
 expires INTEGER NOT NULL,
 paid INTEGER NOT NULL DEFAULT 0,
 marker TEXT UNIQUE
);
--> statement-breakpoint
CREATE INDEX premium_pending ON premium_orders(player,price,paid,expires);
