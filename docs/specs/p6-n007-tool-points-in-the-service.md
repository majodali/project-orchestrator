# The tool points in the service (P6-N007, children A1 to A4)

Reader: the session that executes child A1, A2, A3 or A4 of P6-N007,
and the reviewer of its check node. Written by the specify step T1021,
2026-12-07. The design is [the specification of
P6-N007](p6-n007-tool-points-on-a-node.md) — the three decisions, *The
four corrections the service's source forces*, the children as field
values and the known limits — which every one of these children reads
first, with [the plan](../plans/p6-n007-tool-points-on-a-node.md), and
which this document reopens nowhere. What is here is the four criteria
lists and why there are four.

All four are claimed from and worked in
majodali/project-orchestrator-service. None carries a fence: the
registry holds no fence for that repository, and a root fence there is
the owner's, which D609 already asks. Each list is written for ask 1's
default — the dispatch on the node repository's default branch — and
the specification's *Known limits* names which criteria move under the
other answer.

## Why there are four service children

The plan cut two, and said the specify step fixes the cut and may
re-cut it. The plan's A1 alone carries: a new node field whose value
is an object of three lists; a new section of
`orchestration/orchestrator.json`; a resolution function every seam
reads; two write refusals and the scope rule; a new GitHub client of
two calls, one of them a dispatch with a bounded JSON payload; a new
journal line pair with its own open-run derivation; and a fifth check
at the execute close that is the only one of the five to start work.
P6-N006's own specification cut its service child in two for less than
that — "a field of one string, three close checks and two GitHub
reads, and this is more" — and both halves took a pull request each.
The plan's A2 then carries two further points, one of them wired at
four merge seams with a lazy verdict read of its own.

So four, cut by feature, each about one pull request: A1 the data and
nothing else, with no GitHub call; A2 the GitHub seam and the first
point, which is the thin slice that runs end to end; A3 the
verification point; A4 the after-merge point. A3 and A4 need what A2
built and nothing of each other, so they may run alongside each other
(RU-018).

## Criteria of child A1, a node's tools and their resolution

1. `tools` is a node field in the schema: absent, or an object of
   `beforeClose`, `atVerify` and `afterMerge`, each 0 to 5 workflow
   file names of 1 to 100 characters matching
   `^[A-Za-z0-9._-]+\.ya?ml$`. A name carrying a path separator is
   refused, naming the name and the pattern. Absent, and an absent
   point, read as unnamed; no state file is migrated.
2. `task_close` on a `specify` step at status `closed` takes `tools`
   and applies it with `docs`, `fence`, `acceptanceCheck` and `next`;
   `node_add` takes it; `node_update` sets and clears it. A test
   covers each of the three.
3. `tools` counts as the node's scope: a close whose node's `tools`
   differs from the task's `base` closes `needs-judgment` and gates
   the node, with a test.
4. `node_update` of `tools` naming an open `execute` or `verify` task
   on that same node is refused outright, naming the task, with a test
   for each of the two steps: the tool a node is judged by is neither
   the worker's nor the reviewer's to change.
5. A `tools` section of `orchestration/orchestrator.json` carries the
   same three keys and is read as the `fire`, `watch`, `triager` and
   `measure` sections are: absent, malformed or wrongly typed reads as
   none, never throwing, with a test for each of the three.
6. One exported function answers the effective list for a node and a
   point — the node's list when the node gives that point, else the
   project's section for it, else empty — and every seam A2, A3 and A4
   add calls it, as the effective merge rule's own function is read.
   A point the node gives empty takes no project default, with a test.
7. An empty effective list leaves its point exactly as it is today,
   with no GitHub call made and no journal line written, with a test
   at each of the three points once they exist.
8. `tools` adds no invariant: `check` makes no GitHub call for it, and
   a node naming a workflow that does not exist passes `check`, with a
   test.
9. `plan_read`, `task_open` and `task_next` answer `tools` within the
   node's own record, which P2-N081's bound answers whole.
10. The repository's own checks pass at the child's head, and the
    service's tests cover every refusal this list names, each naming
    what was required and what was found.

## Criteria of child A2, the tool run and the point before an execute close

