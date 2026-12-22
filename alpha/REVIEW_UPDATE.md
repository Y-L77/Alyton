# Alyton 0.6.1 · Game Review & Premium

22 December 2026 · Season Zero · Golden Knight rules v0.5

[Review a game](https://alyton.outgoingcargo65.chatgpt.site/#games) · [Owner controls](https://alyton.outgoingcargo65.chatgpt.site/#admin) · [Rating policy](SEASON_ZERO.md) · [Operations](OPERATIONS.md)

## Start with the players

Open **Games** and select **Game Review** on a finished game with moves. The summary puts White on the left and Black on the right, even when the board is flipped. Each player gets a portrait, name, Elo and result. The winner has a green ring and crown. The loser has a red ring. A draw gets neutral styling. The score and outcome words also work without color.

Elo comes from the saved starting seats when available. A rating reset affects the current profile and standings. It leaves earlier game snapshots intact. A local game with two unnamed seats shows **Unrated**. Older records without starting snapshots can fall back to a current rating.

### Find a moment

Pick a nonzero count in either player's column to go to the next move with that grade. Repeated selections cycle through the matching moves. The board tints both squares and places the same symbol beside the piece on its destination square. On phones, use the controls directly below the board. Desktop players can also step with the arrow keys.

| Grade | Badge | What to look for |
| --- | --- | --- |
| ECSTATIC | Violet stars | An exceptional supply tactic with a checked continuation |
| Brilliant | Teal double exclamation | An offered piece with concrete compensation |
| Axiom | Green triangle | A choice that holds up across searches |
| OK | Blue check | No major loss detected at the available depth |
| Mistake | Amber question mark | A stronger alternative is worth examining |
| Blunder | Red double question mark | A large estimated loss |

**Moves** switches to the annotated move list. **Try** shows the proposed alternative from the previous position. **Back to move** restores the played move. Engine numbers and the suggested line sit inside the expandable explanation. The old review graph is gone. Profile rating history remains available.

**Quick** starts automatically after review access is granted. **Deep review** checks for Brilliant and ECSTATIC. These grades require additional searches and can be rare. The engine may leave moves ungraded, so the columns need not sum to the game length. Aster's short searches can miss tactics and positional compensation. The labels are experimental and never affect Elo.

## Access and membership

| Action | Free | Premium |
| --- | --- | --- |
| Replay eligible games without analysis | Unlimited | Unlimited |
| Start a review | One game per rolling four hours | Unlimited |
| Pause, resume, reopen or use Deep on that game | Included during the same window | Unlimited |
| Open a private game without permission | Denied | Denied |

The window starts on the first successful access claim, before analysis finishes. Visiting a direct review URL without an existing pass requires a start click. The server chooses the expiry. Opening the same review does not extend the window. After expiry, starting any review again uses the next window. If the browser fails, reopen the selected game during the window. The next available time is displayed in local time. You can always replay a different game without analysis.

**To give Premium**, sign in as the owner and open **Admin → Players & Premium**. Search for the exact handle, check the row, select **Give Premium** and confirm the name. **Remove Premium** revokes it. You can grant it to yourself. The recipient can refresh their profile or Games to see the crown and unlimited reviews. Premium stays active until removed. A pre-existing free window continues on its original schedule. Removing access does not retrieve results already delivered to a browser.

**Buy Premium · Coming soon** appears on a free player's own profile, in Games and on the limit screen. The footer also opens the Premium explanation. There is no checkout, subscription, price or payment collection.

## Ratings and access to player data

The two requested individual rating corrections were applied through the owner controls and verified at 200 Elo with zero current rated games. No season-wide reset was performed. Prior games and settlements are retained. The public leaderboard includes visible, unsuspended members with at least one current rated game. A player who just reset returns after their next rated result if their profile is public.

The owner directory finds registered players even if they are unranked or hidden, with username, rating, rated count, membership and moderation status. It returns up to twelve matches at once. It does not display sign-in identifiers, email addresses or research preferences. The public profile badge follows profile visibility. Owner access depends on the configured internal account ID. The directory and changes are denied to ordinary players.

## Implementation and verification

The [additive migration](drizzle/0003_review.sql) adds a membership flag, one reusable pass row per player and a change log. The [access checks](server/access.js) use a conditional database write to resolve competing tabs. The owner action binds the selected username to its original account and records each transition with the update. Deletion removes associated passes and membership events. These records stay out of research exports.

The app checks the selected game again before serving its review worker. The worker rebuilds the recorded rules and moves from the server in pages. Analysis runs locally. A tab keeps up to four analysis entries, and reopening a route still checks access. A determined user can run their own analysis on saved moves. Guest limits attach to the browser's guest identity, so a fresh identity is a separate allowance. Premium only unlocks the built-in review service and confers no competitive advantage during a live game.

### Reproduce with synthetic data

From the repository's `alpha` directory with Node 22.14, Playwright and Chrome available, run the following commands. Set `CHROME` to the browser executable if needed. The legacy reference path resolves relative to the test module.

```sh
npm test
npm run validate
node tests/rules.mjs ../../prototypes/golden-knight-v04/reference.cjs
node tests/beta.mjs
npm run test:browser
```

| Check | Evidence |
| --- | --- |
| Rules and engine | Opening perft 32 / 988 / 32,027. Differential test with seed 745821 checked 8,782 states. No rule, bot policy or review grading changes. |
| [Server permissions](tests/access.mjs) | Simultaneous claims, expiry, replay, protected worker, invalid selections, grant, revoke, guest access, privacy and deletion passed locally. Expiry was simulated by aging the test row. |
| [Review](tests/season-browser.mjs) | Desktop and touch-width tests covered both views, badges, move navigation, alternatives, pause, resume and legacy replays. |
| [Membership](tests/membership-browser.mjs) | Separate owner and player sessions passed the draw display, board flip, free limit, unrestricted replay, profile badge, grant, second review and revocation. |
| Live operations | The two rating changes were checked in production. Membership transitions and free review consumption were exercised with test accounts only. |

[Automated checks](https://github.com/Y-L77/Alyton/actions/workflows/alyton-beta.yml) record the outcome for each pushed build. Browser tests use emulated viewport sizes and synthetic identities. They do not measure a physical phone, payment handling or production capacity. A source commit alone does not promote the hosted release.
