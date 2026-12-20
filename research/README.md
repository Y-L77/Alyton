# Exploratory research archive

## Source materials

- [Astra independent investigation, 20 pages (extracted text)](astra-independent.txt): supplied AI-generated PDF titled *Alyton / Independent Investigation*, 15 December 2026. Original PDF SHA-256: `cee3b8b8990d43f6fa4077f0d0e6e074cf88c2daa46f34a527a17ebd42d41dc5`.
- [Astra Double Bind notes, six pages (extracted text)](astra-double-bind.txt): supplied AI-generated PDF, 15 December 2026. Original PDF SHA-256: `bedd4602858c3fad3e209a07a5a2f804510b39141e3df49c4d09e1e5549a4c42`.
- [Golden Knight](../prototypes/golden-knight/index.html): original Astra HTML; duplicate submission was byte-identical. Git blob `fec1f56f9768266ffba0b1caa58232a6c1922c81`.
- [Supply Chess](../prototypes/supply-chess/index.html): current ChatGPT-generated HTML as played by the project owner; Git blob `00200b6454d2496b77b4ed3a3e510a9c0025cc64`.

The two report files are text extractions, not the original binary PDFs. Diagrams and layout are not faithfully preserved. The original PDFs remain in the conversation; the underlying experimental kits were not supplied. The reports are preserved for provenance, not endorsed as independently verified.

## Other proposal

Astra's progress message proposed filling the vacancy left by a normal chess move with another piece, repeatedly. It reported 19,848 opening sequences (not distinct positions) and a prospective Hamiltonian-path reduction on larger boards. No final artifact or proof was supplied. Not adopted.

A Deep Research run was initiated, but no completed report was available for verification. An earlier assistant message presenting a ranked shortlist as completed was unsupported and is excluded.

## Verification

Run from the repository root:

```sh
node tests/supply-smoke.cjs
node tests/golden-opening.cjs
```

These reproduce local functional observations and the original Golden Knight engine's opening-node counts. The tests do not establish balanced gameplay or engine resistance. No Stockfish comparison, trained-agent trial, or independently reproduced Astra pilot has been performed.

## First owner observation

The owner responded positively to the supply mechanic and provided a board screenshot, asking why the a1 rook remained supplied. The reconstructed board in the smoke test verifies the clear a1–e1 rook line. It also verifies four isolated white pieces and one isolated black piece. This is a qualitative observation from one player, not a sample of human performance.


## 16–17 December: Astra audit and design revision

- [Can an engine read the supply lines?](astra-supply-audit.html): original self-contained HTML, dated 16 December 2026. SHA-256 `c1350edcbf507a97d96b2b7368d2237682f0b154fc2a78ad07005e43289e495c`. The two supplied HTML copies are byte-identical. The report names a companion lab, C++/JavaScript source, CSVs, certificates and tablebases, but those were not supplied; results are attributed to Astra, not independently reproduced.
- [Relay Chamber](../prototypes/relay-chamber/index.html): exact rejected experimental HTML, SHA-256 `fe2ecbdc0e9a48600db2ec6380dbf158cbc1c4a2a6387c9b94e93d56873ce156`.
- [Golden Knight v0.3](../prototypes/golden-knight-v03/index.html): exact new experimental HTML, SHA-256 `38453382cba7e5b3e4e3c3004e033f077c11dcd5acaa9acfc85020f1ccf3d594`. Distinct from the earlier shrinking-board prototype.

The updated paper and design record summarize the audit's mathematical, engine, endgame and gameplay findings and document the owner's design choices in first person. The original source, including its full tables and diagrams, is retained without edits. The opening perft check is reproducible with `node tests/v03-perft.cjs`; earlier chat timings and random-position results are exploratory reports with missing seeds/scripts. No strong-engine or population-level human conclusion has been established.


## 17 December: independent classical-chess control

[Chess baseline experiment](chess-baseline/README.md) preserves both engine sources, two available PGNs and the original review screenshots. The second unassisted game is reported but its artifacts are missing. The paper reproduces the two move lists and review figures. No actual Elo or causal opening effect is established.


## 20 December: independent comparative engine pilot

[Original interactive HTML](engine-pilot-2026-12-20/Alyton-Difficulty.html) · [Replication instructions](engine-pilot-2026-12-20/README.md) · [Pre-measurement protocol](engine-pilot-2026-12-20/PLAN.md). All 22 files from the original private research commit `7485d0e4b70e86da1f1c3d73f62896edd64d4ff7` are integrated unchanged. The pilot tests v0.5 pinned at `9ea309ac685b6abcb9df6ba0be0821b0b873022b`; it supplies an explicit-board EXPTIME upper bound, comparative results on fragile rook wins and a reproduced fatigue/gold-supply census. The stronger comparison criterion failed because win-preserving choice densities have no common support. Arimaa comparisons do not establish a whole-game ranking. Astra reports internal cross-checks; Sol reviewed the artifacts without independently executing the package. Earlier entries retain their historical verification status.
