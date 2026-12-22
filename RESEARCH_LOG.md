# Alyton · Research log

*Interpretive version control / established 15 December 2026*

## Introduction

I want to preserve more than the mechanical history of Alyton. A Git diff can tell me what changed; it does not necessarily explain why I changed it, which ideas failed, or what evidence convinced me to change direction. This log is my chronological record of those decisions.

I intend to keep it candid, detailed and readable. An abandoned construction is still useful research history. Entries distinguish my decisions, AI assistance, external evidence, conjectures and verified results, rather than retroactively making the investigation look inevitable.

## Recording protocol

- Append an entry for every substantive repository update or research decision; batch closely related file edits in a single coherent entry and commit where practical.
- Record an exact ISO 8601 timestamp with UTC offset (America/Toronto); do not invent times for events whose exact time is unknown.
- Describe changes, affected files, rationale, alternatives, evidence, limitations, contributions and next steps. Link to relevant prior commits or sources where useful. The commit containing an entry supplies its own Git identifier; do not attempt to embed its own hash.
- Keep previous entries intact. Correct errors in a later, explicitly linked entry. Minor typographical fixes should still be noted with the corresponding update.
- Do not record an experiment as performed, a claim as proven, or a source as reviewed unless it actually was. Automated or external changes require reconciliation in a subsequent entry if not logged at the time.

## Entry template

```text
Entry NNN | YYYY-MM-DDTHH:MM:SS±HH:MM
Title:
Changes / affected files:
Rationale and alternatives:
Evidence / status:
Human and AI contributions:
Limitations / unresolved issues:
Next steps:
```

---

## 000 · Establishing Alyton

**Recorded:** 2026-12-15T16:41:44-05:00  
**Stage:** Initialization / foundational decisions  
**Prior commit:** `b06ac9ebe95036f7fa9b35459b33aa18c0bc0a5c` (repository creation)

### Changes

The repository is initialized with a project overview, this research log, a living design document, a separate public-facing report, a shared bibliography and LaTeX ignore rules. This entry records the decisions from the preceding collaborative interview; its timestamp is the time of recording, not the exact time of each earlier decision.

### Foundational decisions

| ID | Decision |
| --- | --- |
| 001 | Applied mathematical construction is central. Primary success is practical resistance to strong-move selection and evaluation; human-machine asymmetry is aspirational. |
| 002 | Prefer an open mathematical problem; accept established hardness when a construction is more suitable. |
| 003 | Require easy rules, intuitive legal moves, meaningful skill progression, enjoyable play and termination. Prefer an 8 × 8 board and roughly ten-minute games. |
| 004 | Do not restrict the adversary to one architecture. Classical, learning-based, specialized and general agents are possible targets; none is mandatory. |
| 005 | Prefer a rigorous connection between strong moves and the underlying mathematical problem; accept a rigorous structural correspondence as fallback. |
| 006 | Chess is the starting point. Moderate or radical departures, including changes to board geometry, are permitted when justified. |
| 007 | Keep the game deterministic and perfect-information. |
| 008 | Make legality intuitive and computationally efficient; place the difficulty in strategy rather than rule interpretation. |
| 009 | Greater practical evaluation difficulty than relevant predecessors can count as success even if engines remain stronger than humans. |
| 010 | Computational cost, evaluation accuracy, learning efficiency, human-machine performance and formal hardness are all useful evidence; no single metric is mandatory. |
| 011 | Prioritize combinatorics and optimization; consider other disciplines when they offer suitable structures. |
| 012 | Apply and attribute existing research mathematics. New foundational mathematical theory is not required; originality should come from the application and investigation. |

### Rationale and alternatives

The project began with the intuition that an unsolved or difficult mathematical problem could be reverse-engineered into a game. Arimaa and the Busy Beaver function were raised as possible points of departure, not selected constructions. A key distinction is that the complexity of exact game solving does not by itself establish difficulty in practical play.

For a uniformly effective, finitely branching game family in which all plays terminate, exhaustive backward induction is a terminating algorithm. Thus genuine uncomputability of optimal play is incompatible with these assumptions. Rapid computable growth and difficult practical evaluation remain eligible directions.

A separate technical report is retained so that the exploratory design record need not be rewritten into a polished narrative at every step.

### Contributions and evidence

The project owner proposed the goal, the reverse-engineering approach, gameplay constraints, preference for combinatorics and optimization, interpretive version control and first-person expository style. AI assisted in clarifying the distinction between exact solving and move quality, organizing decisions, proposing documentation structure and drafting the initial files. The bibliography contains three source-checked starting points, not a completed literature review.

### Limitations and next steps

