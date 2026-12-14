# GitHub calls per write measured and cut (P2-N289)

Status: planned (T1185, 2026-12-08). Child of [Operations on AWS from
source control, with guardrails](p2-n223-aws-operations.md), added at the
owner's instruction on 2026-12-08. Reader: the session that executes this
node, and the owner at its gate. The work is in
majodali/project-orchestrator-service; this plan lives here, as every
service node's does. Read from the service's source at `081b3f7`, the
deployed commit (`src/planRegister/{gitWriter,registerFetcher,githubRateLimit,defaultFetcher,commitChecks}.ts`,
`src/model/{store,postCommitChecks,deferredChecks,requestScope,writeLog}.ts`,
`src/checks/consumer.ts`, `src/stateTools.ts`), from this repository's
journal at `orchestration/journal/2026-12.jsonl`, and from the node's own
note, which carries the owner's readings of 2026-12-08.

## The gap

The App's allowance is 5,000 calls an hour. The node's note records
`/health` at 1,684 left at 15:58 UTC on 2026-12-08 and 0 at 16:05; every
write was then refused, naming the 16:31 reset, which stops fired
sessions. Nothing in the service counts its own calls, so the cost of one
write is not known — only the allowance's fall is visible, and only after
it has fallen.

## What exists today, read in the source and the journal

- **A write is one commit of five files.** `attemptGitFirst`
  (`src/model/store.ts`) commits `orchestration/state.json`, the three
  renderings and the month's journal line together, and the
  `step-offered` lines ride beside the `state-written` line in that same
  commit, "never its own". That precedent is this plan's §3.
- **One commit costs five calls.** `commitFiles`
  (`src/planRegister/gitWriter.ts`): GET the ref, GET the head commit for
  its tree sha, POST the tree, POST the commit, PATCH the ref. The PATCH
  is the concurrency check on its own — it answers 422 or 409 when the
  branch moved, and the writer already raises `GitConflictError` from
  that answer with no `actualHeadSha`.
- **One state read costs two calls.** `orchestration/state.json` is
  3,479,277 bytes, above the 1 MB base64 limit of GitHub's contents
  endpoint, so `fetchPathAtSha` (`src/planRegister/registerFetcher.ts`)
  always gets `encoding: "none"` and always follows with
  `fetchRawAtSha`. The JSON answer is spent on learning the size.
- **Reads are cached twice over, per container.** `contentBySha` keys
  content by repository, sha and path; `conditionalGet` keeps an ETag per
  URL, and a 304 costs no allowance (P2-N179, criterion 2). So
  `resolveRef`'s default-branch call is free in a warm container and its
  `commits/{ref}` call is not, because that body changes with every
  commit.
- **Every journal line of its own is a commit of seven calls:**
  `appendJournalLine` resolves the ref (1), reads the month's journal
  (1) and commits (5). A fire writes a `fired` line and a
  `fired-session` line through two such calls (`src/fire/run.ts`); a
  resumed entry writes one (`src/model/postCommitChecks.ts`); a keyed
  write's `idempotent-result` writes one (`src/stateTools.ts`).
- **The checks now run outside the request** (P2-N276, deployed at
  `081b3f7`): one queue message per committed write, and a checks run
  (`src/checks/consumer.ts`) resumes the pending `checks-deferred`
  backlog before running the four checks for its own sha.
- **The resumed-line storm is a real backlog, not a spurious line.**
  Read in `orchestration/journal/2026-12.jsonl` at `origin/main` on
  2026-12-08: 309 `checks-deferred` entries this month, the last written
  at 08:14:56Z; 396 `checks-resumed` lines; 20 entries still pending, 80
  outstanding kinds. Between 16:30Z and 16:56Z there were 75 resumed
  lines covering 75 **distinct** sha pairs, every one matching a real
  deferral, the oldest from 2026-12-07T02:28:42Z and the newest from
  2026-12-08T04:15:26Z. No resumed line in the month lacks a matching
  deferral. So the cost is the drain itself: one commit and, for the
  watch and run-done checks, one state pair per entry, paid again by
  every run until the day-old backlog is gone. The node's note asks for
  the cause of a resumed line "on a checks run with no deferred
  backlog"; the backlog is not empty, and that is the finding.
