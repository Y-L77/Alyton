# Orthodox-chess control · 17 December 2026

I commissioned GPT-6.2 (Sol 6.2 High in my notes) to implement a standalone chess engine using standard tree-search algorithms and handcrafted evaluation, without importing previous engine implementations, opening books or learned weights.

| Game | Condition | Result | Game Review rating, Luna side | Evidence |
|---|---|---|---|---|
| A | Unassisted, Black, time setting unknown | 1–0 | 1450 | [PGN](game-a.pgn), [review](unassisted-original.webp) |
| B | Unassisted, reported | Not recorded | approximately 1400 | No PGN or review supplied |
| C | Human plays White moves 1–10; Luna from 11.b3, six seconds per move | 0–1 | 2000 (whole White game) | [PGN](game-c.pgn), [review](assisted-original.webp) |

Opponent: Chess.com Maximum, advertised 3200 in the owner's setup. Game A's opening review shows a double question mark. Both unassisted openings were reported as poor. Game C White accuracy 81.8%, Black 97.1%; Black review rating 2600. The 2000 rating includes the human opening. These estimates are not calibrated Elo; three exploratory games with unmatched conditions cannot establish an improvement caused by opening assistance or Alyton engine resistance.

[Original engine](Luna-Chess.html) · [Opening handoff version](Luna-Chess-v0.2.html). The engine functions are identical. Replay of both supplied records using Luna's move generator confirmed legal sequences and checkmate (57 and 66 plies). This is not independent adjudication.

## Supplied screenshots

![Unassisted game review](unassisted-original.webp)

![Assisted game review](assisted-original.webp)

The original images are preserved. The PNGs for the paper convert the first image and crop the second to the review panel. Next: port the architecture to Alyton and compare move quality under matched node/time budgets.