No candidate has been selected and no original theorem, ruleset, implementation or experimental result is claimed. Definitions of strong moves and comparable predecessor difficulty remain open. The initial LaTeX layout is a proposed design and has not yet been compilation-tested.

Next: investigate predecessor games and candidate mathematical problems; establish comparison and elimination criteria before choosing a construction.

---

## 001 · Automated LaTeX previews

**Recorded:** 2026-12-15T16:47:29-05:00  
**Stage:** Research infrastructure  
**Prior commit:** `5d3eaefaf0fbfbbf915aa9975aacf8830434cae9`

### Changes and rationale

The project owner requested a way to read the rendered LaTeX documents without manually compiling the source. A GitHub Actions workflow (`.github/workflows/latex.yml`) now builds both documents on pushes to `main` and supports manual execution. It publishes successful builds to a dedicated `pdf-preview` branch, with the originating source commit and UTC build timestamp recorded in that branch's README. The main README links directly to the PDFs and build status.

Generated PDF snapshots are kept separate from the research source history; each automated preview commit serves as its own machine-generated build log. The repository remains private, and no public hosting or third-party LaTeX service is needed. The workflow uses the repository-scoped token with contents write permission to publish previews; it does not run on pull requests or preview-branch pushes.

Both LaTeX sources now define their link colors before loading hyperref to make the configuration unambiguous. No research claims or prose were changed.

### Evidence, limitations and next steps

The project owner authorized the automation; AI selected and implemented the workflow design. The first successful remote build and visual layout still require verification. If compilation fails, the existing preview (if any) remains unchanged. Next: confirm that the workflow runs and that both PDFs can be opened, then resume literature investigation.

---

## 002 · First prototypes and the Supply Chess direction

**Recorded:** 2026-12-15T19:30:37-05:00  
**Stage:** Candidate exploration / playable prototype / initial rule checks  
**Prior commit:** `1292a0cfe6ce767f940d93fe9780e53d9d039915`  
**Timing:** Timestamp records the start of this consolidation, not the individual earlier design conversations.

### Changes / affected files

Update `README.md`, `design.tex`, `paper.tex` and `references.bib`. Preserve the earlier designs and evidence in `research/`, the two playable HTML prototypes in `prototypes/`, and reproducible functional checks in `tests/`. No mechanics were changed in either archived HTML file. Retain all previous log entries and the PDF build workflow.

### Decisions and rationale

- The original literature-first approach overemphasized formal complexity. The owner explicitly wanted a game worth playing, not a theorem turned into a game experiment. Arimaa's four-step mechanic and Double Bind's placement/pair-offer system were unappealing. One intuitive move per turn is a strong preference, not an absolute constraint.
- The 20-page independent Astra investigation is preserved: shared king/knight Geography (first), owned paths/Longest Path (second), hypergraph positional games (third), interdiction (fourth), followed by proof-tool, control and deferred/rejected families. Shared paths were not adopted as a flagship; their general-graph mathematical result is not a board-hardness result.
- Golden Knight is archived as the first concrete chess-like Astra prototype: 9 × 9, shared invulnerable knight, irreversible gaps, king capture/no-move victory. The repeated HTML response was byte-identical. Retain as an alternative, not a final design. Shrinking territory may make late play easier rather than harder.
- Double Bind is rejected as the main design. Its pair-offer rule is mathematically interesting but creates 524,377,920 possible opening offers on 16 × 16 and has little chess identity. The owner explicitly disliked it. Its reported general-graph SAT reduction and exact/heuristic endgame comparisons remain unverified.
- The later vacancy-chain concept (19,848 reported opening sequences before deduplication, proposed Hamiltonian-path connection) was only a progress message. Not adopted; no finished output supplied.
- **Current candidate:** Supply Chess. The chat assistant proposed using a defense graph rooted at each king, inspired by minimum label cut. The owner approved building the prototype, reacted enthusiastically to its explanation and played it, then asked about a direct rook-to-king connection. This is stronger evidence of interest than the earlier proposals, not proof of enjoyment for a population. The user also delegated primary creative direction to this chat, with Astra reserved for specific difficult proofs, independent criticism and large experiments.

### Evidence and findings

The new Node smoke test passed: 20 opening legal moves; all initial pieces supplied; after e2–e4, White's g1 knight, h1 rook, h2 pawn and e4 pawn are isolated; move/unmove restores the original board. Reconstruction of the owner's screenshot confirms the a1–e1 connection through empty b1, c1, d1, and the isolated white b2/c2/c3/d3 and black a4 pieces. Additional checks confirm capture restrictions, quiet moves/reconnection, a blocking square disabling a link, supplied-only check, and a legal engine move. These checks are not an exhaustive legality proof.

