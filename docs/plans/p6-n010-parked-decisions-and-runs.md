# Parked decisions, the budget and the run (P6-N010)

Reader: the session that specifies or breaks this node down, the
session that executes either of its two children, and the reviewer of
their check nodes. Node P6-N010, slot C6 of
[P6-N001](p6-n001-adoption-by-allegro.md). Written by the plan step,
T562, 2026-12-03, from the node's note, P6-N001's
[plan](p6-n001-adoption-by-allegro.md) (The children, C6), its
[specification](../specs/p6-n001-adoption-by-allegro.md) and this
repository's process pages at `9c995a2`, the service pinned at
`cdd03fa`. The owner settled all three mechanisms on 2026-12-03 ("1
to 3 agreed; both terms ratified"); the note records their words and
this document reopens neither. It fixes the two fields, the one tool,
the records, the two children and their criteria.

## Outcome

A parked decision stops no step and blocks only its node's merge, a
budget on a parent stops further fires and opens one decision, and a
run's end wakes the attached assistant.

## What exists today

Read at `9c995a2`. No node carries a budget, nothing bounds a stretch
of work and no tool answers one. A decision has one kind, and an open
one keeps every step from being offered, `task_open` refusing the node
and naming it ([the task loop](../process/task-loop.md), Stop
conditions as code). The service merges a node's pull requests itself
at the verification's close, at the owner's accept or at a
`node_update` to `done`; a failed verification's hold is the loop's
and a posted lift is refused (P4-N033). The wake is built (P5-N043):
a session registers a mailbox at its first `watch_set`, the service
wakes it with a comment carrying an identifier and nothing else, read
through `watch_list` and never as text (D121), under `watch.enabled`,
false as shipped (D336), and `watch.perDayCap`; an expiry more than
24 hours out is refused, so no watch can carry a run.

## The parked decision

A decision gains `parked`, a boolean; absent or false is the gating
decision of today. Not a `kind` string, so the triager's own use of
that word stays free.

- **Set by** `decision_open` and by an ask of `task_close`. A parked
  ask on a `needs-judgment` or `blocked` close is refused: that
  status says the work cannot pass the question, which is gating. One
  on a `done` node is refused: no merge is left to block.
- **It stops no step.** `task_next` and `task_open` ignore a node's
  parked decisions, an open gating decision stopping every step;
  `open_decisions` answers them with the rest, each carrying
  `parked`, and `triager.mayClose` is untouched.
- **It blocks the done move.** A verification closed `closed` on a
  node with one open is recorded, merges nothing and marks nothing
  done: the service holds the check node `gated`, the reason naming
  each open parked decision, and the parent stays `verifying`, so
  invariant 11 holds and the view counts the node as waiting on the
  owner. The hold is the loop's: no lift is offered, a posted one
  refused (P4-N033).
- **The answer finishes the node.** When the last parked decision on
  it closes, the service does the whole done move in that commit —
  merges, hold lifted, check node and node `done` with the date, and
  the climb — with no new task. An accept in the view or a
  `node_update` to `done` meanwhile is refused, naming the decisions.

## The budget

A node gains `budget`: null, or `pullRequests`, a positive integer or
null, and `until`, a date `YYYY-MM-DD` or null, at least one set. No
usage figure: that waits for the measurement gap (the note; P4-N010).
One per subtree: a budget on a node with a budgeted ancestor or
descendant is refused, so no run nests inside another.

- **Written by** `node_add` and `node_update`, under an open task or
  the owner's words, and **not** part of a node's scope: raising a
  budget mid-run must not gate the work it releases.
- **Reached** when the distinct pull requests named on the tasks of
  that node and its descendants, counting only tasks opened at or
  after the run's start, number `pullRequests`, or when the service's
  clock passes the end of `until`, UTC. Opened, not merged: a pull
  request is what the work has already cost.
- **It stops fires.** Before firing for an offered step the service
  walks the node and its ancestors and fires nothing when any carries
  a reached budget. `task_next` and `task_open` are unchanged, so an
  open task finishes uncut and a session the owner starts by hand can
  still work under the node deliberately.
- **The one decision.** On first reaching the budget, before the fire
  it refuses, the service opens one decision on the budgeted node
  with no task, as P2-N080 does. Its question names the node, what
  was reached with its figures and that nothing further has fired;
  its options are "end the run and report", "raise the pull-request
  budget", "extend the date" and "clear the budget and let the run go
  on", the first being the default. It is gating, not parked, and
  there is exactly one per run: the service reads the run's
  `run-ended` line first.

## The run and its end

A run is the work done under one budgeted node, from its first fire
to its end report (the vocabulary). It is named by its node and its
number, 1 upward per node, so a budget raised after a run ended
starts run 2 at the next fire. No new identifier prefix.

- **Its records.** Journal lines, derived by replay as the fire
  ledger and the watches are, so no node's record grows (P2-N081).
  `run-started`, at the first fire under a budgeted node: the node,
  the number, the time, the budget. `run-ended`, at either end: the
  same, plus the reason (`budget` or `done`), the figures and the
  mailbox the wake will go to, with a follow-up when GitHub refuses
  the comment. It is written before the GitHub call, so a crash loses
  a wake rather than posting twice, as `watch-fired` does.
- **Its two ends.** The budget is reached, or the budgeted node
  becomes `done`. Both end the run and both wake; only the first
  opens a decision, the note settling it for the budget alone,
  because a node that simply finished leaves nothing to decide.
  P6-N001's criterion 13, "when it was reached or the node finished …
  opened exactly one decision", is met by the budget-reached case.
- **The wake.** One comment on the mailbox registered last, carrying
  the node and the run's number and nothing else; the assistant reads
  the run through `run_read`, never the comment (D121). It is
  governed by `watch.enabled` and counts against `watch.perDayCap`,
  being the same route and setup (D336). With the tier off or no
  mailbox registered, the end is recorded and nothing posted.
- **`run_read`**, one new tool. Given `node` and an optional number
  it answers that run: the node, the number, the start, the end and
  its reason, the budget, the tasks, nodes and pull requests under it
  and its parked decisions. Given `session` and no node it answers
  the runs whose wake went to that session's mailbox in the last six
  hours, as `watch_list` does, reading the journal from the month the
  run started in and answering an older run as unreadable. The end
  report's figures are P6-N011's work (slot C7, `after` this node),
  added to the same answer; the report is the assistant's, written
  from the records with the parked decisions as its asks.

## The children

Two, one per repository: a node carries one repository, so this
node's work cannot reach across (the specification, Notes on the
fields). The break down step enters both `specified`, with this
document as each child's `docs.plan`; their criteria are below, so
each offers `execute` and needs no planning step of its own.

