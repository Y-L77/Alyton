# Alyton project context

Yipeng Lu / lunai directs the research and game design. The central question is whether strong decisions can be made computationally demanding while humans still understand the rules and enjoy the game. Treat resistance, rating, fairness, teaching time and empirical difficulty as open. Keep all earlier prototypes intact. Label future rules proposals separately. Never publish private research or reuse reference artwork.

## Rules authority

Golden Knight v0.5 adds castling at the owner’s request. All other rules follow the supplied Alyton-Golden-Knight-v0.4.html. Existing v0.4 games retain the original rules, including the absence of castling. Both fatigue and retreats are on. Colors, custom clocks, agreements, resignations and the bot are platform settings.

White starts. Files a–i and ranks 1–9, with a1 in White's lower left. White's first rank is R N B Q K G N B R. Black mirrors it at rank nine. Pawns fill ranks two and eight. Gold starts on e5. One action per turn. Checkmate wins, stalemate draws. Both take priority over automatic draw on the third occurrence including the starting position. There is no independent move limit, fifty-move rule or automatic material adjudication.

Rooks, bishops, kings and knights use ordinary chess geometry. A queen moves at most three straight or two diagonally. Pawns move one step forward, two through vacancy from the home pawn rank even after returning, or one step backward into vacancy. Only diagonally forward captures. Promotion is automatic to the limited queen. No en passant. Kings are never captured.

Castling counts as one move. On rank 1 for White or 9 for Black, the king moves e to g and the i-rook to f (O-O), or e to c and the a-rook to d (O-O-O). The king and participating original rook must never have moved. Any occupant between them, including gold, blocks castling. Test the king in its starting position, alone one step toward its rook and in the final position with the rook relocated. At each test only active enemies threaten the king. The rook can be under attack. The intermediate position has no effect on reserves, clocks or occurrences. Rebuild supply and apply fatigue just once for the real move, tracking both units.

The neutral Golden Knight may be jumped by either player to an empty knight destination. It obstructs rays, never attacks and cannot be captured. The General moves like a knight and, when attacked by an active enemy, may instead swap with gold regardless of distance or its own activity. A player cannot end a turn with their king in check.

Construct an undirected same-color link whenever either unit geometrically attacks the other's occupied square. Ignore pins and activity when forming links. Each king and each unit a knight jump from gold roots its own component. True connection C, reserve F and activity C or F are distinct. Captures require activity before the action, checks use activity afterward. Inactive units can still move quietly. For a surviving physical unit, I is one iff the opponent moved. F' = !C' AND (C OR (I AND F)). Follow the moving unit through promotions, captures and swaps. The reserve grants no geometric link. Count exact positions by board, side, gold and all reserve bits and, in v0.5, four castling rights. Moving a king clears both corresponding rights. Moving or losing an original rook clears that wing forever. A saved v0.4 position omits the rights field and retains its original key. A v0.5 position with no rights explicitly stores zero. Omit clocks and ply. Never collapse positions on placement alone.

## Implementation decisions

The independent rules module uses typed arrays, precomputed rays and jumps, full component rebuilds with union-find, and a child graph reused for king safety. A single jump can change two colors and long rays. Incremental maintenance would require deletion and split repair. It remains a benchmark candidate. The engine keeps these rules immutable. From/to indices are 0..80, a1 first, encoded as 81 × source + destination. Positive pieces are White, negative Black. Types 1–7 denote P,N,B,R,Q,K,G. An empty array slot at r represents gold. Full-state keys are lossless within RULE.

Aster 1.0 uses iterative negamax with alpha-beta cutoffs, prior best moves, killer moves, move history, promotions, capture values and General swaps. The position table reuses ordering hints only, because cached score bounds can depend on earlier repetitions. Exact occurrence counts follow each branch. Two selective plies include evasions, captures, promotions, swaps and first-layer checks. Stand-pat outside check is heuristic. The evaluator considers geometric protection, mobility, centrality, seed isolation, threats, reserves, General escapes and reconnection opportunities. Scores are estimates in hundredths of a pawn, relative to the mover. A completed search may miss quiet moves. There is no measured engine rating. Alpha draws uniformly from the legal move list, including shared moves. The other three bots use Aster. The stored budget selects the name, main depth cap and tactical search setting in shared/bots.js. The engine itself and the legal moves are unchanged. Use fixed node counts for comparisons. Material 1.0 is a separate control, without extensions or positional evaluation. Scores of a timed search with no completed iteration are unavailable.

A two-sided game server owns clocks and all decisions. An elapsed interval is charged at the server when a move arrives, increment follows a legal move. An expired side loses on the next read or action. Polling resumes from persisted data. Local and guest games are unrated. In the beta, signed-in players can play rated human games and server-run rated bot games. Offline tools share no database with production.

## References and release history