A fresh Golden Knight opening check reproduces 29 legal moves and depth-2/4/6 node counts of 146/2,431/55,116; all recommend e5–f7. Runtime is environment-dependent and not a controlled chess comparison. Earlier claimed timings/depth-7 work are not included as verified measurements.

The Astra shared-path report reports 3,840 simulations, 187 winning mixed-token late-game decisions, and a subset of 44 overlapping pressure-play decisions where one-ply missed 29.9% and seven-ply missed 49.5% of wins. Its exact solver nevertheless recovered a winning move for all 187 (maximum 130,321 states). Double Bind reports 800 sampled endings, including central-gap heuristics finding 83/123 and 104/123 winning offers, with exact search finding 123/123. Both reports are archived as extracted text; the original PDFs' checksums are recorded. Their experimental kits, Double Bind application and vacancy-chain code were not available; the experiments were not reproduced. An earlier purported completed Deep Research shortlist was unsupported, and is explicitly excluded.

### Mathematics and corrections

The computability proposition in entry 000 is clarified to require effectively comparable terminal utilities, not just arbitrary computable real utilities. The graph representation for Supply Chess is exact for static hypothetical blockers: subdivide geometric defense witnesses into edges labeled by intermediate squares, preserve parallel witnesses and protect nonblockable links. This reduces the static blocking optimization to label cut; it does NOT transfer general label-cut hardness to chess. Connectivity is easy to compute. Hardness of chess-realizable cuts, dynamic strong-move selection and practical engine resistance are open. The paper and design record distinguish the proposed structural observation from a novel theorem or complexity classification.

### Contributions / limitations / next steps

The owner supplied the goal, feedback, rejection criteria, playtest screenshot and authorization to record the history. Astra supplied the independent report, Golden Knight HTML, Double Bind notes and preliminary vacancy-chain idea. The chat assistant supplied Supply Chess design and implementation, documentation, functional tests and the formal static correspondence. The owner has not yet approved a final ruleset or any experimental success threshold. Prioritize actual playtests, supply tactics and failure cases; later test against a competent graph-aware specialist under controlled budgets, with matched reduced-rule chess baselines. Elo scaling remains a proposed within-game strength metric, not a direct measure of absolute cross-game difficulty. No peer review, proven practical resistance, balance, novel hardness theorem or human superiority is claimed. Remote PDF build status must be checked separately.


---

## 003 · From supply connectivity to Golden Knight v0.3

**Recorded:** 2026-12-17T02:04:10-05:00  
**Stage:** Consolidation of the 16–17 December audit, design iterations and prototype evidence  
**Prior commit:** `e8f4574794a7600be6bfb2b2a55bbf2d6bae9c80` (before this consolidation)  
**Timing:** Time records the consolidation, not exact times of the preceding individual discussions.

### Changes / affected files

Archive the exact user-supplied Astra audit as `research/astra-supply-audit.html` (commit `60e60c6234298c868850a1c27907c9407ac433de`), rejected Relay Chamber as `prototypes/relay-chamber/index.html` (commit `e6e8161a970e40d796be2711e43cfaf1fb8897e9`), and the playable Golden Knight v0.3 as `prototypes/golden-knight-v03/index.html` (commit `f7674b261201e721a1e447d0737937ac18d07db8`). The fetched Git blob SHAs match the supplied local bytes for all three. Add `tests/v03-perft.cjs` and update `paper.tex`, `design.tex`, both READMEs and this log. Preserve previous entries, earlier prototypes and automatic LaTeX build configuration. No game source has been changed by this consolidation.

### Astra findings and implications

Astra's December 16 audit reports O(nm) graph rebuilds (plus dense initialization), O(n log n) sparse line construction, and cheap traversal; all 15 friendly non-kings can be disconnected by a move, but the original mechanism did not produce clear search breakdown. At depth four effective branching was 6.96 vs 7.03, visits 2732 vs 2840 and time 6.51 vs 12.46 ms for reduced-rule geometry versus Supply. A material-plus-piece-square engine finds Qc6+ and the subsequent Re8# in 1764 visits despite five activation changes. Every alpha-beta variant solved all 17 short Supply mate-in-two tasks at 5000 visits, and all six mate-in-three tasks at 250000. Exact outcome mistakes remained rare in the sampled small endings. The graph-aware engine's score versus material was 0.521 (0.375–0.646 bootstrap range). The learning pilot did not demonstrate stronger play. These shallow, small, specialist-engine comparisons are not Stockfish or human tests.

