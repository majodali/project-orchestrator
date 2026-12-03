# What a run measures — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P6-N011's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P6-N011**, slot C7 of [adoption by
Allegro](p6-n001-adoption-by-allegro.md), specifying what its
[plan](../plans/p6-n011-what-a-run-measures.md) fixed (T627): the four
measures, each figure's record, the three journal lines and the one
settings section, cited here and not retold. A separate file because the
plan stands at its 300-line bound. Written by T632, 2026-12-03, against
majodali/project-orchestrator-service at `e7712e2` (its `main`) and this
repository's pages at `e2b63ca`. Depth is the C1 profile's: a checkable
list, plus every shape the plan left open. Ten findings, nine of which
move the plan's criteria.

## What the owner settled

P6-N001's note holds the owner's words of 2026-12-03 verbatim ("3 all
agreed. For 3a we can also add a manual estimate for user attention in
minutes."), settling what is measured, 1 to 4; nothing here reopens
them. **D452** and **D453**, the plan's parked asks, are open: each
shape below takes its default, and *Asks* names what changes otherwise.

## Findings in the service, read at `e7712e2`

**F1 — three of the four owner actions cannot be told apart in the
journal, and not every view write is an owner action.**
`nodeActionInput` makes the write's reason the owner's own note when
they type one (`src/model/mutations.ts:450`), so the `state-written`
line's `note` carries free text, not the action (`store.ts:287`). A
decision answered *is* readable, its note fixed as `decision_close <id>:
<chosen>` (`mutations.ts:343`). And the view runs the fire and
merge-watch checks under the same session string
(`src/view/routes.ts:267`, `:632`, `:643`), so `session` alone
over-counts.

**F2 — one journal line is one commit.** `appendJournalLine` commits
each line alone, retrying once against a moved head (`store.ts:396`). A
focus post is a commit on `main`: the bucket and the daily cap are the
whole of what bounds that cost.

**F3 — the live page measures nothing, and its visibility listener is
one-sided.** The script polls on an interval guarded by
`document.visibilityState === "visible"` and again on becoming visible
(`src/view/appScript.ts:937`–`942`); nothing accumulates time and
nothing runs on hide. `isLive()` (`:139`) is already false on a page
read at a named ref — the seam "posts nothing" rests on.

**F4 — a merge made by hand writes no `merge-watch` line.** It is
written only where the service merges (`src/fire/ledger.ts:64`,
`routes.ts:1656`), and P6-N008's `owner approves` rule lets the owner
merge on GitHub.

**F5 — `task.model` does not say whether it was measured.** `task_open`
takes the claiming session's own `model` and `recordCost` overwrites it
only when `task_cost` passes one (`src/model/loop.ts:1306`);
`costSource` alone tells the two apart.

**F6 — the four token types are not one number, and no price exists.**
One real record (T553: 84 in, 36 657 out, 5 313 666 cache read, 128 582
cache write) has cache reads dominating by two orders of magnitude, and
nothing in the service prices a token: no total, no money and no share
of a subscription can be answered.

**F7 — `run_read` is under no answer budget.** `ANSWER_BUDGETS` names
four shapes (`src/model/answerBudgets.ts:25`) and `run_read`
(`src/stateTools.ts:2446`) is none of them: it answers `nodes` and
`tasks` whole. The plan's criterion 10 names a bound that is not there.

**F8 — a fired session matches a task only through `sessionBody`.**
`matchFiredFor` compares the part after the last `_`
(`src/fire/ledger.ts:464`, `:473`); a `fired-session` line's `sessionId`
and a task's `session` are written by different callers.

**F9 — `SETTINGS_PATH` is declared three times.** `src/fire/run.ts:71`,
`src/watch/run.ts:48` and `src/watch/tools.ts:195` each name it
themselves.

**F10 — nothing on a task record holds a finding.** Neither `taskSchema`
(`src/model/schema.ts:172`) nor `CloseInput` (`loop.ts:790`) has a field
for one, and no acceptance-check output exists yet, P6-N006 having not
shipped.

## The shapes

**The owner's actions, by kind.** `WriteEvent` gains `kind?:
"decision-close" | "approve-start" | "lift-hold" | "accept-review"`,
carried onto the `state-written` line only when set (F1), optional and
with no default, as P6-N010's F5 requires. The view's decision route
sets `decision-close`, its node-action route the action's own name. The
figure counts the run's `state-written` lines whose `session` is `the
owner, in the view`, by `kind`, with their total; one carrying no `kind`
is counted `other` and named.

**The time the view was in focus.** Settings-gated and **off as
shipped**, on `watch.enabled`'s precedent (D336), because each post is a
commit (F2): with it off the page's header carries no post path, so no
setting reaches the browser and the script posts nothing. With it on,
the script accumulates the seconds `document.visibilityState ===
"visible"` holds and posts at `bucketMinutes` and again on hide, by
`navigator.sendBeacon`, a `fetch` begun in a hidden page's handler being
routinely cancelled (F3). `POST /view/:owner/:repo/focus`,
cookie-authenticated as the other two posts are, takes `seconds` and
appends one `view-focus` line — `ts`, `event`, `project`, `seconds`.
Refused: a figure not positive and finite; more than twice
`bucketMinutes` in one post, a clock jump and not attention; and a post
past `perDayCap`, answered capped.

**The owner's own estimate in minutes.** A form on the budgeted node's
page, shown while a `run-started` line stands for that node, for its
latest run — the plan's "open from the run's start", read to include
after the end, because the owner enters the figure when they write the
report. `POST /view/:owner/:repo/node/:id/attention` takes `minutes` and
appends one `run-attention` line — `ts`, `event`, `node`, `number`,
`minutes`. Refused: a figure not a positive integer, one above
`maxMinutes`, and a node with no `run-started` line.

**The counts.** The plan fixes all seven; two need shapes. *Merged*
names the `merge-watch` lines as its source, because a merge the owner
made by hand writes none and shows only as the held figure falling (F4).
*Reverted* reads `pr-reverted` lines — `ts`, `event`, `node`, `pr` —
written by `POST /view/:owner/:repo/node/:id/reverted`, which refuses a
pull request no task of that node names; a second mark counts once
(D453's default).

**Findings on a verify close.** `taskSchema` gains `findings?: { kind:
string; text: string }[]`, optional with no default, at most 20 entries
of at most 200 characters, written only by `task_close` (F10). Refused:
`findings` on a task whose step is not `verify`, naming the step; a kind
outside the project's set, naming the kind and the set.

**Usage.** The four token types are summed separately, input, output,
cache read and cache write, never into one number, and never into money
or a share of a subscription (F6): that needs a price table, no part of
this node. *Sessions that opened no task* are the `fired-session` lines
inside the bounds whose `sessionBody(sessionId)` matches no
`sessionBody(session)` of the run's tasks (F8), with the `fired` lines
carrying no `fired-session` and the unparsable bodies counted apart. The
model for each role is split by whether its tasks carry a `costSource`
(F5).

**The answer's bound.** A fifth entry, `ANSWER_BUDGETS.runFigures`, 16
KB, over the figures block alone (F7); over budget it reduces in a fixed
order — the named tasks with no measured cost, then the per-node rework
rows, then the per-pull-request rows — `shortened` saying what was cut,
as `claimEnvelope` does.

**The setting.** A `measure` section of
`orchestration/orchestrator.json`, read through one shared path constant
and reader the three copies collapse onto (F9), and parsed as
`parseWatchSettings` parses its own: absent, malformed or wrongly typed
reading as the defaults, never throwing. `findingKinds`, D452's six;
`focus.enabled`, false; `focus.bucketMinutes`, 15; `focus.perDayCap`,
40; `attention.maxMinutes`, 10 080, a week.

## Criteria of child A — the service

These supersede the plan's ten, nine findings having moved them; 10 and
11 are new (F7, F9). Every refusal and every figure carries a test.

1. `WriteEvent` takes `kind`, carried onto the `state-written` line only
   when set and added to no line written otherwise; the view's decision
   route writes `decision-close`, its node-action route the action's own
   name.
2. `run_read` answers the view's writes by kind with their total, both
   labelled estimates, counts a line of the view's session carrying no
   kind as `other` and names it, and answers null with a reason, never
   zero, for a run with none.
3. With `focus.enabled` false the page's header carries no post path and
   the route refuses a post; with it true the page posts its visible
   seconds at `bucketMinutes` and on hide by `navigator.sendBeacon`, a
   page read at a named ref posts nothing, and one `view-focus` line is
   appended per post with the project, the seconds and the time; and it
   refuses a figure not positive and finite, one above twice
   `bucketMinutes`, and a post past `perDayCap`, answered capped; a
   refused commit is answered unrecorded, nothing written.
4. The view's form on a budgeted node writes a `run-attention` line with
   the node, the number, the minutes and the time; a second entry wins
   over the first; the form is absent before the run's first line and
   present after its end; a figure not a positive integer, or above
   `maxMinutes`, is refused.
5. `run_read` answers the owner's minutes, null when none was entered,
   and the four pull-request figures — opened, merged from the
   `merge-watch` lines, held at the answer's commit, reverted from the
   `pr-reverted` lines — each naming its source, the merged one saying a
   hand merge writes no line, the held one that it is point-in-time, the
   reverted one that it is the owner's mark.
6. The view's mark writes a `pr-reverted` line naming the pull request,
   the node and the time, refuses one no task of the node names, and
   counts a second of the same one once. `run_read` answers the review
   rounds and the rework, in all and per node, from the verify tasks on
   check nodes in scope and the execute tasks opened after a `blocked`
   verify.
7. `task_close` on a verify takes findings, each a kind and one line,
   records them on the task, and refuses a kind outside the project's
   set naming the kind and the set, a list over 20, a line over 200
   characters, and findings on any step but verify naming the step; a
   close with none is accepted and counted as none, on every status.
   `run_read` sums them by kind.
8. `run_read` answers usage by pull request and by role — the four token
   counts separately, the distinct models, how many tasks carry no
   `costSource` — names those tasks, says a total omitting them is a
   floor, answers no combined total and no money, and counts the
   sessions that opened no task by number through `sessionBody`, the
   `fired` lines with no `fired-session` and the unparsable bodies
   counted separately.
9. `run_read` answers, for each role, the models its tasks ran on with a
   count for each, split by whether the task carries a `costSource`, and
   the number whose model is null.
10. The figures block stays inside `ANSWER_BUDGETS.runFigures`, reducing
    in the fixed order with `shortened` saying what was cut; one real
    run's answer size is recorded whichever way it falls (RU-019).
11. The `measure` section is read through the one shared path constant
    and reader, the three copies collapsed onto it, and an absent,
    malformed or wrongly typed section reads as the defaults, the answer
    naming the finding kinds it read. The service's own checks and tests
    pass, and `plan-state check` passes over a state file carrying a
    task with findings.

## Criteria of child B — the process pages

These supersede the plan's four; 4, the limits the pages must state, is
new.

1. `docs/process/runs.md` gains *What a run measures*: the four
   measures, each figure with its record and the label the owner
   settled, the end report's shape, the three new journal lines, the
   `kind` on `state-written`, and the `measure` section with its
   defaults and the flag off as shipped; at most 300 lines.
2. [The task loop](../process/task-loop.md) links it from *Cost capture*
   and [how we work](../process/how-we-work.md) names the measures in at
   most three sentences and links it; each ends at or below where it
   stands (300 and 209, D420), every added line balanced by a cut the
   pull request names.
3. The reviewer's page under `.claude/agents/` says that a verify close
   carries its findings, each a kind from the project's set and one
   line, that a kind outside the set is refused, that they go on every
   status, and that they neither pass nor fail a verification;
   `sync_agents.ts --check` reports the plugin's copies current.
4. The pages state each limit child A built: a hand merge is not counted
   as merged, a revert not marked is not counted, the focus figure is
   off until the owner turns it on and a lost post is a gap, and no
   figure is money or a share of a subscription; every sentence added
   names the figure, record, refusal or setting it describes.
5. The [vocabulary](../vocabulary.md) carries **finding kind** with
   D452's answer, and the four npm checks pass.

## Criteria of P6-N011

The plan's four stand unchanged, read at this node's check node after
both children; criterion 3's refused mark and criterion 4's reverted
label read against D453's answer.

## Entered by the break down step

Both children enter `specified` with `nextStep: execute`, `start: auto`,
and the plan and this specification as their documents, taking the
titles and outcomes the plan's *The children* gives: A, *What a run
measures, in the service*, `repository`
majodali/project-orchestrator-service, `after` nothing; B, *What a run
measures, in the process pages*, `repository` null, `after` A. Both
repositories are in the project's approved scope (RU-016), and the
plan's *The children* fixes the order and the independence (RU-018).

## Asks

No new asks. D452 and D453 are open and parked, both shapes taking their
defaults. If D452 answers a different set, child A's criterion 11 and
child B's criterion 5 carry it and nothing else changes, the set being a
setting. If D453 drops the figure, child A's criteria 5 and 6 lose the
reverted figure and the mark, child B's criterion 4 its second limit,
and the report carries three pull-request figures; if the service reads
GitHub instead, criterion 6 becomes a read of each merge commit's
successors. Two defaults are the planner's own call, recorded rather
than asked: `focus.enabled` false, on D336's precedent and F2's cost,
and `attention.maxMinutes`.

## Terms introduced

No terms introduced. **finding kind** is the plan's and D452 carries it;
**run**, **end report**, **parked decision** and **budget** have
[vocabulary](../vocabulary.md) rows (D411, D419).

## References

The node's note, for slot C7 and the owner's words of 2026-12-03; the
node's [plan](../plans/p6-n011-what-a-run-measures.md); P6-N001's
[plan](../plans/p6-n001-adoption-by-allegro.md), The children, C7, and
its [specification](p6-n001-adoption-by-allegro.md); P6-N010's
[specification](p6-n010-parked-decisions-and-runs.md) and
[`docs/process/runs.md`](../process/runs.md); [the task
loop](../process/task-loop.md), Cost capture. D336, D411, D418, D419,
D420, D452, D453, P2-N080, P2-N081, P4-N010, P6-N006, P6-N008, RU-016,
RU-018, RU-019.
