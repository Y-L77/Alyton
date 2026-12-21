# Alyton

**[READ THE RESEARCH PAPER](Alyton.pdf)**

**Can I design a game that is easy to play, but genuinely difficult for a computer to play well?**

*An independent applied mathematical investigation into computationally resistant strategy games.*

## Introduction

I am interested in the gap between solving a game and knowing how to play it well. Chess is not solved, yet chess engines play at a level far beyond humans. I want to investigate whether I can use research mathematics to design a chess-inspired game in which identifying a strong move is itself a difficult computational task, without making the rules or human play unnecessarily complicated.

My starting point is mathematics rather than a collection of novel rules. I intend to examine existing mathematical problems, preferably open problems in combinatorics and optimization, and work backwards from their structure into playable mechanics. A problem with established computational hardness is also a valid starting point. The objective is to apply research mathematics, not to claim that I have solved an open problem.

## Design objectives

- **Computational resistance:** aim to make strong-move selection and evaluation more demanding than in relevant predecessor games. Human competitiveness against engines is an additional ambition, not a prerequisite.
- **Mathematical foundation:** favor a rigorous connection between move quality and the underlying problem; a provable structural correspondence is an acceptable fallback.
- **Playability:** keep the rules and move legality intuitive, reward learning and strategic skill, and make the game enjoyable.
- **Game model:** deterministic, perfect-information play with guaranteed termination independent of clocks.
- **Practical design:** start from chess and an 8 × 8 board, but allow substantial changes to mechanics or board geometry when justified. Aim for approximately ten minutes of play at a reasonably fast pace.

## Current candidate · Golden Knight v0.5

