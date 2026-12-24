# The errors page listing every killed request the log holds — specification (P2-N315)

Status: specified (T1325, 2026-12-24). The plan is [the node's
plan](../plans/p2-n315-errors-page-killed-requests.md); this page takes it to
the depth its criteria 1 to 3 and 5 need — the module the walk moves into, the
two numbers that become its arguments, the page read's own answer, the three
states the section renders, and every existing expectation the change forces.
Reader: the session that executes this node, and the reviewer at its gate.
Read from the service's source at `e9c51ed`, the commit deployed when the
owner looked at the page, and this repository at `5a70dd3`. [P2-N308's
specification](p2-n308-log-reads.md) §2, §3 and §7 fixes the walk this page
reuses; the parent's [specification](p2-n262-service-errors.md) §6 and §8
fixes the section and the caps it works inside.

## 1. What this page settles

The plan fixes the cause (one `FilterLogEvents` call whose `nextToken` is
discarded), the shared walk, an answer that says whether it is complete, and
a section that names an incomplete list rather than printing zero. It leaves
five things to this page:

1. **The module**, by name, exports and import direction (§2).
2. **The walk's arguments**: which two numbers become arguments and how the
   call sites read after the move (§3).
3. **The page read's answer**, by field and type, and the failure arm it
   narrows to (§4).
4. **The section's three states**, with the marker and the words of each (§5).
5. **The tests to add and the five existing expectations this forces** (§6).

It also names what does not change (§7) and two findings (§8).

## 2. The module

`src/model/logWindowWalk.ts`, new, holds the walk and the seam it drives:

| Export | What it is today |
|---|---|
| `RawLogEvent`, `LogEventsPage`, `LogEventsClient` | `src/model/killedRequests.ts`, moved |
| `WalkOutcome`, `walkWindow` | `src/model/opsRead.ts`, private, moved |
| `SLICE_MS` (3,600,000), `EVENTS_CAP` (200) | declared in both files, now one each |

It imports `isAbort` and `isAccessDenied` from `./awsErrorKind.js` and
`CHECK_TIME_MARGIN_MS`, `remainingBudgetMs` from `./checkBudget.js`, and **no
AWS SDK**, so everything `src/view/` reaches stays inside V6 and V17
(`test/viewSource.test.ts`). That test's closure follows `export … from` as
well as `import … from`, so the re-export below pulls the new module into the
closure, where it passes on its own imports.

The move is what breaks the cycle. `opsRead.ts` imports `LogEventsClient` and
`RawLogEvent` from `killedRequests.ts` today; a plain export of `walkWindow`
from `opsRead.ts` would make `killedRequests.ts` import back. With both halves
in `logWindowWalk.ts`, each reader imports downward and neither imports the
other.

`killedRequests.ts` re-exports the three seam types —
`export type { RawLogEvent, LogEventsPage, LogEventsClient } from
"./logWindowWalk.js";` — so the five files that name them keep the import they
write today: `cloudWatchLogEventsClient.ts`, `killedRequestsDefault.ts`,
`src/view/routes.ts`, `test/killedRequests.test.ts`, `test/viewErrors.test.ts`,
`test/opsRead.test.ts` and `test/opsReadTool.test.ts`. `opsRead.ts` imports
them from `logWindowWalk.js` directly, its own `EVENTS_CAP` and `SLICE_MS`
declarations deleted in favour of the module's.

## 3. The walk's arguments

Two numbers differ between the two readers and become arguments; the slice
length, the per-slice cap and the margin stay one value, shared:

| | `service_ops_read` | the errors page |
|---|---|---|
| budget cap, ms | 10,000 (D766) | 3,000 (D766, unchanged) |
| `limit` | the requested limit, clamped to 200 | 200 (`EVENTS_CAP`) |
| page size | `min(limit + 1, 201)` | 201 |

`walkWindow` today takes eight positional parameters; a ninth is where a
mistake would live unseen, so it takes one options object instead:

```ts
export interface WalkRequest {
  readonly client: LogEventsClient;
  readonly logGroupName: string;
  readonly filterPattern: string;
  readonly windowMs: number;
  readonly limit: number;
  readonly pageSize: number;
  readonly budgetCapMs: number;
  readonly now: () => number;
  readonly getRemainingTimeMs: () => number;
}
```

