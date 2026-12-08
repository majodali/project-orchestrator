# A write answered as soon as it commits (P2-N276)

Status: planned (T1131, 2026-12-08). Child of [the Orchestrator
Service](orchestration-service.md), added at the owner's instruction on
2026-12-08. Reader: the session that executes this node, and the owner at its
gate. The work is in majodali/project-orchestrator-service; this plan lives
here, as every service node's does. Read from the service's source at
`9e99030` (`src/stateTools.ts`, `src/model/{store,checkBudget,deferredChecks,writeLog,idempotency}.ts`,
`src/lambda.ts`, `src/heldState/{mirror,mirrorQueue}.ts`, `template.yaml`,
`ops/iam/`), and from the node's own note, which carries the owner's step log
for request `61dc614d-f935-446d-a92f-5a5aea804f16`.

## The gap

A write's request pays for other writes' checks and is killed before it
answers. The node's note has the measurement: 23 requests killed at 29 seconds
in the 25 minutes after service commit `4d09cc8`, every one matching a write in
the journal followed by a `checks-deferred` or `checks-resumed` line. P2-N258
raised the function to 1024 MB and bounded the post-commit steps; the rate did
not change, because the bound is the wrong instrument. The checks' budget is
the caller's own remaining time less a 5-second margin
(`src/model/checkBudget.ts`, `CHECK_TIME_MARGIN_MS`, P2-N171), and a commit to
GitHub takes 4 to 9 seconds, so the margin cannot pay for the
`checks-deferred` line the deferral itself must write. The debt then passes to
the next write.

## What exists today, read in the source

- **`afterWrite` (`src/stateTools.ts`) runs everything after the commit.** It
  records the idempotency line, then `resumeDeferredChecks` — every pending
  `checks-deferred` entry, oldest first, each resumed set closed by one
  `checks-resumed` commit — then its own four checks in `CHECK_KINDS` order
  (fire, watch, run-done, triager), then one `checks-deferred` commit for
  whatever did not fit.
- **Two of the four checks read the whole state twice each.** `checkWatches`
  and `checkRunDone` both call `store().readStateAt(parentSha)` and
  `readStateAt(sha)`, and `readStateAt` caches nothing
  (`src/model/store.ts`): four fetches and four parses of a 2.83 MB file per
  check run. That is the watch check's 2.46 and 2.78 seconds in the owner's
  step log. The other two, `checkFire` and `checkTriager`, decide from the
  state at head and take no sha, so re-running either is already harmless.
- **The service already has a queue and a consumer.** `HeldStateMirrorQueue`
  is a FIFO queue with `ContentBasedDeduplication: false`,
  `VisibilityTimeout: 30`, a dead-letter queue at `maxReceiveCount: 5`, and
  `HeldStateMirrorEventSourceMapping` on `LiveAlias` with `BatchSize: 1` and
  `ReportBatchItemFailures` — all of it unconditional, so the queue is polled
  whatever `HeldState` is set to, and it is `off` today. `src/lambda.ts`
  already dispatches by the event's shape: an `aws:sqs` event goes to the
  mirror, anything else to the Hono app. `HELD_STATE_QUEUE_URL` is set
  unconditionally in the function's environment.
- **The execution role already holds the five SQS actions** it needs on that
  queue's ARN (`template.yaml`, `Sid: ReadWriteMirrorQueue`): `SendMessage`,
  `ReceiveMessage`, `DeleteMessage`, `GetQueueAttributes`,
  `ChangeMessageVisibility`.
- **A new queue could not be deployed.** The deploy role's queue-management
  statement is scoped to `arn:aws:sqs:…:project-orchestrator-service-HeldStateMirror*`
  (`ops/iam/deploy-role.policy.json`), the preview role's to the matching
  preview pattern. A second queue would need those documents widened, which is
  an `ops/` change the owner merges, and the operations boundary besides. The
  owner's agreed direction — the queue the service already has — is also the
  only one that deploys today.

## The design

### 1. The request stops at its commit

`afterWrite` keeps the idempotency record (§4), then sends one message and
returns. No check runs in a request, no backlog is resumed in a request, and
no `checks-deferred` line is written by a request that queued its message. The
marker write keeps its place and its bound, and gets its full remaining time
back, so `markerDeferred` stops appearing.

