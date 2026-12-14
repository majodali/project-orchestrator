# The tool points on a node (P6-N007)

Status: specified (T1021, 2026-12-07); planned by T970, 2026-12-07.
The specification is in three documents, which supersede this plan's
criteria, its asks and its cut of the children: [the node
document](../specs/p6-n007-tool-points-on-a-node.md), [the tool points
in the service](../specs/p6-n007-tool-points-in-the-service.md) and
[the tool points in the
pages](../specs/p6-n007-tool-points-in-the-pages.md). Slot C3a of
[P6-N001](p6-n001-adoption-by-allegro.md), added by its break down step,
T559, and in no table of its specification. Reader: the session that
specifies this node, the sessions that execute its children, and the
reviewers of their check nodes. Sources: the node's note; P6-N001's
note's custom-tools settlement (2026-12-03, "1 to 3 agreed; record it;
both terms ratified"), which is the record; [the
fence](p6-n005-fence-on-a-node.md); [the acceptance
check](p6-n006-acceptance-check-on-a-node.md); this repository's process
pages at `6389cf2`.

The settlement is not reopened: it fixes what a custom tool is, that the
service holds no checkout and runs no project command, the three points,
and that a node names its tools at each point while a project sets
defaults. This document fixes the field's shape and resolution, how a
tool is started and its verdict read with no timer and no poll, what
each point does with a failure, and the children.

## Outcome

A node names its custom tools at three points — before an execute close,
at verification, and after the merge — with a project default; the
service starts each with the node's attributes and reads pass or fail.

## What exists today

- **The service already starts a workflow and reads a result.** It
  dispatches `preview.yml` per pull request at a `verify` claim
  (P2-N074), the App holding `Actions: Read and write` by D152, and
  `workflow_dispatch` "gives no run identifier and nothing polls" ([the
  preview read](p2-n116-preview-read-by-service.md)). It reads a
  commit's check runs and reports a failure as one decision on the node,
  which stays `done` ([the deploy report](p2-n080-deploy-report.md), §1
  to §3).
- **Nothing runs on a timer.** The service looks after a committing
  write and on a view page load only (P2-N048, criterion 1; D218 took
  that lazy check and left a callback as a node of its own), under *the
  grace*, *the verdict bound* and *the read cap* (D248).
- **The fence and the acceptance check give the patterns this follows**
  (P6-N005, P6-N006): a field written at the `specify` close counting as
  the node's scope, and a check at the execute close. [The task
  loop](../process/task-loop.md) already says the three points are this
  node's, and that the service judges no project command (RU-019).

## The field

`tools`, new on a node: absent, or an object of the three points —
`beforeClose`, `atVerify`, `afterMerge` — each a list of 0 to 5 workflow
file names, 1 to 100 characters matching `^[A-Za-z0-9._-]+\.ya?ml$`. A
name is a workflow file in the node's repository, no path, the service
composing `.github/workflows/<name>`, as `PREVIEW_DEPLOYS` names
`preview.yml` today. A point absent reads as unnamed; a point given
empty takes no project default.

**The project default** is a `tools` section of
`orchestration/orchestrator.json`, the same three keys, read as the
`fire`, `watch`, `triager` and `measure` sections are ([the
run](../process/runs.md), The setting).

**The effective list** at a point is the node's list when the node gives
that point, else the project's section for it, else empty, point by
point. One function answers it and every seam calls it, as the effective
merge rule's does ([the merge rule](../process/merging.md)), read at
each point it matters.

**Who writes it**: the `specify` close, `node_add` and `node_update`, as
for `fence` and `acceptanceCheck`, and it counts as the node's scope
(criterion 3). **No invariant**: whether a workflow exists is a GitHub
read, which `check` never makes, so a missing workflow wedges no file
and instead refuses the close that needed it.

## Starting a tool, and reading its verdict

**One input.** The service dispatches the workflow on a ref with exactly
one input, `tool`, a JSON object of the node's attributes: the point,
the node's identifier, title, stage and repository, the task, the step,
the pull request's number and head commit, the fence's resolved
`include` and `exclude`, and the acceptance check's `paths`. One only:
GitHub refuses a dispatch naming an input the workflow does not declare,
so a tool declares `tool`, reads what it wants, and the service reads no
workflow file. The resolved paths are what D383 needs — the files the
node allows to change, reaching a project's tool that knows its test
framework.

**Finding the run.** A dispatch answers no run identifier, so the
service lists that workflow's runs for the ref's head commit, one read
per call and no poll: `GET
/repos/{owner}/{repo}/actions/workflows/<name>/runs` with `head_sha` and
`event=workflow_dispatch`. The newest run created at or after the
dispatch decides (criterion 6); the specify step confirms the route in
the service's source.