Its body is unchanged but for `AWS_CALL_CAP_MS` becoming `budgetCapMs` and the
fields being read off the object: slices newest first, each paged by
`nextToken` until it has no more, one `AbortController` armed once as the only
clock, events already found always answered, `coveredFrom` advanced only by a
slice read to exhaustion (P2-N308's specification §3). `readLogEvents` and
`readRequestEvents` pass `budgetCapMs: 10_000`, so `service_ops_read`'s
behaviour is identical to today's, which `test/opsRead.test.ts` proves
unchanged.

`readKilledRequests` keeps its signature — client, log group, `now`,
`getRemainingTimeMs` — and its body becomes one `walkWindow` call with
`filterPattern: TIMEOUTS_FILTER_PATTERN`, `windowMs: WINDOW_MS`,
`limit: EVENTS_CAP`, `pageSize: EVENTS_CAP + 1`, `budgetCapMs: 3000`, then
`buildEntries(walk.events)` and §4's answer. Its own `AbortController`,
`timer` and `budgetMs` go with the walk; its `catch` keeps the
`isAccessDenied` branch and drops the `isAbort` one, which no call can now
reach: the walk answers a spent budget rather than throwing it.

## 4. The page read's answer

`KilledRequestsResult`'s `ok: true` arm carries the three fields the tool's
own answer carries, with the same names and meanings (P2-N308's specification
§2):

| Field | Type | Meaning |
|---|---|---|
| `ok` | `true` | |
| `entries` | `KilledRequestEntry[]`, newest first | one per request identifier, as today |
| `complete` | `boolean`, always present | every slice of the 24 hours was read to exhaustion |
| `searched` | `{from, to}` ISO-8601, only when `complete` is false | the part of the window the walk covered |
| `stoppedBecause` | `"out-of-budget"` or `"limit-reached"`, only when `complete` is false | why it stopped |

**The failure arm narrows to `no-permission` and `refused`.** A spent budget
— before the first call or in the middle of the window — is an incomplete read
carrying whatever it found, not a failure, exactly as it stopped being one for
the tool. `KILLED_REQUESTS_REASON_TEXT` (`src/view/errorsPage.ts`) loses its
`out-of-budget` key and its `Record` key type narrows with the arm.

`EVENTS_CAP` is both the page read's `limit` and the walk's per-slice cap, so
a window holding more than 200 matching events stops the walk with
`stoppedBecause: "limit-reached"` (§8's first finding). The entries' order
changes from oldest first to newest first, because the walk answers newest
first and `buildEntries` keeps insertion order; that matches the error list
above it, which `newestFirst` already sorts, and no existing assertion reads
the order.

## 5. The section's three states

`killedRequestsSection` (`src/view/errorsPage.ts`) renders exactly one of:

- **Unreadable** (`ok: false`). Today's note, marked
  `data-killed-requests-unreadable`, over the two reasons that remain.
- **Complete** (`ok: true`, `complete: true`). Today's section, unchanged:
  the heading "Requests killed at their limit (last 24 hours)", the sentence
  "N killed request(s).", and the list under `data-killed-requests` when
  there are entries. **A complete read with no entries still says "0 killed
  requests."** — that the log holds none in the window is the sentence this
  node exists to make true.
- **Incomplete** (`ok: true`, `complete: false`). The heading, then a note of
  its own marked `data-killed-requests-incomplete`, then the entries found
  under `data-killed-requests` when there are any, introduced by "N killed
  request(s) in the part read." **The bare "N killed requests." sentence is
  never rendered for an incomplete read**, so an incomplete read with no
  entries never shows a count of zero.

The note's words, from `searched` and `stoppedBecause`:

- `searched.from === searched.to` (nothing was read): "This list is
  incomplete: the page had no time left to read any of the last 24 hours."
- otherwise: "This list is incomplete: the last 24 hours were read back to
  `searched.from` only, because " plus "the page ran out of its own time
  budget" (`out-of-budget`) or "the read reached its cap of 200 events"
  (`limit-reached`), then ". There may be more before that time."

`searched.from` is rendered as the entries' times already are, and escaped as
every other value on the page is.

## 6. The tests, and the five expectations this forces

**Added to `test/killedRequests.test.ts`** (criteria 1 to 3): an empty first
page carrying a `nextToken`, then a page holding a `REPORT` line, yields that
request (the defect itself); the slices are called newest first, the first
over `[now - 1h, now)` and the twenty-fourth starting at `now - 24h`; a client
rejecting with an `AbortError` on the second slice answers the first slice's
entries with `complete: false` and `stoppedBecause: "out-of-budget"`; a slice
answering 201 events answers `stoppedBecause: "limit-reached"`; a window read
to exhaustion answers `complete: true` with no `searched`.

**Added to `test/viewErrors.test.ts`** (criteria 2 and 3): a client answering
an empty first page with a `nextToken` then a page holding a `REPORT` line
renders that request under `data-killed-requests`; a read the budget cuts
short renders `data-killed-requests-incomplete` naming the part read, and no
"0 killed requests."; a read the events cap cuts short renders the same note
naming the cap. The existing "shows no killed requests, and no unreadable
note, when none are found" gains one assertion — no
`data-killed-requests-incomplete` — which is criterion 3's third case.

**The five expectations this forces**, each a behaviour the plan already
chose, named here as criterion 5 requires:

1. `test/killedRequests.test.ts`, "answers out-of-budget when the request has
   no time left to even start": `{ok: false, reason: "out-of-budget"}` becomes
   an answer with `ok: true`, no entries, `complete: false`, `stoppedBecause:
   "out-of-budget"` and a `searched` whose `from` and `to` are both `now`.
2. The same file, "answers out-of-budget when the AWS call does not finish in
   time": the same answer, from the same client and the same 1 ms budget.
3. The same file, "filters the function's own log group with the timeouts
   pattern, over the last 24 hours": the first call's `startTime` is
   `now - 1h`, not `now - 24h`, and its `limit` is 201, not 200. The window
   assertion moves to the slices — the first call's bounds and the last
   call's `startTime` — so what it proves is kept, not dropped.
4. The same file, "skips an event whose message matches none of the four
   platform shapes": its `toEqual({ok: true, entries: []})` gains
   `complete: true`.
5. `test/viewErrors.test.ts`, "says out of budget, and still renders, when
   there is no time left": `data-killed-requests-unreadable` and "ran out of
   its own time budget" become `data-killed-requests-incomplete` and §5's
   nothing-was-read wording. Its client, which throws if called, is still
   never called: a budget of zero or less stops before the first call.

No assertion is removed or weakened, and the fake clients that answer every
call the same way stay as they are: twenty-four identical slices dedupe by
request identifier in `buildEntries` to the one entry each test asserts (a
fixture's shape, not an assertion — P2-N308's specification §8).

## 7. What does not change

- **No IAM statement is added or widened.** Paging and slicing are more
  `logs:FilterLogEvents` calls against the same log group ARN the execution
  role already holds (D657, the parent's plan §3).
- **The budget stays 3,000 ms**, the window 24 hours, the filter pattern
  `TIMEOUTS_FILTER_PATTERN` and the events cap 200. D796 holds whether the
  budget rises.
- **`service_ops_read` behaves exactly as today** (§3), and `readStackInfo`,
  `shapeLogEvent`, `parsePlatformLine`, `buildEntries` and
  `KilledRequestEntry` are untouched.
- **No new route, no new view option, no change to `src/view/routes.ts`**
  beyond what the narrowed failure arm type-checks.

## 8. Two findings

**The per-slice cap and the requested limit are one stop while `limit` is at
most 200.** `walkWindow` breaks a slice's paging when its own collected events
pass `EVENTS_CAP`, and sets `coveredFrom` to that slice's start unless the
append was truncated — so a caller passing a `limit` above 200 could be told a
slice was covered when its paging stopped early. No caller can: `log` clamps
the requested limit to 200 at validation, `request` passes 200, and this
node's read passes 200, which makes `truncated` fire whenever the cap break
does. The invariant a future caller must keep is `limit <= EVENTS_CAP`; it is
worth a comment on `WalkRequest.limit` in the same commit, and no code change.

**The devops page stays wrong.** `.claude/agents/devops.md` in the service
repository says the errors page lists every error line; D793, open on P2-N303,
carries it. It is inside this node's fence but outside its work: correcting it
here would put a change no criterion covers in this pull request.

## 9. Terms introduced

None. **An incomplete read** and **a window slice** are P2-N308's, ratified by
D769 (2026-12-17), and this page uses them as that plan defines them.

## 10. References

[The node's plan](../plans/p2-n315-errors-page-killed-requests.md);
[P2-N308's plan](../plans/p2-n308-log-reads.md) and
[specification](p2-n308-log-reads.md), §2, §3, §7 and §8; the parent's
[plan](../plans/p2-n262-service-errors.md) and
[specification](p2-n262-service-errors.md), §6 and §8; D609 (the
`service-repo` fence), D657, D766, D767, D769, D774, D793, D796, D797;
RU-019. The service at `e9c51ed`:
`src/model/{killedRequests,opsRead,cloudWatchLogEventsClient,killedRequestsDefault,checkBudget,awsErrorKind,platformLog}.ts`,
`src/view/{routes,errorsPage}.ts`,
`test/{killedRequests,viewErrors,opsRead,opsReadTool,viewSource}.test.ts`.
