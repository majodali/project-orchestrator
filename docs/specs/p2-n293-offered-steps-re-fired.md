# Offered steps fired without waiting for the next write — specification (P2-N293)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service. Assumes
docs/plans/p2-n293-offered-steps-re-fired.md, which this document does
not repeat: the 2026-12-08 account, why no new AWS resource, and the
alternatives not taken are there.

Every path, line and constant below was read at
majodali/project-orchestrator-service `8b85e0b`, the deployed service's
own commit, 2026-12-14. The design is the plan's — a sleeping heartbeat
on `HeldStateMirrorQueue` — resolved to the seams the work touches.
D757, parked, still asks the owner to confirm that mechanism and its
interval; this specification is written to its recommended default, and
§9 says what changes if the owner picks another option.

## 1. The finding that removes the node's one open design question

**The heartbeat needs no change to template.yaml, and no new statement
on either role.**

- The send side reads the queue URL from `CHECKS_QUEUE_URL`, the
  variable `src/checks/queue.ts` already uses for this same queue
  (template.yaml:499). No new environment variable, no new resource.
- Every SQS action a tick makes — `SendMessage`, `ReceiveMessage`,
  `DeleteMessage`, `GetQueueAttributes`, `ChangeMessageVisibility` —
  is already on the function's role, by the `ReadWriteMirrorQueue`
  statement, for this queue's ARN (template.yaml:604-608).
- The tick's own record lives at
  `version/<owner>/<repo>.heartbeat.json`, inside the `version/*`
  resource the `ReadWriteVersionMarker` statement already grants
  `s3:GetObject` and `s3:PutObject` on (template.yaml:562-567).

So the owner action criterion 5 reserved (D509) is not needed, and
`test/deployRolePermissionCoverage.test.ts` is unaffected. The work is
`src/` and `test/` only, well inside the `service-repo` fence.

## 2. The message and its routing

A third body kind, beside the mirror's `{owner, repo, version}` and the
checks message's `kind: "checks"`:

```ts
interface HeartbeatMessageBody {
  readonly kind: "heartbeat";
  readonly owner: string;
  readonly repo: string;
}
```

- `MessageGroupId` is `heartbeat#<owner>/<repo>` — its own group, so a
  sleeping heartbeat neither waits behind a checks message or a mirror
  version nor makes one wait, and a second heartbeat in the group waits
  as a standby rather than ticking beside the first.
- `MessageDeduplicationId` is
  `heartbeat#<owner>/<repo>#<floor(now / HEARTBEAT_INTERVAL_SECONDS)>`.
  The queue sets `ContentBasedDeduplication: false`
  (template.yaml:386), so an id is required. Bucketing it by the
  interval makes two seeds in the same bucket one message. SQS's own
  deduplication window is five minutes, not fifteen, so the bucket
  only collapses seeds inside that window; two writes twenty minutes
  apart that both find the record stale can leave two heartbeats in
  the group. That is a standby, not a second tick, and the receive-count
  replacement of §4 retires it; it is not worth a lock.

New modules, in the house style of their neighbours:

- `src/fire/heartbeatQueue.ts` — the body type, `groupId`,
  `deduplicationId` and `SqsHeartbeatQueue`, mirroring
  `src/checks/queue.ts` including its three-attempt retry.
- `src/fire/heartbeatConsumer.ts` — `isHeartbeatMessageBody`,
  `HeartbeatRecord`, `processHeartbeatBatch` and the constants of §3.
- `src/fire/heartbeatDefault.ts` — `getDefaultHeartbeatQueue(env)`,
  `undefined` where `CHECKS_QUEUE_URL` is unset, with the cached-client
  and `reset…ForTests` shape `src/checks/default.ts` already uses.

`src/lambda.ts`'s `handleSqsEvent` partitions `event.Records` into
three lists instead of two, testing `isHeartbeatMessageBody` **first**,
then `isChecksMessageBody`, then the mirror. The third branch is not
optional: today every non-checks record goes to the mirror, which would
report a heartbeat as a mirror failure. A `HeartbeatRecord` carries
`messageId`, `receiptHandle`, `body` and `receiveCount` — the
`receiptHandle` the `ChecksRecord` type does not carry, because sleeping
needs it. The three results' `batchItemFailures` concatenate as the two
do now.

## 3. One tick

`processHeartbeatBatch` handles each record on its own, inside
`runWithRequestScope({ requestId, project, place: "heartbeat" })` with
`logGithubCalls()` at the end — the counter criterion 7 reads. In order:

