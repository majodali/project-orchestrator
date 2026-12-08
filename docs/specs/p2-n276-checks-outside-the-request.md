# Specification of a write answered as soon as it commits (P2-N276)

Reader: the session that executes P2-N276, and the reviewer of its check node.
Written by the specify step T1136, 2026-12-08, from [the
plan](../plans/p2-n276-checks-outside-the-request.md), the node's note (the
step log for request `61dc614d-f935-446d-a92f-5a5aea804f16`) and the service's
source at `9e99030`, the deployed commit.

The plan settled the way: the request stops at its commit and sends one FIFO
message on the queue the service already has; the next invocation drains the
backlog and runs the four checks; the in-request path stays as the fallback; no
new AWS resource and no `ops/` change. This document settles where the code
lives, what the message carries, what the run does out of time or
dead-lettered, which call sites change, how the measured run is taken, and the
node's fence. Its criteria refine the plan's fourteen and add only what the
node's own outcome already reaches.

## 1. Where the code lives

The four checks, their dispatch, their budget and the backlog resume are today
closures inside `registerStateTools` (`src/stateTools.ts`, lines 1047 to 1586
of 6,499), built per request from `StateToolsOptions`. A checks run is not a
request and has no such server, so the machinery moves out, into
**`src/model/postCommitChecks.ts`**: one factory, `createPostCommitChecks(deps)`,
taking what the closures read today — `store()`, `now()`, the fire, watch and
triager runtimes, `getRemainingTimeMs` and a margin — and answering three
functions: `runOne(kind, pair)`, today's `runOneCheck`, the one dispatch both
callers share, so a check resumed later runs exactly the function a fresh
write would have run; `runFor(pair)`, today's loop over `CHECK_KINDS` through
`runOrDefer`, answering the kinds that did not finish; and `resumePending()`,
today's `resumeDeferredChecks`, unchanged in order and in the
`checks-resumed` lines it appends.

`registerStateTools` builds one from its own options and calls it in two places
only: the fallback (§5) and `task_next`'s stale close (§3).
`checkPullRequestWatches`, `readTriagerSettingsAt` and `readMergeRuleSettingAt`
stay where they are: other tools call them, and none is among the four. Three
new modules sit beside the mirror's, in its layout and house style:
**`src/checks/queue.ts`** (the send), **`src/checks/consumer.ts`** (the run)
and **`src/checks/default.ts`** (the wiring, as `defaultMirror.ts` is the
mirror's).

## 2. The checks message

One message per committed write, body one JSON object:
`{"kind":"checks","owner":…,"repo":…,"sha":…,"parentSha":…,"session":…}`, the
session null where the write named none. `MessageGroupId` is
`checks#<owner>/<repo>`, `MessageDeduplicationId` is
`checks#<owner>/<repo>#<sha>`. The group is the project **prefixed**: FIFO
serializes one group at a time, so a project's check runs cannot overtake each
other, while the mirror's messages, whose group is the bare project, neither
wait for a check run nor make one wait. The deduplication id is required, not
optional (`ContentBasedDeduplication` is false on that queue), and suppresses
no real message, since two writes never share a sha. The message names no
checks: a run always runs all four for its own sha, one shape for both senders.

## 3. The two senders

Every write tool but `task_cost` returns through `afterWrite`
(`src/stateTools.ts`), which becomes: the idempotency record (§6), one send,
return. No check, no backlog resume and no `checks-deferred` line in a request
that queued a message.

`task_next`'s stale close is the second sender, and the plan did not name it.
After its commit it calls `checkFire(input.session)` and
`checkWatches(staleResult)` **directly**, with no budget at all — the only
post-commit checks `checkBudget.ts` does not bound — and then reads the state
again. A waiting `task_next` is killed by the same arithmetic as a write. It
queues instead and runs neither in the request; the queued run covers all four
for that sha, a superset of today's two. The merge path's
`checkPullRequestWatches` and the view's own `checkFire` are untouched, as plan
§6 settled: a different set, and no request of either among the node's 23
killed ones.

## 4. The run, its budget and its two bad endings

`src/lambda.ts` keeps `isSqsEvent` and splits the records: one whose body
parses with `kind: "checks"` goes to `processChecksBatch`, every other
`aws:sqs` record to today's `handleMirrorEvent`, called with those records
only, so a checks-only event needs no mirror dependency configured; the two
`batchItemFailures` arrays are concatenated. A `kind: "checks"` body missing
`sha` or `parentSha` is logged and **not** failed: a retry cannot fix it.

A run wraps itself in `runWithRequestScope` (`src/model/requestScope.ts`) —
`requestId` the Lambda context's `awsRequestId` (the record's `messageId` with
no context), `project` `<owner>/<repo>`, `place` `"checks-run"` — so its step
and error lines carry P2-N266's envelope; it then calls `resumePending()` and
`runFor(pair)`, in that order. Its budget is its own invocation's remaining
time less `CHECKS_RUN_MARGIN_MS = 2000`: enough to build and return the SQS
response and no more, because a run writes no journal line at its end — which
is why the request path's margin is 5,000 and this one 2,000. Within it a
check is started and raced exactly as `runOrDefer` does today.

