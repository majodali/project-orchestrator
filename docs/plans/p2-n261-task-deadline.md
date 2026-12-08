# A deadline on each open task (P2-N261)

Reader: the owner, and a session taking a step on this node or on one
of its children. It assumes docs/process/how-we-work.md and
docs/process/task-loop.md.

Specified by T1105, 2026-12-08: the depth each child needs is in
[the specification](../specs/p2-n261-task-deadline.md), which settles
the settings section, the fields, the deadline function,
`task_progress` and where the rule runs. Where the two differ the
specification is the later word, and it names each difference.

## What is wrong today

A task is closed by the service only when it has been open past
`TASK_TIME_LIMIT_HOURS = 24` (`src/model/loop.ts:57`), measured from
`t.opened` alone: `staleTasks` reads no activity at all
(`src/model/loop.ts:446`). So a session that stops after `task_open`
leaves its node showing as running, and offering nothing, for up to a
day.

That happened four times on 2026-12-07. Each session's `task_open`
answered an error after the claim had already committed, and each
stopped (the node's note; and this plan's own task, T1066, met the
same thing — `task_open` answered `{"message":"Internal Server
Error"}` at 2026-12-08T01:19, and `plan_read` showed T1066 open). The
cause of the error-after-commit is P2-N258's subject, "A write that
answers an error only when nothing was committed". This node limits
the damage when a session stops for that or any other reason.

An assistant session closed all four by hand on 2026-12-08, between
00:49:24Z and 00:51:11Z: T962 after 23h13m, T1012 after 19h38m,
T1024 after 15h52m, T1038 after 3h43m. The 24-hour limit closed none
of them.

### Why the stalled-task signal did not raise them

P2-N211 built a `task-quiet` triager event, raised on the write path
and by `task_check_quiet`, the triager's own hourly evaluator. Four
things were observed in this tree and in the deployed service
(`de247c2`, the commit `/health` reports):

1. This project's `orchestration/orchestrator.json` names six events
   in `triager.events` and omits `task-quiet`.
   `parseTriagerSettings` keeps only the names the list carries,
   falling back to all of `TRIAGER_EVENTS` only when the list is
   empty (`src/triager/settings.ts`), and `detectTriagerEvents`
   evaluates only the enabled ones (`new Set(settings.events)`,
   `src/triager/decide.ts`). The write path therefore never evaluated
   the condition for this project.
2. The journal holds no line of the kind at all: no
   `task-quiet-raised` line in `orchestration/journal/*.jsonl` or
   `orchestration/journal.jsonl`, against 2,045 `state-written` and
   19 `triager-fired` lines.
3. The last `triager-fired` line is 2026-12-07T04:53:14Z, with none
   after it through 2026-12-08T01:19Z. T1012, T1024 and T1038 all
   went quiet after that time, so the hourly backstop had no run in
   which to call `task_check_quiet` — a tool a session calls, under a
   stored prompt that is the owner's alone (D238). Why the triager
   stopped firing is not established here, and this plan does not
   rest on it.
4. `runTaskQuietCheck` gates on `settings.enabled` only, not on
   `triager.events` (`src/triager/run.ts`), so the two paths disagree
   about whether the condition is on.

The general fault is point 1: a project that enumerates
`triager.events` silently opts out of every event added to the
service afterwards. That is repaired here and recorded as a risk.

## The way chosen

Each open task carries a **deadline**. The service closes it `stale`
past that deadline, in the commit it already makes, and the node
offers its step again. The deadline is derived, never stored:

- **last activity** — the latest of the task's `opened`, the last
  journaled state write naming the task, and the task's last progress
  report.
- **the window** — the node's `estimateMinutes` times
  `estimateFactor`, floored at `minQuietMinutes`. A node with no
  estimate uses `defaultEstimateMinutes`.
- **the deadline** — last activity plus the window; or, when the last
  progress report carries an ETA later than that, the ETA plus
  `etaGraceMinutes`.
- **the cap** — the task's `opened` plus the existing 24 hours, which
  stays absolute.

A node's `estimateMinutes` is its `execute` step's estimate, in whole
minutes; the planner delivers it at the plan or specify close. Every
other step uses `defaultEstimateMinutes`, because a plan, specify,
break down or verify step's length follows the role, not the node's
size. The estimate is advisory, like `budget` and `mergeRule`, and is
not part of the node's scope: re-estimating a node does not close
another session's open task as a changed scope.

A working session reports with a new write, `task_progress`: the
task, its own session, one line of at most 200 characters saying what
is happening and what may be blocking it, and an optional ETA in
whole minutes from now. It records `lastUpdate` on the task — `at`,
`note`, `etaAt` — replacing the one before it, so state growth is one
object per task and the journal keeps the history. A report sent
within `minReportMinutes` of the last one is **accepted and commits
nothing**, answering why: a refusal would stop the session, and the
deadline is already fresh.

### Where the rule runs

In `task_next`, where `closeStale` already runs before the answer
(`src/stateTools.ts:2974`), and in `task_check_quiet` as the backstop
when no session is calling anything. The service has no timer of its
own — `template.yaml` declares HttpApi routes and no schedule — so
those are the two points available, and one shared pure function
keeps them from disagreeing as the two quiet paths do today.

