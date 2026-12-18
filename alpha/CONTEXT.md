# Alyton project context

Yipeng Lu / lunai directs the research and game design. The central question is whether strong decisions can be made computationally demanding while humans still understand the rules and enjoy the game. Treat resistance, rating, fairness, teaching time and empirical difficulty as open. Keep all earlier prototypes intact. Label future rules proposals separately. Never publish private research or reuse reference artwork.

## Rules authority

The user-supplied Alyton-Golden-Knight-v0.4.html supersedes v0.3 for this release. It removes the fixed ply ceiling and adds automatic full-state repetition. Both fatigue and retreats are on. The alpha freezes this combination. No gameplay change is proposed. Colors, custom clocks, agreements, resignations and the bot are platform settings.

White starts. Files a–i and ranks 1–9, with a1 in White's lower left. White's first rank is R N B Q K G N B R. Black mirrors it at rank nine. Pawns fill ranks two and eight. Gold starts on e5. One action per turn. Checkmate wins, stalemate draws. Both take priority over automatic draw on the third occurrence including the starting position. There is no independent move limit, fifty-move rule or automatic material adjudication.

Rooks, bishops, kings and knights use ordinary chess geometry. A queen moves at most three straight or two diagonally. Pawns move one step forward, two through vacancy from the home pawn rank even after returning, or one step backward into vacancy. Only diagonally forward captures. Promotion is automatic to the limited queen. No castling or en passant. Kings are never captured.

The neutral Golden Knight may be jumped by either player to an empty knight destination. It obstructs rays, never attacks and cannot be captured. The General moves like a knight and, when attacked by an active enemy, may instead swap with gold regardless of distance or its own activity. A player cannot end a turn with their king in check.

Construct an undirected same-color link whenever either unit geometrically attacks the other's occupied square. Ignore pins and activity when forming links. Each king and each unit a knight jump from gold roots its own component. True connection C, reserve F and activity C or F are distinct. Captures require activity before the action, checks use activity afterward. Inactive units can still move quietly. For a surviving physical unit, I is one iff the opponent moved. F' = !C' AND (C OR (I AND F)). Follow the moving unit through promotions, captures and swaps. The reserve grants no geometric link. Count exact positions by board, side, gold and all reserve bits in the fixed ruleset. Omit clocks and ply. Never collapse positions on placement alone.

## Implementation decisions

The independent rules module uses typed arrays, precomputed rays and jumps, full component rebuilds with union-find, and a child graph reused for king safety. A single jump can change two colors and long rays. Incremental maintenance would require deletion and split repair. It remains a benchmark candidate. The engine keeps these rules immutable. From/to indices are 0..80, a1 first, encoded as 81 × source + destination. Positive pieces are White, negative Black. Types 1–7 denote P,N,B,R,Q,K,G. An empty array slot at r represents gold. Full-state keys are lossless within RULE.

Aster 1.0 uses iterative negamax with alpha-beta cutoffs, prior best moves, killer moves, move history, promotions, capture values and General swaps. The position table reuses ordering hints only, because cached score bounds can depend on earlier repetitions. Exact occurrence counts follow each branch. Two selective plies include evasions, captures, promotions, swaps and first-layer checks. Stand-pat outside check is heuristic. The evaluator considers geometric protection, mobility, centrality, seed isolation, threats, reserves, General escapes and reconnection opportunities. Scores are estimates in hundredths of a pawn, relative to the mover. A completed search may miss quiet moves. No engine rating. Difficulty only changes elapsed budget. Use fixed node counts for comparisons. Material 1.0 is a separate control, without extensions or positional evaluation. Scores of a timed search with no completed iteration are unavailable.

A two-sided game server owns clocks and all decisions. An elapsed interval is charged at the server when a move arrives, increment follows a legal move. An expired side loses on the next read or action. Polling resumes from persisted data. Solo and local play are deliberately unrated. Only online ranked games affect ratings. Offline tools share no database with production.

## References and release history

- 15–17 December 2026. The owner explored many mechanisms, retained supply, rejected Relay Chamber and distinguished the old shrinking-board prototype from the nine-file revision. See the separate private design and research records. Earlier audit numbers are not public-facing copy.
- 17 December. Luna Chess v0.2 was the classical implementation reference, credited to GPT-6.2 High. Its observed game reviews were single-game estimates. No results transfer to Aster.
- 18 December. Golden Knight v0.4 became the authority for the alpha. The former 160-ply clock and older endgame results should not be applied to it without fresh verification. Astra's earlier analysis motivated controls and repetition tests. nepoBabyless informed the understated personalization and personal note. All graphical motifs and sounds were recreated independently.
- Intellectual context includes Wu, Designing a Winning Arimaa Program (2015), and Rin and Schipper, Arimaa Is PSPACE-Hard (FUN 2024). See the notebook and credits. Neither is a theorem about Alyton.
- Keep source-only records separate from player-facing content. No external fonts, images, analytics or engine libraries. Runtime infrastructure includes Sites, Workers and D1. Test tools include Node, SQLite, Chromium and Playwright.

For differential testing save the original prototype's function makeEngine() through its closing brace, before the subsequent const E= assignment, prefixed by module.exports= in a trusted private .cjs fixture. Pass its path relative to tests/rules.mjs. It stays outside the public artifact. Retain the fixed seed and report mismatches before accepting a rules change.