**Out of time, receives 1 to 4.** No `checks-deferred` line, no visibility
backoff: the run reports the message as a batch item failure. The queue's
`VisibilityTimeout: 30` is the wait, and the function's `Timeout: 29` sits
inside it, so a killed run's message comes back after it, never beside it. The
redelivery starts over, backlog first. Nothing is lost, because each resumed
entry's `checks-resumed` line is committed before the next entry begins, so a
redelivery finds a strictly smaller backlog, and because fire and triager
decide from the state at head while watch and run-done diff a sha pair that
cannot move.

**The fifth receive.** Before reporting the failure, the run appends one
`checks-deferred` line for its own sha naming the checks it did not finish and
one service-error line naming the sha and the receive count — both
best-effort, as the mirror's `reportMirrorFailed` is. The debt returns to the
ledger the *next* run drains rather than dying in the dead-letter queue: "no
check is lost for good" survives the DLQ, and the dead-lettering is reported.

A re-run cannot fire twice (the fire ledger), append a duplicate journal line,
or wake a non-repeating watch twice: `liveWatches` (`src/watch/ledger.ts`)
drops a watch already in `watch-fired`, and that line is committed before the
mailbox post. A **repeating** watch can wake again on a redelivery — today's
resume path has the same exposure, so this node does not add it, and a module
header records it rather than leaving it to be found.

## 5. The fallback and the send's retries

`src/checks/queue.ts` sends one `SendMessageCommand` and, on a thrown send,
retries twice — after 150 ms and 350 ms, so three attempts fall inside one
second — then answers false and logs one service error naming the sha.

The in-request path runs in exactly two cases: `CHECKS_QUEUE_URL` unset or
empty, or the send answered false. It is today's code, budget and
`checks-deferred` line included. No queue configured is a standing
configuration fact, not a transient fault, so it is journalled nowhere
(P2-N266, criterion 1) — and it is why no existing test changes:
`test/stateToolsChecksBudget.test.ts` and `test/postCommitTimeBudget.test.ts`
supply their own store and set no queue, so they take the fallback and keep
their subject exactly. Only new tests set the variable.

## 6. The idempotency record, the shared pair, the step log

The keyed write still appends its `idempotent-result` line in the request, as
plan §4 settled, and D688 — parked — puts moving it to the owner; it gains its
own `idempotency` write-step line, through `timedStep`. `runFor` reads
`readStateAt(parentSha)` and `readStateAt(sha)` **once each** and passes the
pair to the watch and run-done checks, which take it as a parameter instead of
reading it themselves: four reads and four parses of a 2.83 MB file become two.
It is read lazily, only when the first of the two is reached, and never cached
past the run; the fallback builds it through the same factory, so the paths
cannot drift.

The request path's new step line is `checks-queued`, carrying the sha and
`deferred: true` when the send failed and the fallback ran; the run logs
`checks-run` with its own total, beside the `check:<kind>` lines it already
writes.

## 7. The template, and the fence

