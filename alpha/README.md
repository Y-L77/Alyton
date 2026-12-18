# Alyton • Golden Knight 0.5

A nine-file strategy game created and directed by Yipeng Lu (lunai). Production alpha, 18 December 2026. The goal is to investigate strong move selection in a game people enjoy. No computational hardness, balance, human advantage or engine strength claim follows from this release.

## Castling and supply

New games use v0.5. Select the king and choose **O-O** (e to g) or **O-O-O** (e to c). The rook automatically crosses to f or d. Both pieces must be unmoved, all three squares between them empty, and the king safe at the start, crossing and finish. See the Rules page. Saved v0.4 games retain their rules.

Thin lines show both armies’ friendly connections. Dashed lines indicate links to gold. Select a piece to trace one shortest route to a supply source in green. Select a source to light its direct links. The network control cycles between all connections, selection only and hidden.

## Run

Use Node 22.14 or later with node:sqlite. There are no runtime npm dependencies. Commands start at this directory.

    node scripts/build.mjs
    node scripts/validate-artifact.mjs
    node scripts/local.mjs

Visit http://127.0.0.1:4196. The development adapter persists to local.sqlite. PORT, DATABASE and ADMIN_ACCOUNT are optional. It is a loopback development tool only. **Never expose the local adapter to a network.** Its test login is intentionally simulated. For testing separate identities, open /signin-with-chatgpt?test=A and /signin-with-chatgpt?test=B in separate local browser contexts. Hosted requests use the provider's verified identity. No test identity paths or local adapter are bundled into the Worker.

## Verify

    npm test
    node tests/rules.mjs ../../alpha-reference.cjs
    node tests/browser.mjs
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

Home is the default route. Vs bot is the primary play mode; local two-player is still available. Rules is a direct reference. Multiplayer creation and analysis are no longer exposed in normal player navigation; existing server code and records are retained. Existing table links can still be opened. The client previews legal moves immediately and reconciles them against the authoritative response; rejection restores the confirmed state. The board reuses square nodes and caches per-position selected-piece legality. Run the revised browser regression suite before publication. The mirrored source alone does not update the hosted Site.
