# Operator's manual

## Hosting

Deploy the source as an ES module Worker through ChatGPT Sites. The tracked manifest links the checkout to its Site with the D1 binding DB. Node scripts/build.mjs emits dist/server/index.js and dist/.openai/hosting.json. The publication helper packages these with the ordered SQL files from drizzle/ and validates source Git correspondence. Run npm test, node tests/browser.mjs and npm run validate before publishing. Save a version, deploy to the existing audience and verify /api/health, login, clock and reconnection. Revert to a known-good Site version for a code rollback. Migrations are independent and forward-only. Use an additive repair migration if a version already deployed.

Authentication comes from the hosting boundary. Never run the Worker behind a proxy that trusts client-supplied oai-* headers. The hosted service handles sign-in, sign-out, session renewal and account recovery. It presents an app-specific stable subject, mapped through a SHA-256 digest. The application stores no identity email or passwords. Visitors have a separate random 30-day HttpOnly cookie and can opt for guest mode while signed in. Use the actual production host over HTTPS. A private site still requires host access for any visitor. Guest mode does not bypass it.

The sole optional production variable is ADMIN_ACCOUNT, the exact users.id UUID of a verified owner account. First register the owner normally. Confirm the account in the private D1 console, then set the variable in protected hosting settings and redeploy. Missing value disables all privileged endpoints. Do not use a mutable name as authorization. Open #admin to inspect activity, flagged reports, moderation, versioned matchmaking settings, exports and cleanup. Do not entrust an admin account to anyone else. Sign-in provider recovery remains external.

No secrets in source, commits, browser configuration or logs. Restrict Git and D1 console access. Review worker logs and status during operations. API errors log the endpoint class and exception type, excluding bodies and credentials. /api/health probes the binding. Counts are operational diagnostics, not a monitoring SLA. Arrange external uptime alerts, abuse controls and backups before open enrollment.

## API

JSON, same origin. POST requires application/json and X-Alyton: 1. Input limit 96 KB. Errors use message with 4xx or 5xx. Reject stale revisions with 409 and refresh the authoritative record. Requests include cookies. All paths below follow /api/.

| Method and path | Contract |
| --- | --- |
| GET health, me | Binding check, identity and preferences |
| POST visitor, register | Toggle guest mode with guest boolean, or bind unique handle name to provider |
| POST profile, settings, consent, delete | Name, bio, JPEG/avatar and hidden, allowlisted preferences, explicit allow, or confirm current handle |
| GET shelf, stats | Own paged records and invitations with before timestamp, or public/own aggregates by optional name |
| POST friend, report | name and op accept/remove or request, or private text |
| POST create | mode bot/local/private/casual/rated, base and inc in seconds, color, observe, budget in ms and optional friend target |
| GET game | id and optional rev. Returns unchanged with server time or a complete snapshot. Applies expired clocks and queue pairing where relevant. |
| POST act | id, rev, op. Actions are join, cancel, move with integer m, resign, offer, accept, decline, agree locally, rematch. Optional bot diagnostics are client-reported only. |
| GET admin | Owner-only health and reports |
| POST admin/close, moderate, configure, export, prune | Resolve issue, moderate a handle, gate new matches, export eligible games or run cleanup |

Rows are parameterized. A game revision is changed by one conditional UPDATE. Both rating writes use the same atomic batch and an internal unique completion fence. Pairing consumes a compatible waiting ticket atomically. Server clocks persist remaining milliseconds and last action epoch. A poll is approximately 1.1 seconds for visible online play, slower in background tabs. Timeouts settle lazily. Refresh stale games to adjudicate. The waiting pool heartbeat excludes absent opponents after 30 seconds. A private seat requires the unguessable link or specified target. Spectators require an enabled link. Both queue entrants must permit them. Online rematches are casual.

## Storage and research

Users hold profiles, settings and consent epochs. Games hold seat IDs, timestamps, phase, revision and JSON with state, exact keys, move events and remaining time. Friends, reports, config, ratings and limits are separate tables. See 0000_alpha.sql. Elo starts at 1500, K = 32, expectation 1/(1+10^((opponent−self)/400)), zero-sum rounded changes. Provisional for fewer than ten rated games. No cross-game interpretation. Profile summaries cover the last 100 nonlocal completions. Game history includes local play. Clocks in charts use minutes plus increment.

Ordinary records support recovery, stats and replay. Optional study use requires prior consent from all human accounts and excludes guests, local hotseat and incomplete games. Consent defaults off. Withdrawal permanently clears eligibility of previous records. Admin export returns up to 100 recent eligible games within 90 days. Each export salts player hashes anew. Move sequences remain potentially identifying. Store exports privately, remove them after 90 days and respond to withdrawals or deletion requests. Manual copies require manual erasure. No private data belongs in a public asset.

The alyton-research/1 envelope includes start, version, mode, pseudonyms, human color in bot play, clock, events, score, reason, plies and peak repetition. Each event includes encoded action, label, jump, swap, cap (captured type), gain/loss (own true connectivity), cut (opposing loss), live/total, tired (reserve count), check and elapsed milliseconds. Replay yields per-square reserve deltas. Optional engine fields are version, budget, nodes, ms, depth and score, as reported by the browser. Do not treat them as trusted research measurements. Independent simulation output is versioned separately.

Account deletion removes profile, friendships, reports, individual ratings and local/solo games. Shared records retain opaque IDs for opponents and lose observation/export access. Run admin cleanup routinely for expired counters, 90-day reports, 24-hour waiting/closed tickets, inactive guest records after 30 days and unused guest accounts. No automatic retention job is installed. Member histories persist until deletion. Bound storage and build a scheduled operator workflow before growing the audience.

## Limits before wider use

No load test or anti-cheating system. Rating integrity depends on trustworthy play. Polling and network delay matter for short clocks. Per-game JSON grows with play and has a physical D1 row limit, despite no artificial move limit in the rules. Move events should be chunked before long-running tournaments. Timed Aster runs on the player's device. Full human fairness, strength, independent security review and cross-region latency are untested. Registration does not migrate guest games. The provider controls actual sign-in and recovery. New matches honor operator settings. Already created games retain their configuration.