One new environment variable on `McpFunction`:
`CHECKS_QUEUE_URL: !Ref HeldStateMirrorQueue`, beside `HELD_STATE_QUEUE_URL`.
Nothing else: the execution role's `ReadWriteMirrorQueue` statement already
holds `SendMessage`, `ReceiveMessage`, `DeleteMessage`, `GetQueueAttributes`
and `ChangeMessageVisibility` on that queue's ARN, and
`HeldStateMirrorEventSourceMapping` is already `BatchSize: 1` with
`ReportBatchItemFailures`, on `LiveAlias`, unconditional. A dedicated queue is
not proposed: the deploy role's queue statement is scoped to
`arn:aws:sqs:…:project-orchestrator-service-HeldStateMirror*`, so a second
queue would need that document and the preview role's widened — an `ops/`
change the owner merges.

The node's fence is **`service-repo`** (D609), not narrowed: `ops/` and
`.github/`, the two boundaries criterion 14 protects, are already outside it,
and a derived fence cut off `docs/`, `scripts/` or `README.md` would buy
nothing that criterion does not check, while risking a refused write on a
module header mid-task. The node carries **no acceptance check**: every path
that could hold an oracle here — a test file, a script — lies inside `src/`,
`test/` or `scripts/`, so no pair is provably disjoint from that fence
(docs/process/state-model.md, *The disjointness rule*: no exclusion satisfies
case 1, and case 2 cannot hold against an including prefix), and the only
provably disjoint paths left, `ops/` and `.github/`, are ones criterion 14
forbids. The oracle is criterion 17's check set and the measured run.

## 8. How the measured run is taken

Criterion 12 is the node's real proof, and P2-N258's criterion 4 shows how it
fails: twenty quiet `highlights_set` writes proved nothing, because the fault
shows only when the plan is busy. So the method is fixed here, not left to the
run.

- **The writes.** Fifty consecutive `node_update` calls on P2-N276's own
  node, each writing its `note` (`note` is not the node's scope, so the
  execute task may write it), ten of them 2,000 characters or more; the
  fifty-first restores the original note verbatim, and the pull request
  records that it landed.
- **The concurrency.** Taken while other sessions are writing, named from the
  journal over the window — identifiers and timestamps — as the evidence. A
  window in which no other session wrote is not a measured run: repeat it.
- **The timeouts and the drain.** `Status: timeout` over the window, through
  the errors page or `service_ops_read` if P2-N267 and P2-N268 have landed,
  otherwise the owner's pull; and `ApproximateNumberOfMessages` during the run
  and after its last write if a session can read it, otherwise the drain time
  from the journal — the last write to the last check line for the last sha.
  A session holds no AWS credentials, so the method is named at the close.

## Criteria

1. Between a write's commit and its answer the request does only the
   `idempotent-result` append when the caller gave a key (§6), the marker
   write and one queue send: no check, no backlog resume and no
   `checks-deferred` line in a request that queued its message. A test shows
   the tool result resolving with no check called, and the step log for one
   live write carries `read`, `commit`, `marker`, `checks-queued`,
   `idempotency` when keyed, and no `check:*` line.
2. One message per committed write carries `kind: "checks"`, the owner, the
   repo, the `sha`, the `parentSha` and the session, with `MessageGroupId`
   `checks#<owner>/<repo>` and `MessageDeduplicationId`
   `checks#<owner>/<repo>#<sha>`. Tests assert both identifiers and that a
   mirror message's own group id is unchanged.
3. `task_next`'s stale close (§3) queues its checks through the same helper
   and runs neither `checkFire` nor `checkWatches` in the request; a test
   covers it, and the run it queues runs all four for that sha.
4. `src/lambda.ts` routes a `kind: "checks"` record to the checks runner and
   every other `aws:sqs` record to today's mirror path, with the mirror
   called on those records only. Tests cover each route, a mixed event and a
   checks-only event with no mirror dependency configured.
5. A checks run resumes the pending `checks-deferred` backlog before its own
   sha's checks, oldest first, appending the same `checks-resumed` lines, each
   committed before the next entry begins, then runs fire, watch, run-done and
   triager in that order for its own sha. A test covers a run that finds one
   pending entry and its own sha.
6. On receives one to four, a run that cannot finish within its invocation's
   budget (its remaining time less `CHECKS_RUN_MARGIN_MS`) reports the message
   as a batch item failure, writes no `checks-deferred` line and sets no
   visibility backoff; the redelivery re-runs from the backlog with no second
   fire, no duplicate journal line and no duplicate wake of a non-repeating
   watch. Tests cover the budget case and the redelivery.