`task_next` is enough for the observed incident: every fired session
calls it, and it was called many times across the 23 hours T962 was
open. The rule is not run on every write, which would cost a commit
per write for no gain.

### The session that wakes up later

A write naming a task closed `stale` is already refused, naming the
status (`src/stateTools.ts:468`). This node adds the reason to that
refusal and to `task_close`: which deadline the task passed and when,
so a session that wakes after its task was closed reports instead of
writing into a closed task. Its branch and pull request stand; the
re-offered step continues on them, as a re-offered step does today.

### Rejected

Raising the triager's reach instead. The remedy would still wait on
an agent tier with its own caps, its own suppression interval and a
prompt no pull request can change, and points 2 and 3 above show that
tier silent for 20 hours. The signal to the owner stays the
triager's; the remedy does not.

## The children this node is broken down into

Four children, cut by feature, the first a thin slice that runs end
to end on its own. Broken down by T1113, 2026-12-08; each child's own
criteria are on the child.

| Child | Node | Repository | After | Fence |
|---|---|---|---|---|
| **A** Settings for the task deadline and the quiet-task signal | P2-N270 | `majodali/project-orchestrator` | — | none |
| **B** The deadline rule and the progress report in the service | P2-N271 | `majodali/project-orchestrator-service` | — | `service-repo` |
| **C** Each open task's last update and deadline in the UI | P2-N272 | `majodali/project-orchestrator-service` | B | `service-repo` |
| **D** Cutover: the deadline switched on, and the pages that tell sessions to report | P2-N273 | `majodali/project-orchestrator` | A, B | none |

**A (P2-N270)** adds `task-quiet` to `triager.events` in
`orchestration/orchestrator.json`, adds the `taskLiveness` section
there with `enabled` false, teaches
`plugin/scripts/lib/orchestrate.ts` that section, and records in
docs/open-risks.md that an enumerated `triager.events` list opts a
project out of events added later, with these four tasks as the
instance (D529). It repairs P2-N211 for the next incident on its own,
before any of B. The settings file and its parser land together: the
specification's finding 1 says why they cannot land apart. Seven
criteria.

**B (P2-N271)** carries the node's `estimateMinutes`, the task's
`lastUpdate` and `staleDeadline`, the `task_progress` write, the one
deadline function, the rule in `task_next` and `task_check_quiet`,
the named refusal, and the service's own reader of the settings.
Independent of A, because that reader defaults `enabled` false when
the section is absent. Fifteen criteria.

**C (P2-N272)** renders each open task's last activity, its note, its
ETA and the deadline it will close at on the node panel and the
node's page, recomputing none of B's numbers. After B. Six criteria.

**D (P2-N273)** changes docs/process/task-loop.md,
docs/process/how-we-work.md and the planner's, implementer's and
reviewer's pages, runs `sync_agents.ts --check`, and flips
`taskLiveness.enabled` to true in the same pull request, so the
deadline starts closing tasks only once the pages have told sessions
how to stay alive. Eight criteria.

### What this break down decided

1. **D waits on A as well as B.** The specification's §11 table
   orders D after B alone, but the `taskLiveness` section D flips to
   true is the one A adds, so D after A is a real dependency, and
   P2-N273's `after` carries both. This is this break down's one
   finding against the specification.
2. **Criterion 16, the recorded run, is on D, not C.** The parent
   leaves it to "whichever closes last". A run closed by its window
   rather than by the 24-hour cap needs `taskLiveness.enabled` true,
   and only D sets it, so only D can record one.
3. **A and D run unfenced** while D682 is open: no fence in the
   registry admits `orchestration/orchestrator.json`, a root fence is
   the owner's, and `fenceRequired` is false here.

## Criteria

1. A node may carry `estimateMinutes`, a whole number of minutes, set
   by `node_update` under an open task and delivered by a plan or
   specify `task_close`. It is absent on every node that has none,
   no state file is migrated, and changing it does not close another
   session's open task as a changed scope. (Child B.)
2. A task may carry `lastUpdate` — `at`, a `note` of 1 to 200
   characters and a nullable `etaAt` — absent until its first
   progress report, and `staleDeadline`, written only by a stale
   close. (Child B.)
3. `plan-state check` accepts a state file carrying all three new
   fields, in the service and in CI, and docs/plan.md,
   docs/plan-register.md and docs/backlog.md are unchanged by them
   (invariant 9). (Child B.)
4. `task_progress` records one report on an open task: the task, the
   calling session, a note of 1 to 200 characters, an optional ETA in
   whole minutes from now, and an optional idempotency key. It
   answers the deadline the report sets. (Child B.)
5. `task_progress` is refused when the task is not open, or when the
   task's `session` is set and differs from the caller's, each
   refusal naming what it found. (Child B.)
6. A report sent within `minReportMinutes` of the task's last update
   is accepted, commits nothing, and answers that it recorded
   nothing and when the next report is recorded. (Child B.)