The geometric bound ceil(lambda/4) <= beta <= lambda holds for frozen inert blockers after contracting uncuttable channels; four lines can be cut at one square. Only 51 of 8235 sampled active non-king targets (51/2269 finite-cut cases) saved blockers by overlapping cuts. The naive general Minimum Label Cut reduction failed. Rook mate is impossible in original Supply; a symmetric two-step diagonal king beacon is a restricted minimal repair, and the report enumerates 212240 White-to-move rook wins with a fresh budget. The repair is not adopted. A shared relay intervention changed both armies on 85/1925 moves versus 4/1933 pure blocker moves, but its rook endings mostly remained drawn and the rule differs from v0.3. Forty-four of 45 cap draws had repeated three times; retrospective threefold reduced mean length 122.1 to 86.1 plies. The 960 census, directed links, autonomous pieces, alternative movement, redundant links, safe landing and final-unit exceptions remain candidate material, not validated improvements.

The report HTML is archived in full. Its referenced companion lab, raw data, code and tablebases were not supplied. An earlier assistant statement that the attachment was inaccessible was mistaken; the actual report was available and has now been read and preserved. The prior Deep Research retrieval attempt returned a plan, not a verified research result. Do not treat any reported numerical result as reproduced merely because it appears here.

### Decisions and rejected alternatives (first person)

With Astra's findings in mind, I decided to investigate adversarial coupling and the future value of supply, rather than relying on instantaneous network disruption. I first explored a shared king-like relay with penetrating beams alternating rook/bishop geometry every three plies. I suggested an inaccessible 2x2 or 3x3 chamber and tried the resulting clipped 9x9, 3x3 chamber prototype. I did not like it. I prefer a shared Golden Knight that can travel on the ordinary board. I rejected intersecting-line interference; a 10x10 board, hex and toroidal geometries were considered but deferred. I wanted a symmetric board with one central starting square, so I chose 9x9 and e5.

- Golden Knight: both players can move it like a knight on their turn; it cannot capture or be captured, does not attack, blocks sliders, and directly supplies every piece a knight jump away, propagating through that side's ordinary components. Shared position couples both armies' optimization.
- Backward pawns: retreat one square straight into a vacant square, no backward captures. Forward double-step may be repeated after returning home. Removes monotone advancement for quiet pawn moves and gives pawns reversible infrastructure roles.
- General: my mounted ninth back-rank piece moves like a knight. An active enemy's geometric attack unlocks a swap with the shared knight, regardless of the General's supply, using the whole turn and respecting own king safety. Threats can expand opposing action sets and cause nonlocal changes.
- Queen: my sketch limits orthogonal movement to three and diagonal movement to two, with blockers. A balance choice, not a hardness argument.
- Supply fatigue: I accepted the assistant's reserve suggestion. Newly disconnected units retain capture/check through their next own turn; reserve does not itself seed other units. Reconnect to refresh. The full reserve mask belongs in game state and repetition keys.
- Keep deterministic perfect information, royal kings, checkmate, one action per turn, 160-ply cap, automatic queen promotion, no castling/en passant. Do not adopt the beacon or threefold yet; backward pawns invalidate the old monotonic no-progress bound.

I liked playing the resulting prototype. This is a qualitative owner observation only. I want the three new mechanisms and fatigue tested as hypotheses, not marketed as proven computational resistance.

### Evidence and limitations

Fresh local Node opening enumeration reproduced Supply 20/400/8892 and v0.3 32/988/32027 sequences at depths 1/2/3. The test script is committed. Earlier chat reported 16 random positions per version (30.38 vs 39.75 average legal moves; 19.08 vs 201.95 ms depth-two timing), 151 legal shared jumps across 32 positions (17 affecting both armies, maximum 10 affected pieces), four swaps, and approximately 20% fewer nodes with shared movement and swaps disabled. These sampling procedures and raw data were not preserved, so the numbers are recorded as previously reported exploratory evidence, not freshly verified experiments. No independent re-run of the reported full rook tablebase, timing trials or other Astra raw experiments is asserted. Prototype verification earlier in chat reported targeted tests and random play; the fresh check here is opening enumeration only.

### Mathematical interpretation and next steps

The static game graph is not the same as move-selection complexity. A fixed 160-ply horizon with polynomially bounded actions yields a polynomial-time generalized exhaustive algorithm, with impractical exponent; a polynomial horizon gives a PSPACE upper bound. The natural explicitly encoded finite-state generalization with infinite plays scored drawn admits an EXPTIME upper bound. None is a hardness proof. For v0.3 use board, neutral location, reserve mask, side and horizon in state; a future repetition key must include all rule-relevant rights. Reversibility can aid caching. Conditional swaps and shared activation are inexpensive to enumerate. The hypothesis is that the interaction makes long-horizon quiet decisions difficult, not that storing a richer state is itself hard.

