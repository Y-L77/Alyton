# Alyton v0.6.2 · Season Zero

A nine-file strategy game created and directed by Yipeng Lu (lunai). Original public beta · 22 December 2026. The goal is to investigate strong move selection in a game people enjoy. No computational hardness, balance, human advantage or engine strength claim follows from this release.

## Castling and supply

New games use v0.5. Select the king and choose **O-O** (e to g) or **O-O-O** (e to c). The rook automatically crosses to f or d. Both pieces must be unmoved, all three squares between them empty, and the king safe at the start, crossing and finish. See the Rules page. Saved v0.4 games retain their rules.

Thin lines show both armies’ friendly connections. Dashed lines indicate links to gold. Select a piece to trace one shortest route to a supply source in green. Select a source to light its direct links. Use **Show supply lines** above the right panel, or below the board on a phone. Appearance also offers a selection-only mode.

## Moving and marking squares

Drag a piece or tap its source and destination. The outlined square is the drop target. Cancel with Escape or drop outside the board. On touch the piece floats just above your finger.

Right-drag between squares to draw an arrow. Right-click one square to highlight it. Turn **Annotate** on for touch or ordinary left-drag, then turn it off to resume moving. Shift, Ctrl or Command, and Alt choose green, red and blue respectively. Repeat the same mark to remove it. Clear, Escape, a normal click or a position change clears all marks. Flipping the board preserves them. Marks are local to the current view.

## Opponents

Alpha selects uniformly from all legal moves. Beta, Gamma and Delta use Aster with different search settings. Existing games keep their time budget and receive the corresponding display name.

| Bot | Difficulty | Maximum main search depth | Time ceiling |
|---|---|---:|---:|
| Alpha | Baby | No search | Random move |
| Beta | Beginner | 2 plies | 1 s |
| Gamma | Intermediate | 4 plies | 3.5 s |
| Delta | Max | 14 plies | 8 s |

Gamma and Delta also search selected tactical continuations. These settings are not calibrated ratings. The engine may finish early or reach a smaller depth depending on the position and device.

## Run

Use Node 22.14 or later with node:sqlite. There are no runtime npm dependencies. Commands start at this directory.

    node scripts/build.mjs
    node scripts/validate-artifact.mjs
    node scripts/local.mjs

Visit http://127.0.0.1:4196. The development adapter persists to local.sqlite. PORT, DATABASE and ADMIN_ACCOUNT are optional. It is a loopback development tool only. **Never expose the local adapter to a network.** Its test login is intentionally simulated. For testing separate identities, open /signin-with-chatgpt?test=A and /signin-with-chatgpt?test=B in separate local browser contexts. Hosted requests use the provider's verified identity. No test identity paths or local adapter are bundled into the Worker.

## Verify

    npm test
    node tests/rules.mjs ../../prototypes/golden-knight-v04/reference.cjs
    node tests/browser.mjs
    node tests/beta.mjs
    node tests/season-browser.mjs
    node tests/membership-browser.mjs
    node tests/multiplayer.mjs
    node scripts/simulate.mjs 2 250 60

The second command needs a separate private reference fixture. See [the project context](CONTEXT.md). Browser tests require Playwright via Node's module resolution. Use CHROME to specify your Chromium executable outside the default Windows installation. They use temporary databases and synthetic handles only. Test screenshots go to ../alpha-qa, outside the checkout. Simulations print one JSON object per game. The arguments are game count, visit ceiling and observation window. A censored game is not a draw.

## Source map

- shared/rules.js provides independent board geometry, activity, actions, history and replay.
- engine/aster.js and engine/baseline.js implement separate computer opponents. web/worker.js isolates browser computation.
- server/auth.js, game.js, api.js and handler.js supply identity, enforcement, storage, administration and the HTTP boundary.
- web/ contains the browser client, artwork, integrated design notebook, credits and rules reference. scripts/build.mjs exposes only a small asset allowlist and concatenates server modules into one Worker. Keep top-level names unique. No other file is served.
- drizzle/ contains ordered schema migrations for the D1 binding DB.
- [Operations](OPERATIONS.md) covers deployment, interfaces, recovery, privacy and release gates.
- [Context](CONTEXT.md) records authoritative mechanics, research boundaries, architecture decisions and continuity notes.

The source is separate from the private research record. Never use a research repository, credentials, local database or test output as a public static root.

## Interface revision

Home is the default route. Vs bot is the primary play mode; local two-player is still available. Rules is a direct reference. Multiplayer is available to registered players. Ranks lists public profiles with rated results. Existing table links can still be opened. The client previews legal moves immediately and reconciles them against the authoritative response; rejection restores the confirmed state. The board reuses square nodes and caches per-position selected-piece legality. Run the revised browser regression suite before publication. The mirrored source alone does not update the hosted Site.

## Season Zero

Sign in through Sites and choose a public handle. Guests can play unrated bots. Choose several clocks for a single matchmaking ticket, or invite a friend. The server prioritizes a compatible human. After 20 seconds by default, a waiting player gets a nearby bot and a random selected clock on their next poll. Rated play carries over. Vs Bot still offers four choices. Delta is practice only.

New players start at 400 with a provisional floor of 100. Previous Elo stays intact. Human and bot games share a rating and have separate statistics. Bot targets and the first ten rated games are provisional. See the [release report](SEASON_ZERO.md) for rating weights, trial results and limitations.

Use Match chat during a two-player game. Mute the current table, disable chat across your account, or report a single message. In Games choose Game Review for a completed game with moves. The browser runs Aster locally on demand. Choose a nonzero move count to see that player’s next matching move, use the arrow keys or open Moves to jump to a specific position. The board shows the matching grade on the destination. Pause while analysis runs or try deep review after the quick pass. The homepage Discord icon opens the community invite in a separate tab.

Free players can review one completed game every four hours. Reopening that game and using Deep review within the window are included. Ordinary replays are unlimited. Premium removes the review limit. The owner can grant it under **Admin → Players & Premium**. Premium also adds a gold nameplate. Checkout stays off until configured in [Operations](OPERATIONS.md#premium-checkout-and-video-links). See the [Game Review and Premium report](REVIEW_UPDATE.md).

[Database and replay format](DATABASE.md) · [Owner operations](OPERATIONS.md) · [Test evidence](VERIFICATION.md). Use Node 22.14+ for the local adapter. The beta API suite includes a real 20-second wait. The multiplayer browser suite opens two isolated Chrome contexts. Hosting the beta still requires the private Sites packaging and deployment workflow.
