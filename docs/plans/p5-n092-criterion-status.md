# A status shown on each criterion (P5-N092)

Status: planned (T985, 2026-12-07). Child of P5-N001, the view and the
owner's experience; the second chunk after [the criteria
table](p5-n091-criteria-table.md), which is done. Reader: the session
that specifies this node, the sessions that execute its children, and
the reviewers of their check nodes. Sources: the node's note; **D582**,
answered 2026-12-06; P5-N091's [plan](p5-n091-criteria-table.md) and
[specification](../specs/p5-n091-criteria-table.md); [the acceptance
check](p6-n006-acceptance-check-on-a-node.md); [the tool
points](p6-n007-tool-points-on-a-node.md); [the task
loop](../process/task-loop.md). The service's code was read in
`majodali/project-orchestrator-service` at `648f9c9`, the deployed
commit; the measurements were taken over `orchestration/state.json` at
`f4071db`.

Work is in `majodali/project-orchestrator-service`, which this
project's approved scope already holds (RU-016, D204), so the start
waits on nobody. The node offers **break down** next.

The owner added the node on 2026-12-06, in these words: "Node criteria
should be written in a table for legibility. Ideally if they should
have a status which is displayed. This is most useful criteria that are
implemented as automated tests (and they are updated dynamically with
every test execution), or for nodes with a review cycle. Some of this
would be significant extra development, so should be prioritized in
separate chunks."

## Outcome

Criteria are a field of the node record, and each row of the criteria
table shows a status: the reviewer's verdict on that criterion, and,
where an automated test implements it, that test's last result.

## What D582 settles

D582, *Do criteria become a field of the node record?*, was answered
**A** on 2026-12-06, in the owner's words "1-4 as recommended": yes, a
criteria list on the node, written by the planner at `task_close`, with
the lists now in notes migrated. It is not reopened here, and it fixes
three things this plan builds on: criteria become data, the planner
writes them at a planning close, and the view's parsing of notes ends.

## What exists today

- **The table reads the note, and nothing else.**
  `src/view/criteria.ts` holds the whole rule (P5-N091); `criteriaPart`
  in `src/view/nodePanel.ts` shows an answered list as two columns, and
  `data-criteria-source` carries one of `note`, `document`, `none`. No
  status, tick or evidence column, by P5-N091's criterion 7.
- **The verdict is one per node, not one per criterion.**
  `verifyJudgementOf` in `src/view/nodePanel.ts` shows the check
  child's last verify task as one of five words — not yet verified,
  waiting, being reviewed, failed, passed — and a failed verification
  carries its unmet criteria as prose in the task's summary.
- **A verify close already records two other things on the task**:
  `findings`, at most 20 entries of a kind and one line (P6-N011), and
  `acceptance`, the command, exit code and output of the node's
  acceptance check (P6-N006). Neither is per criterion.
- **The node-level oracles exist or are planned.** An acceptance check
  is paths plus one command, run by the reviewer, the service judging
  nothing (RU-019). Tool points (P6-N007, planned) start a workflow at
  three points and read pass or fail for the node. Neither names a test,
  and neither answers per criterion.
- **`scopeOf`** (`src/model/loop.ts`) is eight fields: title, outcome,
  parent, repository, fence, acceptanceCheck, after, docs. A change to
  any during a task is a stop condition.

## What the live state holds, measured at `f4071db`

A script applying `src/view/criteria.ts`'s own rule, run over the state
file at `f4071db`; it is quoted whole in this task's pull request:

| What | Count |
|---|---|
| Work nodes | 306 |
| Work nodes answering a list from the note | 77 (67 form A, 10 form B) |
| Criteria items in those lists | 468 |
| Work nodes answering none: no criteria line | 220 |
| Work nodes answering none: the line points elsewhere | 9 |
| Work nodes neither `done` nor `parked` | 59 |
| **Of those, answering a list** | **1** |
| Work nodes naming a plan or specification document | 185 |
| Document references, and those to a shared document | 321, of which 261 |
| Work nodes answering no list but naming a document | 183 |
| Work nodes with an acceptance check | 0 |
| Verify tasks, and those carrying findings | 358, of which 74 |

One number decides the shape of this node: **1 of 59 live work nodes
answers a list from its note.** The migration D582 asked for covers 77
nodes, and 76 of them are done or parked. Every node being worked today
keeps its criteria in a plan or specification document, 261 of 321
references being to a document that serves more than one node — which
is exactly why P5-N091 refused to parse documents.