Freeze the new HTML, preserve the controls, test exact small endings and quiet decisions, match time and node budgets separately, optimize specialist engines, isolate each mechanic with ablations, and test human comprehension and skill progression. The user has not approved a final ruleset or success threshold. The owner contributed the shared knight, chamber idea, backward pawns, symmetric board, queen sketch, General and gameplay judgments; Astra contributed the audit; the chat assistant proposed supply fatigue, formalized rationale, implemented prototypes and drafted this record. Remote PDF compilation and build status need separate verification.

**Consolidation follow-up:** Refreshed both LaTeX title dates to 17 December 2026; no mathematical or gameplay changes. The PDF workflow had not returned a run for the preceding documentation commit when checked. The source files are committed; the rendered PDFs are not yet verified.


---

## 004 · A from-scratch classical-chess control

**Recorded:** 2026-12-17T19:33:11-05:00  
**Stage:** Exploratory external-engine comparison; not a controlled rating trial  
**Prior commit:** 2d91d2cc3ae16cf3b80c6bc53ecc8fe8aca55a8b (before evidence archive)

I asked GPT-6.2 (Sol 6.2 High in my notes) to implement a standalone ordinary-chess prototype and its own engine, without importing predecessor engine implementations, opening books or trained models. The engine uses established tree-search algorithms and handmade chess heuristics, not traversal alone. I wanted to see whether the same search architecture could play a familiar game before trying to argue that Alyton presents particular evaluation difficulties. Luna v0.2 adds manual opening handoff and FEN import; exact comparison of the extracted makeEngine() functions confirms identical engine code.

I manually relayed matches with Chess.com's Maximum opponent (advertised 3200 in my setup). I reported two unassisted performances around 1400 with blunder-level opening reviews. One is documented as a Black loss in 29 moves, review rating 1450; the other has no retained PGN, exact rating, review or outcome in the supplied evidence. Neither unassisted game's exact time budget is confirmed. I then played the first ten White moves and gave Luna control at 11.b3 (six seconds per move). It played 23 White moves and lost at 33...Qf5#. The combined White review rated the performance 2000, accuracy 81.8%; Black received 2600 and 97.1%. The documented 550-point difference is not an Elo improvement or a causal estimate. Color, position and compute are not matched, the sample is tiny, and the 2000 review includes human moves.

**Changes:** archive both HTML snapshots, two PGNs, original review screenshots, printable PNG versions and an evidence README under research/chess-baseline/ (commit 92f274808e978e0253b3299c0fab3fd9f206d87e); update paper (first person, methods, findings, move scores, figures), design record, research archive index and main README. The original screenshots are preserved; the assisted figure is cropped to the review panel. Local Node replay using Luna itself confirmed 57 and 66 legal plies, each terminal checkmate; this is not independent rule verification. No engine code was modified. This consolidation does not address the separate v0.4 adoption or Astra's later v0.3 audit.

**Next:** build a matched Alyton port, use controlled openings and color pairs, record per-move node/time and move labels, calibrate playing strength separately within each game, and compare regret against exact or independently validated decisions. No resistance, reliable rating or hardness result follows from these observations. The owner conducted and supplied the games and screenshot reviews; GPT-6.2 implemented the engines and assisted with the research record. PDF workflow status is to be verified separately.

---

## 005 · From a prototype to a private playable platform

**Recorded:** 2026-12-18T00:42:41-05:00  
**Stage:** v0.4 adoption, engineering and verification  
**Prior commit:** 5d71d92b69d1bcb877092c51beed75ef551fc065  
**Site source:** be1de25d297e652c2ddc179936917e8b53a8f30c · Cloudflare Worker and D1, deployed with owner-only access.

The owner supplied the v0.4 prototype and directed that it take precedence over earlier drafts. This preserves the nine-file game, forward-only pawn captures, retreats, restricted queen, reversible shared knight, conditional General exchange and temporary reserve. It adopts automatic full-state threefold and drops the earlier 160-ply cap. The browser, simulations and authoritative server use one independent rules implementation. The reference and a derived test fixture are preserved under prototypes/golden-knight-v04. Branch on the full legal state. Include the occurrence history when evaluating a line.

**Reasons and alternatives.** A reset on pawn moves can recur forever with reversible pawns. A bare placement key also hides reserve. Threefold handles both problems and leaves long non-repeating games possible. It can still encourage sterile repetition. The prior v0.3 audit remains evidence about the old game. Its fixed-horizon bounds, exact endings and error counts do not automatically transfer. Aster uses a move-ordering table instead of trusting score bounds computed under other histories. Connectivity is rebuilt for correctness. Incremental repair remains open.

