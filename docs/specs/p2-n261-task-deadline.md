# A deadline on each open task — specification (P2-N261)

Status: specified (T1105, 2026-12-08). The plan is
[the node's plan](../plans/p2-n261-task-deadline.md); this page takes it to
the depth each child needs — the settings, the two new fields, the one
deadline function, the `task_progress` write, and where the rule runs.
Reader: the session that breaks this node down, and the one that executes
each child. Read from the service at `4d09cc8` (its `main`) and this
repository at `bf53795`.

## 1. What this page settles

The plan fixes the rule, the four children and the four asks the owner
answered (D651–D654). It leaves five things here: the `taskLiveness`
settings, their numbers and the one key the plan does not name, `enabled`
(§2); the two new fields and a third criterion 11 needs (§3, §4); the one
deadline function, its precedence and its null cases (§5); `task_progress`,
its refusals and its no-op (§6); and where the rule runs, what its reads
cost and which assertions it touches (§7, §8). It also names each child's
cut, order and fence (§11) and four findings (§12).

## 2. The settings: `taskLiveness`

D651 settles a new top-level section of `orchestration/orchestrator.json`.
D652 settles the numbers. Six keys, this project's values:

```json
"taskLiveness": {
  "enabled": false,
  "defaultEstimateMinutes": 30,
  "estimateFactor": 2,
  "minQuietMinutes": 20,
  "etaGraceMinutes": 10,
  "minReportMinutes": 5
}
```

`enabled` is this page's own addition, and the reason the plan's child order
holds together. With it false the deadline is the task's `opened` plus the
existing 24 hours and nothing else — today's behaviour exactly. It lands
false in child A and is flipped to true in child D, the pull request that
also tells sessions to report, so no deployment closes a task at 60 minutes
while no page has told its session how to stay alive. Every other section of
this file carries an `enabled` key; this one is read the same way.

The service parses the section in `src/model/taskLiveness.ts`, after
`src/triager/settings.ts`'s pattern: never throws, `positiveOrDefault` for
each number, `enabled === true` for the flag, and the five numbers above as
the defaults when the section, the file or a key is absent. `enabled`
defaults **false** when the section is absent, so a project that has not
opted in keeps the 24-hour rule it has today and no state file and no test
fixture changes meaning.

`plugin/scripts/lib/orchestrate.ts`'s `parseSettings` is strict on unknown
top-level keys, and `test/orchestrate.test.ts` (criterion 5) parses this
repository's real settings file and asserts the parsed value whole. So file
and parser land in one pull request: `taskLiveness` added to
`parseSettings`'s known-key list, required to be an object when present and
read no further (the rule `triager`, `watch` and `improve` already take),
and that test's expectation extended with the new section — an expectation
a new behaviour forces, named in the pull request (criterion C17).

## 3. `estimateMinutes` on a node

`estimateMinutes`, optional on `nodeSchema`, beside `budget` and
`mergeRule` (`src/model/schema.ts`): a whole number of minutes, 1 to 1440.
`.optional()` with no default, so it materialises on no existing record and
no state file is migrated.

It is the node's **`execute` step's** estimate. Every other step — `plan`,
`specify`, `break down`, `verify` — uses `defaultEstimateMinutes`, because
those steps' length follows the role, not the node's size.

It is advisory, like `budget` and `mergeRule`: **not** added to `scopeOf`
(`src/model/loop.ts`), so re-estimating a node does not close another
session's open task as a changed scope. Two writers set it: `node_update`,
under an open task or the owner's instruction, and a `plan` or `specify`
`task_close` at `closed`, which gains an `estimateMinutes` field applied
alongside `title`, `outcome` and `docs`. Neither is refused for a node that
has one already; the later value stands.

## 4. `lastUpdate` and `staleDeadline` on a task

On `taskSchema`, both optional, both absent until written, nothing migrated:

```ts
lastUpdate: { at: timestamp; note: string /* 1–200 */; etaAt: timestamp | null }
staleDeadline: timestamp   // set only by a stale close
```

`lastUpdate` is replaced by each report, never appended to, so state growth
is one object per task and the journal keeps the history.

The plan's criterion 2 says `note` is nullable. It is not, and the criterion
is revised: criterion 4 requires every report to carry a note of 1 to 200
characters, so no writer can produce a null one, and a nullable field no
writer fills is a field every reader must branch on for nothing.

`staleDeadline` is this page's addition, and what criterion 11 rests on: the
refusal a woken session meets must name the deadline the task passed, and
the refusal site (`authorize`, `src/stateTools.ts`) reads neither the journal
nor the settings. Recording the deadline in the close that used it is the
only way the refusal can name it without a second read.

## 5. One deadline function

`src/model/taskDeadline.ts`, pure, no I/O:

```ts
taskDeadline(task, node, lastWriteByTask, settings): Deadline | null
tasksPastDeadline(state, now, lastWriteByTask, settings): Deadline[]
```

`Deadline` carries `task`, `at`, `from` (`"window" | "eta" | "cap"`),
`windowMinutes`, `estimateMinutes`, `estimateFrom` (`"node" | "default"`),
`lastActivity` and `lastActivityFrom` (`"opened" | "write" | "report"`): every
number the improvement entry, the refusal, `task_progress`'s answer and the
view must name, so none of them recomputes any of it.

`null`, so never closed, when the task is not `open` or its `opened` is
null — today's rule (`staleTasks`'s `t.opened !== null`), kept: an imported
task carries no clock.

