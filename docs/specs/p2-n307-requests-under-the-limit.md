# Specification of requests that finish under the time limit and commits under eight GitHub calls (P2-N307)

Reader: the session that executes P2-N307, and the reviewer of its check
node. Written by the specify step T1286, 2026-12-17, from [the
plan](../plans/p2-n307-requests-under-the-limit.md), the node's note, the
three answered decisions D770, D771 and D772, [P2-N308's
specification](p2-n308-log-reads.md) and [P2-N289's](p2-n289-github-calls-per-write.md),
and the service's source at `3eb679f` — majodali/project-orchestrator-service
at `origin/main`, which carries P2-N308's merged pull request #258 — read in
this session's own read-only checkout.

The plan settled the order (count before cutting), the two caches to bound
and the two families to suspect. This document settles what the plan left
open: which reading answers each measuring criterion and how it is taken
(§2, §4), the byte ceilings and the eviction the caches get (§3), the three
cut candidates the source names and how each is confirmed (§5), and the
fence, the tools and the acceptance check (§6). It names three findings
against the plan (§7) and corrects its criterion 2, which asked for a
correlation that cannot vary.

## 1. What the three answered decisions bind

- **D770** — P2-N307 waits for P2-N308. P2-N308 is `verifying` at the time
  of writing and its first pull request, majodali/project-orchestrator-service#258,
  is merged. The dependency is carried by criterion c11 below, not by the
  node's `after`, which is still empty: a planner may not write its own
  node's dependencies with `node_update`, and `task_close` carries no
  `after` field. The first ask puts that to the owner.
- **D771** — bound the caches by bytes; `MemorySize` stays at 1,024, and a
  rise goes in a node of its own only if the measured hour still peaks at
  the ceiling. Criterion c8 forbids the change outright, where the plan's
  own criterion 8 made it conditional on an answer that has now arrived.
- **D772** — a mean that still misses 7.5 after the cuts closes the node on
  the record and raises the remaining gap as its own ask. Criterion c6
  states that, so a missed number is not a failed node (RU-019).

## 2. The readings, and the deployment they are taken against

Every live reading goes through `service_ops_read`, the only log read a
session has. Three things the source settles about it:

- The log group is **undeclared** in `template.yaml` (its comment at line
  671 says why: retention would need a new `logs:` statement and a boundary
  change). An undeclared group never expires, so the seven killed
  invocations of 2026-12-14 are still held and criterion c1 is reachable.
- Before P2-N308, `github-calls` lines were written and could not be read
  (the plan's §2). Its pull request #258 adds the `github-calls` pattern
  and the paged window walk, and its answer now carries `complete`,
  `searched` and `stoppedBecause` ([its specification](p2-n308-log-reads.md), §2).
  Criterion c11 requires every reading to be taken against a deployment
  carrying them, named by its commit and the time the `live` alias moved.
- The answer's caps are unchanged: 200 events, 200 characters an event,
  40,000 characters an answer. **An hour of 330 commits writes far more
  than 200 `github-calls` lines**, so no single read covers an hour. The
  window is therefore read in consecutive sub-windows, each one narrow
  enough to answer `complete: true`; a sub-window answering `complete:
  false` is re-read narrower, and if it still will not complete, it is
  named and its lines are left out of the mean rather than counted as a
  partial hour.

The shaped `github-calls` line carries `place`, `notBilled` and the
non-zero families, and **not** `requestId` (P2-N308's specification §6).
So the tabulation groups by `place` and family; one request's own line is
reached through the `request` subject instead, which is how criterion c1
names an invocation.

`place` is the MCP tool's own name for a request (`src/httpApp.ts`, 415,
narrowing the route pattern once `handleMcp` reads a tool), `checks-run`
for a queued checks run (`src/checks/consumer.ts`, 262), `heartbeat` for a
heartbeat (`src/fire/heartbeatConsumer.ts`, 256), and the matched route
pattern for everything else, the view included.

## 3. The two caches: the ceilings, and what evicts

`GithubAppRegisterFetcher` keeps two maps, each bounded at `CACHE_LIMIT =
200` **entries** and cleared whole at that count
(`src/planRegister/registerFetcher.ts`, 162, 218, 425). They hold very
different amounts, and the plan treated them alike:

- **`contentBySha`** (line 182), keyed `owner/repo/sha/path`, holds a
  file's **whole text** at a commit. At `origin/main`
  `orchestration/state.json` is 4,056,162 bytes and
  `orchestration/journal/2026-12.jsonl` is 7,046,933 bytes — 11.1 MB for
  one commit's working set. This is the map that reaches the ceiling.
- **`conditional`** (line 174) holds only the bodies of the two URLs
  `conditionalGet` is called for: `/repos/{owner}/{repo}` (line 283) and
  `/repos/{owner}/{repo}/commits/{ref}` (line 308). Both answer a few KB,
  so 200 entries is on the order of one megabyte. It is bounded by bytes
  for the same discipline, not because it is the cause.

What the execute step builds, as criterion c3 states it:

- A **byte ceiling** per map, stated in the module beside its basis:
  **128 MiB for `contentBySha`** — about eleven commits' working set,
  inside the function's 1,024 MB with room for the parsed state and the
  renderings — and **8 MiB for `conditional`**. A different figure is
  allowed, with its own basis stated in the module and named in the pull
  request; these are what this document settles absent one.
- An entry's size is **`Buffer.byteLength(text, "utf8")`**: cheap, and
  defined without reading V8's own footprint, which it understates for
  text outside Latin-1.
- **Least-recently-used eviction** until the new entry fits, in place of
  clearing the map. A read that hits refreshes recency. `primeContentAtSha`
  (line 425), which P2-N289's criterion 7 has every write call, takes the
  same path, so priming can no longer wipe the map either.
- An entry **larger than its own ceiling is not stored** and evicts
  nothing: a single 100 MB file (`CONTENTS_ENDPOINT_LIMIT_BYTES`) must not
  be able to empty the cache on its way in.
- The module's comment at lines 157-161 says entries are dropped oldest
  first while the code clears the whole map. It is corrected in the same
  change (§7, finding 2).

The entry bound stays: 200 entries **and** the byte ceiling, whichever
binds first.

## 4. How memory is read against the kills

The plan's criterion 2 asked for "the recorded correlation between
`maxMemoryUsedMb` and `durationMs` over every killed invocation". **A
killed invocation's REPORT line reports the 29,000 ms limit as its
duration.** Over killed invocations alone that correlation has no variance
to read, so it cannot answer the question it was written for (§7, finding
1). Criterion c2 replaces it with a comparison that can:

Over every REPORT line in a measured window, in two groups — those
reporting `Status: timeout` and those not — record the **median
`maxMemoryUsedMb`** and the **share above 900 MB**, and say in one sentence
whether the two groups differ. The four figures and the sentence are the
criterion's record, whichever way they fall (RU-019), and they go beside
the thirteen readings of the plan's §1 (451 to 1,008 MB, kills at both
ends).

That is a comparison, not a mechanism. §3's unbounded-by-bytes
`contentBySha` is the mechanism the source names, which is a different claim
from showing it causes a kill: a Lambda killed at its `Timeout` reports
`Status: timeout`, not an out-of-memory exit, and what memory near the
ceiling plausibly does is slow a run through garbage collection.

## 5. The three cut candidates, from the source

Criterion c5 keeps the plan's discipline — no cut to a family the table
does not name — and names the three the source already shows, each to be
confirmed or dropped against criterion c4's table.

1. **`readJournalMonths` reads months that cannot exist.** It reads
   `count` calendar-month files, each through `readOptional`, which treats
   a 404 as "" (`src/model/store.ts`, 1192, 1218). Today
   `orchestration/journal/` holds exactly one file, `2026-12.jsonl`, so
   `readJournalMonths(sha, RUN_JOURNAL_MONTHS)` with
   `RUN_JOURNAL_MONTHS = 6` (`src/fire/budgetRun.ts`, 37) makes **five
   billed 404 calls** and one real one, and `readJournalAt`'s two-month
   read (line 1205) makes one 404 and one real. Six readers use the
   six-month form: `budgetRun` twice, four in `src/stateTools.ts`, and the
   view walks the same range twice (`src/view/routes.ts`, 3923, 3998).
   A 404 at one sha and path is as cacheable as a hit.
2. **Each check re-reads the same three files.** `readWatchState`
   (`src/watch/run.ts`, 183) makes a `store.read()` — a ref resolution plus
   a state read — a settings read, and a two-month journal read; the four
   check kinds `fire`, `watch`, `run-done` and `triager`
   (`src/model/deferredChecks.ts`, 24) run in a queue invocation of their
   own, and a container that did not make the write holds nothing primed
   (§3's `primeContentAtSha` is per instance).
3. **Ref answers are not reused across a write's own checks.**
   `resolveCommitSha` goes through `conditionalGet`, so a repeat of the
   same URL costs a 304 and counts as `notBilled`; a new sha is a new URL
   and is billed. Whether that family is part of the gap is the table's to
   say.

Three of the ten families — `tree`, `commit`, `refUpdate` — are one
commit's irreducible three (`classifyGithubCall`,
`src/planRegister/githubRateLimit.ts`, 153), so the 7.5 target leaves 4.5
for everything else against a measured 17.

## 6. The fence, the tools, and no acceptance check

The fence is **`service-repo`**, the root fence over
majodali/project-orchestrator-service (patterns approved by D609), as
P2-N289, P2-N276 and P2-N308 carry. Its resolved `include` — `src/`,
`test/`, `docs/`, `scripts/`, `template.yaml`, `README.md`,
`package.json`, `package-lock.json` — covers every file this node changes,
and `.github/` and `ops/` stay outside it, which is criterion c8's
boundary enforced by construction.

**No acceptance check.** Every path this node's work touches is inside that
fence, so none can be proved disjoint from it ([the state
model](../process/state-model.md), The disjointness rule); a disjoint path
would lie under `.github/` or `ops/`, which criterion c8 forbids this node
from touching. The same answer T1188 gave P2-N289 and T1136 gave P2-N276.

**No custom tools.** `orchestration/orchestrator.json` carries no `tools`
section, so the effective list is empty at all three points
([the state model](../process/state-model.md), Tools). The gate is
criterion c10's own list: the service's build, tests, typecheck, lint,
format, `sam validate --lint` and route check.

**`next` is `execute`.** The node has no children and needs none: §3's
change, §5's cuts and §4's reading are one session's work on one pull
request. `estimateMinutes` rises from the plan's 300 to **420**, because
criteria c4 and c6 each need a measured hour under load and they cannot be
the same hour — c4's table is read before the cuts c5 makes, and c6's hour
is read after them.

## 7. Findings

1. **The plan's criterion 2 asks for a correlation that cannot vary.** A
   killed invocation's duration is the 29,000 ms limit. §4 replaces it with
   a two-group comparison. Corrected here, in this task's own deliverable.
2. **`registerFetcher.ts`'s cache comment contradicts its code.** Lines
   157-161 say "before the oldest are dropped"; lines 218 and 425 clear the
   whole map. Criterion c3 has the execute step correct it; it is reported,
   not corrected here, the file being another repository's.
3. **The node's `after` is empty although D770 is answered.** No session
   may write its own node's dependencies and `task_close` carries no field
   for them, so criterion c11 carries the dependency instead. The first ask
   offers the owner the `after` entry as well.

## 8. What this node does not touch

No new AWS resource, no `ops/` document and no `.github/` workflow, so
P2-N223's operations boundary stands. The function's `Timeout` stays at 29
and the queue's `VisibilityTimeout` at 30, as P2-N289's specification §2
settled. `MemorySize` stays at 1,024 (D771). No file the orchestration
service writes is changed — `orchestration/`, `docs/plan.md`,
`docs/plan-register.md`, `docs/backlog.md` — and nothing outside the
`service-repo` fence.

## 9. The criteria

The eleven delivered at this step's close. They refine the plan's ten: c2
is rewritten (§4), c3 gains its ceilings and eviction (§3), c4 gains its
reading method (§2), c5 names the three candidates (§5), c8 is made
unconditional by D771, c6 carries D772, and c11 is new (D770).

1. Each of the seven killed invocations the note names (21:57:04,
   21:59:11, 22:19:22, 22:21:00, 22:27:51, 22:28:12, 22:29:12 UTC,
   2026-12-14) is named as a request or a checks run, with its `place` and
   its step log, read with the `request` subject. For each one not named,
   the pull request records the read attempted, its window, and the
   answer's `complete`, `searched` and `stoppedBecause` verbatim; a window
   answering `complete: false` is re-read in narrower slices first (§2).
2. Why peak memory reaches 1,022 of 1,024 MB is named from the source, and
   whether it causes the kills is answered by §4's method: over a measured
   window, the median `maxMemoryUsedMb` and the share above 900 MB for the
   invocations reporting `Status: timeout` beside the same two for those
   not, and one sentence saying whether the groups differ — whichever way
   they fall (RU-019), beside the plan's §1 readings.
3. `contentBySha` and `conditional` are bounded by bytes as well as by
   entry count, each ceiling and its basis stated in the module (§3's
   figures absent another basis), sized by `Buffer.byteLength(text,
   "utf8")`, evicting least-recently-used until the entry fits rather than
   clearing the map, `primeContentAtSha` included; an entry above its
   ceiling is not stored and evicts nothing; the comment at lines 157-161
   is corrected. Tests cover an entry above the ceiling, the eviction
   order, and a read that falls through an evicted entry and still answers
   the right content.
4. A commit's calls are tabulated by `place` and family from the
   `github-calls` lines over a window of at least one hour under load — at
   least 60 commits on `main`, the count recorded — read in consecutive
   sub-windows each answering `complete: true`, a sub-window that will not
   complete named and left out (§2). Billed calls are the ten families'
   totals less `notBilled`, and the mean a commit is that total over the
   commits on `main` in the same window from `git log`. Each family over
   one call a commit on average is named with its share of the gap from 17
   to 7.5.
5. Each family criterion 4 names is either cut, with the cut named and its
   call count re-measured, or kept with the reason recorded. No cut is
   made to a family the table does not name. §5's three candidates — the
   month files that cannot exist, the four check kinds re-reading the same
   three files, and the ref answers — are each confirmed or dropped
   against that table.
6. A measured hour under load after the change, by the same method, records
   whichever way each falls (RU-019): the count of invocations reporting
   `Status: timeout`, the mean billed calls a commit with the projection
   for a 330-commit hour, the lowest `x-ratelimit-remaining`, and the
   highest `maxMemoryUsedMb` beside the 1,022 of 1,024 of 2026-12-14. The
   targets are no kills and a mean at or under 7.5; a number that misses
   is recorded, said plainly at the close and raised as its own ask, and
   does not fail the node (D772).
7. `CHECKS_RUN_MARGIN_MS` is re-derived by P2-N289's §2 rule — the largest
   commit duration in criterion 6's window, rounded up to the next whole
   second, plus one second — with the figure and the window stated in
   `src/checks/consumer.ts`, or kept at 13,000 ms with the reason recorded
   (D745, parked on P2-N289, asked exactly this).
8. The pull request adds no AWS resource, no `ops/` document and no
   `.github/` workflow, and changes neither the function's `Timeout` (29),
   the queue's `VisibilityTimeout` (30), nor `MemorySize`, which stays at
   1,024 (D771).
9. The pull request changes no file the orchestration service writes
   (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
   `docs/backlog.md`) and nothing outside the `service-repo` fence.
10. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.
11. Every live reading criteria 1, 4 and 6 record is taken against a
    deployment carrying P2-N308's log reads — the paged window walk and the
    `github-calls` pattern — named in the pull request by its commit and
    the time the `live` alias moved to it. A reading taken against a
    deployment without them is not recorded as evidence (D770).
