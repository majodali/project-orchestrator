# Log reads that return what the log holds (P2-N308)

Status: specified (T1274, 2026-12-14), taken to depth in [the node's
specification](../specs/p2-n308-log-reads.md); planned by T1271 the same
day. Child of [diagnosis of a service error
from its own log](p2-n262-service-errors.md), added at the owner's
instruction on 2026-12-14, after four of `service_ops_read`'s named reads
answered the attached assistant with nothing the log holds. Reader: the
session that executes this node, and the owner at its gate. Read from the
service's source at `8b85e0b`, the commit deployed when the four reads were
made; the parent's [specification](../specs/p2-n262-service-errors.md) fixes
the subjects (§7), the caps (§8) and the allowlist of shapes (§9) this node
works inside.

## The gap

Four reads, made on 2026-12-14 against the deployed service, answered
something other than what the log holds (the node's note):

1. `log`, `timeouts`, window `24h`, limit 200 answered no events at 22:06
   UTC. The same read over `1h` answered thirteen at 22:30.
2. `request` answered no events for four request identifiers
   (`19f04b51-…`, `a392f227-…`, `a87e399e-…`, `8fdea6dd-…`), each named by a
   timeout report minutes earlier.
3. `log`, `reports`, window `1h`, limit 5 answered `ok: false`, reason
   `out-of-budget`.
4. `log`, `errors`, window `1h` answered fifteen events, every text
   `withheld (unrecognised shape)`.

A read that answers nothing is worse than a read that refuses: the first
three were read as "the log holds nothing", and the log held the lines.

## 1. The cause of the first three, read in the source

`CloudWatchLogEventsClient.filterLogEvents`
(`src/model/cloudWatchLogEventsClient.ts`) sends one `FilterLogEventsCommand`
and answers `res.events ?? []`. `res.nextToken` is discarded. `readLogEvents`
and `readRequestEvents` (`src/model/opsRead.ts`) take that one answer as the
whole window's matches.

`FilterLogEvents` answers events in ascending time order, searches the window
from its start, and bounds its own search per call: a call may answer no
events and still answer a `nextToken`. Nothing in the service reads that
token, and nothing in the answer tells "no match in this window" from "the
search never reached the end of this window". `moreAvailable` is computed
from `fetched.length > limit` and the answer-character cut alone, so it is
`false` in exactly the case that matters.

That one defect accounts for three of the four:

- **(1)** The 24-hour read's one call searched from the oldest end of the
  window and answered an empty page; the 1-hour read's one call reached the
  matches. Both answered `ok: true`, and the first answered `events: []`,
  `moreAvailable: false`.
- **(2)** `readRequestEvents` fixes the window at `WINDOWS_MS["24h"]` and
  takes no narrowing from the caller, so every `request` read meets the same
  condition — which is why four different identifiers all answered nothing.
- **(3)** The one call outran `AWS_CALL_CAP_MS` (3,000 ms, or the request's
  remaining time less `CHECK_TIME_MARGIN_MS`); the `AbortController` fired,
  `classify` read `isAbort` and answered `out-of-budget`. No slice is
  retried, no narrower window is tried, and the events already found are
  thrown away with the failure.

## 2. The cause of the fourth, and what is not yet known

`shapeLogEvent` answers `WITHHELD_UNRECOGNISED_SHAPE` only when
`tryParseEnvelope` and `parsePlatformLine` both answer `null`.
`tryParseEnvelope` calls `JSON.parse(message)` on the **whole** message. The
service writes its lines with `console.log(JSON.stringify({ event: … }))`
(`src/model/writeLog.ts`, `src/model/requestScope.ts`) on `nodejs22.x`
(`template.yaml`, `Runtime:`) with no `LoggingConfig` declared, so what the
CloudWatch message holds around that object is the runtime's own choice, not
the service's.

Two readings fit, and the source settles neither:

- **A prefix.** The runtime prefixes each console line with its timestamp,
  the request identifier and the level, so the message is not JSON and
  `JSON.parse` throws.
- **A structured record.** The runtime wraps the line in its own JSON object
  with the service's text under `message`, so the parse succeeds and `event`
  is absent at the top level.

Each sits awkwardly with the fifteen events having matched
`{ $.event = "service-error" }`, which asks `event` of the message's own top
level. **The execute step reads one raw matched message before it changes the
parser** and quotes it in the pull request (criterion 1); §4's fix holds
under either reading and under a bare object, so it does not wait on that
reading.

## 3. The window walked backwards

A `log` read consumes its window **newest slice first**. The window is cut
into one-hour slices (`6h` into six, `24h` into twenty-four; `1h` is one
slice). Each slice is read with `FilterLogEvents` and paged by its own
`nextToken` until the slice is exhausted, the `limit` is met, or the answer's
time budget runs out. Events arrive ascending inside a slice and slices are
consumed newest first, so the specification §7's "newest first" holds across
the whole window and not only when every match fits one call — the
degradation `readLogEvents`' own comment admits today.

`request` narrows the same way and gains an optional `window` of `1h`, `6h`
or `24h`, defaulting to `24h`, so a session that knows roughly when a request
ran reads one slice instead of a day. A `window` outside the three is
refused, as it already is for `log`. This narrows what the caller may ask
for; it widens nothing.

## 4. An answer that says whether it is complete

Every `log` and `request` answer carries `complete`. When it is `false`, the
answer carries the part of the window the search actually covered and why it
stopped — `out-of-budget` or `limit-reached`. An answer with `complete: true`
and no events means the log holds nothing matching in that window, and that
is the whole point of the node.

Events already found are answered even when the search stopped early:
`ok: false` is kept for `no-permission` and `refused`, the two the reader can
do nothing about, and a spent budget becomes an incomplete answer rather than
an empty failure. Read (3) above would answer its five `REPORT` lines and
`complete: false`.

## 5. The service's own lines parse again

`tryParseEnvelope` finds the object inside the message rather than requiring
the message to be one: it parses the whole message, and failing that the
span from the first `{` to the last `}`; when what it parses is the runtime's
own record (a `message` holding a string) it parses that string the same way.
Whichever path answers, the object is kept only when its `event` is one of
the admitted names, and only the envelope's own keys survive. The allowlist
of shapes (specification §9) gains no new shape and no new key: an
unrecognised line is still answered `withheld (unrecognised shape)`, and
every surviving value still goes through `maskSecrets`.

## 6. The github-calls lines

A sixth named pattern, `github-calls`, selecting `{ $.event = "github-calls" }`,
and `github-calls` admitted to `ENVELOPE_EVENTS` with its own keys — the ten
families `GITHUB_CALL_FAMILIES` names and `notBilled` — so a session can read
a window's calls grouped by `place`. That is what P2-N289's specification §5
asks of the log for its criteria 2, 3, 12 and 20; its `check:*` write-step
lines the existing `writes` pattern already selects.

A `github-calls` line carrying every counter would run past §8's
200-character event cap and be truncated mid-object, which would make it
untabulable. The shaped line therefore keeps only the **non-zero** families
beside `notBilled`, `requestId`, `project` and `place`. The cap keeps its
number.

## 7. What does not change

- **No IAM statement is added or widened.** Paging a window and slicing it
  are more `logs:FilterLogEvents` calls against the same log group ARN the
  execution role already holds (the parent's plan §3 table). No new action,
  no new resource, nothing account-wide, no write (D657).
- **No new subject, and no query from the caller.** The subjects stay `log`,
  `request` and `stack`; every pattern and window is still one the tool
  names (specification §7).
- **§8's caps keep their numbers.** 200 events, 200 characters an event,
  40,000 in an answer, 3,000 ms, 24 hours back. The milliseconds cap bounds
  one answer's AWS calls **together**, which is the plain reading of "on AWS
  calls"; an answer that reaches it is incomplete, not failed. Ask A puts
  that reading to the owner.
- **The errors page is left alone.** `readKilledRequests`
  (`src/model/killedRequests.ts`) has the same single-call defect, and ask B
  puts it to the owner rather than widening this node by default.

## 8. Criteria

The node's own field carries them; this list is the reading of the note's
seven.

1. The cause of each of the four reads is named in the pull request, against
   the service's source at `8b85e0b`: the three §1 explains, and the fourth
   with the raw message of one matched `service-error` line quoted as the log
   holds it, read before the parser is changed.
2. A `log` or `request` answer says whether its search covered its whole
   window: `complete`, and when false the part of the window searched and why
   it stopped. `complete: true` with no events means the log holds nothing
   matching. Tests cover both.
3. Events already found are answered when the search stops early, never
   discarded; `ok: false` stays for `no-permission` and `refused` alone. A
   test drives a budget that runs out mid-window and asserts the events
   survive with `complete: false`.
4. A `log` read consumes its window newest slice first and pages each slice
   by `nextToken`. A test drives a client answering an empty page with a
   `nextToken` and asserts the read continues; another asserts the slice
   order.
5. `request` answers a killed request's own lines, its `write-step` and
   `service-error` lines included, and takes an optional `window` of `1h`,
   `6h` or `24h`, default `24h`, refusing any other by name. Tests cover the
   step lines and the refusal.
6. The service's own JSON lines are shaped from the object inside the
   message, whatever the runtime puts around it, kept only when `event` is an
   admitted name and only for the envelope's own keys. Tests drive the shape
   the deployed log holds, a bare object and the runtime's own record; an
   unrecognised line is still `withheld (unrecognised shape)`.
7. The `errors` read shows the service's own error lines. What stays withheld
   is listed in the pull request with why, so nothing is withheld without a
   stated reason.
8. A sixth named pattern, `github-calls`, answers a window's lines with their
   `place`, their non-zero families and `notBilled`, inside §8's
   200-character cap without raising it; the pull request shows one window's
   lines grouped by `place`, so P2-N289's specification §5 method can be
   followed.
9. Each of the four reads is made again after the change — against the
   preprod Function URL while the pull request is open, or the deployed
   service once it is live — and recorded with its answer quoted, whichever
   way it falls (RU-019).
10. No IAM statement is added or widened, no new subject, pattern source,
    resource name or write is admitted, and §8's caps keep their numbers. The
    pull request states this and names for the owner any change it turns out
    to need.
11. No assertion in an existing test is removed or weakened; an expectation
    this behaviour forces may be updated, each named in the pull request. The
    service's checks pass: build, tests, typecheck, lint, format,
    `sam validate --lint` and the route check. The pull request changes no
    file the orchestration service writes (`orchestration/`, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md`) and nothing outside the
    node's fence.

## 9. Asks

Each is parked: its default carries the execute step, and the owner answers
before the node completes.

- **A. The budget for one diagnosis read.** §8 caps AWS calls at 3,000 ms.
  (a) Keep 3,000 ms, read as the total for one answer's calls, and answer
  `complete: false` when it runs out. (b) Raise the tool's own cap to
  10,000 ms, the gateway's 29 s leaving the room. (c) Keep 3,000 ms for the
  errors page and allow 10,000 ms for `service_ops_read` alone. Default: (a).
- **B. The errors page's own read.** `readKilledRequests` has the same
  single-call defect. (a) Leave it to its own node once this change is
  proven. (b) Give it the same window walk here. Default: (a).
- **C. One raw log line.** §2's two readings are settled by one raw message
  from the CloudWatch console, which the tool withholds today. (a) The owner
  pastes one `service-error` line. (b) The fix tolerates all three shapes and
  the pull request names which the deployed log holds, read back once it is
  live. Default: (b).
- **D. Terms.** Ratify or strike the three §10 introduces. Default: ratify
  all three.

## 10. Terms introduced

**An incomplete read** — an answer whose search did not cover its whole
window, saying so in the answer. **A window slice** — the sub-window one set
of `FilterLogEvents` calls covers, consumed newest first. **The embedded
envelope** — the service's own JSON object found inside a log message rather
than assumed to be the whole of it. Ask D holds all three.

## 11. References

[The parent's plan](p2-n262-service-errors.md) and [its
specification](../specs/p2-n262-service-errors.md), §2, §7, §8, §9 and §12;
[P2-N289's plan](p2-n289-github-calls-per-write.md) and [its
specification](../specs/p2-n289-github-calls-per-write.md), §5; P2-N266,
P2-N267, P2-N268; D544 as D656 amends it, D657, D658, D659, D674, D675;
RU-019. The service's source at `8b85e0b`:
`src/model/{opsRead,cloudWatchLogEventsClient,killedRequests,platformLog,writeLog,requestScope,checkBudget,awsErrorKind}.ts`,
`src/opsReadTools.ts`, `src/httpApp.ts`, `template.yaml`.