Otherwise, in this order:

1. **The cap**: `opened` plus `TASK_TIME_LIMIT_HOURS` (24), unchanged.
2. **Disabled**: with `settings.enabled` false, the deadline is the cap,
   `from: "cap"`, and steps 3 to 6 are not taken.
3. **Last activity**: the latest of `opened`, `lastWriteByTask.get(id)` —
   `src/fire/ledger.ts`'s `lastStateWriteTimestampsByTask`, the journal's
   `state-written` lines by task, already built for P2-N211 — and
   `lastUpdate.at`. `lastActivityFrom` names which won.
4. **The window**: `max(estimate × estimateFactor, minQuietMinutes)`
   minutes, where `estimate` is `node.estimateMinutes` when the step is
   `execute` and the node carries one (`estimateFrom: "node"`), else
   `defaultEstimateMinutes` (`"default"`). With this project's numbers a
   node with no estimate gives 60 minutes, one estimated at 5 gives 20.
5. **The ETA**: when `lastUpdate.etaAt` is set and `etaAt + etaGraceMinutes`
   is later than last activity plus the window, that is the deadline,
   `from: "eta"`. An ETA earlier than the window's own end moves nothing.
6. **The cap wins**: a deadline past the cap is the cap, `from: "cap"`.
   This is D653: 24 hours stays absolute whatever ETA was reported.

## 6. `task_progress`

One write, registered beside `task_close`. Arguments:

| Name | Shape |
|---|---|
| `taskId` | `T\d{3,}`, required |
| `session` | required, non-empty — unlike every other tool, where it is optional: criterion 5's refusal rests on it, and a report whose writer is unknown is no liveness signal |
| `note` | 1 to 200 characters, required |
| `etaMinutes` | whole, 1 to 1440, optional: `etaAt` is `now` plus it |
| `idempotencyKey` | as every other write |

It sets `lastUpdate` and commits through the same `store().write` and the
same post-commit checks (fire, watches, triager) as every other write: the
report is a `state-written` line naming the task, so §5's step 3 reads it
even for a reader that knows nothing of `lastUpdate`.

Three refusals, each naming what it found:

