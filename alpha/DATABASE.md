# D1 operations and record format · v0.6.1

Keep the existing DB binding. Keep migrations 0000 through 0002 intact and apply drizzle/0003_review.sql once for v0.6.1. A fresh development database applies all four in filename order. Use a synthetic database for tests. Do not point local tools at production.

The upgrade contains no data updates, table rebuilds, identity changes or rating resets. The old SQL default of 1500 remains for compatibility. Both application insert paths explicitly supply 400. Never bulk insert members relying on the old default.

## Review access

- `users.premium` defaults to 0. The owner can grant or revoke it. Visible profiles include a boolean badge. The membership directory is owner-only.
- `premium_events` records one change per confirmed transition with event ID, player, server timestamp and new state. Its insert and the membership update share a D1 batch.
- `review_pass` stores at most one game ID and expiry per player. Time is measured in server milliseconds. A conditional upsert arbitrates concurrent claims and permits replacement only after expiry. Expired rows confer no access and the next claim overwrites them. Premium bypasses this check without changing the original window.
- Both new tables cascade on player deletion. Deleting a game clears its linked passes. Neither table contributes fields to research exports. Analysis rows stay in tab memory. Review output never changes rated results.
- For recovery, retain the new tables when rolling back code. Older builds predate these controls and would allow unlimited review access. Verify membership state, account removals and current passes before reopening a restored service.

## Identity and provenance

| Record | Meaning |
| --- | --- |
| users.id | Permanent random Alyton player key. A future login provider must link to this key after proof of both identities. Never match by email or name. |
| users.principal | Unique Site-scoped digest of the verified member subject or a separate guest secret. Keep this field out of player payloads, analysis files and logs. |
| users.name | Public, changeable and case-insensitively unique. Hidden profiles stay out of the leaderboard. |
| users.terms, consent | Unix milliseconds of acceptance or current optional permission. Zero means no stored acceptance for that field, including historical accounts without a terms event. |
| games | One ticket or table. id is stable. A claimed secondary ticket redirects to the table via target. Only the primary has phase live or done. |
| games.white, black | Actual sides for a joined human game. In a bot game white always holds the human ID and black is null. Read state.black for a human playing Black. Local pass-and-play has one organizer. |
| games.state | Current packed board, reserves, castling rights, ply, turn, clock, last turn timestamps, draw offer, rule ID, settings, seat snapshots and aggregate counters. New records retain only the initial position key and an empty legacy event list here. |
| game_moves | One server-validated event per (game, ply). Contains actor, elapsed milliseconds, resulting full repetition key and event JSON. Cascades when a solo game is removed. |
| ratings | One immutable (game, player) settlement with stamp, old Elo and signed delta. Postgame Elo equals their sum. Bot Elo stays fixed in the seat snapshot. |
| rating_resets | Old Elo and game count by player and timestamp. users.reset_at marks the current leaderboard period. The historical rating series survives a reset. |
| config | Current settings under active plus prior saved settings under unique keys. Initial defaults live in shared/bots.js. Changes apply to future assignments. |
| users.founder | Permanent award timestamp or 0. A past registration cutoff and owner confirmation are required. |
| users.chat_off, silenced | User preference and separate moderation restriction. Both default to 0. |
| season_changes | Unique season number and timestamp. No rows means Season Zero. A successful season change checkpoints all members into rating_resets in the same batch. |
| match_chat | Global sequence, game and sender foreign keys, server timestamp and plain text. Cascading deletion for sender or game. Indexes on game/sequence and expiration timestamp. |
| reports.reported, message_seq | Nullable for older reports. A unique author/sequence pair prevents duplicate message reports. The message itself is copied server-side so later chat expiry cannot erase the report. |
| friends, reports, limits | Private requests, operator inbox and expiring counters respectively. |

Seat snapshots are in board order. Names and pre-game ratings are retained in the internal record. Deletion removes the snapshots from shared tables and suppresses observer and research access. Use ratings for historical human changes. Existing games may lack snapshots, a separate start time or complete diagnostics. Never infer historical Elo from a current profile.

