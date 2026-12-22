# Review and Premium verification · 22 December 2026

The [v0.6.1 report](REVIEW_UPDATE.md) supersedes the earlier chart interactions. Run `npm test` for server checks and `npm run test:browser` for all four browser suites, including membership changes in isolated sessions. The notes below describe the earlier releases as tested at the time.

# Season Zero verification · 21 December 2026

The release candidate was exercised locally with Node 22.14, SQLite, a bundled Worker, Chrome and synthetic credentials. All current suites below passed. No test used production accounts, production chat or research records.

| Command from alpha | Result |
| --- | --- |
| npm test | Build, rules, API, engine and Season Zero integration tests passed. Opening perft 32 / 988 / 32,027. |
| node tests/rules.mjs ../../prototypes/golden-knight-v04/reference.cjs | Reference comparison, seed 745821. All 8,782 states matched, including 855 jumps, 881 swaps, 377 captures and 3,797 states with fatigue. |
| node tests/beta.mjs | Real 20-second fallback, concurrent queue attempts, multi-clock matching, stale actions, server-only rated moves, duplicate settlement prevention, consent and deletion passed. The 312-ply game used 312 move rows. Replayed end key matched. |
| node tests/season.mjs | Populated v0.5 schema upgrade, settings, two-sided spread, human priority, custom deadline, profile snapshot, rated Delta rejection, legacy lookup, spectator and outsider denial, escaped input, mute and send controls, report ownership, TTL, rating floor, repeated games, founder award, checkpoint and restricted search passed. |
| npm run test:browser | Three Chromium suites. Navigation, board controls, rollback, supply, annotations, clocks, isolated members, queue, reconnection, cancellation, admin restriction, profile and leaderboard passed. The new suite covers the Discord destination, four direct bots, Delta, escaped chat, report, mute, disable, reload, completed-only review, v0.5-shaped history, quick/deep workers, replay, scrubbing, alternative highlighting when offered, pause, resume and cache. |
| node scripts/season-probe.mjs | All 15 eligible profiles returned a server decision in the test adapter. No games were created. |
| npm run validate | Packaged ES module exposes default.fetch. |
| node scripts/season-lab.mjs 12 3 and node scripts/review-lab.mjs | See [measurements](tests/season-sample.json) and [interpretation](SEASON_ZERO.md). |

An early browser test used the lower player's name to infer color. Both players see their own name there. That caused a timeout when the first session was Black. The two suites now read the color label. Subsequent runs passed. The chat preference test also originally expected an empty list when chat was disabled. That response intentionally omits the field.

Two repeated four-ply reviews took 360–623 ms for quick and 4,561–5,059 ms for deep in the desktop viewport. At 360 CSS pixels those ranges were 215–356 ms and 4,706–5,089 ms. These are click-to-completion samples, including an intentional pause and resume in deep mode. The touch viewport used the same computer. They do not measure phone CPU speed.

This does not verify real Sites identity exchange, the pending live migration, actual managed CPU limits, live cross-account messaging, hosted concurrency or a physical phone. The user-facing preview could not open through the desktop handoff. Local Chrome still rendered and tested the built application.

---

## Historical v0.5 multiplayer beta candidate · 21 December 2026

All results below refer to the local Worker build with SQLite and simulated identities. No production player records were used for tests.

| Command | Observed result |
| --- | --- |
| npm test | Build, v0.5 and legacy rules, engine smoke checks and API suite passed. Opening perft remained 32, 988 and 32,027. |
| node tests/browser.mjs | Navigation, rules, credits, mouse and touch drag, annotations, supply, material, replay, reconciliation and guest bot choices passed in Chrome. |
| node tests/beta.mjs | Real 20-second queue deadline, nearest-rated fallback, shared clocks, cancellation, simultaneous claims, forged actions, rating settlement, withdrawal, deletion, resets and calibration passed. A seeded 312-ply legal game replayed through paged events with the same final key. |
| node tests/multiplayer.mjs | Two independent Chrome contexts at 1366 × 920 and 390 × 844 registered, queued, played and refreshed, checked ratings and navigation, played a rated Alpha game and verified the owner UI. |

The beta API test used the same server build for all four profiles. In a single local initial position Gamma completed depth 4 at 6,701 nodes and Delta completed depth 5 at 101,904 nodes. Timing and node counts are machine-dependent. A single opening search cannot calibrate Elo or measure hosting capacity.

