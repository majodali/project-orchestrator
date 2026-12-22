# Specification of checks runs that finish in time and spend few GitHub calls (P2-N289)

Reader: the session that executes P2-N289, and the reviewer of its check
node. Written by the specify step T1188, 2026-12-08, from [the
plan](../plans/p2-n289-github-calls-per-write.md), the node's note and the
service's source at `081b3f7`, the deployed commit, read in this session's
own checkout of majodali/project-orchestrator-service at that commit.

The plan settled the order — count the calls before cutting any — and
three cuts the source names, plus a bounded backlog drain and the view's
cached answer. It did not settle the timeout, because the owner's
checks-run step log reached the node's note at 17:06:15 UTC, 25 seconds
after the plan step closed at 17:05:50. This document settles that: why a
checks run is killed at 29 seconds rather than reporting its own batch
failure, what a run reserves for its commits, where the call counter lives
and what it must not count, and how the live measurements are taken. Its
criteria refine the plan's sixteen and add four the note's items 7, 8 and 9
ask for.

## 1. Why a checks run is killed, read in the source

Four facts at `081b3f7`, each a line this step read.

1. **A check cannot overrun its budget; a commit can.** `runOrDefer`
   (`src/model/postCommitChecks.ts`, 460) reads `checkBudgetMs()` before
   each check and runs it under `raceWithTimeout`. But `resumePending`
   (same file, 498) appends the `checks-resumed` line for each drained
   entry with **no budget read and no race** — an unbudgeted commit to
   `main` that the node's note measures at 4 to 12 seconds.
2. **The run's margin is smaller than one commit.**
   `CHECKS_RUN_MARGIN_MS` is 2,000 ms (`src/checks/consumer.ts`, 46), and
   its own comment gives the reason: "a run writes no journal line of its
   own at the end". That reason holds for `runFor` and is false for
   `resumePending`, which writes one line per entry, and for
   `reportExhausted`, which writes two. So the last work a run does after
   its final budget read is a commit four to six times the margin.
3. **A killed run reports nothing.** `Timeout` is 29 (`template.yaml`,
   261) and the queue's `VisibilityTimeout` is 30 (353), with
   `BatchSize: 1` and `maxReceiveCount: 5` (356, 615). A run killed
   mid-commit never returns from `processOne`, so `processChecksBatch`
   never names it in `batchItemFailures`; SQS redelivers it about a second
   after the kill, and the redelivery repeats the same reads and the same
   resumed commits. That is the engine of the storm the note records:
   `step checks-run 28717 ms`, then `REPORT Duration 29000.00 ms, Status:
   timeout`.
4. **A killed fifth receive loses its ledger entry.** `reportExhausted`
   (`src/checks/consumer.ts`, 182) runs only after `runFor` returns. A run
   killed before that point writes neither the `checks-deferred` line nor
   the service-error line, so the debt P2-N276's criterion 7 promised
   would "return to the ledger the next run drains" dies in the
   dead-letter queue with the message. P2-N276's criterion 6 assumed a run
   ends inside its budget; fact 1 is why it does not.

## 2. What a run reserves

Every GitHub write a checks run makes is budgeted the way a check is,
through the same `checkBudgetMs()` reading:

- Before each append — `resumePending`'s resumed line and
  `reportExhausted`'s two lines — the run reads its remaining time. With
  less than the margin left it writes nothing, stops the drain, and
  returns so that `processOne` reports the batch item failure. The
  redelivery is then scheduled by the run, not by the kill, and arrives
  with the backlog unchanged rather than half-drained.
- `CHECKS_RUN_MARGIN_MS` rises from 2,000 ms to cover one commit at its
  measured worst plus the response. The figure is **derived from §5's
  table, not guessed**: the largest commit duration in the measured
  window, rounded up to the next whole second, plus one second. The
  module states the figure and the window it came from, as
  `checkBudget.ts` states its own 5,000 ms.
