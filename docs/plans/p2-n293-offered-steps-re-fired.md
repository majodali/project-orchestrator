# Offered steps fired without waiting for the next write (P2-N293)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, and the owner. Assumes
docs/plans/p2-n289-github-calls-per-write.md and
docs/specs/p2-n289-github-calls-per-write.md (the sibling this node
was split out of, D717), and docs/process/task-loop.md.

This node has its own plan file rather than a section in P2-N223's,
in the shape its siblings P2-N289, P2-N290, P2-N295, P2-N299 and
P2-N300 already use: the node was added at the owner's instruction on
2026-12-14, after P2-N223 was broken down, so it is not one of the
six children that plan describes.

## What the journal shows about 2026-12-08

Read in `orchestration/journal/2026-12.jsonl` at
majodali/project-orchestrator `main`, 2026-12-14. All times UTC.

- Five `step-offered` lines on four nodes stand between 17:20:13 and
  17:29:44: P5-N153 `verify` (17:20:13), P2-N289 `execute` and
  P2-N289 `break down` (both 17:22:03), P5-N150 `verify` (17:23:48),
  P6-N060 `execute` (17:29:44). The node's note counts four steps,
  reading P2-N289's pair as one.
- **Ten commits** are recorded as `state-written` from 17:20:13 to
  17:30:01 inclusive — three `task_close`, one `task_open`, three
  `task_cost`, one `improvement_add`, and the two closes' own
  follow-on writes. Every one of them sends a checks message
  (`src/checks/queue.ts`, through `src/stateTools.ts`'s `afterWrite`).
- **Not one of those ten produced a `fired`, `check-skipped`,
  `checks-deferred` or `checks-resumed` line.** The last `fired` line
  before the gap is 17:19:45 (P6-N074 `verify`); the last
  `checks-resumed` line of the day is 17:01:03; the day's 47
  `check-skipped` lines all carry a `ts` between 16:05:52 and
  16:30:52, none later.
- The journal then has no line at all from 17:30:01 to 22:15:44, when
  a `node_add` outside any task (P2-N290) was the next write. Six
  fires followed it between 22:15:55 and 22:16:56, two per commit —
  `MAX_FIRES_PER_WRITE` is 2 (`src/fire/decide.ts`), and each `fired`
  line is itself a commit, so the fires chain until the offer is
  cleared.

Two candidate causes are ruled out by the journal:

- **Not the caps.** 166 fires landed on 2026-12-08, four of them in
  hour 17, against `perAccountDailyCap` 400 and `perAccountHourlyCap`
  100 (`orchestration/orchestrator.json`). The caps that held at
  17:20 still held at 22:15, when the same steps fired.
- **Not the fire decision.** The fire check decides from the state at
  head and reads nothing of its own
  (`src/model/postCommitChecks.ts`, the module note). The same
  decision that answered nothing for ten commits answered six fires
  for the next one, with no plan change between. So the decision was
  not reached.

## What the journal cannot tell apart

The debt a missed check leaves is recorded in one of three places,
and all three are absent, so the journal does not say which path was
taken:

1. **Killed before any check.** A checks run killed at the function's
   29-second `Timeout` reports no batch item failure and writes no
   line (P2-N289's specification, fact 1, measured on this same day
   at 16:04). The owner's log pull counted 6 killed requests from
   17:00 and none from 17:30 to 22:00.
2. **The fifth receive's ledger line lost.** `reportExhausted`
   (`src/checks/consumer.ts`) writes the `checks-deferred` and
   `service-error` pair only if the fifth receive still has time; a
   fifth receive killed first takes the debt to the dead-letter queue
   with it.
3. **A low-allowance skip lost with the container.**
   `recordSkippedCheck` (`src/fire/checkSkip.ts`) keeps a skip in a
   module variable and journals it on a later write. A skip recorded
   at 17:2x and never flushed — the container is long gone after four
   and a half idle hours — leaves no trace anywhere. This one is
   unfalsifiable from the journal by construction.

**The missing evidence is the function's own log for 2026-12-08,
17:20 to 22:15 UTC.** It should still exist: no `AWS::Logs::LogGroup`
is declared (template.yaml:671), so the group Lambda created has no
retention period and never expires. No tool this project has can read
it: `service_ops_read` (`src/opsReadTools.ts`) takes `window` of
"1h", "6h" or "24h" and is capped at 24 hours back. Reading it is the
owner's, or a widening of that tool — the ask below.

**What is named without it:** the fire check was not reached for ten
consecutive commits, and nothing re-ran it until a human wrote. Which
of the three paths above swallowed each one changes the history, not
the fix: the fix is a trigger that does not depend on a write.

## Why the hourly triager left no line

Criterion 3. Three reasons, each read in the source:

1. **The triager check runs only after a write.** "Called once after
   every write a session's tool call commits — never on a timer or a
   poll" (`src/triager/run.ts`, the module note). With no commit
   between 17:30:01 and 22:15:44 it could not run.
2. **The hourly trigger fires a session outside the service.** That
   trigger "fires the triager session directly (the owner's O1), not
   through this check" (same note). A triager session appends a
   journal line only when it commits — a fire, a decision close, an
   improvement entry, or `task_check_quiet` finding a quiet task. No
   task was open in that window (T1191 closed 17:29:44, T1197 opened
   22:19:10), so `task_check_quiet` had nothing to raise and
   committed nothing. The `triager-fired` lines in the journal are
   the *service's* check firing a triager, not the owner's schedule.
   An hourly session that finds nothing is silent by design.
3. **No triager event covers this.** The seven events are
   `decision-opened`, `second-failed-verification`,
   `post-merge-check-failed`, `fire-report`, `stalled`,
   `highlights-stale`, `task-quiet` (`src/triager/settings.ts`). The
   nearest, `stalled`, is "work remaining with nothing on offer and
   no task open" — and four nodes *were* on offer. The condition was
   false precisely because the work was offered. A standstill of
   offered-but-unfired steps looks, to every condition the service
   has, like a healthy plan.

## The design

Every path and line number below was read at
majodali/project-orchestrator-service `8b85e0b`, 2026-12-14.

**One sleeping heartbeat message per project on the queue the
service already has**, whose tick runs the fire check at head.

- A third message kind, `{ kind: "heartbeat", owner, repo }`, on
  `HeldStateMirrorQueue` (template.yaml:383), with
  `MessageGroupId` `heartbeat#<owner>/<repo>` — its own group, so it
  is never serialized behind a checks message or a mirror version,
  and a second heartbeat in the group waits as a standby rather than
  running beside the first.
- `src/lambda.ts` routes it to a heartbeat run as it already routes
  `kind: "checks"` to the checks runner. It must be a third branch:
  today every non-`checks` SQS record goes to the mirror, which would
  report it as a mirror failure.
- A tick calls `runFireCheck(store, runtime, …)` — the same export
  the checks run and the view already call
  (`src/view/routes.ts`'s `checkFire`) — behind the same
  low-allowance guard the fire check already has.
- **Sleeping is `visibility.extend`**, the idiom this queue already
  uses: the mirror consumer sets its own explicit backoff by receive
  count (`MIRROR_BACKOFF_SECONDS`, `src/heldState/mirror.ts:183`,
  through `src/heldState/mirrorQueue.ts`). A tick extends its own
  message's visibility by `HEARTBEAT_INTERVAL_SECONDS` and reports a
  batch item failure, so SQS redelivers it one interval later.
- **It never dead-letters.** `maxReceiveCount` is 5. A tick at
  receive count 4 or more sends a replacement heartbeat with a fresh
  deduplication id and lets this message be deleted, so the cycle
  continues with a receive count of 1 and the message never reaches
  the fifth receive.
- **It is seeded and re-seeded from the write path.** Each tick
  records its time in the version-marker store, the S3 bucket the
  service already has; a write whose last recorded tick is older than
  two intervals sends a heartbeat. So a heartbeat lost for any reason
  is replaced by the next write, and a project that has never ticked
  gets one on its first write after the deploy. The read and the
  write are S3 calls, not GitHub calls, which is what matters: the
  scarce budget is GitHub's 5,000 an hour (P2-N289).

`HEARTBEAT_INTERVAL_SECONDS` is 900. **The stated time is sixteen
minutes**: one interval, plus the invocation that fires.

### Why no new AWS resource

P2-N289's criterion 15 admits one only if the plan shows an existing
resource cannot carry it. One can, and the paragraphs above say how:
the queue is already there, the visibility-backoff seam is already
written, the marker bucket is already there. An EventBridge schedule
would be simpler to read, but it is a new resource *and* a new grant:
the deploy role holds no `events:` or `scheduler:` action at all
(ops/iam/deploy-role.policy.json), so it would need an IAM change,
which is the owner's (D509). Two owner actions against none.

### Why stopping is not needed, and arming is not conditional

An earlier form of this design armed a heartbeat per write and let a
clean tick end the loop. It is dropped: a permanent tick costs about
96 invocations a day for each project and well under 1,000 GitHub
calls, against 120,000 the allowance would permit in the same day,
and it removes the argument a stopping rule has to make. A tick that
finds nothing to fire does nothing but sleep.

### Alternatives considered and not taken

- **The triager's hourly session calls a new tool**, mirroring
  `task_check_quiet` (P2-N211), which exists for exactly this shape
  of problem. Not taken as the default: it bounds the delay at about
  an hour rather than sixteen minutes, and it needs the owner to edit
  the triager's stored prompt, which is the owner's alone (D238). It
  is the fallback if the heartbeat is refused.
- **Running the fire check in the request** rather than on the queue.
  It would have fired all ten of 2026-12-08's commits, and it is a
  much smaller change — but it gives no time bound and it walks back
  P2-N276, which moved the checks out of the request because the
  request was being killed. Recorded, not proposed.
- **A per-message delay on the queue.** A FIFO queue takes a delay
  only on the queue itself, not on a message, so the delay would
  apply to every checks and mirror message too. This is why the
  design sleeps by visibility instead.

## Criteria

1. The plan document names, from the journal, the ten commits between
   17:20:13 and 17:30:01 UTC on 2026-12-08 that reached no fire
   check, the four kinds of journal line that would have recorded the
   debt and are absent, the two causes the journal rules out, and the
   three candidate paths it cannot tell apart; and names the
   function's log for 17:20 to 22:15 UTC as the missing evidence,
   with why no tool this project has can read it.
2. A fire check runs with no new write: a heartbeat message on
   `HeldStateMirrorQueue`, routed by `src/lambda.ts` as its own third
   branch, whose tick calls the same `runFireCheck` the checks run
   and the view call. No AWS resource is added, no `.github`
   workflow, and no change to the function's `Timeout`, the queue's
   `VisibilityTimeout` or its `RedrivePolicy`.
3. The interval is one named constant, `HEARTBEAT_INTERVAL_SECONDS`,
   set to 900, and the pull request states the bound it gives — a
   step offered by a write whose checks never ran is fired within
   sixteen minutes of that write, with no write between.
4. The heartbeat never reaches the dead-letter queue: a tick at
   receive count 4 or more replaces the message instead of sleeping
   on it. A test covers the replacement and asserts the message is
   not left for a fifth receive.
5. A heartbeat lost for any reason is replaced: each tick records its
   time in the version-marker store, and a write whose last recorded
   tick is older than two intervals sends one. A test covers both the
   fresh-tick case, which sends nothing, and the stale case, which
   sends. The pull request states which S3 prefix the record uses and
   whether that needs a new statement on the function's role; if one
   is needed it is named for the owner and not applied by the session
   (D509).
6. Below `LOW_ALLOWANCE_SHARE` a tick makes no GitHub call: it
   records the skip the way the fire and triager checks already do
   (`src/fire/checkSkip.ts`) and sleeps. A test covers it.
7. The GitHub calls one tick spends with nothing to fire are counted
   by P2-N289's own per-request counter and recorded in the pull
   request whichever way the number falls (RU-019), with the calls a
   day of ticking would spend stated against the allowance.
8. The journal says, for each step a tick fires, how long it had been
   offered, so this class of standstill is countable afterwards.
9. One case is shown in a test, with no deploy: a write offers a
   step, its checks run fails or runs out of its budget, no further
   write happens, and the next tick fires that step. The test asserts
   the `fired` line and that no commit stood between.
10. One live case is recorded after the deploy — a step offered, its
    checks run failed or killed, the step fired by a tick with no
    write between — with the journal lines and their times quoted,
    whichever way it falls (RU-019). Carried under the D710/D718
    waiver if the owner extends it to this node.
11. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named
    in the pull request. `npm run build`, `npm test`, `npm run lint`,
    `npm run format`, `sam validate --lint` and the route check pass.

## Terms introduced

- **A heartbeat** — one message on the service's existing queue that
  sleeps for a fixed interval, wakes, runs the fire check at head,
  and sleeps again, so an offered step is fired without waiting for
  the next write.
- **A tick** — one delivery of that message: the work one heartbeat
  wake does.

## References

- D717 — criterion 10 of P2-N289 split into this node
- D710, D718 — the live-measurement waiver this node's criterion 10
  asks to extend
- D238 — the triager's stored prompt is the owner's alone
- D509 — an IAM change the owner applies
- RU-019 — a measurement criterion is met by its record
- docs/plans/p2-n289-github-calls-per-write.md and its specification
  — the killed checks run and the lost ledger line
- majodali/project-orchestrator: `orchestration/journal/2026-12.jsonl`
  (2026-12-08, 16:00-23:00), `orchestration/orchestrator.json`
- majodali/project-orchestrator-service: `src/checks/consumer.ts`,
  `src/checks/queue.ts`, `src/lambda.ts`, `src/fire/decide.ts`,
  `src/fire/checkSkip.ts`, `src/fire/run.ts`,
  `src/model/postCommitChecks.ts`, `src/triager/run.ts`,
  `src/triager/settings.ts`, `src/triager/tools.ts`,
  `src/heldState/mirror.ts`, `src/heldState/mirrorQueue.ts`,
  `src/marker/s3Marker.ts`, `src/opsReadTools.ts`, `src/view/routes.ts`,
  `template.yaml:383`, `:671`, `ops/iam/deploy-role.policy.json`
