CREATE TABLE season_changes (
 number INTEGER PRIMARY KEY, stamp INTEGER NOT NULL UNIQUE
);
--> statement-breakpoint
ALTER TABLE users ADD COLUMN founder INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE users ADD COLUMN chat_off INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE users ADD COLUMN silenced INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE match_chat (
 seq INTEGER PRIMARY KEY AUTOINCREMENT, game TEXT NOT NULL REFERENCES games(id) ON DELETE CASCADE,
 sender TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, stamp INTEGER NOT NULL, body TEXT NOT NULL
);
--> statement-breakpoint
CREATE INDEX chat_tail ON match_chat(game,seq);
--> statement-breakpoint
CREATE INDEX chat_expiry ON match_chat(stamp);
--> statement-breakpoint
ALTER TABLE reports ADD COLUMN reported TEXT;
--> statement-breakpoint
ALTER TABLE reports ADD COLUMN message_seq INTEGER;
--> statement-breakpoint
CREATE UNIQUE INDEX chat_report_once ON reports(author,message_seq);
