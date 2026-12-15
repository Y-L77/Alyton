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

## Method

I will investigate existing games and mathematical literature, compare and eliminate candidate problems, derive mechanics from a suitable construction, and implement a minimal prototype. I will then evaluate it through human playtesting and controlled computational experiments, revising or rejecting the design when the evidence warrants it.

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

**Initialization · 15 December 2026**

The research direction and design constraints are established. No mathematical candidate, game rules, engine, theorem or experimental result has been finalized. This is an independent investigation, not a peer-reviewed publication.

The intended final outputs are a technical report, a reproducible implementation with experiments, and a video essay provisionally titled *Killing Stockfish with Mathematics*. The title is a creative framing, not a claim that any engine has already been defeated.

I use AI assistance for literature discovery, drafting, implementation and criticism. I remain responsible for reviewing the mathematics, sources and conclusions. Substantive contributions and changes will be documented in the research log.