**A (P6-N014). The parked decision, the budget and the run in the service.**
`repository`: majodali/project-orchestrator-service. `after`: none.
Outcome: The service carries the decision's `parked` field, a node's
`budget`, the run's journal lines, its wake and `run_read`, with
every refusal and the one decision its specification fixes.

**B (P6-N015). The parked decision, the budget and the run in the
process pages.** `repository`: null, this repository. `after`: A
(P6-N014), because it describes what A enforces. Outcome: This
repository's process and role pages carry the two fields, the
deferred done move, the fires a budget stops, the one decision, the
run's records and `run_read`, on `docs/process/runs.md` (D418).

Order: A (P6-N014), then B (P6-N015). Only C7 (P6-N011) waits on this
node; the work is independent of C2, C3, C3a, C4 and C5 (P6-N005 to
P6-N009), touching neither the fence, the acceptance check, the tool
points, the merge rule nor the review rules (RU-018). **Repository
access** (RU-016): child A writes majodali/project-orchestrator-service,
child B this repository, both in the project's approved scope.

## Criteria of child A (P6-N014)

Every refusal and behaviour below carries a test of its own.

1. The schema takes `parked` on a decision, a boolean, default false,
   set by `decision_open` and by an ask of `task_close`, and
   `plan-state check` passes over a state file carrying one.
2. A parked ask on a `needs-judgment` or `blocked` close is refused
   naming the status, nothing committed, while the same ask on a
   `closed` close is recorded and one on a `done` node is refused
   naming the stage. `task_next` answers and `task_open` claims a
   node whose only open decision is parked, both refusing a gating
   one.
3. A verification closed `closed` on a node with an open parked
   decision merges nothing, marks nothing `done`, records the task
   and holds the check node `gated` with each such decision named in
   the reason.
4. Closing the last parked decision on that node merges its pull
   requests, lifts the hold, marks the check node and the node `done`
   with the date and climbs, in one commit with no new task; with two
   such decisions the first close finishes nothing. Meanwhile an
   accept in the view and a `node_update` to `done` are refused, and
   the view offers no lift of that hold and refuses one posted.
5. The schema takes `budget` in the shape above, refusing both fields
   null, a non-positive `pullRequests`, a malformed `until` and a
   budgeted ancestor or descendant; `node_add` and `node_update` set
   and clear it, and a change to it alone closes no open task as
   `needs-judgment`.
6. The service fires as before under a budget not reached, and under
   no budget while another node's is reached. On a budget reached by
   pull requests, and on another run by date, it fires nothing under
   that node, leaves open tasks untouched and opens exactly one
   decision in the wording above, a second attempt opening none.
