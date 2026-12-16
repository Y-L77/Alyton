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