1. One module starts a tool: `POST
   /repos/{owner}/{repo}/actions/workflows/<name>/dispatches` for
   `.github/workflows/<name>`, with `ref` the dispatched ref and
   exactly one input, `tool`, whose value is the JSON text of the
   attributes the specification's *The one input* lists.
2. That text is bounded at 8,000 characters: over it, `fence.include`,
   `fence.exclude` and `acceptanceCheck.paths` are each replaced by
   their count and `truncated` is `true`; no identifying field is
   dropped; a test covers a node whose fence and acceptance check are
   at their own bounds.
3. The dispatched ref is the node repository's default branch, read as
   `GithubAppPreviewDispatch` reads it, and its head commit is read at
   the dispatch and recorded on the tool run; the subject commit is
   the pull request's head commit and is passed in `tool`, never used
   as `head_sha`.
4. The tool run's identifier is
   `<node>:<point>:<workflow>@<subject commit, first 12 characters>`,
   a pure function of that key, so no counter is kept and a second
   attempt computes the same one; it is passed in `tool` as `toolRun`.
5. The verdict is read by one listing per call with no poll: `GET
   /repos/{owner}/{repo}/actions/workflows/<name>/runs` with
   `head_sha` the dispatched ref's recorded head, `event=workflow_dispatch`
   and `per_page=100`. Among runs created at or after the dispatch the
   service prefers one whose `display_title` or `name` contains the
   identifier and otherwise takes the newest; a run created before the
   dispatch is never taken, with a test.
6. `conclusion` `success` passes; any other completed conclusion
   fails, `neutral` and `skipped` among them; `queued`, `in_progress`,
   `waiting`, `requested` and `pending` decide nothing. A test covers
   one of each.
7. Each dispatch writes one `tool-run` journal line — the node, the
   task, the point, the workflow, the dispatched ref and its head, the
   subject commit, the identifier and the time — closed by one
   `tool-run-closed` line carrying the verdict (`passed`, `failed`,
   `none` or `unread`). Open runs are derived from the journal alone,
   as `openMergeWatches` derives its own; nothing of a run reaches the
   state file. One closing event with a verdict field, not four
   events, and the state model says so.
8. The line is written even when the close that started the tool is
   then refused (D612), with a test: a second close attempt on the
   same subject commit finds the line and starts nothing twice.
9. `task_close` on an `execute` step at status `closed` applies a
   fifth check, last, after the fence check, and it is the only one of
   the five that starts work: for each tool of the effective
   `beforeClose` list, a pass lets the close through; a failure
   refuses it, naming the workflow, the run's URL and the conclusion;
   no verdict yet refuses it, naming what is running and that the
   close is to be called again. A test covers each of the three.
10. A recorded failure on a subject commit refuses every later close
    attempt on that same commit from the journal, with no new
    dispatch; the key changing when the branch's head moves starts a
    new run, with a test for both.
11. A close at `blocked` or `needs-judgment` is never refused for a
    tool: each verdict, or its absence, is recorded and named in the
    answer, as the acceptance-check and fence checks do, with a test.
12. A `plan`, `specify` or `break down` close is checked against no
    tool, and a node whose effective `beforeClose` list is empty takes
    the close as before, with a test for each.
13. A tool that cannot be started or read refuses what it gates,
    naming what was required and what was found (RU-013): the workflow
    missing from the dispatched ref, the workflow declaring no
    `workflow_dispatch`, a refused dispatch, and a refused or failing
    read. A test covers each, and none passes for want of an answer.