7. The journal carries `run-started` at the first fire under a
   budgeted node and `run-ended` at either end, with the fields above
   and written before the GitHub call, for a run ended by its budget
   and one ended by its node becoming `done`. The service posts one
   wake comment on the mailbox registered last, carrying the node and
   the run's number and nothing else, against `watch.perDayCap`; with
   the tier off or no mailbox it posts nothing and records the end.
8. `run_read` answers a run by node and number, its parked decisions
   among it, and by `session` alone the runs whose wake went to that
   mailbox in the last six hours, a run started outside the kept
   journal answered as unreadable; after a reached budget is raised
   the next fire starts run 2, with its own line and its own one
   decision when reached.
9. `task_open`'s answer for a node under a budget stays within
   P2-N081's answer budget, the size recorded whichever way it falls
   (RU-019), and the service's own checks and tests pass.

## Criteria of child B (P6-N015)

1. [The state model](../process/state-model.md) lists `parked` in the
   decision fields and `budget` in the node fields, each with its
   shape and who writes it, says that `budget` is not part of a
   node's scope, and records which refusals are write-time and which
   invariant, if any, is added.
2. The specification of the three mechanisms, at the place ask 1
   settles, says: that a parked decision stops no step; the deferred
   done move, the hold and the view's refusal of a lift; the answer
   that finishes the node; the fires a budget stops and the tasks it
   does not cut; the one decision with its question, options and
   default; the run's lines, its two ends, its wake and the flag
   governing it; and `run_read`. [How we work](../process/how-we-work.md)
   names the first two in at most four sentences and links it.
3. Every page changed is within its line bound — how we work at most
   209 lines, the task loop at most 300, any new page at most 300 —
   and each sentence added names the field, refusal, record or tool it
   describes, so no page claims a behaviour child A did not build.
4. The three role pages under `.claude/agents/` say when an ask may
   be parked and when it may not, and the reviewer's that a parked
   decision does not fail a verification; `sync_agents.ts --check`
   reports the plugin's copies current, the four npm checks pass, and
   the vocabulary carries ask 2's answer.

## Criteria of P6-N010

Read at this node's own check node, after both children.

1. Both children are done and the pull request of each merged, and
   `plan-state check` passes over this project's state file at the
   verification's commit.
2. The service's test output at that commit carries a step offered on
   a node with an open parked decision, a done move deferred by one
   and finished by its close with no new task, a refused fire under a
   reached budget with its one decision, a fire that passed, a run's
   two journal lines, one wake comment and the tier-off case.
3. `run_read`, read at that commit, answers one run of this project's
   own state with its bounds and its parked decisions, and no
   sentence of the process pages contradicts the service's tests.
4. The ratified meanings of **parked decision** and **run** match
   what the service built, both asks' answers are carried, and
   neither child's diff touches the fence, the acceptance check, the
   tool points, the merge rule or the review rules (RU-018).

## Asks

1. **Where the specification is written.** P6-N001's specification
   puts this node's pages at the state model and the task loop. The
   task loop is 299 lines against the 300-line bound how we work
   states, how we work is 209 lines, the figure T558 is holding it
   to, and C2, C3, C3a, C4, C5 and C7 each add to the task loop too.
   Options: a new page, `docs/process/runs.md`, holding the three
   mechanisms and linked from both, the fields staying in the state
   model; a section in the task loop, that page compressed by about
   thirty lines to stay inside its bound; the owner raises the bound.
   Default: the new page, which neither loses the task loop's content
   nor changes a stated bound.
2. **The term `budget`.** Ratify **budget** as the node field above
   — a pull-request count, a date or both, which when reached stops
   the service firing anything under that node — or strike it.
   Options: ratify it, with this document's wording and a vocabulary
   row; ratify it under another name the owner gives; strike it, the
   pages saying "the node's limit". Default: ratify it, as D411
   ratified this line's other terms.

## Terms introduced

- **budget**: the node field above; ask 2 asks for its ratification
  or its striking.

No other term is new: **parked decision**, **run** and **end report**
have their [vocabulary](../vocabulary.md) rows (2026-12-03; D411),
and a run's number is a figure, not a term.

## References

The node's note, for slot C6 and the owner's words of 2026-12-03.
P6-N001's [plan](p6-n001-adoption-by-allegro.md), The children, C6,
and its [specification](../specs/p6-n001-adoption-by-allegro.md),
Notes on the fields and What each child's plan step reads. [The task
loop](../process/task-loop.md) and [the state
model](../process/state-model.md), for the decisions, the done move
and the node's fields. [P5-N033's
specification](../specs/p5-n033-watches-and-triager.md), for the
mailbox and the wake. D121, D336, D411, P2-N025, P2-N080, P2-N081,
P4-N010, P4-N033, P5-N043, RU-016, RU-018, RU-019.
