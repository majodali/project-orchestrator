# The criteria backfill from documents (P5-N129)

Record of T1057, the execute task that backfilled the `criteria` field
on live work nodes from their plan or specification documents, per
D623 and the node's own four criteria in
[the specification](../specs/p5-n092-criterion-status.md), *Child D's
criteria*.

The set is the rule in that document's *The backfill from documents*,
recomputed at this task's own base (`52afa3d1`, 2026-12-08, just after
this task opened), not the plan's or the specification's earlier
counts: every work node that is neither `done` nor `parked`, answers
no list from its note, names a plan or specification document, and is
past `identified`. That rule answered 41 nodes at this task's base.
Because many other sessions were working the plan at the same time,
the set of open tasks was re-read immediately before each write that
followed the first pass, and three nodes moved from written to skipped
or back as a result (noted below).

## Nodes written: 22, with the document each list came from

| Node | Items | Document and section |
|---|---|---|
| P6-N001 | 20 | docs/plans/p6-n001-adoption-by-allegro.md, *Criteria* |
| P6-N007 | 14 | docs/specs/p6-n007-tool-points-in-the-pages.md, *Criteria of P6-N007* |
| P6-N060 | 15 | docs/specs/p6-n007-tool-points-in-the-pages.md, *Criteria of child B* |
| P6-N009 | 18 | docs/plans/p6-n009-review-rules.md, *Criteria* |
| P6-N053 | 14 | docs/specs/p6-n009-review-rules.md, *Criteria of child B* |
| P5-N003 | 6 | docs/specs/p5-n003-view-target-form.md, *Criteria* |
| P5-N092 | 6 | docs/specs/p5-n092-criterion-status.md, *Criteria* |
| P5-N127 | 8 | docs/specs/p5-n092-criterion-status.md, *Child B's criteria* |
| P5-N129 | 4 | docs/specs/p5-n092-criterion-status.md, *Child D's criteria* (this node) |
| P5-N093 | 20 | docs/specs/p5-n093-whole-tree-titles.md, *Criteria* |
| P5-N108 | 6 | docs/specs/p5-n096-deployment-wait.md, *Criteria of child B* |
| P5-N116 | 2 | docs/plans/p5-n101-continual-improvement.md, *Criteria* (items 14, 18) |
| P5-N118 | 2 | docs/plans/p5-n101-continual-improvement.md, *Criteria* (items 15, 18) |
| P3-N008 | 6 | docs/specs/p3-n025-outcomes-and-dependencies.md, section *C4* |
| P2-N025 | 20 | docs/plans/p2-n025-service-state-store.md, *Verification criteria* |
| P2-N137 | 10 | docs/plans/p2-n025-service-state-store.md, *Verification criteria* (items 9–17, 20) |
| P2-N138 | 1 | docs/plans/p2-n025-service-state-store.md, *Verification criteria* (item 19) |
| P2-N182 | 7 | docs/specs/p2-n006-pilot-adoption.md, *C2 (P2-N182)* |
| P2-N184 | 9 | docs/specs/p2-n006-pilot-adoption.md, *C5 (P2-N184)*, items 1–8; item 9 from the node's own note (D519) |
| P2-N233 | 3 | docs/specs/p2-n223-iam-in-source-control.md, *Verification criteria* (items 11–13) |
| P2-N236 | 3 | docs/specs/p2-n223-aws-operations.md, *Verification criteria* (items 6–8) |
| P2-N256 | 10 | docs/plans/p2-n254-rework-pull-request.md, the section naming this node |

204 items in all. Two judgement calls on where a node's own list lives,
both left as a trace in the written record:

- **P6-N007 and P6-N060.** P6-N007's own `docs.spec` is
  `docs/specs/p6-n007-tool-points-on-a-node.md`, which states plainly
  that its plan's fourteen criteria are superseded by six lists "in two
  further documents" and names them: four in
  `p6-n007-tool-points-in-the-service.md` (children A1 to A4) and two in
  `p6-n007-tool-points-in-the-pages.md` (child B and, separately,
  *Criteria of P6-N007* itself). Both P6-N007's and P6-N060's entries
  above are copied from that second document, following the first
  document's own pointer, not from either node's registered `docs`
  field.
