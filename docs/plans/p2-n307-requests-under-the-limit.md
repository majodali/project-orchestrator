# Plan of requests that finish under the time limit and commits under eight GitHub calls (P2-N307)

Reader: the session that specifies P2-N307, the session that executes it,
and the reviewer of its check node. Written by the plan step T1270,
2026-12-14, from the node's note, [P2-N289's
plan](p2-n289-github-calls-per-write.md) and
[specification](../specs/p2-n289-github-calls-per-write.md), and the
service's source at `8b85e0b` — the deployed commit — read in this
session's own checkout of majodali/project-orchestrator-service at that
commit.

P2-N289 cut a commit from five calls to three, a state read from two to
one, and a run's resumed lines to one commit, and bounded the backlog
drain. After the deploy, two of its targets are still missed: 17 billed
calls a commit against a target of 7.5, and seven invocations killed at
the 29-second limit. This node closes those two gaps. It is one node and
not two because both follow from one thing the source names: the service
reads a 4 MB state file and a 6.9 MB journal repeatedly, and keeps every
copy it reads.

## 1. What this session measured

Three reads of the deployment, taken in this task between 23:11 and 23:14
UTC on 2026-12-14, through `service_ops_read` (the only log read a session
has). Each is recorded here whichever way it fell (RU-019).

1. **`log`, pattern `timeouts`, window `6h`, limit 60** answered 13
   events, every one between 18:11:12 and 18:48:45 UTC, with
   `moreAvailable: false` — although the node's note records seven kills
   between 21:57:04 and 22:29:12 UTC in the same log group, inside the
   same window. Their `maxMemoryUsedMb`, of 1,024: 451, 538, 603, 630,
   641, 678, 817, 854, 858, 920, 1,002, 1,005, 1,008.
2. **`request`, `f912b688-b180-47cc-95a9-382107b102fc`** — an identifier
   taken from read 1's own answer minutes earlier — answered **zero
   events**.
3. **`log`, pattern `writes`, window `1h`, limit 20** answered 20 events,
   newest 22:11:13 UTC, every one of them the string `withheld
   (unrecognised shape)`.

`stack` answered: runtime `nodejs22.x`, `memorySize` 1024, `timeout` 29,
alias `live` at version 180.

## 2. The measurement route is broken, and the source says why

Read 3 is not a masking accident. `src/model/platformLog.ts` allows four
shapes only — `start`, `end`, `report`, `task-timed-out` (line 24) — and
answers `WITHHELD_UNRECOGNISED_SHAPE` (line 83) for everything else. The
`writes` pattern is `{ $.event = "write-step" }`
(`src/model/opsRead.ts`, line 35), and a `github-calls` line is a
write-step line (`src/model/requestScope.ts`, line 126). So **every
`github-calls` line matches the filter and is then withheld**: the
counter P2-N289 built is written and cannot be read.

Reads 1 and 2 are a second fault. `readLogEvents` and
`readRequestEvents` (`src/model/opsRead.ts`, lines 376 and 427) each make
**one** `FilterLogEvents` call and never follow a `nextToken`; the
module's own comment names the degradation it expected (the oldest
matches in the window, not the newest) but not this one — CloudWatch
answers a partial page when its scan quota runs out, and a partial page
is reported as `moreAvailable: false`. That is why a 6-hour window stops
at 18:48 and why a request identifier read from that same answer finds
nothing.