- On the fifth receive the run skips the backlog drain altogether and
  spends its invocation on its own sha's checks and, if any are
  outstanding, its two lines. A message about to be dead-lettered gets
  the whole invocation for the one thing only it can do.

**The function's `Timeout` stays at 29 and the queue's
`VisibilityTimeout` at 30.** Raising either is out of this node's scope:
the queue is shared with the held-state mirror, whose `maxReceiveCount: 5`
matches a backoff schedule stated in `template.yaml`, so a longer
visibility window changes the mirror's redelivery too. If §5's numbers
show a run that cannot finish inside 29 seconds even with the backlog
bounded, the execute step says so at its close and raises it as an ask
rather than widening the template.

## 3. Where the call counter lives, and what it must not count

`wrapFetchWithRateLimit` (`src/planRegister/githubRateLimit.ts`, 143) is
the one place every instrumented call passes: it already reads each
answer's `x-ratelimit-*` headers, so it is where the count belongs, and
the family is read there from the URL and the method. The count lives on
the ambient `RequestScope` (`src/model/requestScope.ts`), which is
mutable and shared by design — "the object given is shared, never
cloned" — so no caller threads a counter through. A call made outside any
scope (the CLI, a test, a warm container's module init) counts against
nothing and throws nothing.

**What the counter must not count.** The App-JWT calls — the installation
lookup and the token mint (`src/planRegister/githubAppAuth.ts`, 180 and
110) — reach the network through the bare global `fetch`, because
`createRepoInstallationTokenProvider`'s `fetchImpl` defaults to it and
`sharedTokenProvider` (`src/planRegister/defaultFetcher.ts`, 137) passes
none, and they are not billed against the installation's hourly
allowance. Leave them: routing them through `instrumentedFetch` would
make the counter's total and the fall in `x-ratelimit-remaining`
disagree, and §5's reconciliation is the cross-check the whole
measurement rests on. The pull request says this in one line, so the next
reader does not read the omission as an oversight. A 304 is counted apart
for the same reason — it costs no allowance (P2-N179, criterion 2) — so
the billed total reconciles with the header.

## 4. The cuts, unchanged from the plan

The plan's §2, §3, §4 and §5 stand as written and are not restated here.
§2 above adds what the plan's §4 did not reach: the drain is bounded *and*
every commit inside it is budgeted, which are two different faults with one
symptom.

## 5. How the measurements are taken

Five of the node's criteria measure something live. Each names its method
here, and each is met by its record whichever way the number falls
(RU-019).

- **A write's cost** (criterion 2). The `github-calls` line of twenty
  consecutive real writes, read from the function's log group, tabulated
  by step and by family, each commit's own wall-clock duration beside its
  call count — the durations §2's margin is derived from — and
  `x-ratelimit-remaining` from the window's first and last answer.
- **The whole hour** (criterion 3). One hour's `github-calls` lines
  grouped by `place`: the view's requests, the merge watch, the checks
  runs, and the writes. The remainder — commits on `main` that append no
  journal line — is read from `git log` over the same hour and named, so
  the hour's calls are accounted for and not only its writes.
- **Calls per commit, before and after** (criterion 12). The billed total
  over a window divided by the commits on `main` in it, taken once before
  the cuts and once after over comparable windows, with the projection for
  a 330-commit hour stated.
- **A timeout-free hour** (criterion 18). The count of queue invocations
  reporting `Status: timeout` in criterion 13's measured hour, from the log
  group's `REPORT` lines, beside the 22 the owner read between 15:59 and
  16:06 UTC on 2026-12-08.
- **When a write's own checks start** (criterion 20). For each write in
  criterion 13's hour, the time from its commit to the first `check:*`
  write-step line carrying its own sha, reported as a median and a worst
  case.

Criterion 12 carries the node's target — a mean at or under 7.5 billed
calls per commit and a projection under 2,500 — and is met by the record
(RU-019). A number that misses the target is not a failed node: the
execute step records it, says so at its close, and raises the remaining
gap as an ask.

## 6. The fence, and no acceptance check

The fence is **`service-repo`**, the root fence over
majodali/project-orchestrator-service (patterns approved by D609), as
P2-N276 carries. Its resolved `include` — `src/`, `test/`, `docs/`,
`scripts/`, `template.yaml`, `README.md`, `package.json`,
`package-lock.json` — covers every file this node changes, and `.github/`
and `ops/` stay outside it, which is criterion 15's boundary enforced by
construction rather than by review.

**No acceptance check.** Every path this node's work touches is inside
that fence, so none could be proved disjoint from it ([the state
model](../process/state-model.md), The disjointness rule); a disjoint path
would lie under `.github/` or `ops/`, which criterion 15 forbids this node
from touching at all. The same answer T1136 gave P2-N276.

## 7. What this node does not touch

No new AWS resource, no `ops/` document and no `.github/` workflow, so
P2-N223's operations boundary stands; nor the function's `Timeout` or the
queue's `VisibilityTimeout` (§2). The idempotency record stays in the
journal, as P2-N276 §4 settled and D688 confirmed; criterion 2 records what
it costs. Nothing changes what a check does: the four checks' own
behaviour, their order and the text of every journal line are as they are
today.

## Criteria

The node's criteria, twenty, as delivered at this step's close. One to
sixteen are the plan's, refined where this document settles something they
left open; seventeen to twenty are new, for the note's items 7, 8 and 9.

1. Every call through `instrumentedFetch` is counted in the request scope
   by family (ref, state read, journal read, other file read, tree,
   commit, ref update, check runs, pull request, other), with the calls
   GitHub did not bill (a 304) counted apart, and one `github-calls`
   write-step line per request, per checks run and per view request
   records the counts and the place. The App-JWT calls keep the bare
   `fetch` they use today and are counted by nothing, which the pull
   request states in one line (§3). Tests cover a 200, a 304, and a call
   made outside any request scope, which counts against nothing and
   throws nothing.
2. A table of the calls one write costs, by step (read, commit, marker,
   idempotency, each check, each journal line), measured with criterion
   1's counter over at least twenty consecutive real writes by §5's
   method and recorded in the pull request whichever way the numbers fall
   (RU-019), each commit's own wall-clock duration beside its call count,
   with `x-ratelimit-remaining` before and after the window named beside
   it.
3. The table also gives the share of a measured hour spent by the view,
   the merge watch, the checks runs and the commits that append no journal
   line, by §5's method, so the whole hour is accounted for and not only
   the writes.
4. A state read at a sha makes one call, not two: the raw media type
   first, base64 kept for a file small enough for it. Tests assert one
   fetch for a file above the limit and the base64 path for a small one.
5. One commit makes three calls (tree, commit, ref update), with the
   head's tree sha threaded from `resolveRef`'s own `commits/{ref}`
   answer, and a moved branch still raises `GitConflictError` from the
   PATCH. Tests cover the call count, the conflict, and a caller that
   passes no tree sha keeping today's five.
6. `appendJournalLines` writes several lines in one commit, in order: a
   fire's `fired` and `fired-session` lines in one, and a checks run's
   resumed lines in one for the run. Each line's text and order is
   unchanged from today. Tests cover both callers.
7. A read of content the service itself just committed makes no call: the
   commit primes the cache with the state and journal text at the new
   sha. A test asserts no fetch after a commit.
8. A checks run spends at most half its budget on the backlog and always
   runs its own sha's checks; what is left stays pending and the next run
   continues from the oldest. On its fifth receive a run skips the backlog
   drain altogether (§2). Tests cover a run with a backlog larger than its
   budget and a fifth receive that drains nothing.
9. Below `LOW_ALLOWANCE_SHARE` the backlog drain is skipped, with a
   `check-skipped` line naming it, as the fire and triager checks are
   already skipped. A test covers the skip and its line.
10. No `checks-resumed` line is written for a sha pair with no outstanding
    `checks-deferred` entry. The pending backlog's size is recorded at the
    start and the end of criterion 13's measured hour, beside the 309
    deferrals, 396 resumed lines and 20 pending entries read on
    2026-12-08.
11. Below a quarter of the allowance the view answers the plan and the
    pull-request check state from its last reading and shows that
    reading's age. Tests cover the threshold and the age on the page.
12. The mean billed calls per commit is recorded before and after the cuts
    over comparable windows by §5's method, whichever way it falls
    (RU-019), with the projection for a 330-commit hour stated. The node's
    target is a mean at or under 7.5 and a projection under 2,500, half
    the allowance; a number that misses it is recorded, said plainly at
    the close and raised as an ask, not a failed node (§5).
13. A measured hour on the live project while fired sessions write: the
    allowance never reaches zero, and the lowest reading in the hour is
    recorded whichever way it falls (RU-019), with the method named.
14. `/health`, the MCP identity answer and the UI show the allowance left,
    and a write refused for the limit still says when it resets. A test
    covers the UI.
15. The pull request adds no AWS resource, no `ops/` document and no
    `.github/` workflow, changes neither the function's `Timeout` nor the
    queue's `VisibilityTimeout` (§2), and changes no file the
    orchestration service writes (`orchestration/`, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md`).
16. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.
17. Every GitHub write a checks run makes is budgeted the way a check
    already is: before an append, a run with less than its margin left
    writes nothing, stops the drain and returns, so `processOne` reports
    the batch item failure instead of being killed mid-commit.
    `CHECKS_RUN_MARGIN_MS` rises to one commit's measured worst plus a
    second for the response, the figure and its window stated in the
    module (§2). Tests cover a run that stops on the budget and reports
    the failure, and one with room that does not.
18. No queue invocation reports `Status: timeout` in criterion 13's
    measured hour; the count is recorded whichever way it falls (RU-019),
    by §5's method, beside the 22 timeouts the owner read between 15:59
    and 16:06 UTC on 2026-12-08.
19. A run at its fifth receive writes its `checks-deferred` and
    service-error lines inside its margin, so a dead-lettered message's
    checks return to the ledger (P2-N276, criterion 7) under load as well
    as when idle. A test covers a fifth receive that runs out of time and
    still writes both lines.
20. The time from a write's commit to the first `check:*` line carrying
    its own sha is measured over criterion 13's hour by §5's method, the
    median and the worst case recorded whichever way they fall (RU-019).

## Terms introduced

None. "A checks run", "the in-request fallback" and "a checks message" are
P2-N276's, ratified by D687; the run's margin is the existing
`CHECKS_RUN_MARGIN_MS`; the `github-calls` write-step line, the
`checks-deferred` backlog and its resumption are the service's own words
and identifiers.

## References

[The plan](../plans/p2-n289-github-calls-per-write.md) and the node's note
(the owner's `/health` readings and the checks-run step log for request
`5e01a39c-451c-5c73-8022-c00e69aca35d`, both of 2026-12-08). The service's
source at `081b3f7`: `src/checks/consumer.ts`,
`src/model/{postCommitChecks,checkBudget,requestScope}.ts`,
`src/planRegister/{githubRateLimit,defaultFetcher,githubAppAuth,registerFetcher,gitWriter}.ts`,
`template.yaml`. P2-N276 (the checks outside the request, its criteria 6
and 7, and §4 on the idempotency record), P2-N179 (the rate-limit tracker
and the conditional-GET cache), P2-N171 (the deferred-checks ledger and
the check budget), P2-N223 (the operations boundary). D609 (the
`service-repo` fence's patterns), D687, D688, D699 and D702, RU-019.
