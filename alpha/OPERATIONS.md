# Operator's manual

## Hosting

Deploy the source as an ES module Worker through ChatGPT Sites. The tracked manifest links the checkout to its Site with the D1 binding DB. Node scripts/build.mjs emits dist/server/index.js and dist/.openai/hosting.json. The publication helper packages these with the ordered SQL files from drizzle/ and validates source Git correspondence. Run npm test, node tests/browser.mjs, node tests/beta.mjs, node tests/multiplayer.mjs and npm run validate before publishing. Save a version, deploy to the existing audience and verify /api/health, login, clock and reconnection. Only revert to a version that understands every recorded move. An alpha Worker cannot read beta event rows. Pause matchmaking and deploy a forward fix once beta games exist. Migrations are independent and forward-only. Use an additive repair migration if a version already deployed.

Authentication comes from the hosting boundary. Never run the Worker behind a proxy that trusts client-supplied oai-* headers. The hosted service handles sign-in, sign-out, session renewal and account recovery. It presents an app-specific stable subject, mapped through a SHA-256 digest. The application stores no identity email or passwords. Visitors have a separate random 30-day HttpOnly cookie and can opt for guest mode while signed in. Use the actual production host over HTTPS. A private site still requires host access for any visitor. Guest mode does not bypass it.

The sole optional production variable is ADMIN_ACCOUNT, the exact users.id UUID of a verified owner account. First register the owner normally. Confirm the account in the private Sites database viewer, then set the variable in protected hosting settings and redeploy. Missing value disables all privileged endpoints. Do not use a mutable name as authorization. Open #admin to inspect activity, flagged reports, moderation, versioned matchmaking settings, exports and cleanup. Do not entrust an admin account to anyone else. Sign-in provider recovery remains external.

No secrets in source, commits, browser configuration or logs. Restrict Git and database access. Review worker logs and status during operations. API errors log the endpoint class and exception type, excluding bodies and credentials. /api/health probes the binding. Counts are operational diagnostics, not a monitoring SLA. Arrange external uptime alerts, abuse controls and backups before open enrollment.

## API

JSON, same origin. POST requires application/json and X-Alyton: 1. Input limit 96 KB. Errors use message with 4xx or 5xx. Reject stale revisions with 409 and refresh the authoritative record. Requests include cookies. All paths below follow /api/.

| Method and path | Contract |
| --- | --- |
| GET health, me | Binding check, identity and preferences |
| POST visitor, register | Toggle guest mode with guest boolean, or bind unique handle name to provider with terms=true and optional allow=true |
| POST profile, settings, consent, delete | Name, bio, JPEG/avatar and hidden, allowlisted preferences, explicit allow, or confirm current handle |
| GET shelf, stats | Own paged records and invitations with before timestamp, or public/own aggregates by optional name |
| POST friend, report | name and op accept/remove or request, or private text |
| POST create | mode bot/local/private/casual/rated, base and inc in seconds, color, observe, budget in ms, optional friend target, rated boolean for direct bot play and controls array such as ["180+2","300+0"] for queues |
| GET game | id and optional rev. Returns unchanged with server time or the current snapshot with up to 128 events. Applies expired clocks and queue pairing where relevant. |
| POST act | id, rev, op. Actions are join, cancel, move with integer m, resign, offer, accept, decline, agree locally, rematch. Use think for a server bot. Only unrated bot games can supply moves and untrusted diagnostics. |
| GET moves, standings | id and after (completed ply count), or offset for the public ladder |
| GET admin | Owner-only metrics, current configuration, reports |
| POST admin/find, probe | Search by handle or game ID, or test an engine budget without persisting a game |
| POST admin/reset, calibrate | Confirm a single player reset or change all four bot Elo values |
| POST admin/close, moderate, configure, export, prune | Resolve issue, moderate a handle, gate new matches, export eligible games or run cleanup |

Rows are parameterized. A game revision is changed by one conditional UPDATE. Both rating writes use the same atomic batch and an internal unique completion fence. Pairing consumes a compatible waiting ticket atomically. Server clocks persist remaining milliseconds and last action epoch. A poll is approximately 1.1 seconds for visible online play, slower in background tabs. Timeouts settle lazily. Refresh stale games to adjudicate. A waiting entry cannot be matched to a person after 20 seconds. A timeout converts on the next read of the ticket. Reopen an abandoned ticket from Games to resume. A private seat requires the unguessable link or specified target. Spectators require an enabled link. Both queue entrants must permit them. Human rematches are private and unrated.

## Owner runbook