1. **An unparseable body, or one missing `owner` or `repo`**:
   `logServiceError("heartbeat-message", …)` and report no failure, so
   SQS deletes it. A retry cannot fix it, the same judgment
   `parseChecksMessage`'s caller already makes.
2. **Record the tick's time** (§5), before the fire check, not after.
   The record answers "a heartbeat is cycling", not "a fire check
   succeeded": a tick killed inside the check must not look dead to the
   write path, or every write would seed a duplicate.
3. **The low-allowance guard**, the fire check's own
   (`src/model/postCommitChecks.ts:360`): when `isGithubAllowanceLow()`,
   call `recordSkippedCheck("heartbeat", "github-rate-limit-low", now)`,
   do **not** call `flushPendingCheckSkips` — that commits, which is a
   GitHub call — and go to step 6. `PendingCheckSkip["check"]` gains
   `"heartbeat"`; nothing in either repository reads that field today
   (grep of `check-skipped` over both trees, 2026-12-14), which the
   pull request states.
4. **Otherwise** `await flushPendingCheckSkips(store())`, then
   `runFireCheck(store(), fireRuntime(), { session: HEARTBEAT_SESSION,
   via: "heartbeat" })`, with `store` and `fireRuntime` from
   `defaultPostCommitChecksDeps(project, now, getRemainingTimeMs)` —
   the wiring a checks run already builds for a message's own project.
   `HEARTBEAT_SESSION` is a named constant beside `VIEW_SESSION`'s own
   use (`src/view/routes.ts:1141`), so the `fired` line names the
   heartbeat rather than a session that does not exist.
5. **A fire check that throws** is recorded with `recordServiceError`
   under `"heartbeat-fire-check"` and does not stop the sleep: a tick
   that cannot fire must still be alive fifteen minutes later.
6. **Sleep**: `visibility.extend(receiptHandle,
   HEARTBEAT_INTERVAL_SECONDS)` — the `MirrorVisibility` interface
   `src/heldState/mirrorQueue.ts` already implements — then report this
   record's batch item failure, so SQS redelivers it one interval
   later. Unless §4 applies.

A tick killed at the function's 29-second `Timeout` extends nothing, so
the queue's own 30-second `VisibilityTimeout` redelivers it at once,
costing one receive. That is inside §4's budget.

Constants, in `src/fire/heartbeatConsumer.ts`:

- `HEARTBEAT_INTERVAL_SECONDS = 900`.
- `HEARTBEAT_REPLACE_AT_RECEIVE = 4`, against the queue's
  `maxReceiveCount: 5` (template.yaml:391).
- `HEARTBEAT_STALE_AFTER_SECONDS = 2 * HEARTBEAT_INTERVAL_SECONDS`.

**The bound**: a step offered by a write whose checks never ran is
fired within one interval plus one invocation of that write — sixteen
minutes, with no write between.

## 4. Why it never dead-letters

Every sleep is a failed receive, so `ApproximateReceiveCount` rises by
one each tick: the fifth would move the message to the dead-letter
queue. At `receiveCount >= HEARTBEAT_REPLACE_AT_RECEIVE` a tick
therefore sends a replacement heartbeat and reports **no** failure, so
this message is deleted and the cycle continues from a receive count of
1. That is one replacement an hour.

Two consequences to build for:

- The replacement is delivered as soon as the current message is
  deleted, with no delay of its own, so the hour's fourth tick is
  followed at once by the replacement's first. The day costs about 97
  ticks rather than 96; the bound of §3 is unaffected.
- **A replacement whose send fails must fall back to sleeping** —
  extend and report the failure — rather than being deleted. Deleting
  it would end the heartbeat until the next write re-seeded it, which
  is the standstill this node exists to remove.

## 5. The tick record and the write path

`src/marker/s3Heartbeat.ts`, over the bucket `STATE_BUCKET_NAME`
already names:

```ts
interface HeartbeatRecordStore {
  read(owner: string, repo: string): Promise<{ at: string } | null>;
  write(owner: string, repo: string, at: string): Promise<void>;
}
```

