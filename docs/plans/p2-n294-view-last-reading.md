# UI answering from its last reading when GitHub calls run low (P2-N294)

Status: specified (T1256, 2026-12-14; planned by T1252 the same day).
The node's criteria are now [the
specification](../specs/p2-n294-view-last-reading.md)'s eighteen, which
supersede the fifteen below: the specification keeps all fifteen and adds
three the source named — the settings read that bypasses the view's only
cache, the version poll that would reload the page every three seconds
against a newer SHA, and the reading's vessel (the router's closure, not a
module singleton). Child of [Operations on AWS from
source control, with guardrails](p2-n223-aws-operations.md), added at the
owner's instruction on 2026-12-14 (D721, which moved criterion 11 of
[P2-N289](p2-n289-github-calls-per-write.md) to a node of its own). The
work is in majodali/project-orchestrator-service; this plan lives here,
as every service node's does. Reader: the session that executes this
node, and the owner at its gate.

Read from the service's source at `main`, `8b85e0b`
(`src/view/{commitRead,stateRead,routes,html}.ts`,
`src/planRegister/{githubRateLimit,defaultFetcher,commitChecks,pullRequestDetails,registerFetcher}.ts`,
`src/model/requestScope.ts`, `src/httpApp.ts`, `src/heldState/*`). The
deployed commit is `ed9fbcf` and this repository's pin `b90ee16`; the
cuts of P2-N289 are in `main` and the figures below are read in the
source, not measured.

## The gap