1. Use the existing Site in signed-in mode. Choose **Admin** in the footer or visit [Operations](https://alyton.outgoingcargo65.chatgpt.site/#admin). A guest, unregistered user or non-owner cannot access owner endpoints. If the footer is missing, exit guest mode, verify the protected setting matches the existing internal player UUID and check that the version carrying the setting deployed. A name, email or GitHub login cannot grant admin rights.
2. Check current tables, completed games by opponent and rated status, terminations, time per move and the rating histogram. Average move times cover the new event table. Live includes unfinished and abandoned tables until adjudicated. Search by exact username or game UUID. A username also returns the last 100 rating changes. Only the latest 50 matching tables are shown.
3. Expand matchmaking and diagnostics. Run Alpha through Delta individually. A positive result is a single opening-board check. Try several rated games in a controlled beta before claiming capacity. If a search fails, pause rated creation, inspect Worker errors, and retry the turn after the 20-second lease expires. Never replace the bot with a client-submitted action. No score is assigned on a search error. Interrupted games can require operator intervention.
4. Moderation supports suspension, restoration and forced name/bio reset. Verify the handle before applying. Suspension blocks further access and can interrupt play. For a single reset enter the handle and type `RESET handle` with the actual handle. Empty the player's queue and finish any rated game first. This sets 1500 and zero current-period games, preserving old settlements and recording the reset. Changes to the provisional bot ratings require `CALIBRATE`. Changes do not rewrite earlier tables.
5. In **Data**, JSON or CSV downloads only eligible results. No file is generated for an empty selection. See [the format](DATABASE.md). Each response holds one segment of one game. For very large cohorts, the browser can hit memory or request-rate limits. Use the authenticated, same-origin owner export API with its returned next cursor and pacing for larger jobs. Do not export real data until the owner has established an appropriate permitted purpose. No study recruitment, formal human research or public research release is authorized by this interface.

## Database access and recovery

To inspect production directly, open the Site as owner in ChatGPT and request the Sites database overview for binding DB. Specify a table and a page, for example “Show the schema of game_moves and count the games on my private Alyton Site. Omit player data.” The connected database tools can inspect tables and page through rows. Pages return at most 25 rows and some fields can be truncated. Check truncation metadata. This is unsuitable for a full backup. A Sites account does not establish ownership of a separate Cloudflare console or a Wrangler API token.

Players can open Games, choose a completed table and use Export for a personal replay. The owner research download is neither a complete operational dump nor a restore image. Never import research CSV as production data.

Only if the hosting operator grants Cloudflare D1 credentials and supplies the database name, use the [official D1 export procedure](https://developers.cloudflare.com/d1/best-practices/import-export-data/) in an encrypted, private folder outside Git. The command is `npx wrangler d1 export <database_name> --remote --output=./alyton-private.sql`. The DB binding is not necessarily that database name. Schedule a quiet window, restrict access to the resulting file and test its restore on an isolated copy. Without that access, request the export or restore through the operator. Do not treat a paged table view as a complete dump.

Before inviting players, confirm managed backup availability and restore permissions with the hosting operator. Request a private full D1 snapshot or SQL export before schema changes and daily during active testing. Verify the snapshot includes all tables, indexes and migration state. Require encryption, owner-only access and a 30-day maximum rolling backup window subject to applicable obligations. Store no dumps, screenshots of private tables or deployment credentials in Git. No backup job is installed by this build.

Practice restoration into a separate restricted database. Check row counts, foreign keys, uniqueness of game/ply and game/player, exact replay of sampled games and rating sums. Reapply withdrawals, removals and moderation since the snapshot before allowing access. During an incident pause new matches and protect the original data. Restore only with explicit owner direction. Database restore and Site code rollback are separate operations.

## Retention and consent

The owner should review reports weekly and run the confirmed retention cleanup after reviewing backups. It removes expired counters, reports older than 90 days, stale tickets and invitations after one day, and guest-only records after 30 days. Account data and member histories persist until deletion. Players withdraw in Profile under Privacy & consent. To delete, cancel outstanding queues and invitations and finish online and rated games. Open Edit profile and type the exact handle under Delete account. Opponents retain shared results without the removed profile. Track and erase retained research copies separately. Past downloads cannot be recalled automatically.

## Release gates and scale

Keep the audience owner-only until explicit permission. Verify the private deployment, additive schema, owner dashboard, authenticated server search and two genuine hosted member sessions before inviting a wider audience. Obtain a privacy and terms review and confirm backup and restore access. Review provider logging, rate limits, fair-play abuse and clock latency. A valid move cannot prove an unassisted human chose it. Observe the first invite-only cohort before increasing access. One account can occupy one public queue or live rated game. No background matchmaker or forfeiture daemon is assumed.

Visible human games poll roughly every 1.1 seconds per player. Ten continuously visible human pairs therefore generate about 18 polls per second before actions. That is a traffic estimate, not a benchmark. Time limits, row reads, clock drift, Worker CPU, sequential database writes, network distance, storage and full-table dashboard aggregates need live measurements. Test with synthetic sessions at several concurrent loads, recording p95 action latency, failure rate, worker CPU and database usage. Establish a peak concurrency target only after those measurements. The heaviest engine has an eight-second wall-clock budget, which may exceed a hosted CPU allowance. See [Cloudflare D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and [Worker limits](https://developers.cloudflare.com/workers/platform/limits/). Verify the actual Sites allocation separately.
