# Parked decisions, the budget and the run

Reader: a session or a person reading what a decision's `parked`
field, a node's `budget` and the run they open do. [The state
model](state-model.md) carries both fields; [the task
loop](task-loop.md) links here from *Stop conditions as code* and
*Pull requests and done*. A decision or milestone cited by number is
P6-N010's own (docs/plans/p6-n010-parked-decisions-and-runs.md,
docs/specs/p6-n010-parked-decisions-and-runs.md).

## The parked decision

A decision gains `parked`, a boolean; absent or false is the gating
kind [the task loop](task-loop.md#stop-conditions-as-code) already
describes. Set by `decision_open` and by an ask of `task_close` —
refused on a `needs-judgment` or `blocked` close, naming the status
(that status already says the work cannot pass the question, which is
gating), and on a `done` node, naming the stage (no merge is left to
block).

- **It stops no step.** `task_next` and `task_open` ignore a node's
  open parked decisions; an open gating one still stops every step.
  `open_decisions` answers a parked one with the rest, carrying
  `parked`.
- **It blocks the done move.** A verification closed `closed` on a
  node with one open merges no pull request and marks nothing `done`:
  the service records the task, holds the check node `gated` with
  each open parked decision named in the reason, and the parent stays
  `verifying`. The hold is the loop's own, not a question the owner
  answers twice: the view offers no lift of it, and refuses one
  posted.
- **The answer that finishes the node.** When the last parked
  decision on it closes, the service does the whole done move in that
  commit — merges the pull requests, lifts the hold, marks the check
  node and the node `done` with the date, and climbs — with no new
  task.

## The budget

A node gains `budget`: `pullRequests`, a positive integer or null,
and `until`, a date `YYYY-MM-DD` or null, at least one set. Set and
cleared by `node_add` and `node_update`, under an open task or the
owner's words; refused, at write time, on a node with a budgeted
ancestor or descendant, naming the other node, so no run nests inside
another. Not part of a node's scope (`scopeOf`): raising or clearing
it alone closes no open task as a changed scope.

- **Reached** when the distinct pull requests named on the tasks of
  that node and its descendants, counting only tasks opened at or
  after the run's start, number `pullRequests`, or when the service's
  clock passes the end of `until`, UTC.
- **It stops fires, not the tasks already open.** Before firing for
  an offered step the service walks the node and its ancestors and
  fires nothing under a reached budget. `task_next` and `task_open`
  are unchanged: an open task finishes uncut, and a session the owner
  starts by hand can still work under the node.
- **The one decision.** On first reaching the budget, before the fire
  it refuses, the service opens one decision on the budgeted node,
  with no task:

  > Run: the budget on P6-N010 is reached (4 of 4 pull request(s);
  > until 2026-12-31 not passed). Nothing further has fired under it.

  Options, in order: "end the run and report", "raise the
  pull-request budget", "extend the date", "clear the budget and let
  the run go on", the first the default. It is gating, not parked,
  and there is exactly one per run: the service opens none while a
  `run-ended` line for that node and number already stands, or such a
  decision is already open.

## The run and its records

A run is the work done under one budgeted node, from its first fire
to its end. It is named by its node and a number, 1 upward per node,
so a budget raised after a run ended starts the next run at the
following fire.

- **Its records.** Journal lines, derived by replay, so no node's
  record grows: `run-started`, at the first fire under a budgeted
  node (the node, the number, the time, the budget); `run-ended`, at
  either end (the same, plus the reason — `budget` or `done` — the
  figures reached, and the mailbox the wake went to), written before
  the GitHub call so a crash loses a wake rather than posting twice;
  `run-wake-unanswered`, naming why nothing posted (`cap`, `refused`,
  `no-mailbox` or `disabled`).
- **Its two ends.** The budget is reached, or the budgeted node itself
  becomes `done`. Both end the run and both wake; only the first opens
  the one decision above, because a node that simply finished leaves
  nothing to decide.
- **The wake.** One comment on the mailbox registered last, carrying
  the node and the run's number and nothing else ("P6-N010 run 2"),
  read only through `run_read`, never the comment's text. It is
  governed by `watch.enabled` (off as shipped, D336) and counts
  against `watch.perDayCap`, the same route a watch's own wake uses;
  with the tier off, no mailbox registered, or the post refused, the
  end is recorded and `run-wake-unanswered` says which.
- **`run_read`.** Given `node` and an optional `number`, answers that
  run: the node, the number, the start, the end and its reason, the
  budget, the tasks, nodes and pull requests under it, and its parked
  decisions. Given `session` alone, answers the runs woken to that
  session's mailbox in the last six hours, as `watch_list` does. A run
  whose `run-started` line lies outside the six months the service
  reads is answered unreadable, its start `null`.