**Changes and attribution.** The owner set the objectives and restricted release to the owner. ChatGPT/Codex implemented the application, original graphics, rules port, Aster and baseline, test harness, operations and documentation with Luna and the prior mathematical work as references. See [source](alpha/), [context](alpha/CONTEXT.md), [verification](alpha/VERIFICATION.md), [operator notes](alpha/OPERATIONS.md), README and the new report sections. The platform source is versioned separately from this research repository. This commit stores the private release snapshot. The hosted asset map excludes the research archive, engine reference, local identities and test data.

**Evidence.** New perft 32/988/32027. An 80-path differential test matched 8,782 states. The policy prioritized General swaps, so frequencies are not representative. Separate local Chrome contexts completed a private game by threefold after reconnection, played rated with a spectator, persisted results and checked nine lessons. Identity in those tests was simulated at the local adapter boundary. The private hosted deployment succeeded, D1 reported the seven expected tables and an unauthenticated browser reached the sign-in gate. No hosted multi-user or production-scale claim is supported. No outside players were invited. Hosted admin identity is unset until an owner account is selected. Two short offline smoke matches repeated quickly. No strength, fairness or hardness conclusion follows.

**Next.** Confirm hosted account journeys when access permits, exercise longer clocks, test abuse controls and operator cleanup, and quantify how Aster handles quiet repetitions under matched node budgets. Maintain the research boundary and preserve all original records.

## 006 · Castling and visible supply routes

**Recorded** 2026-12-18T01:15:35-05:00  
**Prior commit** 21e8c98ec50c6027a342dd20774a0981bbbff502  
**Site source** 671b01046983a12ef51f86fe2427c50e2ecfabed · private deployment, version 2

The owner requested castling and a permanent thin network with a stronger green selection. Golden Knight v0.5 adds one action on either wing. On this nine-file board the king always travels two squares and the rook three. The original v0.4 prototype and existing games keep their rules. The server, both engines, board, analysis and exports use the common rules module.

The position key gains four irreversible rights. Returning home cannot restore them. Along any history the rights set can change at most four times. The new paper and design sections give the resulting five-interval termination bound and a ten-ply example where Black castles and the a8 pawn enters reserve. The rendering deduplicates reciprocal links and emphasizes a shortest path while leaving the network visible.

Local tests covered all four castles, safety and blockers, rook loss, permanent rights, old game imports, the server move gate, both engines, ten lessons and desktop and mobile layouts. The earlier 8,782-state comparison passed in compatibility mode. The v0.5 castles have targeted tests only. Access remains owner-only. The hosted service reported success. Authenticated gameplay was exercised locally with test identities. Effects on opening balance and engine difficulty remain unknown.


## 007 · Simpler alpha interface and faster board interaction

**Recorded:** 18 December 2026 (exact time not recorded)  
**Prior commit:** d62b3843bf67f89ce1a1c56022b3d7acf375d3a4  
**Responsiveness commit:** f4e5d2162f276a8d900bcba5cb82493704e9045b  
**Interface commit:** 315a52165f172b1079e69021e83ea882f6baf00b

The owner reported sluggish move response and requested a real home screen, a direct rules reference rather than scripted lessons, no analysis page, a low-key credits page with a GitHub link and no personal name, Vs bot as the main mode, and multiplayer marked coming soon. The mirrored alpha frontend now has these routes. Local pass-and-play and stored game replay remain. Existing multiplayer backend and table links are retained; new online options are removed from normal navigation, not disabled at the API level. No rule, engine or database change was made.

The earlier client waited for the server before painting moves and recreated every board square, measuring its layout on each selection. The revised client validates a chosen move locally, displays its resulting position before awaiting persistence, then reconciles against the authoritative response or rolls back on failure. It caches supply graphs per immutable position and tests only selected-piece candidates, updates existing square nodes, removes supply pulsing and shortens opponent animation. Dragging clears its transform before committing. Game creation skips the redundant table fetch.

**Verification:** A fixed-seed 70-position walk compared selected-piece move lists with the full legal list at all 81 squares (5,670 comparisons, all equal). Syntax and rules/credits markup checks passed. Actual client accept/act functions and shared rules were exercised in an isolated JavaScript harness with stubbed network/DOM: immediate preview, one acknowledgment, rejection rollback and stale-response rejection all passed. Updated browser regression tests target navigation, delayed acknowledgment, rollback, drag, reload and bot response; not executed in this chat. Earlier full browser tests are retained in Git history; backend tests are unchanged. Neither rendered layout nor production latency has been measured. The Site checkout and deployment still require synchronization and verification. No hosted update is claimed.

## 008 · Board input, analysis arrows and four named opponents

