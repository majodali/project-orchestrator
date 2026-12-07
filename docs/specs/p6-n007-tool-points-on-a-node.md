# Specification of P6-N007, The tool points on a node

Reader: the sessions that execute this node's five children, and the
reviewers of their check nodes and of this node's own. Node P6-N007,
slot C3a of [P6-N001](../plans/p6-n001-adoption-by-allegro.md).
Written by the specify step T1021, 2026-12-07, from [the
plan](../plans/p6-n007-tool-points-on-a-node.md) (T970), the node's
note, P6-N001's note's custom-tools settlement, D610, D611 and D612,
this repository's process pages re-read at `9aad5f6`, and the deployed
service's own source at `73b1058` — the commit `/health` reports.

This document is the design: the three decisions the owner took after
the plan closed, the four corrections the service's source forces on
the plan, the re-cut of the plan's service children from two into
four, the children as field values, the known limits and two asks. The
six criteria lists are in two further documents, because one carrying
all of them would pass the 300-line bound ([how we
work](../process/how-we-work.md), Documents): children A1 to A4's in
[the tool points in the
service](p6-n007-tool-points-in-the-service.md), and child B's and
this node's own in [the tool points in the
pages](p6-n007-tool-points-in-the-pages.md).

The plan's prose stands except where these three documents replace it,
each replacement named where made: *The field*, *The three points* and
*What this node does not build, and what it cannot* are unreopened,
and P6-N001's note's settlement of 2026-12-03 is the record of the
design. The plan's single criteria list of fourteen is superseded by
the six.

## The three decisions this document carries

- **D610, a failure at the verification point: it refuses no close.**
  The reviewer judges it against the node's criteria, whichever way it
  falls (RU-019), as the service judges no acceptance check. The
  service records each verdict on the task and names it in the
  answer, and stops there. Child A3's criteria 4 and 5 fix it; no
  branch of a criterion is left for a striking.
- **D611, the term: ratify tool run**, with the plan's wording and a
  [vocabulary](../vocabulary.md) row added by child B (its criterion
  11). The plan's wording is the row's: one start of a custom tool at
  a tool point and the verdict the service later read for it,
  recorded as a journal line and never in the state file.
- **D612, the journal line on a refused close: write it.** The
  `tool-run` line is written even when the close that started the tool
  is then refused, so a second attempt on the same subject commit
  starts nothing twice. Nothing reaches the state file either way.
  This departs from the habit that a refused call commits nothing, and
  the owner took it knowingly; child A2's criterion 8 fixes it.

## The four corrections the service's source forces

Read against the deployed service at `73b1058`. Each replaces what the
plan says, and nothing else of the design moves.

### 1. The one input is JSON text, not a JSON object

`workflow_dispatch` carries inputs as a map of strings, bounded at ten
properties, and the service's own dispatch already stringifies its one
input: `inputs: { pull_request_number: String(input.pullRequestNumber) }`
(`src/planRegister/previewDispatch.ts`). So the plan's "one input,
`tool`, a JSON object of the node's attributes" is exactly one input,
`tool`, whose **value is the JSON text** of that object; a tool
declares one `string` input named `tool` and reads it with `fromJSON`.
The ten-property bound is the reason there is one input and not twelve.

**The attributes**, in the object: `point`, `toolRun`, `project`,
`node`, `title`, `stage`, `repository`, `task`, `step`, `pullRequest`
(the `owner/repo#number` ref) and `pullRequestNumber`,
`subjectCommit`, `dispatchedRef`, `fence` (`name`, `include`,
`exclude`, or `null`), `acceptanceCheck` (`paths`, or `null`), and
`truncated`.

**The bound** is 8,000 characters of JSON text, the acceptance
record's own ([the task loop](../process/task-loop.md), The verify
close's acceptance record). A fence resolves to up to 100 include and
100 exclude patterns and an acceptance check to up to 100 paths, so
the object can exceed it; when it would, each of those three lists is
replaced by its count and `truncated` is `true`. No identifying field
is ever dropped, the rest are bounded by the node's own field bounds,
so the text cannot exceed 8,000 once the lists go, and the service
refuses nothing for size.

### 2. The subject commit and the dispatched ref are two things

The plan speaks of one "ref". Two are needed, and the tool run records
both:

- **The subject commit**: what the tool is being started *about* — the
  pull request's head commit before the close and at verification, the
  merge commit after the merge. It keys the tool run.
- **The dispatched ref**: the branch the dispatch names, whose version
  of the workflow file runs and whose head the run's `head_sha` is.

Which ref that is, is **ask 1**. This document is written for its
default: the node's repository's **default branch**, as the preview
dispatch already does (`ref: base`), with the subject commit passed in
`tool` for the tool to check out. What changes under the other answer
is named in *Known limits*.

### 3. The run is found by the dispatched ref's head, not the subject commit

The plan's lookup reads the workflow's runs "for the ref's head
commit" with `head_sha` set to the node's own commit. Under ask 1's
default that finds nothing: the run sits on the default branch's head,
not on the subject commit. The lookup is therefore:

