# What a run measures (P6-N011)

Reader: the session that specifies or breaks this node down, the
session that executes either of its two children, and the reviewer of
their check nodes. Node P6-N011, slot C7 of
[P6-N001](p6-n001-adoption-by-allegro.md). Written by the plan step,
T627, 2026-12-03, from the node's note, P6-N001's
[plan](p6-n001-adoption-by-allegro.md) (The children, C7) and
[specification](../specs/p6-n001-adoption-by-allegro.md), this
repository at `07fc6b8` and the service at `e7712e2`, P6-N010's work
merged. The owner settled what is measured, 1 to 4, on 2026-12-03
("3 all agreed. For 3a we can also add a manual estimate for user
attention in minutes."); the note records their words and this
document reopens none. It fixes each figure's source, the four
records and one setting the service gains, and the two children.

## Outcome

A run's end report carries the owner's attention in three figures, the
pull request and review counts, findings by kind, and usage by pull
request and by role, each traced to its source.

## What exists today

Nothing reports a run. `run_read` (P6-N010) answers one run's node,
number, start, budget, end with its reason and figures, the nodes,
tasks and pull requests under it and its parked decisions — a run's
bounds, not what it cost. A task carries `role`, `model`, `session`,
`tokens` by type and `costSource`, written by `task_cost` from the
repository's hook ([the task loop](../process/task-loop.md), Cost
capture); nothing sums them. The journal carries `fired` and
`fired-session` lines naming the session each fire started,
`merge-watch` lines carrying the pull request and commit of every
merge, and a `state-written` line per write, whose `session` is `the
owner, in the view` for a write made there
(`src/view/routes.ts`). The view's three node actions are
`approve-start`, `lift-hold` and `accept-review`; its live page pauses
its poll on `visibilitychange` and measures nothing. A verify close
carries a summary and asks, no findings, and no setting names a
finding kind.

## Where the figures are answered and what writes them

The report is the attached assistant's, written at the run's wake from
the records (P6-N010, The run and its end); the service answers the
figures and writes no prose. So every figure below is added to
`run_read`'s answer for one run, beside the bounds it already carries,
and the end report's shape goes on
[`docs/process/runs.md`](../process/runs.md), which P6-N010's plan
already names as the home of "the end report's figures … added to the
same answer". P6-N001's specification puts this slot's pages at the
task loop; that page is at the 300-line bound how we work states,
D418's reasoning for C6 holds unchanged here, and the task loop gains
only a link. Each figure answers with its source and, where the owner
settled one, its label; one that cannot be read answers null with the
reason, never zero (RU-019).

## 1. The owner's attention, in three figures

**Actions by kind.** From the journal between the run's start and its
end: the `state-written` lines whose `session` is the view's own, by
kind — a decision answered, a start approved, a hold lifted, a review
accepted — and the total. Labelled an estimate: it counts the writes
the view made, not the owner's clicks or reading, and an action taken
by hand on GitHub leaves no line.

**The time the view was in focus.** The live page's script already
knows when the document is visible, because its poll stops when it is
not. It accumulates the visible seconds and posts them when they reach
the bucket the settings fix, and when the page hides; the service
appends one `view-focus` line — the project, the seconds and the time
— and refuses a post beyond the settings' daily cap, answering that it
is capped. The run's figure sums the lines inside its bounds, with
their number and whether the cap was reached. Labelled an estimate: a
page left open in the foreground counts as focus, a page read at a
named ref posts nothing, and a lost post is a gap.

**The owner's own estimate in minutes.** A form on the budgeted node's
page in the view, open from the run's start, writes one
`run-attention` line: the node, the run's number, the minutes and the
time. The last line for that run wins, so a figure can be corrected;
`run_read` answers it, null when none was entered, and the report then
says "not entered". It is the owner's figure, carried as given.

## 2. The counts

All four pull-request figures count the distinct pull requests named
on the tasks of the run, which `run_read` already answers. **Opened**:
that list's size. **Merged**: those named by a `merge-watch` line
inside the run's bounds, one line per merge. **Held**: those whose
node is not `done` and carries a hold, an open gating decision or an
open parked decision at the commit the answer is read at — a
point-in-time figure, and the answer says so. **Reverted**: those a
`pr-reverted` line names, written by a mark in the view on the node's
pull request row, because nothing in the service reverts a merge and
no read of GitHub tells it one happened; the answer labels the figure
the owner's mark, so none marked reads as none marked, not as none
reverted (ask 2).