- **The busiest hour, counted in the journal:** 2026-12-08T16, 204
  lines and 200 commits, of which 38 were writes and 90 were resumed
  entries. The note's "about 330 commits" counts commits on `main`, so
  roughly 130 commits an hour come from writes that append no journal
  line — merges, document moves and the view's own writes. The
  measurement has to reach those too.
- **The allowance is already read and shown.** The tracker records
  `x-ratelimit-*` off every answer and refuses further calls until the
  reset (`src/planRegister/githubRateLimit.ts`); `/health` and the MCP
  identity answer carry it (`src/httpApp.ts`, `src/mcpServer.ts`);
  `isGithubAllowanceLow()` at 10% already skips the fire and triager
  checks (`src/model/postCommitChecks.ts`). It skipped 47 times this
  month and the allowance still reached zero, so the floor does not
  cover enough.

## The design

### 1. Count the calls before cutting any

One counter in the request scope (`src/model/requestScope.ts`, which
already carries the request id, the project and the place) counts every
call through `instrumentedFetch` by family — ref, state read, journal
read, other file read, tree, commit, ref update, check runs, pull
request, other — and separately records the ones GitHub did not bill
(a 304). One `github-calls` write-step line per request, per checks run
and per view request records the counts with the place that made them.
The counter is the instrument for the before and the after, and
`x-ratelimit-remaining` before and after a window is the cross-check.
Nothing is cut until the table exists, because the owner's reading
leaves about half the busiest hour unaccounted for.

### 2. Two cuts in the paths every commit uses

**A state read costs one call.** Ask for the raw media type first and
keep the base64 path for a file that is small enough to answer that way.
Saves one call per uncached state read: one per write, two per checks
run, two per resumed entry.

**A commit costs three calls.** `CommitRequest` gains the head's tree
sha, which `resolveRef`'s own `commits/{ref}` answer already carries, so
the two GETs go: no pre-check of the ref, because the PATCH refuses a
moved branch by itself, and no GET of the head commit. A caller that
passes no tree sha keeps today's five calls, so nothing outside the
state store changes.

### 3. A run's journal lines ride in one commit

`appendJournalLines`, beside today's `appendJournalLine`: several lines,
one commit, in the order given. A fire's `fired` and `fired-session`
lines become one commit instead of two; a checks run's resumed lines
become one commit for the run instead of one per entry. This is what the
write path already does with `step-offered`, and it is the largest cut:
the 16:00 hour's 90 resumed commits become at most as many as there were
runs.

### 4. The backlog drains without starving the live write

A checks run spends at most half its budget resuming the backlog, so its
own sha's checks always run; what is left stays pending, as it does
today, and the next run continues from the oldest. Below
`LOW_ALLOWANCE_SHARE` the drain is skipped as the fire and triager checks
already are, with a `check-skipped` line naming it, so the last tenth of
the allowance is spent on writes rather than on a day-old diff. No check
is abandoned and no ledger rule changes.

### 5. The view stops competing with the writes

Whatever share the measurement gives the view, below a quarter of the
allowance the view answers the plan and the pull-request check state
from its last reading and says on the page how old that reading is. The
owner keeps the page; the writes keep the allowance.

### 6. What this node does not touch

No new AWS resource, no `ops/` document, no `.github/` workflow, so the
operations boundary of P2-N223 stands. The idempotency record stays in
the journal: P2-N276 §4 explains why it cannot move into the write's own
commit, and moving it out of git is where the record lives, which is the
owner's. Criterion 2 records what it costs, and the execute step raises
it at its close if the number says it dominates.

## Criteria

