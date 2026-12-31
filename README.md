# Alyton

**[Play Alyton](https://alyton.outgoingcargo65.chatgpt.site/) · [Learn the rules](https://alyton.outgoingcargo65.chatgpt.site/#learn) · [Watch *Killing Stockfish with Mathematics*](https://www.youtube.com/watch?v=t1BWFbWLqA4) · [Read the paper](Alyton.pdf)**

What if you could disable half an army without taking a single piece?

Alyton is a 9×9 chess variant with a shared Golden Knight. Every piece needs a line of supply to capture or give check. Moving one piece can cut several lines at once, and the same move can reconnect your opponent’s army.

I built Alyton to investigate a question. Can we design a game where human intuition gives us a competitive advantage over a computer?

## Your first game

White moves first. Checkmate wins. Start [against a bot](https://alyton.outgoingcargo65.chatgpt.site/#play) or [invite a friend](https://alyton.outgoingcargo65.chatgpt.site/#multiplayer). Turn on **Show supply lines** and select a piece to trace its route.

- **Supply.** Friendly pieces link when either defends the other. Follow those links back to your king to stay supplied.
- **The Golden Knight.** Either player can spend a turn moving it like a knight to an empty square. It cannot capture or be captured. Pieces a knight’s move away from it supply their entire connected group, on either side.
- **Reserve.** A piece that loses supply can still capture and give check through its next turn. After that, it can only move to empty squares until it reconnects, with one special swap for the General.

The [full rules](https://alyton.outgoingcargo65.chatgpt.site/#learn) cover the General, retreating pawns, the queen’s shorter range, castling and draws.

## From graph theory to the board

Imagine freezing a position and asking how few squares you could block to isolate a piece from its king. Each square acts like a label shared by every line of defense passing through it. Blocking the square removes all those connections together.

![Two supply routes cross a single square. Occupying it cuts both routes.](research/figures/supply-disruption.png)

This is a restricted form of **Minimum Label Cut**. The geometry matters. Only a rank, a file and two diagonals can cross a given square. The [paper](Alyton.pdf) explains how that restriction gives a factor-four approximation for the static blocker problem. The complexity of playing the full game remains open.

## What happened in the endgames?

I gave the same experimental engine 16,000 search nodes per position and asked how often it could keep a forced win. Each sample contained 192 winning rook endings matched by distance to mate.

| Game | Wins preserved | Rate |
| --- | ---: | ---: |
| Chess | 192 / 192 | 100% |
| 9×9 chess control | 192 / 192 | 100% |
| Alyton | 105 / 192 | 54.7% |

There’s a catch. A random legal move kept the win in roughly 94% of the sampled chess positions and only 6% of the Alyton positions. The experiment found unusually fragile wins. It leaves open how much of the gap comes from search difficulty, and whether humans handle those positions any better. **Stockfish itself was never the test engine.**

[Reproduce the pilot](research/engine-pilot-2026-12-20/README.md) · [Inspect the data](research/engine-pilot-2026-12-20/) · [Explore the earlier designs](research/README.md)

## Run locally

Use Node.js 22.14 or later. The core app uses Node’s built-in SQLite support.

```sh
git clone https://github.com/Y-L77/Alyton.git
cd Alyton/alpha
npm start
```

Open [127.0.0.1:4196](http://127.0.0.1:4196). The local server uses test identities and its own database. Keep it on loopback.

```sh
npm test
node tests/beta.mjs
npm run validate
```

## Explore the project

| Start here | What’s inside |
| --- | --- |
| [Game rules](alpha/shared/rules.js) | Move generation, supply, reserves and repetition |
| [Engine](alpha/engine/) | Search, evaluation and move review |
| [Web app](alpha/) | Multiplayer, rankings and local development |
| [Manuscript](Alyton.tex) · [Design notes](design.tex) | Proofs, assumptions and open questions |
| [Research log](RESEARCH_LOG.md) · [References](references.bib) | Decisions, revisions and sources |
| [Prototypes](prototypes/) | Earlier playable experiments |

To build the papers locally, run `latexmk -pdf Alyton.tex` and `latexmk -pdf design.tex` from the repository root with a TeX distribution and BibTeX installed.

## Get involved

Try a game, [report a reproducible issue](https://github.com/Y-L77/Alyton/issues), or build an engine. If you find a better move, include the starting position, side to move, reserve flags and castling rights. Two identical-looking boards can have different legal moves.

Alyton is an independent research project by [Y-L77](https://github.com/Y-L77). The findings are preliminary and have not been peer reviewed. I use AI assistance for literature discovery, implementation, writing and criticism. I’m responsible for checking the work.