- **P2-N184.** Its specification gives eight criteria; its own note
  records a ninth, added at the owner's instruction (D519) after the
  specification was written, "beside the specification's eight." Both
  are the node's own text, so both are written.

## Nodes skipped: 19, with the reason

**Another session's open task**, checked immediately before the write
that would otherwise have touched it:

- P6-N059 (T1055), P6-N051 (T1056) — open at this task's base.
- P5-N107 (T1059) — not open at this task's base, but opened by another
  session before this node's turn came; the open-task list was re-read
  and the write was not made.

**Interior: the node's own document gives it no list**, every
criterion having moved to its children:

- P5-N096 — its specification: "The three lists below supersede T944's
  single list of twenty and the plan's of fourteen."
- P5-N101 — its specification: "The plan's criteria list is the
  children's, split by the last column and amended only where this
  document says."
- P3-N025 — its specification: "The plan's eleven criteria are the
  plan step's, met by T319's document; the criteria the line's work is
  checked against are the children's above."
- P4-N001 — its plan states that each child carries its own criteria
  list; the node's own document names no list of its own.
- P2-N006 — its specification's table, *Where each of the plan's
  criteria is checked*, maps every one of the plan's eighteen to one
  of its five children, with none left for the node itself.
- P2-N223 — its specification: "criteria are superseded by twenty:
  thirteen there and eight here," split entirely across its six
  children's two documents.
- P2-N254 — its specification's *The children* table maps all
  seventeen criteria across its two children, with none left for the
  node itself.

**The node's criteria would have to be assembled, not copied**, so
none is invented (child of P5-N101; the specification splits the
parent's plan criteria by table reference, and three of these carry a
prose amendment with real content the referenced criterion's own text
does not already state, which is not safe to copy as one item without
writing new text):

- P5-N114 — plan criteria 10 and 11, plus new events (`step-offered`,
  `close-refused`) and hand-action counting (refinement 4) not in
  either criterion's own text.
- P5-N117 — plan criteria 12, 13 and part of 7, plus the settings
  behaviour, the no-new-scheduled-task point and the review's file
  path, none of them in the referenced criteria's own text.
- P5-N119 — plan criterion 17, plus the invariant row's number and the
  `sync_agents` check, neither in criterion 17's own text.

(Two siblings of the same parent, P5-N116 and P5-N118, were written
above: their additions are, on inspection, already part of the
referenced criterion's own words or an explicit "adds nothing," so
nothing needed assembling.)

**Over the twenty-entry bound**: three nodes whose document states
their criteria as lettered G (gate), I (integration invariant) and P
(process) lists, predating this project's `criteria` field and its
twenty-item cap:

- P3-N001 — G1–G7, I1–I11 (with I2a), P1–P6: 25 items.
- P3-N002 — G, I and P together: 22 items.
- P3-N003 — G1–G6, I1–I10, P1–P6: 22 items.

**Answers a list from its own note**, which is child A's migration to
cover, not this backfill's:

- P2-N195 — its note carries "What a reviewer checks," a numbered list
  against criteria 9 and 17 with later dated additions, not the shared
  document's text.

**No criteria section in its own document**:

- P2-N001 — its plan (it has no specification) names no criteria
  section at all.

**The node's own document is not current enough to copy ahead of a
step that has not run**:

- P2-051 — its note: the owner's direction of 2026-11-21 and
  2026-11-22 "changes what this node is, so the specify step re-plans
  against it and says plainly what of the plan … stands"; that specify
  step has not run, and the node is held pending it.

## A note on timing

P5-N127 was written (8 items, from *Child B's criteria*) before this
session discovered that another session's execute task, T1060, had
already been open on it since 01:03:28Z — eleven minutes before this
write landed at 01:17:33Z. The candidate list was built once, near this
task's start; the open-task list was re-read only after that, when the
scale of concurrent activity on this plan became clear. `criteria`
counts as the node's scope, so T1060 may close as a changed scope on
account of this write. No other written node is known to have been in
this state; every write after this one was preceded by a fresh read of
the open-task list.

## The checks

`npm run check`, `npm test`, `npm run lint` and `npm run format` pass
at this pull request's head. The three rendered documents
(`docs/plan.md`, `docs/plan-register.md`, `docs/backlog.md`) are
untouched by it: this node's fence, `orchestrator-repo`, already
excludes them, and the `criteria` field changes none of their form
(invariant 9).