Recorded 2026-12-18T15:10:09-05:00  
Prior commit 6b175dee29aad7bf99bd427312fba665756573e4  
Private Site source f138f3ea9ba7bf09590adfd6cea18829baaee36c, deployment 4

The owner asked for smoother drag-and-drop, a visible supply switch, four named bot levels and board annotations. In the edge-grab test the previous drag image was 23 CSS pixels away from the pointer on each axis. An illegal drop selected another friendly piece and losing window focus left a piece floating. The new drag image follows the cursor independently of the original square, with a touch offset and a separate target outline. Input cancellation and illegal drops restore the source. Starting from a scrolled mobile setup now brings the upper ranks back into view.

Arrows and highlights are private to the current board view. They survive orientation changes and supply toggles, and clear on a position change. The standard game rules, two search implementations and database schema are unchanged. Alpha, Beta, Gamma and Delta use the existing time budgets with different search depth settings. Treat the level names as configuration labels. Their relative strength has not been measured in a match series.

Local rules, engine, API and Chromium tests passed, including rejected move rollback, pointer cancellation, flipping a marked board and simulated touch. All four bot profiles made a reply and kept their names on reload and in the archive. See [the test record](alpha/VERIFICATION.md). The hosted alpha remains owner-only.

## 009 · A random baseline for Baby

18 December 2026. Alpha now samples uniformly from legal actions, replacing depth-one evaluation. Existing Alpha tables use the new policy on future moves. New bot events identify Random separately from earlier Aster evaluations. The other three profiles are unchanged. Opening selection intervals, engine, API and browser checks passed. Site source 876e3c1ce08c3d7c7769d8447e66b825b166c985.


## 010 · Comparative engine difficulty, exact win fragility and an upper bound

**Recorded:** 20 December 2026 (consolidation date; exact time not recorded)  
**Prior main:** `9ea309ac685b6abcb9df6ba0be0821b0b873022b`  
**Original private research commit:** `7485d0e4b70e86da1f1c3d73f62896edd64d4ff7`

**Objective and changes.** The owner requested quantifiable comparisons against chess and Arimaa, theoretical classification and a separate private research branch. Astra (GPT-6.3 Extra High) ran the pilot without changing rules. Preserve the complete 22-file research directory, including HTML, exact solvers, raw decisions, protocol, code, validation and instructions; update `design.tex` (accessible investigation), `paper.tex` (formal proof, methods and results), title dates, bibliography and archive/project indexes. Preserve previous entries and the original research branch; no alpha or deployment changes.

**Mathematics.** For an explicitly generalized odd n >= 9 board, Astra gives a singly exponential forced-win algorithm even with an explicit prior legal history: redirect future entries into previously twice-seen keys to a draw sink, then compute the designated-player reachability attractor. Decreasing rank avoids repetition; from outside, the opponent can prevent a win. Time 2^O(n^2) poly(input length), an EXPTIME upper bound, not a hardness reduction. A constructed f5-d4 move cuts two defensive channels and disconnects five pawns; reserve and ten legal reconnection replies illustrate why static Minimum Label Cut does not immediately imply game-hardness.

**Evidence.** Primary samples of 192 winning rook roots per game matched on shortest mate distance (48 each of 3, 5, 7, 9 plies). At 16k nodes W/F counts were Alyton 105/99, chess 192/166, 9x9 control 192/171; 12 ms win counts 148/192/192. Initial quantitative gaps passed; stronger predefined criterion failed because random win preservation averaged 6.0% Alyton vs 93.5% chess, with disjoint rootwise ranges. Separate JS sample had 107/192 vs 192/192 wins preserved at 16k; enhanced Alyton 114/192. Study A145 has one winning move out of 25, mate in nine plies; the drawing Rb5 was chosen even at 256k nodes. Fatigue and gold-supply interaction: 74,192 wins versus 46,712 with fatigue alone and 248 in either fatigue-off case, on the same 34,984,464 roots, net 27,480. Effective d3 branching among completed early random trees was 9.92, 11.98 and 15.60, two Alyton caps. Arimaa averaged 20,903 distinct full-turn successors; rabbit races differ from rook studies. No Sharp/Stockfish or human trial.

**Verification and attribution.** Astra reports 13,491 first-choice checks and 5,664 deterministic rerun records; corrected a third-occurrence bug in its secondary code before final reporting. Primary grid 8,736 plus 576 Aster decisions; secondary archive 8,232. Timing variation and an interruption are retained. Sol read the report, protocol and numerical summaries and drafted the two documents; no independent rerun of the benchmark or peer review is claimed. The owner selected the question and requested two expository levels. No global resistance or mathematical hardness lower bound is asserted.