14. The App needs no permission beyond D152's `Actions: Read and
    write`, and the runbook says so where it names `PREVIEW_DEPLOYS`.
15. The repository's own checks pass at the child's head.

## Criteria of child A3, the tool point at verification

1. At a `verify` claim the service starts each tool of the verified
   node's effective `atVerify` list, where the preview dispatch
   already runs (P2-N074), so the run has the claim's length to
   finish.
2. The claim's answer names, per tool, the workflow, the dispatched
   ref, that it was dispatched, and the runs URL, as the `preview`
   array does, with a test.
3. Each dispatch opens a `tool-run` line through A2's own module, the
   subject commit being the verified node's pull request head; no new
   dispatch or lookup code is added.
4. At the `verify` close the service reads each verdict, records it on
   the task, and names it in the answer — and refuses no close for it,
   whichever way it falls (D610): the reviewer judges it against the
   node's criteria (RU-019). A test covers a failed verdict at a
   `closed` close that is accepted.
5. A verdict not yet read at the close is recorded as unread and named
   in the answer, refusing nothing, with a test; the service judges a
   tool's output nowhere and reruns nothing.
6. A close at `blocked` or `needs-judgment` records each verdict the
   same way and is never refused for one, with a test.
7. A node whose effective `atVerify` list is empty takes the claim and
   the close exactly as today, with no GitHub call, with a test.
8. A tool that cannot be started at the claim, or read at the close,
   is reported in the answer naming what was required and what was
   found, and the claim itself is not refused: a claim is not a close
   (RU-013 is served by naming it, not by withholding the node).
9. The verdicts a close recorded are answered within the task's own
   record by `plan_read`, `task_open` and `task_next`.
10. The repository's own checks pass at the child's head.

## Criteria of child A4, the tool point after the merge

1. At each of the four merges the service makes — `node_update`
   (`src/stateTools.ts:2164`), `task_close` (`:3717`),
   `decision_close` (`:4715`) and the view's accept
   (`src/view/routes.ts:2361`) — the service starts each tool of the
   merged node's effective `afterMerge` list, after the write that
   merged has committed, beside `appendMergeWatchLines`. A test covers
   each of the four.
2. The dispatch is on the node repository's default branch and the
   subject commit is the merge commit, so the run's `head_sha` is the
   merge commit itself and the lookup is exact; one `tool-run` line
   opens per merge commit and tool, as a merge watch opens per merge
   commit.
3. No tool refuses or undoes a merge, and none refuses the write that
   made it: a dispatch that cannot be made is recorded on the tool run
   and reported, the merge standing, with a test.
4. The verdict is read only after a committing write and on a view
   page load, never on a timer (D218), under the merge watch's own
   `MERGE_WATCH_GRACE_MINUTES`, `MERGE_WATCH_VERDICT_BOUND_MINUTES`
   and a read cap of its own of ten runs per check, oldest merge
   first, so tool runs and merge watches cannot starve each other. A
   test covers the grace, the bound and the cap.
5. A failing verdict opens exactly one decision on the node, naming
   the repository, the workflow, the run's URL and the conclusion, and
   the node stays `done` with no hold set and nothing reopened —
   "reported as a failed deploy is today" (P2-N080). A test covers it.
6. A run still running past the verdict bound closes `unread` with a
   report; one with no run found closes `none` silently, as the merge
   watch's own two closes do, with a test for each.
7. One decision names how many runs a check closed unread, never one
   per run, as the merge watch does.
8. A node whose effective `afterMerge` list is empty changes nothing
   at any of the four merges, with no GitHub call, with a test.
9. The after-merge point is what a baseline needs: a test, or the
   child's record, shows a tool that measures `main` again and commits
   the lower value in a commit of its own, and the known limit stands
   — between a merge and its follow-up commit the baseline is briefly
   too high, and the follow-up's fresh measure corrects it.
10. Nothing of a tool run is written to `orchestration/state.json`;
    the journal carries the line pair, and `plan-state check` passes.
11. The repository's own checks pass at the child's head.

## References

[The specification of P6-N007](p6-n007-tool-points-on-a-node.md), for
the design, the decisions, the children as field values and the known
limits; [the tool points in the
pages](p6-n007-tool-points-in-the-pages.md), for child B's criteria
and this node's own; [the plan of
P6-N007](../plans/p6-n007-tool-points-on-a-node.md). [The acceptance
check in the service](p6-n006-acceptance-check-in-the-service.md), for
the pattern these lists follow. [The deploy
report](../plans/p2-n080-deploy-report.md), for the merge watch's
grace, verdict bound and read cap. [The task
loop](../process/task-loop.md), [the state
model](../process/state-model.md), [the merge
rule](../process/merging.md), [the run](../process/runs.md). D148,
D152, D204, D218, D248, D383, D609, D610, D611, D612, P2-N048,
P2-N074, P2-N080, P2-N081, RU-013, RU-018, RU-019.