7. One function computes a task's deadline from the state, the
   journal and the settings — last activity, the window, an ETA with
   its grace, the 24-hour cap — and both `task_next` and
   `task_check_quiet` use it. (Child B.)
8. `task_next` closes every open task past its deadline as `stale`
   before answering, in one commit, keeping the task's summary, with
   one improvement entry per close naming the deadline, the estimate
   it came from and what the last activity was. (Child B.)
9. `task_check_quiet` closes the same tasks by the same function
   when it runs, so a plan with no session calling anything is not
   left open. (Child B.)
10. An ETA later than the task's `opened` plus 24 hours is recorded,
    and the task is still closed at 24 hours; `task_progress`'s
    answer says so. (Child B.)
11. A write naming a task closed `stale`, and a `task_close` on one,
    are refused naming the deadline it passed and when it was closed.
    (Child B.)
12. The `taskLiveness` section lives in
    `orchestration/orchestrator.json` (D651) with D652's numbers and
    an `enabled` flag, read by the service with those numbers as its
    defaults when absent and `enabled` false, and
    `plugin/scripts/lib/orchestrate.ts` accepts the section rather
    than failing on an unknown key. (Child A, read by child B.)
13. The node panel and the node's page show, for each open task, the
    time since its last activity, its last update's note, its ETA and
    the deadline it will close at, using the view's existing markers
    and no new panel; P2-N211's quiet badge stays. (Child C.)
14. `orchestration/orchestrator.json`'s `triager.events` names
    `task-quiet`, and docs/open-risks.md records the enumerated-list
    fault with its status. (Child A.)
15. docs/process/task-loop.md and docs/process/how-we-work.md state
    the deadline in place of "A task open for over 24 hours is closed
    `stale`", and the planner's page says the plan close delivers
    `estimateMinutes`; the implementer's and reviewer's pages say to
    report with `task_progress` on a long step; and the same pull
    request flips `taskLiveness.enabled` to true. `node
    plugin/scripts/sync_agents.ts --check` exits zero. (Child D.)
16. A recorded run shows one task closed by its deadline and its step
    offered again, naming the task, the node, the deadline and the
    minutes it ran — whether it arose in this work or was staged.
    (Child C or D, whichever closes last.) **Staged by child D's own
    execute task (T1168), 2026-12-08**, since `taskLiveness.enabled`
    only becomes true when this pull request merges and deploys, too
    late for a real closing to have arisen by this close: task T1057
    (`execute`, P5-N129, repository `majodali/project-orchestrator`,
    opened 2026-12-08T00:56:09Z) last wrote state at
    2026-12-08T01:32:23Z (journal `state-written`, `orchestration/journal/2026-12.jsonl`),
    and carries no `estimateMinutes` on its node and no `lastUpdate`.
    Worked by hand against §5 of the specification with this
    project's settings (`defaultEstimateMinutes` 30, `estimateFactor`
    2, `minQuietMinutes` 20): the window is `max(30 × 2, 20) = 60`
    minutes, so the deadline is last activity plus the window,
    2026-12-08T02:32:23Z, `from: "window"` — short of the 24-hour cap
    (2026-12-09T00:56:09Z), so the cap does not win. Had
    `taskLiveness.enabled` already been true, `task_next` or
    `task_check_quiet` would have closed T1057 `stale` at that
    deadline, 96 minutes after it opened, and P5-N129 would have
    offered `execute` again. T1057 was left open and untouched by this
    task: it is another session's live work, and this record only
    computes what its deadline would be, never acts on it (RU-019 —
    recorded whichever way it falls).
17. No assertion in an existing test is removed or weakened. Each
    expectation a new behaviour forces is named in the pull request
    that changes it, with what it now asserts. (Every child.)
18. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on each child's pull request, in that child's repository.
    (Every child.)

## Asks, answered 2026-12-08

1. **D651**: a new top-level `taskLiveness` section in
   `orchestration/orchestrator.json`, over flat keys beside
   `checkAfterMinutes` or a place inside `triager`.
2. **D652**: not the 60/2/30/15/5 this plan proposed but tighter
   numbers — `defaultEstimateMinutes` 30, `estimateFactor` 2,
   `minQuietMinutes` 20, `etaGraceMinutes` 10, `minReportMinutes` 5.
   The orphaned tasks of 2026-12-07 died within two minutes of
   opening. The specification's §2 carries these values; the numbers
   this plan argued for are superseded.
3. **D653**: no — a reported ETA never pushes a task past the
   24-hour limit, which stays absolute, and `task_progress`'s answer
   says so.
4. **D654**: the follow-up the owner named — "we should also use the
   ETA as a way for agents to stop and ask for help if they're going
   over the allotted time" — stays out of this node and gets its own
   node when the owner says so.

## Terms introduced

- **A task's deadline**: the time past which the service closes an
  open task `stale` — its last activity plus the node's estimate
  times the factor, or its last reported ETA plus the grace,
  whichever is later, capped at 24 hours from the task's open.
- **A progress report**: one `task_progress` write by a task's own
  session, carrying a line on what is happening and an optional ETA,
  which moves the task's deadline.