So a status migrated from notes alone would show on one live node. The
field is therefore filled going forward, by the planner at every
planning close; the 58 live nodes already past planning are this plan's
first ask.

## The field

`criteria`, new on a node: absent, or a list of 0 to 20 entries, each

- `id`: the number as written, 1 to 8 characters, unique within the
  node; and
- `text`: the criterion, 1 to 2000 characters — the longest in the
  state today is 560 (P2-N218).

`.optional()` with no default, so no existing record migrates and a
state file without the key validates, as `fence`, `acceptanceCheck`,
`budget` and `mergeRule` are (P6-N005, P6-N006, P6-N008, P6-N010).

It is written by `task_close` on a `plan` or `specify` step, beside
`docs`, `outcome`, `title`, `fence` and `next`, and by `node_add` and
`node_update` under an open task, as every node write is. It joins
`scopeOf`: a change during another session's task closes that task as a
changed scope, the same protection `docs` and `acceptanceCheck` have.
The criteria of a node under review are not the reviewer's to edit, and
not another session's to move under the reviewer.

No status lives in the field: a verdict belongs to a verification and a
test result to a run, each recorded where it was produced, so the field
stays the planner's and needs no write from anyone else.

## The cut: three children

The owner asked for separate chunks. Three, the first a thin slice that
runs end to end, the children named here and entered by this node's
break down step:

**Child A — criteria as a field of the node record.** The schema, the
planning close, `node_add` and `node_update`, `scopeOf`, the migration
of the 77 note lists, and the view reading the field. The view's own
parsing ends: `src/view/criteria.ts`'s rule moves into the migration's
one-off script, `data-criteria-source` gains the value `field`, and a
node with no field shows what it shows today. No status column yet. The
whole of D582's answer, and nothing else.

**Child B — the reviewer's verdict on each criterion.** A verify close
records, per criterion, met, not met or not assessed, with at most one
line of text, on the task beside `findings` and `acceptance`. A close
at `closed` carries met for every criterion, since `closed` already
means every criterion is met; a close at `blocked` carries at least one
not met, in place of the prose in the summary the task loop asks for
today. The table gains a status column showing the last verification's
verdict on each row, linked to the verify task. The whole-node
judgement stays as it is. The smaller part, as the node's note said.

**Child C — a test's result on each criterion.** An entry may name the
automated test that implements it; the table shows that test's last
result and when it ran. This needs three things the project does not
have: the name of a test inside a criterion, a machine-readable report
of per-test results, and a point at which the service reads it. The
last two are P6-N007's tool points, planned and unbuilt, which read
pass or fail for the whole node from a workflow run. Child C is
therefore ordered `after` P6-N007, and its source is this plan's second
ask. The larger part, as the node's note said.

Children A and B deliver the owner's second sentence, nodes with a
review cycle. Child C delivers the first.

## What this node does not build

- **No status in the state file's own renderings.** `docs/plan.md`,
  `docs/plan-register.md` and `docs/backlog.md` gain nothing: their
  form is unchanged, so invariant 9 keeps holding.
- **No test runner, and no checkout.** The service runs no project
  command and holds no checkout (P6-N006, P6-N007); child C reads a
  report, it does not produce one.
- **No change to the acceptance check or the tool points.** Both stay
  node-level; child C reads the tool run rather than replacing it.
- **No rewrite of any node's note.** The notes keep their lists; the
  migration copies, it does not cut.

## The fence and the acceptance check

The node carries **no fence** and **no acceptance check**, for the
reasons P5-N091's specification gives in full: `orchestrator-repo`,
this project's one root fence (D429), reaches no path in
`majodali/project-orchestrator-service`, a derived fence admits only a
subset of its parent's paths, a root fence is the owner's to approve,
and `fenceRequired` is false for this project. D532 settles the
acceptance check: this project's nodes carry none yet. Each child may
revisit both at its own specify step.

## Criteria

1. `criteria` is a field of the node record as *The field* states it:
   absent, or 0 to 20 entries of an `id` unique within the node and a
   `text`; `.optional()` with no default, so no existing record
   migrates and a state file without the key validates.
2. A `plan` or `specify` close delivers `criteria`, and `node_add` and
   `node_update` write it; a write naming no open task is refused, as
   every other node write is.
3. `criteria` is part of `scopeOf`, so a change to it during another
   session's open task closes that task as a changed scope.
4. The 77 note lists in the live state — 468 items — are in the field,
   each entry's id and text as `src/view/criteria.ts`'s rule read them,
   and no node's note is edited by the migration.
