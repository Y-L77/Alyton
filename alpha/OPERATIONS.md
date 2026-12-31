# Operator's manual

## Hosting

Deploy the source as an ES module Worker through ChatGPT Sites. The tracked manifest links the checkout to its Site with the D1 binding DB. Node scripts/build.mjs emits dist/server/index.js and dist/.openai/hosting.json. The publication helper packages these with the ordered SQL files from drizzle/ and validates source Git correspondence. Run npm test, node tests/beta.mjs, npm run test:browser and npm run validate before publishing. Save a version, deploy to the existing audience and verify /api/health, login, clock and reconnection. Only revert to a version that understands every recorded move. An alpha Worker cannot read beta event rows. Pause matchmaking and deploy a forward fix once beta games exist. Migrations are independent and forward-only. Use an additive repair migration if a version already deployed.

Authentication comes from the hosting boundary. Never run the Worker behind a proxy that trusts client-supplied oai-* headers. The hosted service handles sign-in, sign-out, session renewal and account recovery. It presents an app-specific stable subject, mapped through a SHA-256 digest. The application stores no identity email or passwords. Visitors have a separate random 30-day HttpOnly cookie and can opt for guest mode while signed in. Use the actual production host over HTTPS. A private site still requires host access for any visitor. Guest mode does not bypass it.

The optional owner variable is ADMIN_ACCOUNT, the exact users.id UUID of a verified owner account. First register the owner normally. Confirm the account in the private Sites database viewer, then set the variable in protected hosting settings and redeploy. Missing value disables all privileged endpoints. Do not use a mutable name as authorization. Open #admin to inspect activity, flagged reports, moderation, versioned matchmaking settings, exports and cleanup. Do not entrust an admin account to anyone else. Sign-in provider recovery remains external.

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
| POST chat | Send plain text to a live human opponent, change the chat preference, or report an opponent message by sequence. GET game with chat equal to the last sequence returns up to 40 newer messages to eligible seats. |
| POST admin/season, founders | Typed confirmation for a season checkpoint or a permanent founding cohort award |
| POST act | id, rev, op. Actions are join, cancel, move with integer m, resign, offer, accept, decline, agree locally, rematch. Use think for a server bot. Only unrated bot games can supply moves and untrusted diagnostics. |
| GET moves, standings | id and after (completed ply count), or offset for the public ladder |
| GET admin | Owner-only metrics, current configuration, reports |
| POST admin/find, probe | Search by handle or game ID, or test an engine budget without persisting a game |
| POST admin/reset, calibrate | Confirm a single player reset or change any ladder target for future games |
| POST admin/close, moderate, configure, export, prune | Resolve issue, moderate a handle, gate new matches, export eligible games or run cleanup |

Rows are parameterized. A game revision is changed by one conditional UPDATE. Both rating writes use the same atomic batch and an internal unique completion fence. Pairing consumes a compatible waiting ticket atomically. Server clocks persist remaining milliseconds and last action epoch. A poll is approximately 1.1 seconds for visible online play, slower in background tabs. Timeouts settle lazily. Refresh stale games to adjudicate. A waiting entry cannot be matched to a person after 20 seconds. A timeout converts on the next read of the ticket. Reopen an abandoned ticket from Games to resume. A private seat requires the unguessable link or specified target. Spectators require an enabled link. Both queue entrants must permit them. Human rematches are private and unrated.

## Owner runbook