The desktop session disconnected before Sites packaging. The material display helper was reconstructed against the tested interface. [Private GitHub Actions run 50748671494](https://github.com/Y-L77/Alyton/actions/runs/50748671494) passed on the full committed application tree at `ef99525` on Ubuntu with Node 22.14.0 and Chrome. This included the reconstructed helper, Worker artifact validation, both browser suites, and a comparison of 8,782 legacy positions against the preserved v0.4 reference (seed 745821). The legacy reference cannot validate castling, which has its own v0.5 tests. Synthetic moves and the server test identities exercised the application, without using production identities or data. No hosted migration, live concurrency, remote CPU budget, abuse resistance, backup recovery or ethics review is certified by these tests.

### Storage sample

The beta suite measured a sum of 108,332 bytes for event JSON, position key, actor and game ID in 312 local non-capturing plies. That is about 347 bytes per ply. At that rate 10,000 games of 100 plies would store about 347 MB of those fields alone. This is an illustration of scale. It excludes numeric columns, indexes, table overhead, snapshots, users, legacy records and bot diagnostics. Measure actual database growth before estimating the number of games a hosted allocation will sustain.

---

# Golden Knight v0.5 • 18 December 2026

The shared rules, local Worker API, both engines and Chrome journeys passed. The opening counts remain 32, 988 and 32,027 through depth three. The 8,782-state comparison below was rerun against the v0.4 compatibility path. It provides no independent evaluation of castling.

Castling tests cover both wings for both sides, all intervening squares including gold blockers, current check, transit and destination safety, inactive and reserve attackers, rook loss and replacement, moving a king or rook home again, check notation, serialization and repetition keys. New tables accept the move when eligible. The same action is rejected in a persisted v0.4 table.

To reproduce a change in supply, play the following from the v0.5 starting position.

    g2g3 d8d7 h1g2 c9e7 g1h3 b9a7 f1e3 d9d8 e1g1 e9c9

The last two actions are O-O and O-O-O. Black's a8 pawn loses supply and receives reserve when the rook leaves a9. The browser test checks the position after a reload, a board flip, the second castle and transition to analysis. It checks v0.4 and v0.5 imports of the same opening before the castles.

At 1420 and 390 CSS pixels, Chrome rendered 44 unique initial links. Selecting a1 kept that count and highlighted a path at least three times as wide as the other strokes. Switching network modes and completing all ten lessons passed. The browser checks used local test identities. Hosted sign-in was not exercised by these tests.

# Alpha verification • 2026-12-18T00:39:31-05:00

A clean local Worker build exported fetch and packaged ten allowlisted web resources. No private papers, user databases, benchmark screenshots or credentials enter this asset map. Review the build file before adding resources. This is an engineering record, not a security audit.

- Opening sequence counts 32, 988 and 32,027. Direct tests include fatigue order, swaps, protected gold, restricted queen, retreat, promotion, checkmate, stalemate, serialization and automatic threefold.
- Independent differential comparison to the owner's supplied 0.4 engine. 80 seeded paths, at most 110 plies each. 8,782 matched states, 106 checks, 855 jumps, 881 swaps, 377 captures and 3,797 positions containing reserve. The policy deliberately preferred available swaps. It compares exact actions, piece arrays, side-specific checks, terminal decisions, supply, reserve and gold. It estimates no natural frequencies.
- Tests of the local SQLite adapter exercised separate identities, uniqueness, privacy, friend acceptance, invitations, forged moves, stale revisions, server timeout and increment, statistics, Elo and repeated settlement, targeted access, guest exclusion, opt-in and withdrawal, reporting, moderation, version controls and deletion.
- Chrome in independent desktop and phone contexts, with a third spectator context. Registration through local test identity, sign-out and return, profile edit and refresh, theme persistence, invitation, reconnection after reload, threefold completion, saved result, analysis and branch, nine interactive lessons, credits, notebook diagram, bot reply, pass-and-play, rated match, spectator view, friends, guest switch and research choice passed. Desktop 1420 × 924, phone 390 × 844 and additional 768/844-wide contexts. Hosted login and real devices need separate checks.
- Both engines preserved the root, selected a legal move at 900 visits, handled an already-drawn root and found the rook mate in the test. Two offline 250-visit smoke runs ended by threefold at 12 and 7 plies. Too few games to estimate strength. Repetition remains worth studying.

A pawn attack lookup error surfaced during perft and was corrected before differential testing. Early browser tests also selected hidden actions and assumed a default mode despite preserved choices. The selectors now target the visible panel and explicitly choose the mode. No game-rule changes were made.

The HTML reference is held separately from deployed assets. The test harness uses provider simulations and local SQLite. Real account recovery, accessibility with assistive hardware, hosted multi-visitor concurrency, capacity, paid-tier requirements and abuse resistance have not been certified.

## Earlier interface revision at the time of the source mirror

Passed JavaScript syntax checks, markup checks and 5,670 selected-square legal-move comparisons across 70 positions. The actual optimistic move/accept implementation passed a stubbed-network/DOM unit harness for immediate display, acknowledgment, rejection rollback and navigation epoch isolation. Browser integration tests were updated but have not been run for this revision. Earlier browser results apply to the previous interface. Hosted publication and subjective responsiveness remain unverified.

## Board controls and bot profiles · 18 December 2026

The simplified interface suite subsequently passed on the original release and again with these changes. The current local build passed npm test and tests/browser.mjs. Tests exercise the switch, off-centre mouse drags, illegal drops onto a friendly piece, lost focus, touch cancellation, arrows and square marking, board flips, immediate feedback, a rejected move, reload and bot response. The mobile regression test also checks that starting a game from below the board brings the top ranks back into view.

Additional Chrome checks used local test sessions. One opening reply for each bot kept the correct player name across setup, play, reload and the archive. Alpha, Beta, Gamma and Delta completed depths 1, 2, 4 and 5 on that run. This single position says nothing about measured playing strength. The API checks include all four profiles in rematches. At 320, 390 and 1024 CSS pixels, the control row and the four bot choices fit with marks visible. Touch input was emulated in Chromium. No physical phone was tested.
