# D1 operations and record format · v0.5 beta

The production binding stays `DB`. The existing `0000_alpha.sql` is immutable. Apply `0001_beta.sql` once through Sites with the source archive. It adds two defaulted user columns, two tables and indexes. It contains no user mutations or seed data. A new development database runs both in name order. Never run the test server against a production copy.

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