`GET /repos/{owner}/{repo}/actions/workflows/<name>/runs` with
`head_sha` the **dispatched ref's head**, read and recorded at the
dispatch, `event=workflow_dispatch`, and `per_page=100` — one read per
call, no poll. Among the runs created at or after the dispatch time,
the service prefers one whose `display_title` or `name` contains the
tool run's identifier, and otherwise takes the newest. A run created
before the dispatch is never taken.

**The tool run's identifier** is `<node>:<point>:<workflow>@<subject
commit, first 12 characters>` — a pure function of the key, so the
service keeps no counter, a second attempt computes the same one, and
a project whose workflow sets `run-name` from `inputs.tool` gets an
exact match instead of a newest-wins guess.

**The verdict**: `conclusion` `success` passes; any other completed
conclusion fails, `neutral` and `skipped` among them, so a tool cannot
pass by not running; `queued`, `in_progress`, `waiting`, `requested`
and `pending` decide nothing.

### 4. The service makes four merges, and one of them is `decision_close`

The plan names "a planning close, a verify close, the owner's
acceptance in the view, `node_update` to `done`". The seam is where
`appendMergeWatchLines` is called, and there are four call sites:
`node_update` (`src/stateTools.ts:2164`), `task_close` (`:3717`,
both closes the plan counts as two), `decision_close` (`:4715`) and
the view's accept (`src/view/routes.ts:2361`). `decision_close` is
the one the plan does not name — a decision answered can finish a
node. The after-merge dispatch goes at all four, after the write that
merged has committed, beside the merge watch's own line.

## The re-cut of the plan's service children

The plan cut three children, two of them the service's, and said the
specify step fixes the cut and may re-cut it as P6-N006's did. It
does: the two become four, for the reason in [the tool points in the
service](p6-n007-tool-points-in-the-service.md), *Why there are four
service children*. The cut is by feature: A1 is the field and its
resolution, with no GitHub call at all; A2 is the tool run and the
first point, the thin slice that runs end to end; A3 is the
verification point; A4 is the after-merge point. Each child keeps one repository, which is
P6-N001's requirement (its
[specification](p6-n001-adoption-by-allegro.md), Notes on the
fields), and the plan's order is kept.

## The children as field values

Five, entered by T1027 on 2026-12-07 with `node_add` under its own
task, in the order below, each `specified`, `nextStep` `execute`,
`start` `auto`, `docs.plan`
`docs/plans/p6-n007-tool-points-on-a-node.md`, and the `Id` it holds.

| Slot | Id | Title | `after` | `repository` | `fence` | `docs.spec` |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | P6-N056 | A node's tools and their resolution | — | majodali/project-orchestrator-service | none | `p6-n007-tool-points-in-the-service.md` |
| A2 | P6-N057 | The tool run and the point before an execute close | A1 | majodali/project-orchestrator-service | none | `p6-n007-tool-points-in-the-service.md` |
| A3 | P6-N058 | The tool point at verification | A2 | majodali/project-orchestrator-service | none | `p6-n007-tool-points-in-the-service.md` |
| A4 | P6-N059 | The tool point after the merge | A2 | majodali/project-orchestrator-service | none | `p6-n007-tool-points-in-the-service.md` |
| B | P6-N060 | The tool points in the process pages | A3, A4 | majodali/project-orchestrator | `p6-n006-pages-and-copies` | `p6-n007-tool-points-in-the-pages.md` |

Outcomes:

- **A1**: A node carries its custom tools as `tools`, three points of
  workflow file names, written at its specify close, with a project
  default and one resolution every seam reads, and no GitHub call.
- **A2**: The service starts a custom tool as one dispatch carrying
  the node's attributes, reads its verdict with no poll, records each
  start and verdict as a journal line, and refuses an execute close
  whose before-close tool failed or is unfinished.
- **A3**: At a verify claim the service starts the node's
  verification tools and names them in the answer, and at the close it
  records each verdict and names it, refusing no close for one.
- **A4**: At each merge the service makes it starts the merged
  node's after-merge tools on the default branch, reads each
  verdict beside the merge watch, and opens one decision on the node
  for a failure, the node staying `done`.
- **B**: This repository's process pages, role pages and vocabulary
  carry the field, the three points and the term, and the service pin
  is bumped.

A3 and A4 both wait on A2 and on nothing else: neither needs what the
other produces, so they may run alongside each other (RU-018). B
waits on both, describing what all four enforce. Both repositories are
in this project's permanently approved scope (RU-016), so no child
waits for the owner (D204), and each child's repository is passed in
its own `node_add` call. P6-N012 (C8) and P5-N128 are `after` this
node.

**The fences.** Child B carries `p6-n006-pages-and-copies`, already in
the registry, and T1027 added none: the `p6-n007-pages` named here
first — `docs/`, `.claude/`, `package.json`, `package-lock.json` —
admits none of the `plugin/agents/` copies child B's criteria 12 and 14
oblige it to write, which is D580's own position on P6-N045. [The tool
points in the pages](p6-n007-tool-points-in-the-pages.md), *What T1027
corrected*, gives the reasoning. A1 to A4 carry none: the registry holds no
fence for majodali/project-orchestrator-service, and a root fence
there is a widening and so the owner's, which D609 already asks.
P6-N007 itself carries none, having no execute step of its own, and no
acceptance check, for D532's reason — under `orchestrator-repo` a node
here can name almost no path as one, this project adopts no custom
tool, and Allegro is the first user.

## Known limits

- **Two dispatches of one workflow in the same window.** Under ask 1's
  default the run sits on the default branch's head, which several
  nodes share, so two tool runs of the same workflow on the same head
  within the same window cannot be told apart except by the
  `run-name` match, and the newest wins. The key bounds it to one run
  per node, point, workflow and subject commit; across nodes it
  stands. The remedy is a project workflow that sets `run-name` from
  `inputs.tool`, which the pages recommend and nothing requires.
- **What changes under ask 1's other answer.** Dispatching the subject
  ref instead makes the lookup exact, `head_sha` being the subject
  commit, and removes the limit above; it adds back the plan's fork
  refusal, since a fork's head branch is not in the repository, and
  it lets a pull request change the workflow that judges it. Child
  A2's criteria 3, 5 and 13 and this node's 4, 5 and 10 are the ones
  that move.
- **No timer and no callback.** D218's lazy check only, so an
  after-merge verdict lands at the next committing write or view page
  load, and a tool run still running past the verdict bound is
  reported unread rather than waited on. An execute close with a
  before-close tool is likewise refused once while the run finishes,
  as a close refused for running checks is today.
- **No judgement of output, and no tool of this project's own.** The
  plan's two sections stand: the service reads a conclusion and
  nothing else, reruns nothing, and every tool is the project's own to
  write.

## Asks

1. **Which ref is dispatched, and so which version of the workflow
   runs.** A, the node's repository's default branch, the subject
   commit passed in `tool` for the tool to check out: fork-safe,
   uniform across the three points, matching the preview dispatch the
   service already makes, and a pull request cannot change the
   workflow that judges it — at the cost of the ambiguity named above.
   B, the subject ref — the pull request's head branch before the close
   and at verification, the default branch after the merge: the lookup
   is exact, and a fork's head branch refuses what it gates, and a
   pull request can rewrite its own judge. C, A, with a node able to
   name the ref per point. Default: **A**.
2. **P6-N007's own `repository`, parked.** It reads
   majodali/project-orchestrator-service, but every step of the node
   lands in this repository: T970's plan opened
   majodali/project-orchestrator#247 here, `task_next` under
   majodali/project-orchestrator answered this node, and criteria 13
   and 14 read this repository's pages. Its check node would inherit
   the service repository. This is D567's question for P6-N006 and
   D564's for P6-N008, both answered the same way. A, set it to
   majodali/project-orchestrator, children A1 to A4 naming
   majodali/project-orchestrator-service themselves as the table
   does; B, leave it and correct the check node when the service
   creates it. Default: **A**. Parked: it stops no step, only this
   node's own merge, and the field is not this task's to change — it
   counts as the node's scope.

## Terms introduced

No terms introduced. **tool run** is the plan's, ratified by D611, and
child B's criterion 11 gives it a vocabulary row. **custom tool** and
**tool point** have rows ratified 2026-12-03; **merge watch**, **the
grace**, **the verdict bound** and **the read cap** are P2-N080's;
**subject commit** and **dispatched ref** are this document's names
for two things the plan called one ref, and name no new thing — the
pull request's head commit and the branch a dispatch names.

## References

[The tool points in the
service](p6-n007-tool-points-in-the-service.md), for A1 to A4's
criteria and why there are four; [the tool points in the
pages](p6-n007-tool-points-in-the-pages.md), for child B's and this
node's own. [The plan of
P6-N007](../plans/p6-n007-tool-points-on-a-node.md), for the field,
the three points and what this node cannot build. P6-N001's note, the
custom-tools settlement, which is the record; its
[plan](../plans/p6-n001-adoption-by-allegro.md) and
[specification](p6-n001-adoption-by-allegro.md), Notes on the fields.
[The acceptance check on a node](p6-n006-acceptance-check-on-a-node.md)
and [the fence on a node](p6-n005-fence-on-a-node.md), for the pattern
this follows. [The deploy report](../plans/p2-n080-deploy-report.md);
[the preview read](../plans/p2-n116-preview-read-by-service.md). [The
state model](../process/state-model.md), [the task
loop](../process/task-loop.md), [the merge
rule](../process/merging.md), [the run](../process/runs.md), [how we
work](../process/how-we-work.md) and [the
vocabulary](../vocabulary.md). D148, D152, D204, D218, D248, D383,
D412, D429, D531, D532, D564, D567, D609, D610, D611, D612, P2-N048,
P2-N074, P2-N080, P2-N081, P5-N128, P6-N012, RU-013, RU-016, RU-018,
RU-019.