**The tool run.** Each dispatch writes one journal line, `tool-run`,
naming the node, the task, the point, the workflow, the ref, the head
commit and the time, closed by a later line carrying the verdict, the
merge watch's shape. The line is written even when the call that started
the tool is a refused close, so a second attempt on the same head commit
starts nothing twice; that departs from the habit that a refused call
commits nothing, and ask 3 puts it to the owner. **What cannot be
started or read** refuses what it gates, naming what was required and
found, never passing for want of an answer (RU-013): a workflow missing
from the ref or declaring no `workflow_dispatch`, a fork's head branch,
a refused dispatch or read.

## The three points

### 1. Before the execute close

A fifth check joins the four at `task_close` on an `execute` step at
status `closed`, last, after the fence check: it is the only one of the
five that starts work. For each tool of the effective `beforeClose`
list: a pass lets the close through; a failure refuses it, naming the
workflow, the run's URL and its conclusion; no verdict yet refuses it,
naming what is running and that the close is to be called again, as a
close refused for running checks is today. A failure stands until the
branch's head moves.

Not refused: a close at `blocked` or `needs-judgment`, which records
each verdict and names it so the next task knows, as the
acceptance-check and fence checks do; a planning close, in the
coordinating repository; and a node whose list is empty.

### 2. At verification

Dispatched at the `verify` claim, where the preview dispatch already
runs (P2-N074), so the run has the claim's length to finish; the answer
names each tool's workflow, ref, that it was dispatched, and runs URL,
as the `preview` array does. At the close the service reads each
verdict, records it on the task and names it in the answer. What a
failure does is **ask 1**, whose default is that it refuses no close and
the reviewer judges it against the criteria, whichever way it falls
(RU-019) — the acceptance check's own answer.

### 3. After the merge

At each merge the service makes — a planning close, a verify close, the
owner's acceptance in the view, `node_update` to `done` — it starts each
tool of the merged node's effective `afterMerge` list on the default
branch, after the merge has succeeded, and opens a tool run beside the
merge watch. A tool never refuses or undoes a merge. The verdict is read
where the merge watch's is: after a committing write and on a view page
load, never on a timer, under the same grace, verdict bound and read
cap. A failure opens one decision on the node, naming the repository,
the workflow, the run's URL and the conclusion, and the node stays
`done` — "reported as a failed deploy is today" (P2-N080).

This is the point the baseline needs: the tool measures `main` again and
commits the lower value in a commit of its own. The known limit the
owner recorded stands — between a merge and its follow-up commit the
baseline is briefly too high, and the follow-up's fresh measure corrects
it.

## What this node does not build, and what it cannot

- **No timer and no callback**: D218's lazy check only, so an
  after-merge verdict lands at the next write or view load.
- **No judgement of output**: the service reads a run's conclusion and
  nothing else, and reruns nothing: the decision names the run and the
  owner reruns it. Every tool is the project's own to write.
- **No tool of this project's own**: nothing here needs one, this
  repository's checks already running on every pull request and on
  `main`, and Allegro is the first user. Child B records that.
- **No fence for the service children**: the registry holds no root
  fence for majodali/project-orchestrator-service, and one there is the
  owner's, which D609 already asks.

## The children

One child per repository, as P6-N001 requires (its
[specification](../specs/p6-n001-adoption-by-allegro.md), Notes on the
fields): a node carries one repository, so this plan step cuts one child
per repository. Cut by feature, the first a thin slice end to end. The
specify step fixes the cut and may re-cut it, as P6-N006's did.

- **A1, the field and the before-close point** (service). `tools`, the
  project section, the effective list, the dispatch with its one input,
  the run lookup, the journal line and the fifth check at the execute
  close. End to end: a node names a before-close tool and a failing one
  refuses its close. `after`: none.
- **A2, verification and after the merge** (service). The dispatch at
  the `verify` claim with its four fields, the verdict at that close,
  the after-merge dispatch at every merge the service makes, and the
  verdict read beside the merge watch with the decision it opens.
  `after`: A1, there being no field and no dispatch before it.
- **B, the tool points in the process pages** (this repository). The
  field in [the state model](../process/state-model.md), the three
  points in [the task loop](../process/task-loop.md), the vocabulary
  rows the asks ratify, and the record that this project adopts no
  custom tool. `after`: A2, describing what A1 and A2 enforce. Fence: a
  derived fence of `orchestrator-repo`, added at the break down step.

Both repositories are in this project's permanently approved scope
(RU-016), so no child waits for the owner (D204), and each child's
repository is passed in its own `node_add` call. P6-N012 (C8) is `after`
this node.

## Criteria

1. `tools` holds the three points, each 0 to 5 workflow file names
   matching the pattern above; absent, and an absent point, read as
   unnamed, and no state file is migrated.