- no such task;
- the task is not open — naming its status, and, where `staleDeadline` is
  set, the deadline it passed and when it closed (§8's wording);
- the task's `session` is set and is not the caller's — naming both.

**The no-op.** A report made within `minReportMinutes` of `lastUpdate.at`
commits nothing and is **accepted**, answering `recorded: false`, the
deadline as it stands, and `nextReportAt`, which is `lastUpdate.at` plus
`minReportMinutes`. A refusal would stop the session, and the deadline it
holds is already fresh. A task with no `lastUpdate` is always recorded.

The answer carries `task`, `recorded`, `at`, `note`, `etaAt`, the `Deadline`
of §5 whole, and, when the ETA was cut back to the cap, one sentence saying
the 24-hour limit still closes the task and when (criterion 10).

## 7. Where the rule runs, and what it costs

**`task_next`** (`src/stateTools.ts`). Today it reads the journal only when
the caller's `session` parses, and only *after* the stale branch; the stale
branch itself reads nothing. The deadline needs the journal and the settings
*before* it decides. So: read the settings (`readSettingsText`) and the
journal (`readJournalAt`, two calendar months) once, before the branch, and
pass the same journal text on to `matchFiredFor` — one read, two readers.
Both reads are skipped when the state carries no open task and the caller's
session does not parse. The pull request names the added reads per call,
measured, whichever way the number falls (RU-019).

**`task_check_quiet`** (`src/triager/run.ts`'s `runTaskQuietCheck`) already
reads both. It gains the close: `tasksPastDeadline` by the same function,
closed in one commit through `store().write`, while still answering the
quiet list it answers today. Its deadline close is gated on
`taskLiveness.enabled`, not on `triager.enabled` and not on
`triager.events` — the plan's observation 4, that the two quiet paths
disagree about whether the condition is on, is not repeated here.

**The improvement entry** (criterion 8), one per close, in the same commit,
keeping today's opening words so `test/loop.test.ts`'s own assertion is
neither removed nor weakened:

> `T962 on P5-N093 (execute) closed stale at 2026-12-08T00:49:24Z: past its
> deadline 2026-12-07T06:12:00Z, a 60-minute window from the node's estimate
> of 30 minutes × 2, last activity 2026-12-07T05:12:00Z (task_open).`

With `from: "cap"` the clause after the deadline reads `the 24-hour limit`
instead, which is what a project that has not opted in records.

**Existing expectations.** Every fixture with an open task now has a
deadline, and every one carries no settings file, so `enabled` is false and
each keeps the 24-hour rule and its assertions — this is why `enabled`
defaults false. Each expectation that does change is named in its own pull
request with what it now asserts (criterion C17).

## 8. The session that wakes up later

`authorize` (`src/stateTools.ts`) already refuses a write naming a task not
open. On one closed `stale` with `staleDeadline` set, the refusal gains the
deadline and the closing time:

> `task T962 is stale, not open: it passed its deadline 2026-12-07T06:12:00Z
> and was closed 2026-12-08T00:49:24Z. A write needs an open task; its step
> is offered again — claim it with task_open, on the branch it left.`

`task_close` refuses the same way. The branch and the pull request stand;
the re-offered step continues on them, as a re-offered step does today.

## 9. The view

Child C, in `src/view/nodePanel.ts` and `src/view/nodePage.ts`, the two
places that already render a task row and already read the journal for
P2-N211's badge (`src/model/quietTaskBadges.ts`); `src/view/routes.ts`
already reads the settings at two call sites, so §5's `Deadline` is
computable where the row is built. For each **open** task: the time since
its last activity, its `lastUpdate.note`, its `etaAt` and the deadline it
will close at — the view's existing markers, no new panel. P2-N211's quiet
badge stays, unchanged, beside them.

## 10. The recorded run

Criterion 16, in whichever of C and D closes last: one task closed by its
deadline and its step offered again, naming the task, the node, the deadline
and the minutes it ran — a real closing if one has arisen by then, otherwise
staged, recorded whichever way it falls (RU-019).

## 11. The children, their order and their fences

Four children, as the plan cuts them, with the settings file moved from
children B and D onto child A so that one pull request owns it:

| Child | Repository | After | Fence |
|---|---|---|---|
| **A** The signal switched on and the settings | `majodali/project-orchestrator` | — | none (see below) |
| **B** The deadline and the progress write | `majodali/project-orchestrator-service` | — | `service-repo` |
| **C** The last update and ETA in the view | `majodali/project-orchestrator-service` | B | `service-repo` |
| **D** The estimate and the report on the pages | `majodali/project-orchestrator` | B | none (see below) |

**A** adds `task-quiet` to `triager.events`, adds §2's `taskLiveness`
section with `enabled` false, teaches `parseSettings` the section, extends
`test/orchestrate.test.ts`'s expectation, and records in docs/open-risks.md
that an enumerated `triager.events` list opts a project out of every event
added later, the four tasks of 2026-12-07 being the instance (D529).

**D** changes docs/process/task-loop.md and docs/process/how-we-work.md and
the planner's, implementer's and reviewer's pages, runs
`plugin/scripts/sync_agents.ts`, and flips `taskLiveness.enabled` true in
the same pull request.

**The fence on A and D.** Both write `orchestration/orchestrator.json`, and
no fence admits it: `orchestrator-repo` includes `docs/`, `.claude/`,
`plugin/`, `test/`, `package.json`, `package-lock.json`, `README.md` and
`CLAUDE.md`, nothing under `orchestration/`. A derived fence only narrows,
so this needs a **root** fence, the owner's (the planner's page, Fences) —
a parked ask at this close, because it stops no step: `fenceRequired` is
false here, so A and D run unfenced meanwhile, and CI already fails a pull
request that changes a file the service owns.

## 12. Findings

1. **The settings file and its parser cannot land apart.**
   `test/orchestrate.test.ts` parses this repository's real
   `orchestration/orchestrator.json` and asserts `parseSettings`'s value
   whole, and `parseSettings` refuses an unknown top-level key. The plan put
   the section on children B and D; it is child A's alone (§2, §11).
2. **`note` cannot be nullable.** The plan's criterion 2 makes it so while
   criterion 4 requires 1 to 200 characters of it (§4).
3. **Criterion 11 needs a field the plan does not name.** The refusal site
   reads neither journal nor settings, so `staleDeadline` records the
   deadline at the close (§4, §8).
4. **`estimateFactor` is no integer by nature.** It is read as a finite
   number greater than zero, so 1.5 is admitted; only `estimateMinutes` and
   the minute settings are whole.

## 13. Terms introduced

- **The deadline's source** (`from`): which of the three rules set a
  deadline — the window, a reported ETA, or the 24-hour cap.
- **A dormant deadline**: the rule deployed with `taskLiveness.enabled`
  false, computing the 24-hour cap alone, so nothing changes until the pages
  tell sessions how to report.