[Open the private Site](https://alyton.outgoingcargo65.chatgpt.site) · [Application source](alpha/) · [Rules and project context](alpha/CONTEXT.md) · [Verification](alpha/VERIFICATION.md) · [Operations](alpha/OPERATIONS.md)

[Golden Knight v0.5](alpha/CONTEXT.md) adds castling to [the original v0.4 game](prototypes/golden-knight-v04/index.html). Move the king from e to g or c to send the rook from i to f or a to d. The shared rules module includes remaining castling rights, reserves, placement, the shared square and the side to move in the repetition key. The third occurrence draws automatically unless checkmate or stalemate ends the game first. There is no fixed turn cap. Existing v0.4 games retain their original rules.

Thin lines show the complete supply network. Select a piece to trace a shortest path in green. The tenth lesson covers castling.

The [multiplayer beta candidate](alpha/) adds multi-clock matchmaking, rated bot play, an event ledger and a leaderboard to the existing Site. The [verification record](alpha/VERIFICATION.md) distinguishes tested source from hosted availability. Keep the deployment owner-only until explicit authorization. See the [database notes](alpha/DATABASE.md) and [operating manual](alpha/OPERATIONS.md). Never serve this repository as a static root.

From `alpha/`, run `node scripts/build.mjs`, then `node scripts/local.mjs`. Test v0.5 and check v0.4 compatibility against the private reference with `node tests/rules.mjs ../../prototypes/golden-knight-v04/reference.cjs`. The original prototype, controls and earlier findings are retained below.

## Earlier playable candidate · Golden Knight v0.3

**[Play Golden Knight v0.3](prototypes/golden-knight-v03/index.html)** (download the raw HTML and open locally in a browser).

A 9 × 9 board with a shared, nonattacking, uncapturable Golden Knight at e5. Both players can move it; pieces a knight jump away become supply roots for their friendly component. Pawns may retreat without capturing. The General moves like a knight and may swap with the neutral knight when attacked by an active enemy, using its turn. The Queen has limited sliding range. Supply fatigue gives newly disconnected pieces temporary reserve through their next own turn. The prototype has a local heuristic opponent, two-player play, hints, undo and visible supply; backward pawns and fatigue can be disabled at setup.

| Version | Status |
| --- | --- |
| [Golden Knight v0.3](prototypes/golden-knight-v03/index.html) | Superseded control. Owner found it fun |
| [Supply Chess](prototypes/supply-chess/index.html) | Original 8 × 8 control |
| [Relay Chamber](prototypes/relay-chamber/index.html) | Rejected after owner playtesting; archived unchanged |
| [Earlier Astra Golden Knight](prototypes/golden-knight/index.html) | Archived shrinking-board experiment, distinct from v0.3 |
| Geography, Double Bind, vacancy chains | Earlier proposals retained in research archive |

[Astra's full Supply Chess audit](research/astra-supply-audit.html) is archived unchanged (download and open locally for diagrams, math and search). It found nearly identical effective branching in the original game and reduced-rule control, an endgame defect, and geometric limits on static cuts. This motivated a revised hypothesis about long-horizon, reversible and shared supply. Its reported experiments are not independently reproduced; the companion code/data were not provided.

Run `node tests/v03-perft.cjs` to reproduce the baseline and v0.3 opening sequence counts (20/400/8892 vs 32/988/32027). See [the archive](research/README.md) for prior functional checks and evidence status.

## Classical-chess engine control

[Chess baseline experiment](research/chess-baseline/README.md): playable independent Luna engine, opening-handoff version, two PGNs and the original review screenshots. Two unassisted performances were reported near 1400 (one documented at 1450); a human-assisted opening game was rated 2000 in Game Review. These are preliminary single-game estimates, not measured Elo or evidence of Alyton resistance.

## 20 December: comparative engine pilot

[Readable investigation](design.tex) · [Research paper](Alyton.tex) · [Astra's original report](research/engine-pilot-2026-12-20/Alyton-Difficulty.html) · [Replication instructions and data](research/engine-pilot-2026-12-20/README.md).

At 16,000 nodes the common positional search preserved 105/192 selected Alyton rook wins versus 192/192 in chess and the 9 × 9 control. Fastest-mate counts were 99/192 versus 166/192 and 171/192. The stronger planned criterion failed: a random legal move preserves victory 6.0% of the time in Alyton versus 93.5% in chess, with disjoint rootwise ranges. The result concerns fragile endings, not overall game difficulty. The pilot also establishes an EXPTIME upper bound for the explicitly generalized forced-win problem with threefold repetition, not a hardness lower bound. Sol reviewed the report without independently rerunning the experiments.

## Method

The original workflow began with a broad mathematical survey. After several proposals missed the intended chess-like feel, I shifted to iterative game design: use mathematics to generate mechanics, playtest early, and investigate the surviving design rigorously. One ordinary move per turn is now a strong preference; large action spaces are not a goal in themselves. I will evaluate promising constructions through human playtesting and controlled computational experiments, revising or rejecting them when evidence warrants it.

I do not assume that worst-case complexity implies practical engine weakness. The evaluation protocol, baseline games, resource budgets and metrics will be specified before comparative experiments. Negative results belong in the record.

## Read the documents

[![LaTeX build](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml/badge.svg)](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml)

**[Read the research paper (PDF)](Alyton.pdf) · [Read the design document (PDF)](https://github.com/Y-L77/Alyton/blob/pdf-preview/design.pdf)**

The research paper links to the compiled manuscript included with this revision. The design PDF points to the latest successful automatic build from `main`. The automatic research-paper preview is also available [here](https://github.com/Y-L77/Alyton/blob/pdf-preview/Alyton.pdf). The preview branch remains inside the private repository. If a build fails, the last successful PDFs remain available; consult [build status](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml) and [preview provenance](https://github.com/Y-L77/Alyton/tree/pdf-preview) to verify freshness. Links become available after the first successful build.

## Research documents

| File | Purpose |
| --- | --- |
| [design.tex](design.tex) | Living investigation: sources, candidate analysis, definitions, constructions and experimental plans. |
| [Alyton.tex](Alyton.tex) | Research manuscript, with mathematical arguments, preliminary findings, limitations and open problems. |
| [RESEARCH_LOG.md](RESEARCH_LOG.md) | Timestamped interpretive history of research and repository changes. |
| [references.bib](references.bib) | Shared bibliography. |

Build the LaTeX documents with `latexmk -pdf design.tex` and `latexmk -pdf Alyton.tex` (a TeX distribution with the listed packages and BibTeX is required).

## Research status

**Exploratory alpha · 20 December 2026**

Golden Knight v0.5 is the current candidate. The v0.3 control remains playable. Original Supply Chess remains a control. Opening enumeration is reproducible, but greater breadth does not prove greater strong-move difficulty. The pilot yields limited evidence on selected fragile rook wins and an EXPTIME upper bound. No final ruleset, general resistance ranking, hardness lower bound, verified endgame balance or human–engine advantage has been established. This is an independent investigation, not a peer-reviewed publication.

The intended final outputs are a technical report, a reproducible implementation with experiments, and a video essay provisionally titled *Killing Stockfish with Mathematics*. The title is a creative framing, not a claim that any engine has already been defeated.

I use AI assistance for literature discovery, drafting, implementation and criticism. I remain responsible for reviewing the mathematics, sources and conclusions. Substantive contributions and changes will be documented in the research log.