Key `version/<owner>/<repo>.heartbeat.json`; `null` on `NoSuchKey`, the
same way `S3VersionMarker.read` answers. Not the marker object itself:
`StateStore`'s own marker write composes `{version: null, unexpected:
null, ...data}` and would drop a field added beside them, and the view
fetches that object through a presigned URL and parses it.

Seeding is one new step in `stateTools.ts`'s `afterWrite`, after
`sendChecksMessage`: read the record and, when it is absent or its `at`
is older than `HEARTBEAT_STALE_AFTER_SECONDS`, send a heartbeat. It
writes no record itself — only a tick does, so a seed that is never
delivered is seeded again by the next write. `logWriteStep(
"heartbeat-seed", ms, { sent })`; never thrown past, so no heartbeat
failure turns a committed write into a tool error, the same rule
`sendChecksMessage` keeps.

The read is cached in a module variable keyed by project and trusted
for one interval, so a warm container does no S3 call at all; a cold
one does one `GetObject` of a few dozen bytes. No GitHub call either
way, which is what the scarce budget measures (P2-N289). With
`STATE_BUCKET_NAME` or `CHECKS_QUEUE_URL` unset — every test and every
local run — the step does nothing. `task_cost` does not pass through
`afterWrite` and so does not seed; it moves no stage and offers no
step, so it has nothing to seed for.

## 6. How long a step had been offered

`runFireCheck` already holds `journalText` for its own decision, so the
figure costs no call. For each attempt, take the **last**
`step-offered` line whose `node` and `step` match
(`parseStepOfferedLines`, `src/model/measuresLedger.ts`) and write
`offeredForSeconds`, whole seconds, on the `fired` line
(`src/fire/run.ts:483`). Omit the field when no such line stands in the
journal at head — the journal is one file per calendar month, so a step
offered in an earlier month leaves none to read.

Write it for every fire, not only a tick's: the data is in hand and the
measure is then uniform across the three places `runFireCheck` runs.
`src/fire/ledger.ts`'s `parseJournal` must keep accepting a `fired`
line without the field, or the duplicate-fire guard would stop
recognising every line written before this node.

## 7. What must not change

No AWS resource, no `.github/` workflow, no `ops/` document, no change
to template.yaml at all — and so none to the function's `Timeout`, the
queue's `VisibilityTimeout` or its `RedrivePolicy`. No file the
orchestration service writes. No assertion in an existing test removed
or weakened; an expectation the `offeredForSeconds` field forces may be
updated, each named in the pull request.

## 8. The tests

- `test/heartbeatConsumer.test.ts` — the three-way routing in
  `src/lambda.ts`; the sleep (`extend` called with 900, the batch item
  failure reported); the replacement at receive count 4 (sent, nothing
  extended, no failure reported); the replacement whose send fails
  (slept instead, not deleted); the low-allowance tick (no GitHub call,
  the skip recorded, still slept); an unparseable body (logged,
  deleted).
- `test/heartbeatSeed.test.ts` — the fresh-tick case sends nothing, the
  stale case sends, the absent-record case sends, and a failing read
  does not fail the write.
- `test/heartbeatFiresOfferedStep.test.ts` — criterion 9 end to end,
  over the fakes `test/checksConsumer.test.ts` already uses: a write
  offers a step, its checks run reports a batch item failure, no
  further write happens, the next tick fires that step; asserts the
  `fired` line and that no `state-written` commit stood between.
- `test/fireRun.test.ts` — `offeredForSeconds` written, and omitted
  when the journal at head carries no matching `step-offered` line.

## 9. If D757 is answered otherwise

- *A different interval*: `HEARTBEAT_INTERVAL_SECONDS` and the stated
  bound change; nothing else does. An interval above an hour would
  make §4's replacement cadence worth revisiting.
- *An EventBridge schedule*: §§2-5 are replaced; a new resource and an
  `events:` grant the deploy role does not hold make it two owner
  actions, which is why the plan did not propose it.
- *The triager's hourly session calls a new tool*: §§2-5 are replaced
  by one tool beside `task_check_quiet`, the bound becomes about an
  hour, and the owner edits the triager's stored prompt (D238). §6
  stands either way.

## 10. References

- D757, D758, D759 — the three parked decisions on this node: the
  mechanism and interval, the live-measurement waiver for criterion 10,
  and the function's log for 2026-12-08
- D509 — an IAM change the owner applies; §1 finds none is needed
- D238 — the triager's stored prompt is the owner's alone
- RU-019 — a measurement criterion is met by its record
- docs/plans/p2-n293-offered-steps-re-fired.md — the design and the
  2026-12-08 account
- docs/specs/p2-n289-github-calls-per-write.md — the killed checks run,
  the lost ledger line, and the per-request call counter §3 reuses
