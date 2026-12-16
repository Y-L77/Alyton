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
