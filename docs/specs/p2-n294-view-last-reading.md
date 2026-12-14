# Specification of the UI answering from its last reading when GitHub calls run low (P2-N294)

Reader: the session that executes P2-N294, and the reviewer of its check
node. Written by the specify step T1256, 2026-12-14, from [the
plan](../plans/p2-n294-view-last-reading.md), the node's note, and the
service's source at `8b85e0b` — `main` at this session's own shallow
checkout of majodali/project-orchestrator-service, the same commit the
plan read. The deployed commit is `ed9fbcf`.

The plan settled the threshold (a quarter, above the checks' tenth), the
place the reading is kept (the warm container's memory, no AWS resource),
the age line, and that an action still reads live state. It did not reach
three things the source names, each of which would leave the node's own
outcome unmet:

1. A live page's **settings read bypasses the only cache the view has**,
   so "no GitHub call for the plan" needs more than the state text (§1).
2. A page answered from an older reading would **reload itself every three
   seconds** against the version poll's newer SHA (§3).
3. The reading's **lifetime is the router's closure, not a module
   singleton** — the plan's criterion 6 named the wrong vessel for the
   lifetime it wanted (§2).

This document settles those three, states what a live page costs by family,
and refines the plan's fifteen criteria to seventeen. The fence is
`service-repo`; there is no acceptance check (§6).

## 1. What one live page costs, read in the source

`registerViewRoutes` (`src/view/routes.ts`, 797) builds one `ShaPathCache`
(799) and one `versionCache` (800). A live page — `requestedRef ===
undefined` — reaches GitHub in five places. Only the first four are
billed once per new commit; the fifth is billed on every render.

| What | Where | Family | Cached by |
|---|---|---|---|
| The ref resolved to a commit | `readPageFiles` → `resolveRef` (`src/view/commitRead.ts`, 83) | `ref` | A conditional GET's ETag (`registerFetcher.ts`, 198) — an unchanged `main` answers `304`, **not billed** |
| `orchestration/state.json` at the SHA | `readPageFiles` (97) | `stateRead` | `ShaPathCache`, by SHA and path, 32 entries |
| The header's check summary | `checksOf` (1193) → `GithubAppCommitChecks.summary` | `checkRuns` | `finished`, by SHA — **only once the checks are finished**; a running check is re-read every render |
| Both journal months | `readJournalTextOf` (1224) | `journalRead` | `ShaPathCache` |
| `orchestration/orchestrator.json` at the SHA | `readSettingsText(source, page.sha)` (1584) | `otherRead` | **nothing** |

The last row is the finding. `readSettingsText` (`src/settingsFile.ts`, 19)
calls `reader.readFileAtSha` directly: it never consults `ShaPathCache`, so
the same file at the same SHA is fetched again on every live index page.
`test/viewPages.test.ts`, 261-266 records it as the second of the page's
four reads. A criterion that stops only the state read would leave this
one making a billed call on a page that claims to make none, which is why
criterion 2 below names every path a live page reads rather than the state
text alone.

A node page adds `pullRequestPanelInfo` (1021) → `describe(refs)`
(`src/planRegister/pullRequestDetails.ts`, 162), two `pullRequest` calls
per pull request, cached by nothing.

The version poll (`versionResponse`, 1478) costs one `resolveRef` per
`VERSION_CACHE_MS` (2,000 ms) per project. Its answers are conditional, so
a still `main` costs no allowance; a new commit costs one billed call. Its
marker read is S3, not GitHub, and stays as it is.

**So the view's billed cost is per new commit, not per request** — except
the settings read, which is per render. The node's gap is real either way:
on a busy hour every commit renders afresh for every open tab.

## 2. Where the reading is kept

**In the router's own closure**, beside `ShaPathCache` and `versionCache`:
a `Map` keyed by `owner/repo`, built in `registerViewRoutes`. Not a module
singleton.

The plan's criterion 6 asked for "the warm container's memory, one
singleton beside the rate-limit tracker". The lifetime it wanted is right;
the vessel is not. `src/lambda.ts`, 46 is `const httpHandler =
handle(createApp())` — module scope, so the app, and every closure
`registerViewRoutes` builds, is constructed once per warm container and
reused by every request that container serves. The router's closure
already **has** the warm container's lifetime, which is why
`ShaPathCache` and `versionCache` live there.

A module singleton would add nothing and cost something: `createApp()` is
called afresh by each test (`test/viewPages.test.ts`'s `appOver`), so a
module-level store would carry one test's reading into the next and need a
`resetForTests` hatch, as `githubRateLimitTrackerForTests` does. The
closure needs none: a new app is a new store.

The reading holds, per project: `resolvedRef`, `sha`, `takenAt`, the file
texts by path, the header's `CheckSummary`, and each pull request's
`PullRequestDetail` by ref. It holds **its own copies of the texts**, not
references into `ShaPathCache`, whose 32-entry eviction would otherwise
empty it.

The cost, stated plainly: a cold container has no reading, and the view
runs on the same function as `/mcp`, so a reading lasts only as long as
that container. §4 of the plan says what a page does without one.

## 3. The version poll, and why it must answer from the reading too

`applySha` (`src/view/appScript.ts`, 1417) reloads the page whenever the
polled SHA differs from the page's own `data-sha`, and `POLL_MS` is 3,000.
So if a page is answered from a reading at SHA *A* while
`/view/<owner>/<repo>/version` keeps answering the live SHA *B*, the
script replaces the page every three seconds, for as long as the allowance
stays low. Each replacement costs no GitHub call — it is answered from the
reading — but it is a reload loop in the owner's browser and a Lambda
invocation every three seconds.

**Below the threshold the version route answers the kept reading's SHA,
with no GitHub call.** The polled SHA then equals the page's own, the loop
never starts, and the page is consistent with itself: one reading, one
SHA, one age. It also saves the poll's own billed call on each new commit,
which is the view's other per-commit cost.

The consequence, which the age line is there to tell the owner: below a
quarter of the allowance an open page stops noticing new commits until the
allowance recovers or the container turns over. Ask 1 puts that trade to
the owner, parked.

Rejected: marking the page `data-live="false"` so the script stops polling
altogether. `data-live` also governs the version marker's banner (P2-N025,
C3) and the focus measurement (P6-N011), neither of this node's to turn
off.

**The poll never writes to the reading.** Only a full live page read
replaces it (criterion 9). A poll that wrote its SHA alone would leave the
reading claiming content at a SHA it does not hold — the one way this
design could serve a page that is quietly wrong rather than honestly old.

## 4. What is not touched

Every `POST` route. An action is a write, and a write reads the live state
at the store (plan §4). A page at an explicit `ref`, which answers from
`ShaPathCache` or reads as today (plan §6). `LOW_ALLOWANCE_SHARE` and the
three checks that sit on it (`src/model/postCommitChecks.ts`, 360, 430,
512). `HELD_STATE` and its store. The App-JWT calls, which are a different
bucket (P2-N289, specification §3).

## 5. How the measurement is taken

Criterion 15 measures. The instrument exists: `src/httpApp.ts`'s one
middleware already logs a `github-calls` line per request with the matched
route as its `place` (P2-N289, criterion 1). The method: over at least ten
requests each of `/view/<owner>/<repo>` and
`/view/<owner>/<repo>/node/<id>`, with the tracker above the threshold and
then below it, read the `place` and the per-family counts off those lines
and record the totals in the pull request, whichever way they fall
(RU-019). Criterion 16's own line distinguishes the two kinds of request,
so the records can be told apart without reading the pages.

A run inside the test suite satisfies this: the criterion asks for the
numbers and the method, not for a deployed hour. Nothing here needs the
owner to deploy first, unlike P2-N289's six waived criteria (D710, D718).

## 6. Fence, tools and acceptance check

**Fence: `service-repo`**, the root fence over the service repository
(D609, D555 — the repository keeps no narrower one). Its patterns are
`src/`, `test/`, `docs/`, `scripts/`, `template.yaml`, `README.md`,
`package.json`, `package-lock.json`. Criterion 17 keeps `.github/` and
`ops/` out, which the fence already excludes.

**No acceptance check.** Every path the work touches is inside
`service-repo`, so no path is provably disjoint from the fence and the
disjointness rule ([the state model](../process/state-model.md), The
disjointness rule) admits none. The same answer P2-N289's specification
gave.

**Tools: unnamed**, so the project default fills all three points.

**Next: `execute`.** The node has no work children, so it carries no
`questions`.

**Estimate: 240 minutes**, up from the plan's 180. The store and its
threading through ten read routes, the version route, the header line, the
request-scope line and seventeen criteria's tests are more than the plan's
figure allowed for; §3 alone is work the plan did not count.

## Criteria

1. A named constant in `src/planRegister/defaultFetcher.ts`, beside
   `LOW_ALLOWANCE_SHARE` and stated in that module, gives the share of the
   allowance below which the view answers from its last reading: a
   quarter, above `LOW_ALLOWANCE_SHARE`'s tenth, read through
   `isGithubAllowanceLow(...)`. Tests cover a reading just above the
   threshold and one just below.
2. Below the threshold a live page makes no GitHub call at all: the
   resolved ref, the SHA, and every file text the page reads — 
   `orchestration/state.json`, `orchestration/orchestrator.json` and both
   journal months — come from the kept reading, including the settings
   read that bypasses `ShaPathCache` today (spec §1). A test asserts an
   empty read log and no ref resolution for such a page.
3. Below the threshold a live page makes no GitHub call for the
   pull-request check state: the header's check summary (`checksOf`) and a
   node page's pull-request panel (`pullRequestPanelInfo`) both come from
   the kept reading. Tests cover both.
4. A page answered from the kept reading shows the reading's age in the
   header, beside the allowance line, with the time it was taken marked
   for a test as `data-github-calls-left` is. A test asserts the age on
   the page.
5. At or above the threshold nothing changes: the same calls in the same
   order and no age line. A test asserts the call log and the absent line
   above the threshold.
6. Where the reading is kept is stated in the module: the router's own
   closure in `registerViewRoutes`, beside `ShaPathCache` and
   `versionCache`, keyed by project, holding its own copies of the texts
   so a `ShaPathCache` eviction cannot empty it. The module states that
   its lifetime is the warm container's because `src/lambda.ts` builds the
   app once at module load. The pull request adds no AWS resource.
7. Below the threshold with no kept reading, the page reads as it does
   today and the reading is kept for the next request. A test covers a
   cold container below the threshold.
8. A kept reading answers a page however old it is, with its age shown. A
   test covers a reading older than an hour answering below the threshold.
9. Every page answered from a live read replaces the kept reading whole —
   ref, SHA, time, texts, check summary and pull-request details together
   — so it is never older than the last live page and never names a SHA
   whose content it does not hold. A test covers the replacement.
10. The version poll never writes to the kept reading: only a full live
    page read does. A test asserts the reading is unchanged by a poll.
11. Below the threshold `/view/<owner>/<repo>/version` answers the kept
    reading's SHA with no GitHub call, so a page answered from the reading
    does not replace itself every `POLL_MS` against a newer live SHA
    (`applySha`, spec §3). Its marker read is unchanged. A test covers the
    answered SHA and the absent call.
12. A write the view makes still reads the live state and is never
    answered or decided from a kept reading. A test covers an action below
    the threshold making its own read.
13. A page asked for at an explicit `ref` is unchanged by this node: it
    answers from the SHA-keyed cache or reads as today, never from the
    kept reading. A test covers a page at a named ref below the threshold.
14. `LOW_ALLOWANCE_SHARE` and the three checks that sit on it are
    unchanged, and so is `HELD_STATE` and its store. A test asserts the
    checks' own threshold still reads the tenth.
15. A view request answered from the kept reading says so on its own
    `github-calls` line (`src/model/requestScope.ts`), so the two kinds of
    request can be told apart in the log without reading the page.
16. The calls one live index page and one live node page cost are
    recorded, above the threshold and below, over at least ten requests of
    each, by the method of spec §5, and recorded in the pull request
    whichever way the numbers fall (RU-019), with the method named.
17. The pull request adds no AWS resource, no `ops/` document and no
    `.github/` workflow, and changes no file the orchestration service
    writes (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
    `docs/backlog.md`).
18. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.

## Asks

1. **The page freezes below the threshold.** §3 has the version poll
   answer from the kept reading too, so the page does not reload itself
   every three seconds. The consequence is that below a quarter of the
   allowance an open page stops noticing new commits until the allowance
   recovers, showing its age instead. Options: keep §3 as specified, the
   frozen page with its age line; or leave the poll live, accept the
   reload loop, and have the page keep announcing a commit it will not
   show. Default: keep §3 as specified. Parked — it stops no step, only
   this node's own merge.

## Terms introduced

No terms introduced. "The kept reading" is the plan's own term, awaiting
ratification under D756's sibling ask on the plan.

## References

The plan of this node and its ask (D756, parked, on the sequencing against
P2-N195); P2-N289 (the call counter, the families, the `github-calls`
line, and D737 which struck its criterion 11 to make this node), D721;
P2-N179 (the rate-limit tracker, the conditional-GET ETags and the tenth);
P2-N021 and the specification of P2-N003 (one commit per page, the
SHA-keyed cache); P2-N025 (the version marker and the poll); P2-N087 (a
pull request's detail); P2-N080 (the header's check line and the merge
watch); P6-N011 (the focus measurement on a live page); D609 and D555 (the
`service-repo` fence); D204, RU-008, RU-019. The service's source at
`8b85e0b`.
