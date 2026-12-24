# The errors page listing every killed request the log holds (P2-N315)

Status: planned (T1324, 2026-12-24). Child of [diagnosis of a service
error from its own log](p2-n262-service-errors.md), added at the
owner's instruction on 2026-12-24, carrying D767's answer ("Leave it to
its own node once this change is proven"). Reader: the session that
specifies and executes this node, and the owner at its gate. Read from
the service's source at `e9c51ed`, the commit deployed when the owner
looked at the page. The sibling that proved the same fix for
`service_ops_read` is [log reads that return what the log holds
(P2-N308)](p2-n308-log-reads.md) and [its
specification](../specs/p2-n308-log-reads.md); §3 of that page is the
walk this node reuses, and its §8's caps bound this read too.

## The gap

On 2026-12-23 the owner opened the production errors page twice. Both
times its "Requests killed at their limit (last 24 hours)" section
read zero. `service_ops_read` (subject `log`, pattern `timeouts`,
window `24h`), read against the same log group minutes later, answered
one: request `eb6df333-20fd-408b-99de-931848b47c45`, 29,000 ms, 630 of
1,024 MB, at 2026-12-23T10:00:17Z.

The page and the tool read the same log group with the same filter
pattern over the same window and disagreed, because the page's read is
the shape P2-N308 retired for the tool. `readKilledRequests`
(`src/model/killedRequests.ts`) sends one `FilterLogEvents` call over
24 hours and reads `page.events`, discarding `page.nextToken` — the
comment says so in as many words. `FilterLogEvents` searches a window
from its oldest end and bounds its own search per call, so a call may
answer no events and still answer a token. Nothing in the page tells
"the log holds no killed request" from "the search never reached the
matches", and the page prints the first as a count of zero.

Two further stops are read as zero the same way. A spent budget and an
abort answer `ok: false` with `out-of-budget`, discarding whatever was
already found; and the events cap is applied as one call's `limit`, so
a window holding more than it answers says nothing about the rest.

## 1. What this node changes

Three things, in the service repository only:

1. **The walk is shared.** P2-N308's window walk moves out of
   `src/model/opsRead.ts` into a module both readers import, and
   `readKilledRequests` reads through it.
2. **The page's answer says whether it is complete.** An incomplete
   read (D769) is answered as the events found plus the part of the
   window searched and why the walk stopped, never as `ok: false` and
   never as zero.
3. **The page says so.** The killed-requests section states that the
   list is incomplete, what part of the last 24 hours was read, and
   why the read stopped.

The read's budget, its window, its filter pattern and its caps are
unchanged (§4).

## 2. The shared walk

`walkWindow` is private to `src/model/opsRead.ts` today, and
`opsRead.ts` imports `LogEventsClient` and `RawLogEvent` from
`killedRequests.ts`: a plain export would make the import cycle run the
other way. The walk and the seam it drives therefore move together
into one module of their own — `src/model/logWindowWalk.ts` is the
recommended name — holding `RawLogEvent`, `LogEventsPage`,
`LogEventsClient`, the walk's own outcome type and `walkWindow`.
`killedRequests.ts` re-exports the three seam types it names today, so
`cloudWatchLogEventsClient.ts`, `killedRequestsDefault.ts`,
`src/view/routes.ts` and the three test files keep the imports they
already write. The new module imports no AWS SDK, so the view's own
reachability rule (`test/viewSource.test.ts`, V6 and V17) still holds
for everything `src/view/` reaches.

Two numbers differ between the two readers and become arguments of the
walk rather than constants inside it: the milliseconds the whole answer
may spend on AWS calls — 10,000 for `service_ops_read`, 3,000 for the
page (D766) — and the requested event limit. The slice length
(one hour), the per-slice event cap (200) and the margin
(`CHECK_TIME_MARGIN_MS`) stay one value, shared.

Nothing about the walk's behaviour changes: slices newest first, each
paged by `nextToken` until the slice has no more, one
`AbortController` armed once as the only clock, events already found
always answered (P2-N308's specification §3).

One consequence is worth stating: the page's read becomes at least
twenty-four `FilterLogEvents` calls where it made one, against the
same log group ARN and inside the same 3,000 ms. The existing fake
clients answer every call the same way, which `buildEntries`' dedupe
by request identifier absorbs — a fixture's shape, not an assertion
(P2-N308's specification §8).

## 3. The page's own answer

`KilledRequestsResult`'s `ok: true` arm gains the three fields the
tool's own answer carries: `complete`, and when it is false
`searched` (`from`, `to`) and `stoppedBecause`
(`out-of-budget` or `limit-reached`).

`out-of-budget` leaves the failure arm, exactly as it left
`LogReadFailure` for the tool (P2-N308's specification §2): the
reasons a reader can do nothing about stay `no-permission` and
`refused`, and a budget that runs out — before the first call or in
the middle of the window — is an incomplete read with whatever it
found. This is the one existing expectation the change forces
(§5, criterion 5): `test/viewErrors.test.ts`'s "says out of budget,
and still renders, when there is no time left" drives
`getRemainingTimeMs: () => 0` and asserts the unreadable note and the
words "ran out of its own time budget". The same case becomes an
incomplete list, asserted against the answer §3 gives it.

The entries' order changes with the walk, from oldest first to newest
first, because the walk answers newest first and `buildEntries` keeps
insertion order. That matches the error list above it on the same
page, which `newestFirst` already sorts.

`renderErrorsPage`'s killed-requests section then reads:

- **Complete, no entries.** "0 killed requests" stands as it does
  today: the log holds none in the window, which is the point of the
  node.
- **Incomplete.** A note of its own, marked
  `data-killed-requests-incomplete` for the test, naming the part of
  the last 24 hours the read covered and why it stopped, and saying
  there may be more. The count of what was found is never presented
  as the count of what the window holds, and an incomplete read with
  no entries never prints a count of zero.
- **Unreadable.** `no-permission` and `refused` keep today's note
  (`data-killed-requests-unreadable`).

## 4. What does not change

- **No IAM statement is added or widened.** Paging and slicing are
  more `logs:FilterLogEvents` calls against the same log group ARN the
  execution role already holds (D657, the parent's plan §3).
- **The budget stays 3,000 ms** for the page's render, as D766 chose
  it. Ask A puts the consequence to the owner rather than changing the
  number here.
- **The window stays 24 hours**, the filter pattern stays
  `TIMEOUTS_FILTER_PATTERN`, and the events cap stays 200.
- **`service_ops_read` behaves exactly as it does today.** Its budget,
  its answer and its tests are unchanged; only where the walk's source
  sits changes.
- **The devops page stays wrong.** `.claude/agents/devops.md` in the
  service repository carries two inaccuracies, raised in three
  verification rounds and open as D793 on P2-N303 — one of them that
  the errors page lists every error line. It is this repository's
  sibling, not this node's work; D793 carries it.

## 5. Criteria

The node's own field carries them; this list is the reading of the
note's five.

1. `readKilledRequests` walks its window in one-hour slices, newest
   first, paging each slice by `nextToken`, through the same code
   `service_ops_read`'s `log` read walks it with — one implementation,
   imported by both, with no import cycle and no AWS SDK import added
   to anything `src/view/` reaches (`test/viewSource.test.ts` stays
   green).
2. A test drives a client answering an empty first page carrying a
   `nextToken`, then a page holding a killed request's `REPORT` line,
   and asserts that request appears in the rendered errors page's
   killed-requests list. A second test asserts the slices are called
   newest first.
3. A read the budget cuts short, and a read the events cap cuts short,
   are each shown on the page as an incomplete list — the part of the
   window read, why it stopped, and the events already found — and
   never as a count of zero. A test covers each, and a third asserts
   that a complete read with no events still says zero.
4. After the change is live, `service_ops_read` (subject `log`,
   pattern `timeouts`, window `24h`) is read against the deployment
   and its answer recorded with the time it was read, whichever way
   the number falls (RU-019). The page's own list over the same window
   is recorded beside it when it can be read; when it cannot, the
   reason is stated (D774: no session holds the view token) and ask B
   carries the look. The two answers either name the same killed
   requests or the difference is recorded and reported.
5. No assertion in an existing test is removed or weakened. The one
   expectation this behaviour forces is
   `test/viewErrors.test.ts`'s out-of-budget case, which becomes an
   incomplete list in place of the unreadable note; any other
   expectation the change forces is named in the pull request the same
   way. The service's checks pass: build, tests, typecheck, lint,
   format, `sam validate --lint` and the route check.
6. The pull request touches nothing outside the node's fence and no
   file the orchestration service writes (`orchestration/`,
   `docs/plan.md`, `docs/plan-register.md`, `docs/backlog.md`).

## 6. For the specify step

Settled by [the node's specification](../specs/p2-n315-errors-page-killed-requests.md)
(T1325, 2026-12-24), which fixes the module, the walk's arguments, the
answer's fields, the section's three states and every existing expectation
the change forces.

- **Fence:** `service-repo`, the root fence already in the registry
  (D609). Every path this node touches — `src/model/`, `src/view/`,
  `test/` — is inside it, and nothing here widens it.
- **Next:** `execute`. The node has no work children.
- **Acceptance check:** none recommended. The node's oracle is the
  service's own test suite, which runs inside the fence, and §5's
  disjointness rule admits no path of it as an acceptance check.
- **Estimate:** 150 minutes for the execute step, against P2-N308's
  240 for the larger change this one reuses.

## 7. Asks

Both are parked: each default carries the execute step, and the owner
answers before the node completes.

- **A. The page's budget.** D766 kept 3,000 ms for the errors page's
  render. Twenty-four slices at roughly 100 ms a call is about 2.4 s
  (P2-N308's specification §7), so a 24-hour page read will sometimes
  stop short and say so. (a) Keep 3,000 ms, the page naming an
  incomplete list when it happens. (b) Raise the page's read to
  10,000 ms, as `service_ops_read` has. (c) Keep 3,000 ms and narrow
  the page's section to the last 6 hours, its heading saying so.
  Default: (a) — it keeps D766's own answer, the covered part is the
  newest, and a later decision can raise the number.
- **B. The live look at the page.** Criterion 4's page half needs a
  rendered page, and the view is token-gated (D774, D778). (a) The
  owner opens the production errors page once the change is live and
  reports the count and the request identifiers; the execute session
  records `service_ops_read`'s own read of the same window beside it.
  (b) The owner gives the execute session a view-token credential for
  the preview deployment, so it reads the page itself. (c) Accept the
  page's read path proven by test alone, recording that no live
  comparison was made. Default: (a) — it is what D774 already settled
  for the same page, and it holds no credential anywhere new.

## 8. Terms introduced

None. The two terms this plan leans on, **an incomplete read** and **a
window slice**, were introduced by P2-N308's plan §10 and ratified by
D769 (2026-12-17).

## 9. References

[The parent's plan](p2-n262-service-errors.md) and [its
specification](../specs/p2-n262-service-errors.md), §6, §7 and §8;
[P2-N308's plan](p2-n308-log-reads.md) and [its
specification](../specs/p2-n308-log-reads.md), §2, §3, §7 and §9;
D609 (the `service-repo` fence), D657, D766, D767, D769, D773, D774,
D792 and D793 (both open on P2-N303); RU-019. The service's source at
`e9c51ed`:
`src/model/{killedRequests,opsRead,cloudWatchLogEventsClient,killedRequestsDefault,checkBudget,platformLog}.ts`,
`src/view/{routes,errorsPage}.ts`,
`test/{killedRequests,viewErrors,opsRead,viewSource}.test.ts`.
