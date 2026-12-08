# The live nodes' criteria read from their documents — record (P5-N129)

Record of T1173 (execute), child D of P5-N092. D623's rule: every work
node that is neither `done` nor `parked`, answers no list from its
note, names a plan or specification document, and is past
`identified`, either gains `criteria` by `node_update` or is named as
skipped with its reason. The set is a rule, not a fixed count: this
task recomputed it at its own base, `orchestration/state.json` at
`bd61309`.

## The recomputed set

13 nodes, not the 46 of docs/specs/p5-n092-criterion-status.md's base
(`5d78fb9`): 9 `broken-down`, 3 `verifying`, 1 `planned`. Most of the
46 have since moved on — chiefly through ordinary planning closes
that, since D582, already write `criteria` at the `plan` or `specify`
step — and so no longer answer the rule (they already carry the
field, so they do not "answer no list").

## Nodes written: 4, 66 items

| Node | Items | Document | Section |
|---|---|---|---|
| P6-N059 | 11 | docs/specs/p6-n007-tool-points-in-the-service.md | Criteria of child A4 |
| P2-N195 | 20 | docs/plans/p2-n025-service-state-store.md | Verification criteria |
| P2-N051 | 18 | docs/plans/p2-n051-review-regimes.md | Criteria |
| P2-N254 | 17 | docs/specs/p2-n254-rework-pull-request.md | Criteria |

- **P6-N059** — its own note names the section directly: "Its criteria
  are the eleven of docs/specs/p6-n007-tool-points-in-the-service.md,
  Criteria of child A4."
- **P2-N195** — docs/specs/p2-n025-held-state.md, "P2-N025's own
  criteria, and the six children", states the plan's 20 stand
  unchanged and unreordered as the node's own list, so the file read
  is the plan's.
- **P2-N051** — not yet broken down (0 children); its plan's "Criteria"
  section is its own.
- **P2-N254** — "Criteria" follows "The children" in the spec and
  reads across the children's pull requests (e.g. criterion 12, "named
  in child 1's pull request"), so it is the parent's own check, not
  any one child's.

Each node's entries are exactly its document's own numbering and text,
copied verbatim; nothing was reworded or merged.

## Nodes skipped: 9

| Node | Reason |
|---|---|
| P5-N096 | Broken down (children P5-N107, P5-N108, P5-N109). docs/specs/p5-n096-deployment-wait.md gives criteria to children A, B and C only; its own "The fences" section says "P5-N096 itself: none. Only an execute close is checked against a fence" — it has no execute step and no criteria section of its own. |
| P3-N001 | Its own "Verification criteria" (docs/specs/p3-n001-comprehension-and-continuous-implementation.md) states explicitly that it is the node's own, not the union of its children's — but it holds 25 entries (G1–G7, I1–I11 including I2a, P1–P6), over the schema's 20-entry bound. Not written, rather than dropping, merging or inventing entries to fit. |
| P3-N003 | Same pattern: its own "Verification criteria" (docs/specs/p3-n003-common-risk-catalogue.md) holds 22 entries (G1–G6, I1–I10, P1–P6), over the 20-entry bound. |
| P3-N002 | Same pattern: its own "Verification criteria" (docs/specs/p3-n002-comprehension-model.md) holds 22 entries (G1–G6, I1–I10, P1–P6), over the 20-entry bound. |
| P3-N025 | Broken down (children C1–C5). docs/specs/p3-n025-outcomes-and-dependencies.md ("The children") gives criteria to C1–C5 only; no section is P3-N025's own. |
| P4-N001 | Broken down. docs/plans/rebuild.md is organized by outcome and milestones (M6, …); it carries no criteria list of its own. |
| P2-N001 | Broken down. docs/plans/orchestration-service.md is organized by chunks (Chunk 1–5); it carries no criteria list of its own. |
| P2-N006 | Broken down (children C1–C5). docs/specs/p2-n006-pilot-adoption.md organizes every one of the plan's 18 criteria by child under "Where each of the plan's criteria is checked"; no list is P2-N006's own. |
| P2-N223 | Broken down. docs/specs/p2-n223-aws-operations.md's "Verification criteria" (items 1–8) is organized by child — C2, C3, C4 — not by the parent; no list is P2-N223's own. |

No node with another session's open task was found in the recomputed
set of 13, so none was skipped for that reason. No node's note or
document was edited.

## Counts

- Set recomputed: 13
- Written: 4 (66 items total)
- Skipped: 9

## Checks

`npm run check`, `npm test`, `npm run lint` and `npm run format` all
pass at this record's commit. `docs/plan.md`, `docs/plan-register.md`
and `docs/backlog.md` are untouched by this pull request (invariant
9).
