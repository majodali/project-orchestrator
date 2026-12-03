# Parked decisions, the budget and the run — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P6-N010's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P6-N010**, slot C6 of [adoption by
Allegro](p6-n001-adoption-by-allegro.md), specifying what its
[plan](../plans/p6-n010-parked-decisions-and-runs.md) fixed (T562):
`parked` on a decision, `budget` on a node, the run and its two ends,
cited here and not retold. A separate file because the plan stands at
298 lines. Written by T567, 2026-12-03, against
majodali/project-orchestrator-service at `e4dc309` (its `main`; this
repository pins `cdd03fa` in `package.json`, and the pin moves only to
a deployed commit) and this repository's pages at `a0a9a0e`. Depth is
the C1 profile's: a list a verifier can check, plus the shapes the
plan left open. Five findings move the plan's criteria — F2, F4, F5,
F6 and F7.

## What the owner settled

**D418** answers the plan's ask 1: the specification of the three
mechanisms is **a new page, `docs/process/runs.md`**, holding all
three and linked from [the task loop](../process/task-loop.md) and
[how we work](../process/how-we-work.md), the two fields staying in
[the state model](../process/state-model.md). **D419** answers ask 2:
**budget** is ratified with the plan's wording and gets a
[vocabulary](../vocabulary.md) row. Nothing else is reopened.

## Findings in the service, read at `e4dc309`

**F1 — one filter hides a parked decision from every step.**
`offerOn` reads `state.decisions.filter(d => d.node === node.id &&
d.chosen === null)` (`src/model/loop.ts:135`), which both `task_next`
and `task_open` reach, so `&& d.parked !== true` there is the whole of
"it stops no step".

**F2 — the done move and the merge are two functions, not one.** A
`verify` close reaches `completeNode` through `closeOut`
(`loop.ts:987`), while the pull requests it merges are chosen by
`mergesAtClose` (`loop.ts:1169`) and merged in the `step` the tool
passes to `store().write` (`src/stateTools.ts:1682`). A parked
decision bites in **both**: `mergesAtClose` answers no pull request,
and `closeOut` holds the check node. The plan's criterion 3 named one
behaviour; it is two seams.

**F3 — a gated check node already offers nothing and hands back no
rework.** `stepsForStage` offers `verify` only while a check node's
`hold === null` (`loop.ts:99`) and `failedCheckNode` matches
`hold?.kind === "blocked"` alone (`loop.ts:89`). Invariant 11 counts
a `verifying` node's check nodes that are not `done`
(`src/model/check.ts:559`), and a held one stays `specified`, so it
holds, as the plan said.

**F4 — `decision_close` needs no new plumbing to merge.**
`guardedWrite` already takes the same optional `step` as
`store().write` (`stateTools.ts:618`), run once after the mutation
trials clean; the close that finishes a node passes one.

**F5 — a defaulted field materialises on every record.** `nextStep`'s
`.default()` wrote `"nextStep": "execute"` onto every node at the
first write after it shipped (P2-N113, F9). `parked` and `budget` are
therefore `.optional()` with no default, touching neither the 200-odd
nodes nor the 400-odd decisions already in the file.

**F6 — the budget cannot be a `FireReport`.** `REPORT_QUESTION_PREFIX`
is shared with `decideFires`' own recovery rule: a closed report
restarts the node's bare-fire count through
`lastReportClosingTimestamp` (`src/fire/decide.ts:97`), and a report's
options are fixed to `ACKNOWLEDGE_ANSWER` and `RUN_NOW_ANSWER`
(`decide.ts:69`). A budget decision carries four options and must not
restart that count, so it travels on a channel of its own.

**F7 — the journal a read serves is two months.** `readJournalAt`
concatenates the previous month's file and the current one
(`src/model/store.ts:358`), and `journalPathFor` and `previousMonth`
are exported while the per-month read is not. An `until` more than a
month out would leave a run's `run-started` line outside that window,
and its number and bounds unreadable at its end; the shapes add a
bounded multi-month read rather than let a run lose its own start.

**F8 — the wake's cap counts by watch identifier.**
`wakesPostedToday` counts `watch-fired` lines not cap-skipped, keyed
by the watch's id (`src/watch/ledger.ts:411`), and `fireOne` posts the
comment after writing that line (`src/watch/run.ts:101`). A run's wake
has no watch, so the count reads the run's own lines too.

## The shapes

**`parked` on a decision.** `parked: z.boolean().optional()` in
`decisionSchema`, written only when true, set by `decision_open` and
by an ask of `task_close`. Refused: a parked ask on a `needs-judgment`
or `blocked` close, naming the status; one on a `done` node, naming
the stage.

