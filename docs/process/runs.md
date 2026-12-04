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

## The end report

The run's wake is read by the attached assistant through `run_read`,
never the comment (`watch_list`), and written as the project's own
four-part report (CLAUDE.md, Reporting and writing): asks, from the
run's parked decisions; what is already covered; what changed, from
the measures below, each figure carried with its source; and terms
introduced.

## What a run measures

`run_read`'s answer for a run gains `measures`, once the run has a
`run-started` line, each figure naming its source and, where the
owner settled one, its label (P6-N011).

**The owner's attention, in three figures.** *Actions by kind*: the
`state-written` lines whose `session` is the view's own, inside the
run, by `kind`, with their total — labelled an estimate, because it
counts the writes the view made, not the owner's reading, and an
action taken by hand on GitHub leaves no line; a line with no `kind`
is counted `other` and named. A write gains `kind` only from the
view: `decision-close` on the decision route, and the node-action
route's own name — `approve-start`, `lift-hold`, `accept-review` — on
the other three. *The time the view was in focus*: off as shipped
(`focus.enabled` false), so the page's header carries no post path
and the script posts nothing — the focus figure stays off until the
owner turns it on. On, the script sums the seconds the page is
visible and posts them, by `navigator.sendBeacon`, at the settings'
bucket and again on hide, and the service appends one `view-focus`
line — the project, the seconds and the time — refusing a post past
the daily cap (answered capped) or more than twice the bucket (a
clock jump, not attention). The run's figure sums the lines inside
its bounds, labelled an estimate, with the posts' count and whether
the cap was reached; a page read at a named ref posts nothing, and a
lost post is a gap. *The owner's own minutes*: a form on a budgeted
node's page, present from the run's first line, writes one
`run-attention` line — the node, the run's number, the minutes and
the time; the last line for a run wins, so a figure can be corrected.
Each of the three answers null, with a reason, when the run has no
such line (RU-019).

**The counts.** The four pull-request figures count the pull requests
the run's tasks name. *Opened*: that count. *Merged*: those a
`merge-watch` line names inside the run's bounds — a hand merge is
not counted as merged, because it writes no line. *Held*: those whose
node is not `done` and carries a hold or an open decision at the
answer's own commit — point-in-time, said so. *Reverted*: those a
`pr-reverted` line names, written by the owner's mark in the view on
the node's pull request row; the answer labels the figure the
owner's mark, so a revert not marked is not counted — read as none
marked, not as none reverted. *Review rounds* and *rework*: the
verify tasks of the run's check nodes, and the execute tasks opened
on a node after a verify on it closed `blocked`, each in all and per
node. *Findings by kind*: a verify close carries `findings`, up to 20
entries of a `kind` and one line of up to 200 characters; a kind
outside the settings' set is refused, naming the kind and the set;
findings go on every status, a close with none counted as none, and
they neither pass nor fail the verification. `run_read` sums them by
kind.

**Usage, by pull request and by role.** The four token types — input,
output, cache read, cache write — summed separately: no figure here
is money or a share of a subscription, because nothing in the
service prices a token. By pull request and by role: the tokens, the
models the tasks ran on, and how many tasks carried no measured
cost, named rather than folded in — a total omitting them is a
floor. *Sessions that opened no task*: the `fired-session` lines
inside the run whose session matches no task's, counted by number;
fires that recorded no session, and session bodies the service
cannot parse, are counted apart, with no figure claimed for their
tokens.

**The model for each role.** For each role, the models its tasks ran
on with a count for each, split by whether the task carries a
measured cost, and the number whose model is null — the only record
of which model ran which role, since no file names one.

The figures block stays inside its own answer budget, 16 KB, reduced,
only as far as it must, in a fixed order: the named no-cost tasks
dropped to a count; then the rework rows dropped to a total; then the
per-pull-request usage rows dropped to the per-role rows — `shortened`
naming what was cut.

## The setting

A `measure` section of `orchestration/orchestrator.json`, read as the
fire, watch and triager sections are: absent, malformed or wrongly
typed reads as the defaults, never throwing, and the answer above
names the finding kinds it read. `findingKinds`: the six the owner
fixed — `criterion-unmet`, `defect`, `test-gap`, `process`,
`documentation`, `cost`. `focus.enabled`: `false`, as shipped.
`focus.bucketMinutes`: 15. `focus.perDayCap`: 40.
`attention.maxMinutes`: 10 080, a week.