The message is one JSON body — `kind: "checks"`, the owner, the repo, the
`sha`, the `parentSha` and the session — sent with `MessageGroupId`
`checks#<owner>/<repo>` and `MessageDeduplicationId`
`checks#<owner>/<repo>#<sha>`. The group id is the project prefixed, not the
project itself, for a reason: FIFO serializes one group at a time, so a check
run for a project cannot overtake the one before it, and the mirror's own
messages, whose group is the bare project, neither wait for a check run nor
make one wait.

### 2. The checks run in the next invocation

`src/lambda.ts` routes an `aws:sqs` record whose body carries `kind: "checks"`
to a checks runner and leaves every other record on today's mirror path
untouched; the runner needs none of the mirror's dependencies, so a deployment
with `HELD_STATE=off` runs it exactly as one with the held state on.

A **checks run** resumes the pending `checks-deferred` backlog first, oldest
first, as `resumeDeferredChecks` does today and with the same
`checks-resumed` lines, then runs the four checks for its own message's sha in
`CHECK_KINDS` order. Its 29 seconds are its own: nothing is waiting on it, and
a commit it makes costs no caller anything.

What does not finish is not deferred to a journal line. The run reports the
message as a batch item failure, SQS makes it visible again, and the
redelivery runs the four checks for that sha from the start. That is safe
because it is what the resume path already does: fire and triager decide from
the state at head, and watch and run-done diff a sha pair that does not move.
Five failed receives land the message in the existing dead-letter queue, and
that is reported as a service error, in P2-N266's envelope, rather than
dropped quietly.

### 3. The fallback, and why the two lines stay

The in-request path stays, as the fallback, in two cases: no queue is
configured — every test and every local run, where nothing changes at all — or
the send itself fails after two retries inside one second. The fallback is
today's code unchanged, budget and `checks-deferred` line included, so a write
whose message never reached SQS loses no check. `checks-deferred` therefore
keeps a writer and its tests keep their subject; what changes is that a
healthy deployment stops writing the line, and the reader of it now runs
outside a request.

### 4. The idempotency record, and what this node does not fix

A keyed write still appends its `idempotent-result` line in the request
(`recordIdempotentResult`), and that append is a commit: 4 to 9 seconds of
post-commit work that can run long. It cannot simply move to the checks run,
because a resend arriving before that run would find no line and write the
state twice. It cannot simply join the write's own commit either: the line
carries the answer, and the answer names the sha of the commit it would be
joining.

So this node leaves it, and the arithmetic says why that is survivable rather
than fatal: a worst-case keyed write is a 3-second read, a 9-second commit, a
bounded marker, one send and a 9-second append — about 21 of 29 seconds, with
the 15 to 20 seconds of other writes' checks gone. The measured run (criterion
9) records the longest in-request duration it saw, and one parked ask puts the
choice to the owner with that number in hand. The append also gains its own
`idempotency` write-step line, which it has never had, so the next step log
shows what it cost.

### 5. The watch check's 2.5 seconds

Explained in §"What exists today": two reads and two parses of a 2.83 MB file,
and four of each per check run, because `readStateAt` caches nothing and the
watch and run-done checks each read the pair separately. Reduced the obvious
way: one checks run reads each of its two states once and hands the pair to
both diff checks, halving four reads to two. The reduction is now worth little
to a caller and much to the run's own 29 seconds, which is what bounds the
backlog's drain rate.

### 6. What this node does not touch

The view's own post-write path (`src/view/routes.ts`'s `checkFire`) stays as
it is. It runs a different set — the fire check, the merge watch, the
after-merge tool check — and queueing it would either lose the two that are
not among the four or widen this node into their design. No view request is
among the 23 the node's note counts: every one of them matches a write tool's
own journal line.

No new AWS resource, no `ops/` document, no `.github/` workflow. The one
template change is a `CHECKS_QUEUE_URL` variable pointing at the existing
`HeldStateMirrorQueue`, so the code reads a name that says what it uses; the
execution role needs no new statement, for the reason §"What exists today"
gives. A dedicated queue, with its own name and dead-letter queue, would need
the deploy and preview role documents widened and is deliberately not proposed
here.

## Criteria

1. Between a write's commit and its answer the request does only the marker
   write, one queue send, and, when the caller gave an idempotency key, the one
   `idempotent-result` append (§4): no check of any kind runs in a request that
   queued its message. A test shows the tool result resolving with no check
   called, and the step log for one live write carries `read`, `commit`,
   `marker`, `checks-queued` and no `check:*` line.
