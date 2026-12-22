# The live nodes' criteria backfilled from their documents: record (P5-N129)

Reader: the owner, and the session that verifies P5-N129.
Assumes [the specification](../specs/p5-n092-criterion-status.md),
*The backfill from documents* and *Child D's criteria*, and **D623**.

## Method

**D623**'s set is a rule, not a fixed count: every work node that is
neither `done` nor `parked`, answers no list from its note (the form
A/B rule [P5-N091's specification](../specs/p5-n091-criteria-table.md)
states), names a plan or specification document, and is past
`identified`. This task recomputed the set at its own base,
`34fbca232ff3ee3fb470adbe06adae265329c4a6` (`task_open`'s commit), by
a script reading `orchestration/state.json` directly and applying
that rule, independent of the 46-node count the specification measured
at `5d78fb9`.

| What | Count |
|---|---|
| Work nodes matching the rule, at this task's base | 36 |
| Of those, already carrying a `criteria` field | 27 |
| Of those, with no `criteria` field yet | 9 |
| Of the 9: node held by another session's open task | 0 |
| Of the 9: document carries a list of the node's own, written here | 1 |
| Of the 9: no list of the node's own fits the field, skipped | 8 |

The gap between the specification's 46 (at `5d78fb9`) and this task's
36 is the plan moving on since: nodes in the set have reached `done`
or `parked`, or gained `criteria` through their own ordinary planning
or specify close once the field existed, in the time since the
specification's base. 27 of the 36 are in the second category —
already carrying the field by the ordinary close, not by this
backfill — which the two earlier, stale attempts on this node account
for in part (T1173, T1057 both opened `node_update` writes before
going stale).

## The node written

| Node | Document the list came from | Items |
|---|---|---|
| P2-N006 | [docs/plans/p2-n006-pilot-adoption.md](p2-n006-pilot-adoption.md), *Criteria* | 18 |

[The specification](../specs/p2-n006-pilot-adoption.md) cites the
plan's eighteen criteria unchanged rather than retelling them
("the plan decided what adoption needs and why; its eighteen criteria
stand unchanged and are cited here, not retold"), so the plan document
is where the list sits. Written by `node_update` under this task,
ids `1` to `18` as the plan numbers them, text as written there.

## The 27 nodes already carrying the field

Not written here: each already has a non-empty `criteria` field from
its own planning or specify close, so there is nothing to backfill.

P6-N001, P6-N007, P6-N060, P6-N068, P5-N003, P5-N092, P5-N127,
P5-N129, P5-N108, P3-N008, P2-N182, P2-N184, P2-N025, P2-N137,
P2-N195, P2-N138, P2-N051, P2-N254, P2-N233, P2-N236, P2-N262,
P2-N267, P2-N268, P2-N269, P2-N289, P2-N265, P2-N281.

## The 8 nodes skipped, with reason

Each is an interior node whose document's own criteria do not fit the
field, past the judgement this document exists to record — not
guessed at, named here instead.

| Node | Document | Reason |
|---|---|---|
| P5-N096 | [p5-n096-deployment-wait.md](../specs/p5-n096-deployment-wait.md) | Carries no criteria list of its own: *The children* gives each of its three children (P5-N107, P5-N108, P5-N109) its own list under *Criteria of child A/B/C*; the node itself has none. |
| P3-N001 | [p3-n001-comprehension-and-continuous-implementation.md](../specs/p3-n001-comprehension-and-continuous-implementation.md) | Its own *Verification criteria* names 25 items (G1–G7, I1–I11 including I2a, P1–P6) — more than the field's 20-entry bound. None is dropped to fit, since no text may be invented or discarded; the node is skipped whole. |
| P3-N002 | [p3-n002-comprehension-model.md](../specs/p3-n002-comprehension-model.md) | Its own *Verification criteria* names 22 items (G1–G6, I1–I10, P1–P6) — over the 20-entry bound, for the same reason as P3-N001. |
| P3-N003 | [p3-n003-common-risk-catalogue.md](../specs/p3-n003-common-risk-catalogue.md) | Its own *Verification criteria* names 22 items (G1–G6, I1–I10, P1–P6) — over the 20-entry bound, for the same reason as P3-N001. |
| P3-N025 | [p3-n025-outcomes-and-dependencies.md](../specs/p3-n025-outcomes-and-dependencies.md) | Carries no criteria list of its own: *Asks* and *Findings* are about the re-plan's decisions, and *The children* gives each of C1–C5 its own list; the node itself has none. |
| P4-N001 | [rebuild.md](rebuild.md) | Carries no criteria list of its own: *Outcome* is prose and *Milestones* gives each milestone's children their own checklist (M6's P4-N025, P4-N026 and so on); the node itself has none. |
| P2-N001 | [orchestration-service.md](orchestration-service.md) | Carries no criteria list of its own: *Chunks* describes each chunk's gate in prose, with no numbered list; the node itself has none. |
| P2-N223 | [p2-n223-aws-operations.md](../specs/p2-n223-aws-operations.md) | Its *Verification criteria* section numbers 1–8, but each is marked against a child (C2, C3, C4, "every child"), matching *The children as field values*; these are the children's criteria, not P2-N223's own, which the document carries none of. |

## The checks

`npm run check`: 0 violations. The three pre-existing warnings
(P5-N116, P5-N140, P3-N008) and the canonical-format warning (pin
drift against the deployed service, named at this session's start)
are unrelated to this task and unchanged by it. The three rendered
documents, `docs/plan.md`, `docs/plan-register.md` and
`docs/backlog.md`, are untouched by this pull request.