1. Every call through `instrumentedFetch` is counted in the request scope
   by family, with the calls GitHub did not bill counted apart, and one
   `github-calls` write-step line per request, per checks run and per
   view request records the counts and the place. Tests cover a 200 and a
   304.
2. A table of the calls one write costs, by step — read, commit, marker,
   idempotency, each check, each journal line — measured with criterion
   1's counter over at least twenty consecutive real writes and recorded
   in the pull request, whichever way the numbers fall (RU-019), with
   `x-ratelimit-remaining` before and after the window named beside it.
3. The table also gives the share of a measured hour spent by the view,
   the merge watch, the checks runs and the commits that append no
   journal line, so the whole hour is accounted for and not only the
   writes.
4. A state read at a sha makes one call, not two: the raw media type
   first, base64 kept for a file small enough for it. Tests assert one
   fetch for a file above the limit and the base64 path for a small one.
5. One commit makes three calls — tree, commit, ref update — with the
   head's tree sha threaded from `resolveRef`'s answer, and a moved
   branch still raises `GitConflictError` from the PATCH. Tests cover the
   call count, the conflict, and a caller that passes no tree sha keeping
   today's five.
6. `appendJournalLines` writes several lines in one commit, in order: a
   fire's `fired` and `fired-session` lines in one, and a checks run's
   resumed lines in one for the run. Each line's text and order is
   unchanged from today. Tests cover both callers.
7. A read of content the service itself just committed makes no call: the
   commit primes the cache with the state and journal text at the new
   sha. A test asserts no fetch after a commit.
8. A checks run spends at most half its budget on the backlog and always
   runs its own sha's checks; what is left stays pending and the next run
   continues from the oldest. A test covers a run with a backlog larger
   than its budget.
9. Below `LOW_ALLOWANCE_SHARE` the backlog drain is skipped, with a
   `check-skipped` line naming it, as the fire and triager checks are
   already skipped. A test covers the skip and its line.
10. No `checks-resumed` line is written for a sha pair with no
    outstanding `checks-deferred` entry. The pending backlog's size is
    recorded at the start and the end of the measured hour of criterion
    13, beside the 309 deferrals, 396 resumed lines and 20 pending
    entries this plan read on 2026-12-08.
11. Below a quarter of the allowance the view answers the plan and the
    pull-request check state from its last reading and shows that
    reading's age. Tests cover the threshold and the age on the page.
12. The mean billed calls per commit is recorded before and after the
    cuts over comparable windows, whichever way it falls (RU-019), with
    the projection for a 330-commit hour stated. The cut is met when the
    mean is at most 7.5 and the projection is under 2,500 — half the
    allowance.
13. A measured hour on the live project while fired sessions write: the
    allowance never reaches zero, and the lowest reading in the hour is
    recorded whichever way it falls (RU-019), with the method named.
14. `/health`, the MCP identity answer and the UI show the allowance
    left, and a write refused for the limit still says when it resets. A
    test covers the UI.
15. The pull request adds no AWS resource, no `ops/` document and no
    `.github/` workflow, and changes no file the orchestration service
    writes (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
    `docs/backlog.md`).
16. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.

## Terms introduced

None. "A call GitHub bills against the installation's hourly allowance",
the `github-calls` write-step line, the `checks-deferred` backlog and its
resumption are the service's existing words and identifiers.

## References

The node's own note (the owner's `/health` readings of 2026-12-08 and the
allowance's fall after the 16:31 reset); this repository's
`orchestration/journal/2026-12.jsonl` at `origin/main`, read 2026-12-08;
P2-N179 (the rate-limit tracker, the conditional-GET cache and the 10%
floor), P2-N171 (the deferred-checks ledger and its two lines), P2-N276
(the checks outside the request, and §4 on the idempotency record),
P2-N258 (the write-step log), P2-N262 (the service-error envelope),
P2-N223 (the operations boundary this node stays inside); D148 (what is
hard to automate goes into the service); RU-008, RU-019. The service's
source at `081b3f7`.