**Review rounds**: the verify tasks on the check nodes under the run,
in all and per node. **Rework**: the execute tasks opened on a node
after a verify on it closed `blocked`, in all and per node, with the
rounds each node took.

**Findings by kind**: a verify close carries its findings as a list,
each a kind and one line of text, the kind drawn from the set the
project's settings fix; the service refuses a kind outside the set,
naming it and the set, keeps the findings on the task, and sums them
by kind across the run. A verify carrying none is counted as carrying
none.

## 3. Usage, by pull request and by role

Summed from the tasks of the run, from the tokens and model the cost
hook recorded (P4-N010). **By pull request**: for each, the tokens by
type summed over the tasks naming it, the models those tasks ran on,
and how many had no measured cost. **By role**: the same three figures
for each role a task names, tasks whose `role` is null gathered under
none. **Tasks with no measured cost** are named, not hidden in a sum:
a total that omits them is a floor, and the answer says so.
**Sessions that opened no task**: the `fired-session` lines inside the
run whose session matches no task's `session`, by number only, with
the fires that recorded no session beside them; nothing measures their
tokens and the answer claims no figure for them.

## 4. The model for each role

From the same cost records, not from any file: for each role, the
models its tasks ran on with a count for each, and the number whose
`model` is null. The models that run are set on the owner's scheduled
tasks, so the report is the only place the pairing is recorded (the
note, settlement 4); the role pages naming a model here and omitting
it in Allegro's copies is C1's work.

## The setting

One section of `orchestration/orchestrator.json`, read as the fire,
watch and triager sections are, absent or malformed reading as the
defaults: the finding kinds the project fixes (ask 1), the focus
bucket in minutes and the daily cap on `view-focus` lines.

## The children

Two, one per repository: a node carries one repository, so this node's
work cannot reach across (P6-N001's specification, Notes on the
fields). The break down step enters both `specified`, with this
document as each child's `docs.plan`; their criteria are below, so
each offers `execute` and needs no plan step of its own.

**A. What a run measures, in the service.** `repository`:
majodali/project-orchestrator-service. `after`: none. Outcome: The
service answers every figure of a run through `run_read`, each with
its source and its label, carries findings by kind on a verify close
against the project's set, and records the three lines the view
writes.

**B. What a run measures, in the process pages.** `repository`: null,
this repository. `after`: A. Outcome: This repository's process and
role pages carry the four measures, the end report's shape, the three
records and the setting, with the reviewer's page saying how a verify
close carries its findings.

Order: A, then B, which describes what A built. Only P6-N012 waits on
this node; the work is independent of the fence, the acceptance check,
the tool points, the merge rule and the review rules (RU-018) and
waits on P6-N010 alone, whose run it measures. **Repository access**
(RU-016): A writes the service, B this repository, both in the
project's approved scope.

## Criteria of child A

Every refusal and every figure below carries a test of its own.

1. `run_read` answers the three attention figures: the view writes by
   kind with their total, both labelled estimates; the focused seconds
   with the `view-focus` lines read and whether the cap was reached;
   and the owner's minutes, null when none was entered. A run with no
   such line answers null and a reason, never zero.
2. The live page posts its visible seconds at the settings' bucket and
   on hide, the service appends one `view-focus` line per post with
   the project, the seconds and the time, and refuses a post past the
   daily cap, answering that it is capped; a page read at a named ref
   posts nothing.
3. The view's form on a budgeted node writes a `run-attention` line
   with the node, the number, the minutes and the time; a second entry
   wins over the first; the form is absent before the run's first
   line, and a non-positive or malformed figure is refused.
4. `run_read` answers the four pull-request figures — opened, merged
   from the `merge-watch` lines, held at the answer's commit, reverted
   from the `pr-reverted` lines — each naming its source, the held one
   saying it is point-in-time and the reverted one that it is the
   owner's mark.
5. The view's mark writes a `pr-reverted` line naming the pull
   request, the node and the time, refuses one no task of the node
   names, and counts a second mark of the same pull request once.
6. `run_read` answers the review rounds and the rework, in all and per
   node, from the verify tasks of the check nodes under the run and
   the execute tasks opened after a `blocked` verify.
7. `task_close` on a verify takes findings, each a kind and one line,
   records them on the task, and refuses a kind outside the project's
   set, naming the kind and the set; a verify close with no findings
   is accepted and counted as none. `run_read` sums them by kind.