**`budget` on a node.** `budget: z.object({ pullRequests:
z.number().int().positive().nullable(), until: date.nullable()
}).optional()`, refusing both fields null, written only when set and
absent when cleared; the tool input takes `null` to clear. Refused at
write time in `node_add` and `node_update`: a budget on a node with a
budgeted ancestor or descendant, naming the other node. No new
invariant, because these tools are the only writers and
`plan-state check` must keep passing over the importer's files.
`budget` is **not** added to `scopeOf` (`loop.ts:586`), so raising it
closes no open task.

**Reached.** The distinct non-null `pr` of the tasks of the budgeted
node and its descendants, counting only tasks opened at or after the
run's `run-started` timestamp, reaching `pullRequests`; or the
service's clock passing the end of `until` in UTC.

**The journal lines**, in `orchestration/journal/YYYY-MM.jsonl`,
derived by replay, no node record growing:

- `run-started`: `ts`, `event`, `node`, `number`, `budget`.
- `run-ended`: `ts`, `event`, `node`, `number`, `startedAt`,
  `reason` (`budget` or `done`), `figures` (the pull requests counted
  and the date passed), `mailbox` (or null).
- `run-wake-unanswered`, the follow-up: `ts`, `event`, `node`,
  `number`, `reason` (`cap`, `refused`, `no-mailbox` or `disabled`) and
  a `detail` bounded as `watch-unanswered`'s is.

`run-ended` is written before the GitHub call, so a crash loses a wake
rather than posting twice. The day's posted wakes are the `run-ended`
lines carrying a mailbox with no `run-wake-unanswered` for the same
node and number, added to `wakesPostedToday`'s count (F8).

**The run's number** is the `run-started` lines for that node in the
readable journal, plus one. A new store read serves it:
`readJournalMonths(sha, count)`, that many monthly files back from the
current one, `readJournalAt` keeping its two and the fire check and
`run_read` passing six (F7). A run whose `run-started` lies outside
those six is answered unreadable, its `run-ended` carrying
`startedAt: null`.

**The one decision**, opened by the fire check on the budgeted node
with no task, before the fire it refuses, on its own channel (F6):

> Run: the budget on P6-N010 is reached (4 of 4 pull requests; until
> 2026-12-31 not passed). Nothing further has fired under it.

Options, in order: `end the run and report`, `raise the pull-request
budget`, `extend the date`, `clear the budget and let the run go on`,
the first the default. It is gating, not parked, and there is exactly
one per run: the check opens none when a `run-ended` line for that
node and number is there, or such a decision is already open.

**The wake.** One comment on the mailbox of the latest
`mailbox-registered` line, carrying the node and the run's number and
nothing else (`P6-N010 run 2`), read only through `run_read` (D121),
governed by `watch.enabled` and counted against `watch.perDayCap`
(D336). With the tier off, no mailbox, or the post refused, the end is
recorded and `run-wake-unanswered` says which.

**`run_read`**, one tool. `node` with an optional `number` answers
that run: the node, the number, the start, the end and its reason, the
budget, the tasks, nodes and pull requests under it, and its parked
decisions. `session` alone answers the runs woken to that session's
mailbox in the last six hours, as `watch_list` does.

**The page.** `docs/process/runs.md`, a reader line and three
sections, one per mechanism; its content and its links are child B's
criteria 1 to 4.

## Criteria of child A (P6-N014) — the service

These supersede the plan's nine: 3 splits in two (F2), 6 moves the
nesting rule from the schema to the write, 9 names the follow-up line
(F8), and 10, the journal window (F7), is new.

1. `decisionSchema` takes `parked`, absent or false meaning gating,
   set by `decision_open` and by an ask of `task_close`; writing one
   adds the key to no other decision (F5), and `plan-state check`
   passes over a state file carrying one.
2. A parked ask on a `needs-judgment` or `blocked` close is refused
   naming the status, nothing committed; the same ask on a `closed`
   close is recorded; one on a `done` node is refused naming the
   stage. `task_next` answers and `task_open` claims a node whose only
   open decision is parked, both refusing a gating one.
3. A `verify` close `closed` on a node with an open parked decision
   merges no pull request, marks nothing `done`, records the task, and
   holds the check node `gated` with each such decision named in the
   reason; the parent stays `verifying` and `plan-state check` reports
   no invariant 11 finding.
4. Closing the last parked decision on that node merges its pull
   requests, lifts the hold, marks the check node and the node `done`
   with the date and climbs, in one commit with no new task; with two
   such decisions the first close finishes nothing.
5. While one is open, a `node_update` to `done` and the view's accept
   are both refused naming the decisions, the view offers no lift of
   that `gated` hold and refuses one posted.
