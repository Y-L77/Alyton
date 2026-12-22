# Alyton v0.6 · Season Zero

Release candidate · 21 December 2026 · Golden Knight rules v0.5

[Competitive play](#competitive-play) · [Bot trials](#bot-trials) · [Game Review](#game-review) · [Privacy](#privacy-and-continuity) · [Launch decision](#launch-decision) · [Test record](VERIFICATION.md) · [Synthetic results](tests/season-sample.json)

## Release decision

**Ready for owner review. Publication and the production migration are pending.** The staged release extends the existing public multiplayer beta. The main unresolved risk is the cost of upper-tier bot turns under managed hosting. Matchmaking is usable with few players, and returning players keep their identities, games, ratings and research decisions.

The starting point was private main at 72003eb88f52c7d903e95f2e16fb0addaf682a0b. Its alpha files matched the existing Sites source at 401f116353fe2e705af4d0c9643acf8693e3c43d. The rules implementation, earlier migrations, manuscripts and prototypes are unchanged. No new sign-in provider, tracking service or game host is required.

## Competitive play

**Player experience.** A restrained Discord icon sits beside the appearance control on Home. It opens the supplied community invite in a separate tab. Vs Bot keeps the original four choices. A signed-in player can enter one human queue with several clocks. A compatible pair gets a random clock from the intersection. Otherwise the next poll at or after 20 seconds assigns the closest eligible bot and a random selected clock. Ties are random. The opponent's name, bot status and rating are visible. A fallback rematch reopens matchmaking.

The owner can set the wait to 5–90 seconds and a two-sided rating gap of 0–4000, with 0 meaning any gap. Both tickets must accept the pairing. The queue is a single row per ticket. A conditional batch claims both players and redirects the secondary ticket. Revision and settlement checks apply even if tabs race. Closing the tab can defer the pairing until the next poll.

**Rating decisions.** New accounts start at 200. Existing accounts retain their previous rating, including high provisional values from the old scale. Provisionals last ten rated games. Humans and bots use one number, with separate opponent statistics. The expected score is 1 / (1 + 10^((opponent − player)/400)). The raw change is round(K × (actual score − expected score)). The floor is 100. A human pair transfers only what the lower-bound constraint permits, so a loss at the floor creates no winner points. Fixed bots do not receive points.

| Opponent | Previous games in the last 24 hours | K |
| --- | --- | ---: |
| Same human pair | 0–3 | 32 |
| Same human pair | 4 or more | 8 |
| All rated bots combined | 0–9 | 16 |
| All rated bots combined | 10–24 | 8 |
| All rated bots combined | 25 or more | 2 |

These weights are design choices. The bot pool can still introduce or remove points. Repeated-game discounts limit farming without preventing coordinated abuse or alternate accounts. Compare human-only and bot-only rating drift before making an adjustment. A previously low account never gets an unannounced upward reset.

**Administration.** Use the owner-only Operations page. It shows outcomes by profile and policy, distributions, wait activity, reports, termination reasons and player history. Changes to bot targets apply to future games. Search configurations are version-controlled. Season starts require explicit confirmation and an empty competitive queue with no active rated games. Each member's previous rating and count are archived. The optional Founding Player award requires a separately confirmed past registration cutoff. No cutoff or reset was applied. See [the runbook](OPERATIONS.md).

## Bot trials

The server chooses rated actions using stored profiles. A client may request the turn but cannot specify its result, budget, score or move. Ordinary practice uses the browser. Aster's normal evaluation and move ordering are preserved. New games record a permanent ID, the s0.1 policy, settings, opponent rating and move diagnostics. Older tables fall back to their original budget. A legacy Delta rating remains part of its historical record.

| Profile | Target Elo | Decision policy |
| --- | ---: | --- |
| Alpha | 100 | Uniform over all legal actions |
| Alpha-0 | 200 | 65% uniform, otherwise one-ply softmax at temperature 120 |
| Alpha-1 | 300 | 33% uniform, otherwise one-ply softmax at temperature 72 |
| Beta | 400 | Main depth 2, no tactical extension, 1 second |
| Beta-0 through Beta-4 | 500, 600, 700, 800, 900 | Probability 20%, 40%, 60%, 80%, 100% of using the stronger search. Otherwise use Beta. The stronger search caps depth at 4, tactical extension at 2, nodes at 8,000 and time at 1.6 seconds. |
| Gamma | 1000 | Main depth 4, tactical extension 2, 3.5 seconds |
| Gamma-0 through Gamma-4 | 1100, 1200, 1300, 1400, 1500 | Depth limits 5, 5, 6, 7, 9 with 35k, 46k, 58k, 70k, 86k nodes and 6.6 seconds. Tactical extension 2. |
| Delta | Unrated | Practice maximum, depth 14, tactical extension 2, 8 seconds |

Softmax weights are proportional to exp((score − maximum score) / temperature). A lower temperature concentrates probability on better static evaluations. Terminal scores precede the static estimate. Beta's mixture has a useful property. For fixed position and reference, expected loss is a weighted mean of the two policies' losses. It decreases with the stronger search probability only when that search actually performs better. Increasing depth alone cannot prove that.

### Evidence behind the curve

These are synthetic single-move tests. Each position was built from a fresh game using a seeded legal walk. The reference was Aster at depth 3 with one tactical extension. For each tested action, a restricted-root search measured its score against the unrestricted score at the same settings. Loss is bounded to 0–600 engine units. An error counts a loss of at least 150. The unit scale gives a pawn a base weight of 100. There is no ground-truth oracle.

The first 12 positions gave mean losses of **276.0, 211.0 and 172.2** for the Alpha family. A greedy one-ply control scored 57.7 and softmax at 100 scored 101.5. The mixed low-level policies deliberately leave more opportunities. Beginner enjoyment and win rates still need real play.

The first Beta-0 design occasionally discarded search in favor of a sampled move. It scored 61.3 against Beta's 32.8. Reducing its slip rate and changing the budget and temperature yielded 65.2. On another 18 positions that revision still lost 72.6 against 49.8. We rejected that design and mixed two search policies instead.

| Sample | Beta | Beta-0 | Beta-1 | Beta-2 | Beta-3 | Beta-4 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Development, 12 starts | 32.8 | 30.4 | 28.0 | 26.3 | 23.8 | 23.1 |
| Development, 18 starts | 49.8 | 44.0 | 38.1 | 32.9 | 27.0 | 26.3 |
| Fresh check, 20 starts | 67.1 | 57.8 | 48.5 | 44.4 | 35.1 | 29.9 |

Each stochastic profile used four paired draws per position. These draws share positions and are dependent. The fresh check used new starting seeds after the policy choice, with the same draw schedule. It supports a local ordering under this metric. It cannot assign Elo or establish a strict ordering on other positions.

**Negative result.** Gamma and all five derivatives averaged 28.3 on the 12 starts despite the mean completed depth increasing from 4.00 to 4.33. Beta-4 even scored better on this particular shallow metric. A similar evaluator can favor a policy closer to the reference depth. Keep the upper ladder experimental. Before treating 100-point intervals as meaningful, run color-reversed mini-matches over many independent openings, with actual clocks and paired uncertainty estimates. Track human results separately under the applicable consent conditions.

### Reproduction

Use Node 22.14 or newer from the alpha directory. All test data is synthetic. The three runs use position seeds 492011, 911421 and 1191591 respectively. Policy draws start at 130491 plus 1297 times position index and 91373 times draw index.

```sh
npm test
node tests/beta.mjs
npm run test:browser
npm run validate
node scripts/season-lab.mjs 12 3
node scripts/season-lab.mjs 18 3 Beta 911421
node scripts/season-lab.mjs 20 3 Beta 1191591
node scripts/review-lab.mjs
node scripts/season-probe.mjs
```

See [installation](README.md) for browser dependencies and [verification](VERIFICATION.md) for scope. The lab disables wall deadlines while retaining node and depth limits. Identical Beta search arms are cached across draws. The seconds field measures work performed including cache hits and cannot compare per-turn latency. The independent local probe uses real time ceilings and production selection randomness on the opening position. Its results vary. The sample file preserves earlier experiments for comparison. The checked-in policy reproduces the final settings.

## Game Review

Choose Games, then Game Review on a completed table with moves. The chart and replay share a cursor. Click a move, scrub the graph or step with the keyboard. A proposed alternative highlights its origin and destination on the position before the move. Supply changes count newly linked pieces, links lost by pieces and enemy pieces cut off. The move list, highlighted moment and summary update progressively. The display uses White's perspective and a compressed vertical plot. Review cannot send an action to a live game.

The browser worker rebuilds the recorded rule version and repetition history. Analysis starts only when opened. Pause terminates the worker. Resume reconstructs the preceding board and continues at the next unprocessed ply. The tab holds at most four game/revision/mode results in memory. Leaving stops work. No API receives review scores or move labels.

| Mode | Main / tactical depth | Per-root limits | Measured median per ply | Observed range |
| --- | --- | --- | ---: | ---: |
| Quick | 2 / 1 | 1,200 nodes or 170 ms | 36.5 ms | 11–85 ms |
| Deep | 4 / 2 | 11,000 nodes or 950 ms | 1,097.5 ms | 388–1,205 ms |

The 16-position local engine sample reached depth 2 throughout quick review. Deep reached 3 on eleven positions and 4 on five. Wall times vary with load. Budgets apply separately to the root, the played move if needed, and a possible best-other search. Browser measurements on four plies are in the [test record](VERIFICATION.md). A long deep review may take minutes. No physical-phone speed guarantee follows from viewport tests.

### Classification rules

Compare unrestricted and played roots at their greatest common completed depth. Use the mover's perspective and clamp each score to ±1500 for loss and stability tests. The plotted raw score can differ from this capped comparison. If the two searches disagree about the ordering, no complete common depth exists, fewer than two plies complete or there is only one legal action, withhold an ordinary grade. A short mate proof can therefore appear with a mate score and no grade.

| Label | Evidence required |
| --- | --- |
| Blunder | At least 180 units of loss |
| Mistake | 70 through 179 units |
| OK | Smaller loss above 24, or lack of stability below the mistake threshold |
| Axiom | At most 24 loss and both root estimates change by at most 90 units across the last two completed iterations |
| Brilliant | Axiom conditions plus the exceptional gate and a predicted capture of the offered non-pawn piece on its new square after a non-capture |
| ECSTATIC | Axiom conditions plus the exceptional gate and a distinctive transformation. A Golden Knight move or General swap must cut at least one enemy or reconnect at least two own pieces. An ordinary move must cut at least two enemy pieces. This takes priority over Brilliant. |

The exceptional gate requires deep mode, at least depth 3, the same principal choice at two depths, a matching opponent reply, three legal plies of continuation, an advantage of at least 100 and a gain of at least 100 over the pre-move static score. An additional search excludes the played action. It must finish through the comparison depth and show a lead of at least 135 over the strongest alternative at both depths. No exceptional label occurred in the 16-position sample. Artificial threshold tests verify the logic, not the accuracy or rarity of the awards. Aster can miss longer defenses, and connection counts cannot establish causation.

## Privacy and continuity

The match panel is available only to the human seats in private, casual or rated multiplayer. Text is normalized, stripped of control characters, escaped, limited to 240 UTF-16 units and timestamped by the server. The limits are five sends per ten-second bucket and 24 per minute, with eight reports per hour. The reader returns at most the most recent 40 newer messages within 24 hours. A per-tab mute hides one match. The account switch disables reading and sending. Only an opponent's message can be reported. A report copies that message into the owner's inbox. Messages are stored as text and have no end-to-end encryption.

The owner can silence sending separately from suspending an account. Reports leave the dashboard after 90 days. Physical deletion depends on subsequent chat writes and operator cleanup. Review [retention and backup procedures](OPERATIONS.md) before launch. Operational game storage stays separate from optional research eligibility. Consent, withdrawal and deletion paths remain available. No study began and no player data was used in the experiments.

The [migration](drizzle/0002_season.sql) adds season history, chat, moderation fields and indexes. It preserves existing tables. A populated v0.5 fixture retained all prior column values. The gameplay ledger remains paged in 128-event segments. A legal 312-ply replay matched its final position. See [database details](DATABASE.md).

## Launch decision

All 15 server profiles returned an opening action through the local Worker adapter. The high Gamma variants approached 6.6 seconds. One local probe is insufficient to establish production capacity. Ten visible human games generate roughly 18 polls per second at the current interval, before moves. Eligible chat adds a bounded database read to each poll. The hosting limits, CPU cost of repeated deep searches, p95 latency, database growth and moderation workload need measurement on the actual service.

1. Confirm the recovery point and owner access. Preserve the existing public audience and current database. Publication requires explicit approval of this candidate.
2. After approval, publish the saved version to the existing URL with the additive migration. Check health, owner access, current accounts, real two-member pairing, clock continuity, chat isolation, fallback and review. Keep the owner dashboard open during smoke checks.
3. Probe the upper profiles under hosted limits. If searches fail, pause new rated games. Retry a leased turn after expiry. Do not substitute client moves for a failed server search. Use a forward repair compatible with recorded IDs.
4. Before widening promotion, measure clock latency, rating drift, device performance and repeat pairings. Revisit Gamma spacing and exceptional labels using independently reviewed examples. Resolve ethics and retention requirements before any human-participant study.