## Reconstructing a game

1. Select the game and parse state. Start at `initial(state.rule)` using the corresponding revision of shared/rules.js. All competitive games start at that rule's standard board. state.started records the first clock start on beta tables. games.created may include a queue wait. games.updated is the terminal timestamp for a finished game.
2. Keep the frozen legacy state.events prefix. Append `SELECT event FROM game_moves WHERE game=? ORDER BY ply` in increasing pages. The first beta ply after a legacy prefix is its length plus one. Each event.m is 81 × from + to, with a1 equal to zero. Decode with the versioned shared rules. The checkmate and stalemate checks precede repetition.
3. Use replay to reconstruct the board, each side's supply graph, reserves, castling rights, Golden Knight, captures, promotions and swaps. Compare the full resulting key at each new ply, then compare the final packed position and ply. A draw agreement, flag or resignation can terminate outside the move list. Trust games.result and state.reason for those endings.
4. The move event includes elapsed, remaining clocks after increment, capture kind, jump, swap, optional castle, promotion, check and supply counts. Elapsed includes transit time between server timestamps for human actions. It cannot separate thinking, lag and inactivity. Rated engine turns use the server computation interval. The interval before the bot request arrives is excluded. A failed computation cannot award a win by client assertion.
5. Bot engine.source distinguishes server and client diagnostics. Treat missing provenance as unknown. Only server output is authoritative. Alpha samples legal moves and has no depth or static evaluation. The other bots store available depth, score, nodes, time and budget. Reconstruct actual moves from the actions. Timed searches need not repeat the same line.

The current position and the move append share one D1 batch. A conditional revision advance writes a fresh nonce. All effects including rating history and user totals require that nonce. The (game, player) and (game, ply) keys provide independent uniqueness. Occurrences are counted with the (game, position_key) index plus the frozen prefix. Clients fetch older pages of 128 events only as needed. This removes the growing single-row record. Full browser replay still needs linear memory and the current replay helper can use quadratic work. Rated search reads the prior keys in pages of 2,048. Extreme lengths remain subject to resource limits.

## Research boundary

Operational game records and eligible research records have different uses. The latter require an eligible game flag, completion within 90 days, and every human's current permission dating from no later than ticket creation. Local and guest play are excluded. Withdrawal sets affected game flags to zero. Opting back in cannot requalify them. The private owner endpoint checks eligibility on each page.

The version 2 export contains one record per game segment, at most 128 events each. Group by pseudonymous game key and order by offset. first is the human for bot games and White for human games. humanBlack specifies the bot orientation. An export's participant aliases do not carry over to the next download. CSV encodes nested data as quoted JSON. Absolute move timestamps, user IDs, names, sign-in data and profile information are excluded. Exact games and ratings can remain identifying. Restrict all copies. Eligibility alone does not authorize a study.

## Season fields and compatibility

New competitive state includes season, the waiting ticket’s wait and spread when applicable, seat snapshots, fallback status and a ratingPolicy at settlement with k, prior24h and floor. A bot game includes botId, botRating, engine, budget, policy, spec and configuration revision. A profile's numeric target in spec is the value at assignment. It remains fixed during play. Older games without an ID use the original 250, 1000, 3500 or 8000 ms keys. Never infer historical bot Elo by looking up the current calibration.

The move actor key for new automated turns is bot followed by the permanent ID. Engine diagnostics distinguish server from client and record the move policy where available. Random decisions need no search depth. Recorded actions are sufficient for replay even for random choices. Re-running a stochastic search does not reproduce its draw.

Research format alyton-research/2 adds optional season, botId, policy, spec, ratingPolicy and fallback fields. The configuration contains public engine settings only. Match chat, reports, chat preferences, founder timestamps and review output never enter the exporter. Expired chat stops appearing at 24 hours. Writes remove up to 100 expired rows and operator cleanup clears any backlog. The report inbox excludes items older than 90 days. Cleanup removes those rows. Deletion removes the sender's chat and reports involving that member, plus the existing identity cleanup. Other participants’ records remain subject to normal retention.