1. Use the existing Site in signed-in mode. Choose **Admin** in the footer or visit [Operations](https://alyton.outgoingcargo65.chatgpt.site/#admin). A guest, unregistered user or non-owner cannot access owner endpoints. If the footer is missing, exit guest mode, verify the protected setting matches the existing internal player UUID and check that the version carrying the setting deployed. A name, email or GitHub login cannot grant admin rights.
2. Check current tables, completed games by opponent and rated status, terminations, time per move and the rating histogram. Average move times cover the new event table. Live includes unfinished and abandoned tables until adjudicated. Search by exact username or game UUID. A username also returns the last 100 rating changes. Only the latest 50 matching tables are shown.
3. Expand matchmaking and diagnostics. Probe each active ladder profile, especially Gamma-4. Delta is an optional practice diagnostic. A positive result is a single opening-board check. Try several rated games in a controlled beta before claiming capacity. If a search fails, pause rated creation, inspect Worker errors, and retry the turn after the 20-second lease expires. Never replace the bot with a client-submitted action. No score is assigned on a search error. Interrupted games can require operator intervention.
4. Moderation supports suspension, restoration and forced name/bio reset. Verify the handle before applying. Suspension blocks further access and can interrupt play. For a single reset enter the handle and type `RESET handle` with the actual handle. Empty the player's queue and finish any rated game first. This sets 400 and zero current-period games, preserving old settlements and recording the reset. Changes to the provisional bot ratings require `CALIBRATE`. Changes do not rewrite earlier tables.
5. In **Data**, JSON or CSV downloads only eligible results. No file is generated for an empty selection. See [the format](DATABASE.md). Each response holds one segment of one game. For very large cohorts, the browser can hit memory or request-rate limits. Use the authenticated, same-origin owner export API with its returned next cursor and pacing for larger jobs. Do not export real data until the owner has established an appropriate permitted purpose. No study recruitment, formal human research or public research release is authorized by this interface.

## Players and Premium

Sign in with the verified owner account at [Admin](https://alyton.outgoingcargo65.chatgpt.site/#admin). Search by handle under **Players & Premium**. The list includes registered players who have no current rated games or hide their profile. Search is case-insensitive and returns up to 12 matches. Check the exact username and choose **Give Premium** or **Remove Premium**, then confirm. The same controls work for your own account. Closing the confirmation leaves the account unchanged. The affected player can refresh their profile or Games. Membership is independent of research participation, rank and founder status. Purchases are disabled.

Use the directory to see current ratings. Ranks requires a visible, unsuspended member with a current rated result. After a single-player reset the profile shows 400, the player leaves Ranks until their next rated game, and past ratings stay in old games. Do not start a new season to change individual ratings.

The server verifies ownership and a key tied to the listed account. A stale selection requires a new search. Review grants only apply to finished games the player can already access. GET /api/review reads the current window, POST /api/review claims a game, and GET /api/review-worker.js checks access again. Never use a production account to test a grant or spend a free review without authorization. Reproduce the flow with tests/membership-browser.mjs against the in-memory adapter.

## Database access and recovery

To inspect production directly, open the Site as owner in ChatGPT and request the Sites database overview for binding DB. Specify a table and a page, for example “Show the schema of game_moves and count the games on my private Alyton Site. Omit player data.” The connected database tools can inspect tables and page through rows. Pages return at most 25 rows and some fields can be truncated. Check truncation metadata. This is unsuitable for a full backup. A Sites account does not establish ownership of a separate Cloudflare console or a Wrangler API token.

Players can open Games, choose a completed table and use Export for a personal replay. The owner research download is neither a complete operational dump nor a restore image. Never import research CSV as production data.

Only if the hosting operator grants Cloudflare D1 credentials and supplies the database name, use the [official D1 export procedure](https://developers.cloudflare.com/d1/best-practices/import-export-data/) in an encrypted, private folder outside Git. The command is `npx wrangler d1 export <database_name> --remote --output=./alyton-private.sql`. The DB binding is not necessarily that database name. Schedule a quiet window, restrict access to the resulting file and test its restore on an isolated copy. Without that access, request the export or restore through the operator. Do not treat a paged table view as a complete dump.

Before inviting players, confirm managed backup availability and restore permissions with the hosting operator. Request a private full D1 snapshot or SQL export before schema changes and daily during active testing. Verify the snapshot includes all tables, indexes and migration state. Require encryption, owner-only access and a 30-day maximum rolling backup window subject to applicable obligations. Store no dumps, screenshots of private tables or deployment credentials in Git. No backup job is installed by this build.

Practice restoration into a separate restricted database. Check row counts, foreign keys, uniqueness of game/ply and game/player, exact replay of sampled games and rating sums. Reapply withdrawals, removals and moderation since the snapshot before allowing access. During an incident pause new matches and protect the original data. Restore only with explicit owner direction. Database restore and Site code rollback are separate operations.

## Retention and consent

The owner should review reports weekly and run the confirmed retention cleanup after reviewing backups. It removes expired chat, counters, reports older than 90 days, stale tickets and invitations after one day, and guest-only records after 30 days. Account data and member histories persist until deletion. Players withdraw in Profile under Privacy & consent. To delete, cancel outstanding queues and invitations and finish online and rated games. Open Edit profile and type the exact handle under Delete account. Opponents retain shared results without the removed profile. Track and erase retained research copies separately. Past downloads cannot be recalled automatically.

## Release gates and scale

Keep the existing public audience for updates. Verify the exact build and migration before publishing. Before promotion, verify a recovery point and inspect pending games, queues and the active configuration. Allow existing v0.5 games to finish if possible. Immediately after an approved promotion, check health, the migration, owner dashboard, server probes, two real member sessions, a spectator denial, the 20-second fallback, chat and a completed review. Check consent and hidden profiles before inviting players. A legal move cannot establish unassisted play. Do not promise a concurrency level.

Visible human games poll roughly every 1.1 seconds per player. Ten continuously visible human pairs therefore generate about 18 polls per second before actions. That is a traffic estimate, not a benchmark. Time limits, row reads, clock drift, Worker CPU, sequential database writes, network distance, storage and full-table dashboard aggregates need live measurements. Test with synthetic sessions at several concurrent loads, recording p95 action latency, failure rate, worker CPU and database usage. Establish a peak concurrency target only after those measurements. The heaviest engine has an eight-second wall-clock budget, which may exceed a hosted CPU allowance. See [Cloudflare D1 limits](https://developers.cloudflare.com/d1/platform/limits/) and [Worker limits](https://developers.cloudflare.com/workers/platform/limits/). Verify the actual Sites allocation separately.

## Season Zero controls

1. Open the owner dashboard. Expand **Matchmaking & server diagnostics**. Configure a 5–90 second wait and an Elo gap of 0–4000. Zero gap means unrestricted matching. The initial wait is 20 seconds. Each ticket retains its settings. Both tickets must accept the rating difference. Polling advances matchmaking and timeout handling. A closed tab cannot drive the fallback. The online gate prevents new queues. The rated gate also blocks new direct rated games. Existing games still require an authorized move or clock read.
2. Expand **Moderation & ratings**. Confirm the exact handle before muting or restoring chat. The inbox receives only messages a participant reports. Keep report text private and close reviewed cases. Run retention cleanup regularly, preferably daily. The chat read window is 24 hours, the report window 90 days. Neither is a scheduled physical deletion guarantee.
3. Change provisional targets with CALIBRATE. Review all displayed values before submitting. Keep targets ordered for a predictable ladder. Search settings live in shared/bots.js and engine/policy.js. For behavior changes, increment policyVersion, retain legacy profile IDs, run the synthetic checks, and save a compatible release. A target adjustment does not change the engine strength or past game snapshots.
4. Under **Season & founding players**, select a past registration cutoff in the owner's local time. AWARD grants permanent status to members registered by that instant. There is no automatic award. Check the cutoff first. Repeating it leaves existing awards untouched.
5. Start a new season only as a deliberate administrative action. Pause new matches and rated play. Drain queues and finish rated games. Check the recovery point. Enter START followed by the next number, for example START 1. This checkpoints all registered accounts and resets their current Elo to 400 and period count to zero. Verify the archive, sample profiles, leaderboard, configuration and gates before reopening play. Publishing 0.6 by itself never runs that operation.
6. To analyze bot performance, compare outcomes split by botId, policy, control, rating and color. Inspect engine source, elapsed time, depth, selected search plan and fallback share. Measure repeat pairs separately. Never include match chat or moderation records. The JSON export is preferred for nested events. A CSV row holds at most 128 moves. Group segments by game and order by offset.

Keep prior application versions for diagnosis. Once a variant game exists, an older Worker may interpret its budget as a different opponent. Pause creation and fix forward with a version that understands the new IDs. Do not drop tables or roll back the D1 ledger to repair UI regressions.

## Premium checkout and video links

The homepage links to [Killing Stockfish with Mathematics](https://www.youtube.com/watch?v=t1BWFbWLqA4). Set RULES_VIDEO_ID to the eleven-character YouTube ID after uploading the guide. Anyone with access to the rules page can then follow that unlisted link.

Checkout is disabled by default. Apply the additive 0004 migration with the Worker. Use a separate test environment and Stripe sandbox first.

1. Create one Alyton Premium product with a positive one-time CAD price. Set STRIPE_PRICE_ID to the Price ID. The price and currency appear at hosted checkout.
2. Use a server-only Stripe secret key in STRIPE_SECRET_KEY. Create a signed snapshot event destination at the canonical HTTPS host plus /api/stripe/webhook for checkout.session.completed. Save that endpoint's signing secret as STRIPE_WEBHOOK_SECRET. Use protected hosting settings and keep keys out of source and logs.
3. Check a registered test player's purchase, cancellation, retries and review access. Test from the actual host to verify Stripe can reach the webhook without sign-in. A redirect never grants access. The server checks the signed receipt against the stored order. Run node tests/release.mjs after building for the offline checks.
4. Activate the merchant account, decide pricing, support and refund terms, and repeat configuration with live credentials only when ready. Never combine test and live settings. Monitor failed deliveries. For a refund or chargeback, process the transaction in Stripe and revoke access separately in the owner directory. Revoking a badge does not refund the purchase.

No subscription, automatic refund reversal or domain purchase is included. Existing accounts keep their rating. A new member starts at 400. Players must complete a rated game and leave their profile visible to appear in Ranks.