2. The effective list resolves as The field says, point by point, one
   function answering it that every seam calls; a point the node gives
   empty takes no project default; a project section absent, malformed
   or wrongly typed reads as none; and an empty effective list leaves
   the point as it is today, with no GitHub call.
3. `tools` is written at the `specify` close, by `node_add` and by
   `node_update`, and counts as the node's scope: a close whose node's
   `tools` differs from the task's `base` closes `needs-judgment`, and a
   `node_update` of it is refused outright, naming the task, while an
   open `execute` or `verify` task stands on that node.
4. The field adds no invariant and `check` makes no GitHub call for it:
   a node naming a workflow that does not exist passes `check`.
5. A tool is started as one `workflow_dispatch` of
   `.github/workflows/<name>` on a stated ref with exactly one input,
   `tool`, carrying the attributes Starting a tool lists, the fence's
   resolved paths among them.
6. The run is found by one listing of that workflow's runs for the ref's
   head commit, with no poll; the newest created at or after the
   dispatch decides, `conclusion: success` passing, any other completed
   conclusion failing, queued or running deciding nothing.
7. Each dispatch writes one `tool-run` journal line of the fields The
   tool run names, closed by a later line carrying the verdict; nothing
   of a run reaches the state file; a second close attempt on that head
   commit finds the line and starts nothing twice.
8. At an `execute` close at `closed`, a fifth check follows the four,
   last: a failure refuses the close naming the workflow, the run's URL
   and the conclusion; no verdict yet refuses it naming what is running
   and to call again.
9. A close at `blocked` or `needs-judgment` is never refused for a tool:
   each verdict, or its absence, is recorded and named in the answer.
10. At a `verify` claim the service starts each effective `atVerify`
    tool and the answer names the workflow, the ref, that it was
    dispatched and the runs URL; at the `verify` close it reads each
    verdict, records it on the task and names it in the answer, a
    failure doing what ask 1's answer says and nothing more.
11. At every merge the service makes it starts each effective
    `afterMerge` tool of the merged node on the default branch, after
    the merge has succeeded, and no tool refuses or undoes a merge. The
    verdict is read only after a committing write and on a view page
    load, under the merge watch's own grace, verdict bound and read cap.
12. A failed `afterMerge` tool opens one decision on the node, naming
    the repository, the workflow, the run's URL and the conclusion, and
    the node stays `done` with no hold set.
13. A tool that cannot be started or read — the workflow missing from
    the ref, no `workflow_dispatch`, a fork's head branch, a refused
    GitHub call — refuses what it gates, naming what was required and
    what was found (RU-013).
14. The field and the three points are in [the state
    model](../process/state-model.md) and [the task
    loop](../process/task-loop.md); the App needs no permission beyond
    D152's `Actions: Read and write`; the [vocabulary](../vocabulary.md)
    carries a row for each ratified term.

## Asks, answered

All three were answered on 2026-12-07, each taking the ask's default:
**D610**, a failure at the verification point refuses no close, the
reviewer judging it against the node's criteria (RU-019); **D611**,
**tool run** is ratified with this document's wording and a
[vocabulary](../vocabulary.md) row added by child B; **D612**, the
`tool-run` line is written even when the close that started the tool
is then refused. The specification carries all three and opens two
asks of its own.

## Terms introduced

- **tool run**: one start of a custom tool at a tool point and the
  verdict the service later read for it. The `tool-run` and
  `tool-run-closed` lines are the journal's alone; a `verify` close also
  records its verdicts on its own task, as that task's `toolRuns` field
  in the state file. Corrected 2026-12-14 (D722): the wording D611
  ratified on 2026-12-07 ended "recorded as a journal line and never in
  the state file", which the service as built contradicts.

No other term is new: **custom tool** and **tool point** have rows,
ratified 2026-12-03; **merge watch**, **the grace**, **the verdict
bound** and **the read cap** are P2-N080's; the fence's and the
acceptance check's are P6-N005's and P6-N006's.

## References

P6-N001's note, its [plan](p6-n001-adoption-by-allegro.md) and
[specification](../specs/p6-n001-adoption-by-allegro.md); [the
fence](p6-n005-fence-on-a-node.md); [the acceptance
check](p6-n006-acceptance-check-on-a-node.md); [the deploy
report](p2-n080-deploy-report.md); [the preview
read](p2-n116-preview-read-by-service.md); [the state
model](../process/state-model.md), [the task
loop](../process/task-loop.md), [the merge rule](../process/merging.md),
[the run](../process/runs.md) and [the vocabulary](../vocabulary.md).
D148, D152, D204, D218, D248, D383, D412, D609, P2-N048, P2-N074,
P6-N012, RU-013, RU-016, RU-019.