8. `run_read` answers usage by pull request and by role — tokens by
   type, the models, and how many tasks had no measured cost — names
   those tasks, says a total omitting them is a floor, and counts the
   sessions that opened no task by number, with the fires that
   recorded no session beside them.
9. `run_read` answers, for each role, the models its tasks ran on with
   a count for each and the number whose model is null.
10. The settings section is read as the others are, absent or
    malformed reading as the defaults, and the answer names the
    finding kinds it read. `run_read`'s answer stays inside its own
    size bound, recorded whichever way it falls (RU-019), and the
    service's checks and tests pass.

## Criteria of child B

1. [`docs/process/runs.md`](../process/runs.md) carries the four
   measures, each figure with its record and the label the owner
   settled, the end report's shape, the three new journal lines and
   the setting with its defaults; [the task
   loop](../process/task-loop.md) links it from *Cost capture* and
   [how we work](../process/how-we-work.md) names the measures in at
   most three sentences.
2. The reviewer's page under `.claude/agents/` says that a verify
   close carries its findings, each with a kind from the project's
   set, that a kind outside it is refused, and that findings neither
   pass nor fail a verification; `sync_agents.ts --check` reports the
   plugin's copies current.
3. Every page changed is within its line bound — how we work at most
   209 lines, the task loop and `runs.md` at most 300 — and each
   sentence added names the figure, record, refusal or setting it
   describes, so no page claims a figure child A did not build.
4. The [vocabulary](../vocabulary.md) carries ask 1's answer and the
   term **finding kind**, the four npm checks pass, and no sentence of
   the pages contradicts child A's tests.

## Criteria of P6-N011

Read at this node's own check node, after both children.

1. Both children are done with their pull requests merged, and
   `plan-state check` passes over this project's state file at the
   verification's commit.
2. `run_read`, read at that commit against one real run of this
   project's own state, answers all four measures; the reviewer
   records each figure and its label, whichever way the numbers fall
   (RU-019), and names each figure that answered null with its reason.
3. The service's test output at that commit carries a capped
   `view-focus` post, a corrected `run-attention` figure, a refused
   finding kind, a refused `pr-reverted` mark, a role summed over
   tasks of two models, and a run whose attention figures are null.
4. Both asks are answered and carried: the settings' finding kinds are
   ask 1's answer and the reverted figure is labelled as ask 2
   settles. Neither child's diff touches the fence, the acceptance
   check, the tool points, the merge rule or the review rules.

## Asks

Both are parked (P6-N010): they stop no step, and the node cannot
finish until they are answered. Ask 1 is answered (D452); 2 is open.

1. **The set of finding kinds.** The owner settled that a verify close
   carries findings "each with a kind from a set the project fixes";
   the set itself is a rule, which is the owner's. Options: the six
   `criterion-unmet`, `defect`, `test-gap`, `process`,
   `documentation`, `cost`; those six with `other` as a seventh; a set
   the owner gives. Default: the six, because a reviewer here reports
   against criteria, and an `other` collects what no measure can read.
2. **How a reverted pull request is counted.** Nothing in the service
   reverts a merge and no read of GitHub tells it one happened.
   Options: the owner marks it in the view, the figure labelled their
   mark; the figure is dropped, the report carrying three pull-request
   figures; the service reads GitHub for a revert of each merge
   commit. Default: the owner's mark, which keeps the fourth figure
   without the service guessing from commit messages, and leaves an
   obligation — a revert they do not mark is one the report does not
   count.

## Terms introduced

- **finding kind**: the name a verify close gives one of its findings,
  drawn from the set the project's settings fix. Ask 1 asks for the
  set; the term carries whichever set it answers.

No other term is new: **run**, **end report**, **parked decision** and
**budget** have their [vocabulary](../vocabulary.md) rows (2026-12-03;
D411, D419), and a figure's label is no term.

## References

The node's note, for slot C7 and the owner's words of 2026-12-03.
P6-N001's [plan](p6-n001-adoption-by-allegro.md), The children, C7,
and its [specification](../specs/p6-n001-adoption-by-allegro.md),
Notes on the fields and What each child's plan step reads. P6-N010's
[plan](p6-n010-parked-decisions-and-runs.md) and
[`docs/process/runs.md`](../process/runs.md), for the run, its records
and `run_read`. [The task loop](../process/task-loop.md), Cost
capture. D336, D411, D418, D419, P2-N080, P4-N010, P5-N043, RU-016,
RU-018, RU-019.
