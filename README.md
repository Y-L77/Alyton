# Alyton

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

## Current playable candidate: Supply Chess

**[Download the current browser prototype](prototypes/supply-chess/index.html)** (use GitHub's Download raw file control, then open the HTML locally in a modern browser; no server or installation needed).

An 8 × 8 chess variant in which friendly geometric defense links form a supply network rooted at the king. A disconnected piece can move quietly but cannot capture or give check. Both networks update after every move. The present version includes a local heuristic opponent, local two-player mode, hints and visible supply links.

This is the first candidate that elicited an explicitly enthusiastic response from the project owner during playtesting. It is the active exploratory design, not an adopted final ruleset or evidence of engine resistance.

| Earlier direction | Status |
| --- | --- |
| Shared king/knight Geography and owned-path races | Mathematical inspiration; not adopted as the main game |
| [The Golden Knight](prototypes/golden-knight/index.html) | Archived playable Astra prototype; shrinking-board and neutral-piece experiment |
| Double Bind | Rejected as the flagship: Hex-like placement and massive offer branching |
| Vacancy-chain chess | Preliminary Astra proposal; not adopted; finished rules/code unavailable |

See [the experiment archive](research/README.md) for the earlier reports and the distinction between reported, verified and speculative results. Run `node tests/supply-smoke.cjs` and `node tests/golden-opening.cjs` from the repository root (Node.js 18+).

## Method

The original workflow began with a broad mathematical survey. After several proposals missed the intended chess-like feel, I shifted to iterative game design: use mathematics to generate mechanics, playtest early, and investigate the surviving design rigorously. One ordinary move per turn is now a strong preference; large action spaces are not a goal in themselves. I will evaluate promising constructions through human playtesting and controlled computational experiments, revising or rejecting them when evidence warrants it.

I do not assume that worst-case complexity implies practical engine weakness. The evaluation protocol, baseline games, resource budgets and metrics will be specified before comparative experiments. Negative results belong in the record.

## Read the documents

[![LaTeX build](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml/badge.svg)](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml)

**[Read the research paper (PDF)](https://github.com/Y-L77/Alyton/blob/pdf-preview/paper.pdf) · [Read the design document (PDF)](https://github.com/Y-L77/Alyton/blob/pdf-preview/design.pdf)**

These links point to the latest successful build, generated automatically from `main`. The preview branch remains inside the private repository. If a build fails, the last successful PDFs remain available; consult [build status](https://github.com/Y-L77/Alyton/actions/workflows/latex.yml) and [preview provenance](https://github.com/Y-L77/Alyton/tree/pdf-preview) to verify freshness. Links become available after the first successful build.

## Research documents

| File | Purpose |
| --- | --- |
| [design.tex](design.tex) | Living investigation: sources, candidate analysis, definitions, constructions and experimental plans. |
| [paper.tex](paper.tex) | Readable, rigorous technical report, developed from verified findings. |
| [RESEARCH_LOG.md](RESEARCH_LOG.md) | Timestamped interpretive history of research and repository changes. |
| [references.bib](references.bib) | Shared bibliography. |

Build the LaTeX documents with `latexmk -pdf design.tex` and `latexmk -pdf paper.tex` (a TeX distribution with the listed packages and BibTeX is required).

## Research status

**Exploratory prototypes · 15 December 2026**

Supply Chess is playable and is the current candidate. A smoke test confirms its opening supply behavior, the owner's screenshot example, capture restrictions, reconnection, blocking and check. Earlier Astra results are archived as reported evidence, not independently reproduced experiments. No final ruleset, practical resistance result, new hardness theorem or human–engine advantage has been established. This is an independent investigation, not a peer-reviewed publication.

The intended final outputs are a technical report, a reproducible implementation with experiments, and a video essay provisionally titled *Killing Stockfish with Mathematics*. The title is a creative framing, not a claim that any engine has already been defeated.

I use AI assistance for literature discovery, drafting, implementation and criticism. I remain responsible for reviewing the mathematics, sources and conclusions. Substantive contributions and changes will be documented in the research log.