7. On the fifth receive, before reporting the failure, the run appends one
   `checks-deferred` line for its own sha naming the checks it did not finish
   and one service-error line in P2-N266's envelope naming the sha and the
   receive count, both best-effort, so a dead-lettered message's checks return
   to the ledger the next run drains. A test covers it.
8. The in-request fallback runs only where `CHECKS_QUEUE_URL` is unset or
   empty, or the send failed three attempts inside one second, and is
   otherwise today's code, budget and `checks-deferred` line included. No
   error line is written for a deployment with no queue configured. A test
   covers a failing send: the checks run in the request, the caller's answer
   is unchanged, and one error line names the sha.
9. One checks run reads the state at its `parentSha` and at its `sha` once
   each, lazily, and passes the pair to the watch and run-done checks as a
   parameter; a test counts the reads. The pull request records one real run's
   before and after milliseconds, whichever way they fall (RU-019), beside the
   2.46 and 2.78 seconds in the node's note.
10. The four checks, `runOne`, the budget and the backlog resume live in one
    module (`src/model/postCommitChecks.ts`) that both the run and the
    request-path fallback call, so the paths cannot drift; no single check's
    behaviour changes, and the module names its callers.
11. The module headers say where the checks now run: `src/model/checkBudget.ts`
    and `src/model/deferredChecks.ts` each say they are the fallback's, and
    each new module says what the queue carries and in which group, in the
    house style of `src/heldState/mirrorQueue.ts`; one of them records that a
    repeating watch may wake again on a redelivery (§4).
12. The measured run, taken by §8's method, with each call's answer and
    wall-clock duration recorded as a table: fifty writes with the ten long
    notes and the restore, the concurrent sessions named from the journal,
    none of the fifty answering an error after committing, the longest
    in-request duration recorded whichever way it falls (RU-019), and
    `Status: timeout` over the window read by the method named.
13. The queue drains: the depth or the journal-derived drain time of §8, with
    the method named and the number recorded whichever way it falls (RU-019).
14. The pull request adds no AWS resource, no `ops/` document and no
    `.github/` workflow. Its one template change is `CHECKS_QUEUE_URL`
    pointing at `HeldStateMirrorQueue`, and it states why the execution role
    needs no new statement and why no new queue is created, citing the deploy
    role's `project-orchestrator-service-HeldStateMirror*` resource pattern.
15. Nothing under `src/view/` changes, and the merge path's
    `checkPullRequestWatches` is untouched: both run as they do today (§3).
16. A checks run wraps itself in a request scope naming the project and
    `place: "checks-run"`, so its step and error lines carry P2-N266's
    envelope, and logs one `checks-run` line with its own total;
    `recordIdempotentResult` gains its `idempotency` line. A test asserts the
    scope the run logs under.
17. No assertion in an existing test is removed or weakened; an expectation
    this behaviour forces may be updated, each named in the pull request. The
    service's own checks pass: build, tests, typecheck, lint, format, `sam
    validate --lint` and the route check. The pull request changes no file the
    service writes (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
    `docs/backlog.md`).

## Terms introduced

None beyond the plan's three — *a checks message*, *a checks run* and *the
in-request fallback* — which D687 puts to the owner, unanswered as this is
written and used here in the plan's senses.

## References

The plan (`docs/plans/p2-n276-checks-outside-the-request.md`) and the node's
note; the service's source at `9e99030` (`src/stateTools.ts` lines 1047-1646,
`src/lambda.ts`, `src/model/{checkBudget,deferredChecks,requestScope,writeLog,store}.ts`,
`src/heldState/{mirror,mirrorQueue,defaultMirror}.ts`, `src/watch/ledger.ts`,
`template.yaml`, `ops/iam/deploy-role.policy.json`); P2-N171 (the budget and
the two ledger lines), P2-N206 (the idempotency record), P2-N258 (the memory
raise and the write-step log), P2-N266 (the error envelope), P2-N267 and
P2-N268 (the errors page and `service_ops_read`), P2-N190 (the mirror's queue
and consumer), P6-N010 (the run-done check); D609, D687, D688; RU-019; and
docs/process/state-model.md, *The disjointness rule*.