5. Nothing in the view parses a criterion: the rule lives in the
   migration's script, and the panel reads the field.
6. `data-criteria-source` says which of `field`, `document`, `note` and
   `none` the panel showed; a node with no field shows what it shows
   today, with the reason it shows today.
7. A verify close records a verdict per criterion — met, not met or not
   assessed — with at most one line of text each, on the task, as
   `findings` and `acceptance` are recorded.
8. A verify close at `closed` carrying a verdict other than met, or one
   at `blocked` carrying no not-met verdict, is refused, naming the
   criteria; a node with no criteria field takes a verify close
   unchanged.
9. The criteria table shows a status column: the last verification's
   verdict on that row, linked to the verify task, and nothing where
   there is none.
10. A criteria entry may name the automated test that implements it,
    and the status column shows that test's last result and the time of
    the run it came from.
11. The per-test result comes from the source the owner's answer to
    this plan's second ask names, and from no other.
12. `docs/plan.md`, `docs/plan-register.md` and `docs/backlog.md` are
    unchanged in form, and invariant 9 holds over the pull requests of
    every child.
13. `plan-state check` gains a check that each node's criteria ids are
    unique within the node and that the list is at most 20 entries, and
    reports a violation naming the node.
14. No node's criteria are written during another session's open task
    on that node: a migration or backfill skips such a node and names
    every node it skipped.
15. The panel of a node with twenty criteria, a 560-character criterion
    and a status on each reads at a phone's width with no horizontal
    scrolling of the page.
16. Each child's tests cover the field's bounds, the close that writes
    it, the close that refuses, the migration, and the panel with a
    field, with a document, with a note and with neither; a browser
    check under `src/view/preview/` picked up by
    `npm run view:browser-checks` shows the status column (D131,
    P5-N031).
17. Each child's pull request records the numbers its change moved —
    nodes carrying a field, criteria items, and nodes still answering
    none — with the script that counted them. Met by the numbers
    whichever way they fall (RU-019).
18. No assertion in an existing test is removed or weakened; any
    expectation a change forces is named in its pull request (D451,
    RU-014 by analogy).
19. `npm test`, the typecheck, `npm run lint`, `npm run format` and
    `npm run view:browser-checks` pass on every child's pull request.

## What this plan asks the owner

**1. The 58 live nodes whose criteria are in a document.** 1 of 59 live
work nodes answers a list from its note, so the migration D582 asked
for leaves the status showing on almost nothing being worked. Does
child A also backfill the field for live nodes from their documents?
This gates this node's next step, because it sizes child A and it
writes to nodes other sessions hold.

- **A. Yes, for the 58 live nodes, read by a planner session from each
  node's documents, skipping any node with an open task and naming
  those it skipped.** The recommended default. It is the only way the
  status shows on work in flight this month. The cost is real: 261 of
  321 document references are shared, so a session must judge which
  list belongs to which node, 58 times.
- **B. No backfill. A node gains criteria at its next planning close,
  and nodes past planning never do.** Cheapest, and the status then
  shows on nodes planned after child A and on nothing else — not on
  anything now in `executing` or `verifying`.
- **C. Backfill only the nodes at `identified`, `planned` and
  `specified`, where a planning step may still touch the node
  legitimately.** A middle, and it leaves the nodes under review — the
  ones a verdict is for — without a field.

**2. Where a per-test result comes from.** The owner's words ask that a
test-implemented criterion be "updated dynamically with every test
execution". Parked: it stops no step, child C being last and ordered
after P6-N007 either way.

- **A. The service reads a machine-readable per-test report from the
  node's tool run at P6-N007's `atVerify` point, keyed by the test name
  a criterion holds.** The recommended default. It is what "with every
  test execution" asks for, and it waits on P6-N007, which is planned
  and has three open decisions.
- **B. The session reports it at its close: the execute or verify close
  carries, per criterion, the test's name and its last result.** No new
  infrastructure, and it needs no tool point; the result is only as
  fresh as the last task, not as the last test run.
- **C. A criterion names its test and the table links to it, showing no
  result.** The cheapest, and it leaves the owner's first sentence
  unbuilt.

**3. Two terms this plan introduces.** Ratify or strike. Parked: they
stop no step.

- **criterion verdict** — a reviewer's judgement on one criterion at a
  verify close, met, not met or not assessed, recorded on the verify
  task.
- **criterion status** — what the table's status column shows for one
  row: the criterion verdict, or the last result of the test that
  implements the criterion.
- Default: ratify both, and the children's documents use them.