The App's allowance is 5,000 calls an hour, and on 2026-12-08 it reached
zero: every write was refused until the hour reset, which stops fired
sessions (P2-N289, its node's note). P2-N289 cut what a write and a
checks run cost and put a floor under the checks — below
`LOW_ALLOWANCE_SHARE`, 10% (`src/planRegister/defaultFetcher.ts`), the
fire check, the triager check and the backlog drain are skipped. The
view has no such floor. Every page it renders still makes its own calls,
and a page open on the live ref renders again at every new commit,
because every cache the view has is keyed by the commit's own SHA. So
the owner's page competes with the writes for the last of the allowance,
which is the one thing the owner cannot see on the page that tells them
the allowance is low.

## What exists today, read in the source

- **A page resolves one commit and reads every file at it.**
  `readPageFiles` (`src/view/commitRead.ts`) calls `resolveRef` once,
  then reads each path at that SHA through `ShaPathCache`, keyed by SHA
  and path only and holding 32 entries. The comment is explicit: "no
  entry is keyed by a ref, so the cache never answers what the current
  state is". That is the design of P2-N021 and it is why a new commit
  costs a fresh set of calls.
- **What one live page costs, by family.** `resolveRef`'s
  `commits/{ref}` answer is billed on every new commit (its body changes
  each time); `orchestration/state.json` at the SHA is one call since
  P2-N289's criterion 4; the two journal months the merge-watch line
  needs are two more (`readJournalTextOf`); the header's check summary
  is one (`checksOf`, `src/planRegister/commitChecks.ts`, which caches
  finished results by SHA); and a node page's pull-request panel is two
  per pull request (`pullRequestDetails.describe`: the pull request and
  its check runs).
- **The allowance is already read, shown and used.**
  `GithubRateLimitTracker` keeps the last `x-ratelimit-*` reading
  (`src/planRegister/githubRateLimit.ts`); `isGithubAllowanceLow(share)`
  answers from it with no call of its own, false until a first reading
  exists; and the page header already prints "GitHub calls left"
  (`src/view/html.ts`, `pageHeader`, P2-N289 criterion 14).
- **A view request is already counted and logged.** `src/httpApp.ts`'s
  one middleware runs every request in a scope and logs one
  `github-calls` line per request, `/mcp` and `/view` alike, with the
  matched route as its `place` (`src/model/requestScope.ts`). The
  before-and-after of this node needs no new instrument.
- **The held state is not this.** `HELD_STATE` runs at `mirror`
  (`src/heldState/settings.ts`): the store is written beside the git
  commit and answers nothing. P2-N195 turns it `on`; it is verifying and
  its merge is the owner's. It would hold `orchestration/state.json`,
  never a pull request's check runs, so the half of this node that is
  the check state needs a reading of its own whatever P2-N195 does. Ask
  1 below carries the sequencing.

## The design

### 1. The threshold: a quarter of the allowance

A named constant beside `LOW_ALLOWANCE_SHARE`, at 0.25, read through the
tracker the same way (`isGithubAllowanceLow(0.25)` needs no new
mechanism). The view steps back at a quarter, the after-commit checks at
a tenth, so the order is the one P2-N179 criterion 3 already states: the
view's reads go first and the writes keep the floor.

### 2. Where the reading is kept

In the warm container's memory, one module singleton beside the
rate-limit tracker, the installation-token cache and `ShaPathCache` —
the same lifetime and the same declared assumption, "nothing this
service depends on surviving a cold start". It holds, per project, the
last reading a page was answered from live: the resolved ref, the SHA,
the time it was taken, the file texts already in hand, the header's
check summary, and each pull request's detail by ref. No AWS resource is
added, so the operations boundary of P2-N223 stands and the note's
"no new AWS resource unless the owner agrees" needs no agreement.

The cost of that choice, stated plainly: a cold container has no
reading, and the view runs on the same function as the MCP endpoint, so
a reading is kept only as long as that container is warm. §5 says what a
page does without one.

### 3. What the page shows

The header already carries the allowance line. A page answered from the
kept reading adds one line beside it, naming the time the reading was
taken and its age, marked for a test the way `data-github-calls-left`
is. The page says nothing extra above the threshold.

### 4. A write is never answered from a reading

Only the reads that render a page are answered from the kept reading.
Every action the view takes is a write, and a write reads the live
state: `checkState` runs at the store against the state as it is, and a
write decided from a stale reading would be wrong in a way no age line
excuses. The actions are untouched by this node.

### 5. No reading yet, and a reading of any age

Below the threshold with no reading kept, the page reads as it does
today and keeps the result: a cold container shows the plan rather than
an empty page, and the second request costs nothing. A kept reading is
answered from however old it is, and never discarded for age: the
allowance resets hourly, so the reading can be about an hour stale at
worst, and discarding it would mean calling GitHub at exactly the moment
there are no calls to spare. The age is on the page, which is what the
owner asked for.

### 6. A page at a named ref

A page asked for at an explicit `ref` is a page about that commit, not
about now. Below the threshold it answers from the SHA-keyed cache when
the content is there and otherwise reads as it does today. The kept
reading answers the live page only.

### 7. What this node does not touch

No new AWS resource, no `ops/` document, no `.github/` workflow, no
change to `HELD_STATE` or its store, and no change to the files the
orchestration service writes. The `LOW_ALLOWANCE_SHARE` floor and the
checks that sit on it are P2-N289's and stay as they are.

## Criteria

1. A named constant, read in the module and stated in this plan, gives
   the share of the allowance below which the view answers from its last
   reading: a quarter, above `LOW_ALLOWANCE_SHARE`'s tenth. Tests cover
   a reading just above the threshold and one just below.
2. Below the threshold a live page makes no GitHub call for the plan:
   the resolved ref, the SHA and the state text come from the kept
   reading. A test asserts no fetch for such a page.
3. Below the threshold a live page makes no GitHub call for the
   pull-request check state: the header's check summary and a node
   page's pull-request panel both come from the kept reading. Tests
   cover both.
4. A page answered from the kept reading shows the reading's age in the
   header, beside the allowance line, with the time it was taken marked
   for a test as `data-github-calls-left` is. A test asserts the age on
   the page.
5. At or above the threshold nothing changes: the same calls in the same
   order and no age line. A test asserts the call count and the absent
   line above the threshold.
6. Where the reading is kept is stated in the module: the warm
   container's memory, one singleton beside the rate-limit tracker, per
   project. The pull request adds no AWS resource.
7. Below the threshold with no kept reading, the page reads as it does
   today and the reading is kept for the next request. A test covers a
   cold container below the threshold.
8. A kept reading answers a page however old it is, with its age shown.
   A test covers a reading older than an hour answering below the
   threshold.
9. Every page answered from a live read replaces the kept reading, so it
   is never older than the last live page. A test covers the
   replacement.
10. A write the view makes still reads the live state and is never
    answered or decided from a kept reading. A test covers an action
    below the threshold making its own read.
11. A page asked for at an explicit `ref` is unchanged by this node: it
    answers from the SHA-keyed cache or reads as today, never from the
    kept reading. A test covers a page at a named ref below the
    threshold.
12. A view request answered from the kept reading says so on its own
    `github-calls` line (`src/model/requestScope.ts`), so the two kinds
    of request can be told apart in the log without reading the page.
13. The calls one live index page and one live node page cost are
    recorded, above the threshold and below, over at least ten requests
    of each, measured with P2-N289's own counter (its criterion 1's
    `github-calls` line, `place` the view's own route) and recorded in
    the pull request whichever way the numbers fall (RU-019), with the
    method named.
14. The pull request adds no AWS resource, no `ops/` document and no
    `.github/` workflow, and changes no file the orchestration service
    writes (`orchestration/`, `docs/plan.md`, `docs/plan-register.md`,
    `docs/backlog.md`).
15. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The service's own checks pass: build, tests,
    typecheck, lint, format, `sam validate --lint` and the route check.

## Asks

1. **Sequencing against P2-N195.** P2-N195, "Cutover: reads answered
   from the held state", is verifying and its merge is the owner's. With
   `HELD_STATE=on` the plan half of this node could read the held state
   instead of a reading kept in memory. Options: build the in-memory
   reading now, independent of that cutover, because the pull-request
   check state needs a reading of its own either way and the held state
   never holds check runs; or hold this node until P2-N195 is done and
   build the plan half on the held state. Default, and what the plan
   above assumes: build it now. Parked — it stops no step, only this
   node's own merge.

## Terms introduced

**The kept reading**: the last reading a live page was answered from —
the resolved ref, the SHA, the time, the file texts, the header's check
summary and each pull request's detail — held in the warm container's
memory per project. The asks request its ratification or striking.

## References

P2-N289 (the calls per write measured and cut; its criterion 11, struck
by D737, is this node), D721 (criterion 11 becomes a follow-up node),
D737; P2-N179 (the rate-limit tracker, the conditional-GET cache and the
10% floor, and criterion 3 — the view's background reads are skipped
first); P2-N021 and the specification of P2-N003 (one commit per page,
the SHA-keyed cache); P2-N266 (the request scope and its `place`);
P2-N087 (a pull request's detail read through the App); P2-N080 (the
merge watch and the header's check line); P2-N195, P2-N190 and
`src/heldState/settings.ts` (the held state's three readings);
P2-N223 (the operations boundary this node stays inside); D148, D204,
RU-008, RU-019. The service's source at `8b85e0b`.