2. One message per committed write carries `kind: "checks"`, the project, the
   `sha`, the `parentSha` and the session, with `MessageGroupId`
   `checks#<owner>/<repo>` and `MessageDeduplicationId`
   `checks#<owner>/<repo>#<sha>`. Tests assert both identifiers and that a
   mirror message's own group id is unchanged.
3. `src/lambda.ts` routes a `kind: "checks"` record to the checks runner and
   every other `aws:sqs` record to today's mirror path, with a test for each
   route, including one that runs the checks route with no mirror dependencies
   configured.
4. A checks run resumes the pending `checks-deferred` backlog before its own
   sha's checks, oldest first, appending the same `checks-resumed` lines, and
   then runs fire, watch, run-done and triager in that order for its own sha.
   A test covers a run that finds one pending entry and its own sha.
5. A run that cannot finish within its invocation's budget reports the message
   as a batch item failure and writes no `checks-deferred` line; a redelivery
   re-runs the four checks for that sha with no second fire, no duplicate watch
   wake and no duplicate journal line. Tests cover the budget case and the
   redelivery.
6. A message that fails five receives reaches the existing dead-letter queue
   and is reported as a service error in P2-N266's envelope. The pull request
   names how that report is raised and a test covers it.
7. The in-request fallback runs only where no queue is configured or the send
   failed after two retries within one second, and is otherwise today's code,
   budget and `checks-deferred` line included. A test covers a failing send:
   the checks run in the request, the caller's answer is unchanged, and one
   error line names the sha.
8. One checks run reads the state at its `parentSha` and at its `sha` once each
   and shares the pair with both diff checks. The pull request records the
   before and after milliseconds for one real run, whichever way they fall
   (RU-019), beside the 2.46 and 2.78 seconds in the node's note, and the
   `idempotency` write-step line is added (§4).
9. A measured run on the live project: at least fifty consecutive writes by one
   session while at least one other session is writing to the same project, at
   least ten of them carrying a note of 2,000 characters or more, each answer
   and its duration recorded. None answers an error after committing; the
   longest in-request duration is recorded whichever way it falls (RU-019);
   and the log group is read for `Status: timeout` over that window — through
   the errors page or `service_ops_read` if P2-N267 and P2-N268 have landed,
   otherwise from the owner's own pull, with the method named. Any note the run
   wrote is restored at its end.
10. The queue drains: `ApproximateNumberOfMessages` is recorded during that run
    and after its last write, with the time from the last write to an empty
    queue, whichever way it falls (RU-019).
11. The pull request adds no AWS resource, no `ops/` document and no `.github/`
    workflow. Its one template change is `CHECKS_QUEUE_URL` pointing at
    `HeldStateMirrorQueue`, and it states why the execution role needs no new
    statement and why no new queue is created, citing the deploy role's
    `project-orchestrator-service-HeldStateMirror*` resource pattern.
12. Nothing under `src/view/` changes: the view's own post-write checks run as
    they do today (§6).
13. The module headers say where the checks now run:
    `src/model/checkBudget.ts` and `src/model/deferredChecks.ts` each say they
    are the fallback's, and the new module says what the queue carries and in
    which group, in the house style of `src/heldState/mirrorQueue.ts`.
14. No assertion in an existing test is removed or weakened; an expectation
    this behaviour forces may be updated, each one named in the pull request.
    The service's own checks pass: build, tests, typecheck, lint, format, `sam
    validate --lint` and the route check. The pull request changes no file the
    orchestration service writes (`orchestration/`, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md`).

## Terms introduced

Three, which the first ask puts to the owner: **a checks message**, the one
queue message a committed write sends, carrying the sha whose checks are owed;
**a checks run**, the invocation that resumes the backlog and runs the four
checks for one such message, outside any request; and **the in-request
fallback**, today's path, kept for a deployment with no queue and for a send
that failed.

## References

The node's own note (the step log for request
`61dc614d-f935-446d-a92f-5a5aea804f16`, and the 23 killed requests after
service commit `4d09cc8`); P2-N171 (the checks' budget and the two ledger
lines), P2-N206 (the idempotency record), P2-N258 (the memory raise and the
write-step log), P2-N262 and its children P2-N266 to P2-N269 (the error line,
the errors page, `service_ops_read`), P2-N025 C4 and P2-N190 (the mirror's
queue and consumer), P2-N195 (the held state's cutover, still the owner's),
P2-N233 (IAM from source control, still the owner's); D148, D204; RU-008,
RU-019. The service's source at `9e99030`.