6. `nodeSchema` takes `budget` in the shape above, refusing both
   fields null, a non-positive `pullRequests` and a malformed `until`;
   `node_add` and `node_update` set and clear it and refuse a budgeted
   ancestor or descendant, naming the other node; a change to the
   budget alone closes no open task as `needs-judgment`.
7. The service fires as before under a budget not reached, and under
   no budget while another node's is reached. On a budget reached by
   pull requests, and on another run by date, it fires nothing under
   that node or its descendants, leaves open tasks untouched, and
   opens exactly one decision in the wording above; a second check
   opens none.
8. The journal carries `run-started` at the first fire under a
   budgeted node and `run-ended` at either end, with the fields above,
   written before the GitHub call, for a run ended by its budget and
   one ended by its node becoming `done`.
9. The service posts one wake comment on the mailbox registered last,
   carrying the node and the run's number and nothing else, counted
   against `watch.perDayCap`; with the tier off, no mailbox or a
   refused post it posts nothing and writes `run-wake-unanswered` with
   the reason.
10. `readJournalMonths` answers the months asked for, `readJournalAt`
    still answering two; a run whose `run-started` is outside the six
    the fire check and `run_read` read is answered unreadable, and its
    `run-ended` carries `startedAt: null`.
11. `run_read` answers a run by node and number, its parked decisions
    among it, and by `session` alone the runs woken to that mailbox in
    the last six hours; after a reached budget is raised the next fire
    starts run 2, with its own lines and its own one decision when
    reached.
12. `task_open`'s answer for a node under a budget stays within
    P2-N081's answer budget, the size recorded whichever way it falls
    (RU-019), and the service's own checks and tests pass.

## Criteria of child B (P6-N015) — the process pages

These supersede the plan's four: 2 names D418's page and its links,
3 fixes each page's figure.

1. [The state model](../process/state-model.md) lists `parked` in the
   decision fields and `budget` in the node fields, each with its
   shape and who writes it, says `budget` is not part of a node's
   scope, records that the nesting rule is a write-time refusal and
   that no invariant is added, and points both entries at the new
   page.
2. `docs/process/runs.md` holds the three mechanisms: that a parked
   decision stops no step; the deferred done move, the `gated` hold
   and the view's refusal of a lift; the answer that finishes the
   node; the fires a budget stops and the tasks it does not cut; the
   one decision with its question, options and default; the run's
   lines, its two ends, its wake and the flag governing it; and
   `run_read`. The task loop links it from *Stop conditions as code*
   and *Pull requests and done*; how we work names the first two
   mechanisms in at most four sentences and links it.
3. `docs/process/runs.md` is at most 300 lines; the task loop ends at
   no more than the 300 lines it stands at, and how we work at no more
   than the figure it stands at when the child's task opens, or
   D420's answer if that has closed by then — a line added balanced by
   a cut the pull request names.
4. Each sentence added names the field, refusal, record or tool it
   describes, so no page claims a behaviour child A did not build.
5. The three role pages under `.claude/agents/` say when an ask may be
   parked and when it may not, and the reviewer's that a parked
   decision does not fail a verification; `sync_agents.ts --check`
   reports the plugin's copies current.
6. [The vocabulary](../vocabulary.md) carries a **budget** row in the
   plan's wording (D419), and the four npm checks pass.

## Criteria of P6-N010

The plan's four stand unchanged, read at its check node after both
children.

## Entered by the break down step

Both children enter `specified` with `nextStep: execute`,
`start: auto`, this specification and the plan as their documents, and
the titles and outcomes the plan's *The children* gives: A, the
service, P6-N014, `repository` majodali/project-orchestrator-service,
`after` nothing; B, the process pages, P6-N015, `repository` null,
`after` P6-N014. Both repositories are in the project's approved scope
(RU-016). Only P6-N011 waits on this node; the work is independent of
P6-N005 to P6-N009 (RU-018). Entered by T581, 2026-12-03.

## Asks

No asks: D418 and D419 answered the plan's two, and this document
settles the rest within the planner's own call.

## Terms introduced

No terms introduced. **budget**, **parked decision**, **run** and
**end report** have [vocabulary](../vocabulary.md) rows, budget's by
D419.

## References

The node's note, for slot C6 and the owner's words of 2026-12-03; the
node's [plan](../plans/p6-n010-parked-decisions-and-runs.md); P6-N001's
[plan](../plans/p6-n001-adoption-by-allegro.md), The children, C6, and
its [specification](p6-n001-adoption-by-allegro.md); [the task
loop](../process/task-loop.md); [the state
model](../process/state-model.md); [P5-N033's
specification](p5-n033-watches-and-triager.md), for the mailbox and the
wake. D121, D336, D411, D418, D419, D420, P2-N080, P2-N081, P2-N113,
P4-N033, P5-N043, RU-016, RU-018, RU-019.