**This node cannot tabulate what it is asked to tabulate until those two
faults are fixed.** P2-N308, "Log reads that return what the log holds",
is the node for them, and its `plan` step is on offer now. The first ask
below puts the dependency to the owner, since a dependency is theirs
(the planner's page, You ask, never decide).

## 3. Why memory reaches the ceiling

`RegisterFetcher` keeps two caches, each a `Map` bounded at
`CACHE_LIMIT = 200` **entries** and cleared whole when it reaches that
count (`src/planRegister/registerFetcher.ts`, lines 162, 218, 425):

- `contentBySha`, keyed by owner, repo, sha and path, holding a file's
  full text at a commit (criterion 7 of P2-N289 primes it on every
  commit the service makes);
- `conditional`, keyed by URL, holding each answer's full `bodyText`
  beside its ETag (P2-N179).

Neither is bounded by bytes. At `origin/main` (`0c3dc37`)
`orchestration/state.json` is **3,978,827 bytes** and
`orchestration/journal/2026-12.jsonl` is **6,852,150 bytes**, and
`CONTENTS_ENDPOINT_LIMIT_BYTES` is 100 MB, so both are read whole. A warm
container that touches the state file and the December journal at sixty
distinct commits therefore holds about 650 MB and evicts nothing until
the two-hundredth entry clears everything. The function has 1,024 MB.

That is a cause named from the source and from measured file sizes. It is
**not** yet shown to be the cause of the kills, and this plan does not
claim it is: read 1 shows kills at 451 MB as well as at 1,008 MB, so
memory pressure is not a necessary condition for one. A Lambda killed at
its `Timeout` reports `Status: timeout`, not an out-of-memory exit; what
memory near the ceiling plausibly does is slow a run through garbage
collection, which is a correlation to measure, not a mechanism to assert.
Criterion 2 below asks for that correlation and is met by the number
whichever way it falls.

## 4. Where the calls go

The families are fixed by `classifyGithubCall`
(`src/planRegister/githubRateLimit.ts`, line 153): `ref`, `stateRead`,
`journalRead`, `otherRead`, `tree`, `commit`, `refUpdate`, `checkRuns`,
`pullRequest`, `other`. Three of them — `tree`, `commit`, `refUpdate` —
are one commit's irreducible three, so a target of 7.5 calls a commit
leaves 4.5 for everything else, and the measurement says 17.

The source names two candidates for the gap, each to be confirmed or
dropped by the tabulation, never cut on this plan's say-so:

- **A journal read is not one call.** `readJournalAt` reads two calendar
  month files (`src/model/store.ts`, line 1204), and
  `readJournalMonths(sha, 6)` reads six — `RUN_JOURNAL_MONTHS = 6`
  (`src/fire/budgetRun.ts`, line 37), used by the fire check, `run_read`
  and four readers in `src/stateTools.ts`. Each month is a separate
  `journalRead` call, and December's file alone is 6.9 MB.
- **Each check re-reads the same three files.** `readWatchState`
  (`src/watch/run.ts`, line 183) does a state read, a settings read and a
  two-month journal read, and the four check kinds — `fire`, `watch`,
  `run-done`, `triager` (`src/model/deferredChecks.ts`, line 24) — run in
  a queue invocation of their own, so a container that did not make the
  write holds nothing primed for it.

## 5. The order of the work

1. **Make the counts readable.** Nothing here is decidable without §2's
   two faults fixed, by P2-N308 or, if the owner prefers, by this node.
2. **Bound the two caches by bytes.** A byte ceiling and
   least-recently-used eviction in place of clearing the whole map. This
   is the one change the source already justifies, it needs no
   measurement first, and it touches no AWS resource.
3. **Tabulate a commit's calls** by place and family over a measured
   hour, and name each family's share of the gap from 17 to 7.5.
4. **Cut what the table names,** family by family, each cut re-measured.
5. **Measure an hour under load** and record the four numbers: kills,
   mean calls a commit, lowest allowance, peak memory.
6. **Re-derive `CHECKS_RUN_MARGIN_MS`** (13,000 ms today,
   `src/checks/consumer.ts`) from the new commit durations, which is what
   D745 parked until these measurements existed, or keep it with the
   reason recorded.

## 6. What this node does not touch

No new AWS resource, no `ops/` document and no `.github/` workflow, so
P2-N223's operations boundary stands. The function's `Timeout` stays at
29 and the queue's `VisibilityTimeout` at 30, as P2-N289's specification
§2 settled. `MemorySize` stays at 1,024 unless the owner's answer to the
second ask says otherwise: raising it is spending, which D204 reserves to
the owner. The fence is `service-repo`, as P2-N289 and P2-N276 carry; the
specify step confirms it.

The node's title joins two results with "and", which rule 7 of
[node titles](../process/node-titles.md) warns against. It is kept: the
owner set it on 2026-12-14, and §3 and §4 give the one cause both results
follow from, so this is one node rather than two.

## 7. The asks

1. **Does this node wait on P2-N308?** §2 shows criteria 1 and 4 cannot
   be met while a `github-calls` line is withheld and a log window
   answers a partial page as complete. Recommended: add the dependency,
   so P2-N307 waits for P2-N308.
2. **Memory: bound the caches, or also raise `MemorySize`?**
   Recommended: bound the caches by bytes first (§5, step 2) and leave
   `MemorySize` at 1,024, then raise it in a node of its own only if the
   measured hour still peaks at the ceiling.
3. **If the mean still misses 7.5 after the cuts, what then?** P2-N289
   missed it once already. Recommended, as RU-019 reads it: record the
   number, close the node on the record, and raise the remaining gap as
   its own ask rather than reopening this node again. Parked, so it
   stops no step and only this node's merge.

## Criteria

The node's criteria, ten, as delivered at this step's close. They refine
the six the note left for this step.

1. Each of the seven killed invocations the note names (21:57:04,
   21:59:11, 22:19:22, 22:21:00, 22:27:51, 22:28:12, 22:29:12 UTC,
   2026-12-14) is named as a request or a checks run with its step log;
   for each one not named, the pull request records which read was
   attempted and what it answered.
2. Why peak memory reaches 1,022 of 1,024 MB is named from the source,
   and whether it causes the kills is answered by the recorded
   correlation between `maxMemoryUsedMb` and `durationMs` over every
   killed invocation in a measured window, whichever way it falls
   (RU-019), beside the thirteen readings of §1.
3. `contentBySha` and `conditional` are bounded by bytes as well as by
   entry count, with the ceiling and its basis stated in the module, and
   evict least-recently-used rather than clearing the whole map. Tests
   cover an entry above the ceiling, the eviction order, and a read that
   falls through an evicted entry and still answers the right content.
4. A commit's calls are tabulated from the `github-calls` write-step
   lines by place and family over at least one hour under load, and each
   family contributing more than one call a commit on average is named
   with its share of the gap from 17 to 7.5.
5. Each family criterion 4 names is either cut, with the cut named and
   its call count re-measured, or kept with the reason recorded. No cut
   is made to a family the table does not name.
6. A measured hour under load after the change records, by a named
   method and whichever way each falls (RU-019): the count of
   invocations reporting `Status: timeout`, the mean billed calls a
   commit with the projection for a 330-commit hour, the lowest
   `x-ratelimit-remaining` reading, and the highest `maxMemoryUsedMb`
   beside the 1,022 of 1,024 read on 2026-12-14. The node's targets are
   no kills and a mean at or under 7.5; a number that misses is
   recorded, said plainly at the close and raised as an ask.
7. `CHECKS_RUN_MARGIN_MS` is re-derived from the measured commit
   durations of criterion 6, with the figure and its window stated in
   `src/checks/consumer.ts`, or kept at 13,000 ms with the reason
   recorded (D745, parked on P2-N289, asked exactly this).
8. The pull request adds no AWS resource, no `ops/` document and no
   `.github/` workflow, changes neither the function's `Timeout` nor the
   queue's `VisibilityTimeout`, and changes `MemorySize` only if the
   owner's answer to the second ask says to.
9. The pull request changes no file the orchestration service writes
   (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
   `docs/backlog.md`).
10. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.