- 15–17 December 2026. The owner explored many mechanisms, retained supply, rejected Relay Chamber and distinguished the old shrinking-board prototype from the nine-file revision. See the separate private design and research records. Earlier audit numbers are not public-facing copy.
- 17 December. Luna Chess v0.2 was the classical implementation reference, credited to GPT-6.2 High. Its observed game reviews were single-game estimates. No results transfer to Aster.
- 18 December. Golden Knight v0.4 became the authority for the alpha. The former 160-ply clock and older endgame results should not be applied to it without fresh verification. Astra's earlier analysis motivated controls and repetition tests. nepoBabyless informed the understated personalization and personal note. All graphical motifs and sounds were recreated independently.
- 18 December. Golden Knight v0.5 introduces castling and a new lesson. Both sides’ connections appear by default, with the selected supply route emphasized. The old prototype remains the reference for v0.4 only.
- Intellectual context includes Wu, Designing a Winning Arimaa Program (2015), and Rin and Schipper, Arimaa Is PSPACE-Hard (FUN 2024). See the notebook and credits. Neither is a theorem about Alyton.
- Keep source-only records separate from player-facing content. No external fonts, images, analytics or engine libraries. Runtime infrastructure includes Sites, Workers and D1. Test tools include Node, SQLite, Chromium and Playwright.

For v0.4 differential testing save the original prototype's function makeEngine() through its closing brace, before the subsequent const E= assignment, prefixed by module.exports= in a trusted private .cjs fixture. Pass its path relative to tests/rules.mjs. It stays outside the public artifact. Retain the fixed seed and report mismatches before accepting a rules change.

## Interface revision (18 December)

Owner requested a separate homepage, crisp board response, Vs bot, a direct rules page, a low-key credits page without a real-name heading, and multiplayer marked coming soon. Preserve server, engine and v0.5 rules. Analysis is removed from normal navigation and its legacy route opens Home. Existing online tables and backend remain; new online play is not advertised. Browser uses immutable position view caches, selected-piece safety checks, persistent square DOM nodes, 90 ms remote movement animation and immediate optimistic legal move display with server confirmation or rollback. New games start via the explicit start button; successful creation goes directly to the table without a redundant fetch. No new ratings or rule changes. Synchronize the Site checkout and run browser tests before publishing.

## Board input and bot names

The Show supply lines switch and Annotate button live beside the board controls. web/gestures.js owns pointer capture, cancellation, a floating drag image and private per-position drawings. Preserve the separation between visual annotations and the authoritative game history. The persistent board DOM still handles selection, optimistic previews and rollback. Saved bot tables resolve by their existing budget. No schema change is required.


## 21 December 2026 · v0.5 history (superseded settings)

The earlier Coming Soon navigation has been superseded. Keep the established homepage, board, captured-material estimates, rules reference, themes and credits. Multiplayer offers rated or casual queues and private invitations. Each ticket selects one or more clocks. A server claim chooses a shared control. At 20 seconds a still-waiting ticket becomes a nearest-Elo bot table on its next poll. Equal distances are broken randomly, including the 1500 start between Gamma and Delta. Ranks includes visible rated profiles.

Keep the server engine adapter separate from the shared rules. The build adds cooperative yields to the same Aster search to let Worker time advance. Rated bot games accept only a request to think. Unrated practice continues in a browser worker. Ratings 100/400/1000/2000 are initial matchmaking assumptions for Alpha/Beta/Gamma/Delta. No playing strength, fairness or complexity inference follows.

Registration separates the terms acknowledgement from the unchecked research option. Do not recruit study participants, run a formal study, publish data or change Site access. See DATABASE.md and OPERATIONS.md for record interpretation and release checks.

## 21 December 2026 · Season Zero release candidate

See [SEASON_ZERO.md](SEASON_ZERO.md) for current behavior. Platform 0.6 retains Golden Knight 0.5, the legacy 0.4 replayer, existing auth, source, D1 and audience. Production remains on the prior public build until the owner approves publishing this candidate. Keep the private repository private.

New member Elo 200, floor 100. The 15 matchmaking targets range from Alpha to Gamma-4. Delta stays available for practice and historical replay. Profile IDs supersede budget lookup on new records. Aster 1.0 remains the engine. The policy is versioned separately. The server owns rated decisions. The review worker is advisory and runs only on request for completed tables. Its output is neither a rating input nor a research label.

Match chat shares the game poll but never the move ledger or exports. UI toggles, sample scripts and local fixtures are separate from server authorization. Do not publish calibration claims from synthetic positions, assume hosted CPU capacity from local runs, assign founder status by default or reset an existing account on migration.

## 22 December 2026 · v0.6.1

See [Game Review and Premium](REVIEW_UPDATE.md). The chart in Game Review gave way to two player portraits, rating snapshots, outcome, interactive move counts and board badges. The profile rating chart remains. Keep review grading in engine/review.js and all access decisions in server/access.js. scripts/build.mjs packages the review analyzer only inside the guarded worker response. The same game can be reviewed repeatedly during a four-hour free window. Owner grants unlock all eligible games. Keep payment processing disabled until the owner authorizes a real checkout. No rules, bot settings, rating formulas or research eligibility changed.
