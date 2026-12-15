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