**Next.** Freeze v0.5; match winning-choice densities, legal counts, mate distance and forcing status in defending and attacking studies; use competent-play middlegames, independent reference decisions, comparable specialists and CPU budgets. Pursue a mechanically checked forced-switch construction. More unmatched rook wins would not fix the confound.


## 21 December 2026 — Revised authored research manuscript

The owner provided the assembled Overleaf source and asked to replace the older formal report with `Alyton.tex`. The prior report's detailed pilot protocol, numerical records, replication limitations and replay verification are preserved in `design.tex`; historical commits retain the superseded source. The new manuscript includes the original bibliography, both stored Luna review screenshots, a redrawn diagram of the verified overlapping-channel example, and clarifications to the computability proposition and abstract. The README links prominently to the research paper. The private alpha and game rules are unchanged. This is a manuscript consolidation, not a new experiment or independently replicated mathematical result.

## 21 December 2026 — Private multiplayer beta candidate

At the owner’s request, Codex extended the existing Sites service and D1 schema under alpha/. The rule and Aster engine sources were preserved. A single queue ticket accepts multiple clocks. The human search window is 20 seconds. Nearest-rated bot assignment, a direct rated bot option and server validation add a new opponent population. Alpha, Beta, Gamma and Delta begin at 100, 400, 1000 and 2000 Elo. These are proposed matchmaking values, with no empirical calibration. Keep rated bot and human outcomes separate. Queue fallback, player-selected difficulty, latency and engine budget can all bias later estimates.

Local tests covered person-to-person play in two browser contexts, clocks, the fallback deadline, retries, server-only bot actions, consent withdrawal and a 312-ply legal replay. See the [verification record](alpha/VERIFICATION.md) for test scope. No changes to the mathematical game, manuscript or existing comparative pilot were made. No participant study was started or private gameplay dataset committed. Owner approval is required before expanding access.

The [independent GitHub check](https://github.com/Y-L77/Alyton/actions/runs/50748671494) of `ef99525` passed on Linux after correcting the test import path to the preserved v0.4 reference. It verified the packaged module and two browser contexts, compared 8,782 positions on the legacy path and measured 108,332 bytes of selected fields across a synthetic 312-ply record. This measurement excludes indexes and general database overhead. The Windows workspace disconnected before Sites publication. Hosted checks remain a separate release gate.

## 21 December 2026 — Owner-only beta deployment

Sites version 7 deployed from Site commit `401f116353fe2e705af4d0c9643acf8693e3c43d`. The 39 release files matched the private application tree at `235be55` after line-ending normalization. The rules, API, engine, queue, storage and both Chrome suites passed again on Windows. Production retained the existing DB binding. The new move and reset tables were visible and all prior account and game record IDs were present after migration. Access remained owner-only.

The hosted sign-in gate was verified. The test browser had no authenticated owner session, so the hosted dashboard, server search timing and live cross-account pairing remain unverified. Check those before expanding access. No player study was run.

## 21 December 2026 · Season Zero candidate (v0.6)

Prepared a matching source snapshot and archive for Sites version 8, source 0dd9fd249bd974b098fa5230c4dd8d18bd11f2c8. This is a save-only checkpoint. The public v0.5 deployment and production database were left unchanged pending approval. The versioned rules and pre-existing migrations are unchanged. The candidate adds provisional rating policies, persistent bot profiles, human-first fallback, participant chat, optional founding awards, season checkpoints and on-demand local Game Review.

Synthetic testing rejected a stochastic Beta-0 design that underperformed Beta. A two-search mixture reduced average capped move loss from 67.1 for Beta to 29.9 for Beta-4 on 20 fresh seeded positions under a shallow shared-engine reference. Gamma and its variants were indistinguishable on the initial 12-position metric. These are tuning observations. They do not calibrate ratings, establish engine resistance or validate move labels. The 16-position quick/deep sample produced no exceptional awards. No human study ran and no match chat enters exports.

See [release report](alpha/SEASON_ZERO.md), [synthetic observations](alpha/tests/season-sample.json), [verification](alpha/VERIFICATION.md), [database](alpha/DATABASE.md) and [operations](alpha/OPERATIONS.md). Hosted CPU limits, real cross-account smoke tests and a verified recovery point remain launch concerns.

## 22 December 2026 · Review interface and membership

[0.6.1](alpha/REVIEW_UPDATE.md) adds per-player move counts and on-board grades, a rolling free review window and owner-managed Premium. Quick and Deep retain the same grading criteria. Review access records and membership changes are operational data, excluded from research exports. No participant data was used to test the new flows. No gameplay study, engine-strength claim or recalibration follows from this work. Any future study of review use would have to account for access limits and self-selection.
