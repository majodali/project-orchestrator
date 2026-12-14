# Log reads that return what the log holds — specification (P2-N308)

Status: specified (T1274, 2026-12-14). The plan is
[the node's plan](../plans/p2-n308-log-reads.md); this page takes it to the
depth its criteria 2 to 6 and 8 need — the answer's own fields, the walk that
fills them, the parse, and the sixth pattern's shaped line. Reader: the
session that executes this node, and the reviewer at its gate. Read from the
service's source at `8b85e0b`, the commit deployed when the four reads of the
plan's §"The gap" were made, and this repository at `5a17b85`. The parent's
[specification](p2-n262-service-errors.md) fixes the subjects (§7), the caps
(§8) and the allowlist of shapes (§9) this page works inside.

## 1. What this page settles

The plan fixes the cause of each failed read, the window walked newest slice
first, an answer that says whether it is complete, the embedded envelope and
the `github-calls` pattern. It leaves five things to this page:

1. **The answer's own fields**, by name and type (§2).
2. **The walk**: slice boundaries, the page size, how the budget is spent and
   what each stop does to `complete` (§3).
3. **The `request` subject's window**, and the refusal it adds (§4).
4. **The parse**, as a table of admitted events and the keys each keeps (§5).
5. **The `github-calls` shaped line**, with the arithmetic that puts it inside
   §8's 200-character cap (§6).

It also names the tests to add and the one existing expectation this forces
(§8), what does not change (§9), and three findings (§10).

## 2. The answer, exactly

`LogReadOk` — the answer of both `log` and `request` — carries these fields.
`moreAvailable` and `cutForAnswerCap` keep today's meaning and today's names.

| Field | Type | Meaning |
|---|---|---|
| `ok` | `true` | |
| `events` | `{ts, text}[]` | the shaped events, newest first for `log`, oldest first for `request` |
| `complete` | `boolean` | every slice of the window was read to exhaustion |
| `searched` | `{from, to}`, ISO-8601, only when `complete` is false | the part of the window the walk covered |
| `stoppedBecause` | `"out-of-budget"` or `"limit-reached"`, only when `complete` is false | why it stopped |
| `moreAvailable` | `boolean` | more matched than the answer carries, from the events cap or the answer's character cap |
| `cutForAnswerCap` | `number` | whole events dropped to stay under the 40,000-character cap |

`LogReadFailure` narrows to `no-permission` and `refused`: the two a reader
can do nothing about. **A spent budget is no longer a failure.** An answer
with `complete: true` and no events means the log holds nothing matching in
that window, and that sentence is the node.

`complete` is about the **search's coverage of the window**, not about the
answer's trimming: the two character caps cut events from an answer whose
search covered the whole window, and say so through `moreAvailable` and
`cutForAnswerCap`, leaving `complete` true.

## 3. The walk

`SLICE_MS` is 3,600,000. With `endTime = now()` and
`windowStart = endTime - windowMs`, the window is cut into
`ceil(windowMs / SLICE_MS)` slices, slice `k` covering
`[max(windowStart, endTime - (k+1)·SLICE_MS), endTime - k·SLICE_MS)`, and the
walk consumes them in `k` order: newest first. A `1h` window is one slice
whose bounds are exactly today's single call's, so today's assertion on
`startTime` and `endTime` still holds (§8).

**The page size** of one `FilterLogEvents` call is `min(limit + 1, 201)` for
`log` and 201 for `request` — computed once from the requested limit, not
narrowed as events accumulate, so a `log` read of the default limit still
asks for 51 as it does today.

**Inside one slice**, the read pages by `nextToken` until the answer carries
none. An empty page carrying a `nextToken` continues the slice: that is the
defect of the plan's §1, and criterion 4's own test. A slice stops early when
its own collected events pass 200 (the events cap) or the budget is spent.

**The budget** is `min(3000, remainingBudgetMs(getRemainingTimeMs,
CHECK_TIME_MARGIN_MS))`, as today, spent by the whole answer's calls together
(D766's default). One `AbortController`, armed once with a timer at that many
milliseconds, is the only clock: the walk checks `signal.aborted` before each
call, and an `AbortError` from a call in flight stops the walk. No injected
elapsed clock is added, so a test drives exhaustion by rejecting with an
`AbortError` on the second slice. A budget of zero or less stops before any
call is made and answers the same way, costing nothing.

**What each stop does.** The walk keeps `coveredFrom`, starting at `endTime`.
A slice whose paging ended with no `nextToken` and no cut sets
`coveredFrom` to that slice's start. Any other stop leaves it where it was.
`complete` is `coveredFrom === windowStart`; `searched` is
`{from: coveredFrom, to: endTime}`. A stop for the budget is
`out-of-budget`; a stop for the requested limit or a slice's own 200 is
`limit-reached`. **The events already collected are always answered**, even
when none were (criterion 3).

**The order.** `FilterLogEvents` answers a page ascending, so each slice's
collected events are reversed and appended; slices arrive newest first, so
the sequence is newest first across the whole window and inside every slice
read to exhaustion. Appending stops at the requested limit, taking the newest
of the slice that overflows it. `request` reverses the finished sequence once
more, to answer oldest first as §7 of the parent's specification says.

**The seam.** `LogEventsClient.filterLogEvents`
(`src/model/killedRequests.ts`) takes an optional `nextToken` and answers
`{ events, nextToken? }` in place of a bare array;
`CloudWatchLogEventsClient` passes the token through and returns
`res.nextToken`. `readKilledRequests` reads `.events` and ignores the token,
its single call unchanged (D767's default). The fake clients in
`test/killedRequests.test.ts` and `test/opsRead.test.ts` change shape with the
seam: a fixture's shape, not an assertion (§8).

## 4. The `request` subject's window

`request` takes an optional `window` of `1h`, `6h` or `24h`, default `24h`,
and walks it exactly as `log` does. The window check moves ahead of the
subject branch for `log` and `request`, with today's message unchanged, so a
`window` outside the three is refused by name for both. `stack` keeps today's
behaviour: `window` there is accepted and unused, as the comment in
`validateOpsReadArgs` records. This narrows what a caller may ask for and
widens nothing.

A killed request's own lines are its `write-step` and `service-error` lines
and the platform's `START`, `END`, `REPORT` and `Task timed out` lines: all
of them carry the identifier as text, which is what the quoted filter term
matches, and all of them reach the answer through §5's parse.

## 5. The parse

`tryParseEnvelope` finds the service's object **inside** the message rather
than requiring the message to be one. In order, it parses: the whole message;
failing that, the span from the first `{` to the last `}`; and, when what it
parsed is an object whose own `event` is not admitted and whose `message` is
a string, that string, by the same two attempts. One unwrap, never a second.
A `service-error` line never reaches the unwrap, because its own `event` is
admitted and answers first.

The same one unwrap serves the platform parse: when no envelope is found and
the outer message parses to an object whose `message` is a string,
`parsePlatformLine` is tried on that string before the outer message. A
`REPORT` line wrapped in the runtime's own record is a `REPORT` line.

**The admitted events and their keys.** The allowlist of shapes keeps its two
shapes; its first shape's `event` names and keys become a table.

| `event` | Keys kept |
|---|---|
| `write-step`, `service-error` | the twelve the parent's §2 names, as today |
| `github-calls` | `place`, `notBilled`, and each of the ten families whose count is not zero |

Every other key is dropped, every surviving value is masked, and a line whose
object matches no admitted event and no platform line is still answered
`withheld (unrecognised shape)`.

## 6. The `github-calls` line

A sixth named pattern, `github-calls`, selecting `{ $.event = "github-calls" }`.
Its shaped line carries `place`, `notBilled` and the non-zero families in
`GITHUB_CALL_FAMILIES` order, and **not** `requestId`, `project` or `event`:
`event` is the pattern, `project` is the deployment's own, and `requestId`
costs the 50 characters that put the line over the cap. A session that wants
one request's calls reads that request with the `request` subject, whose
answer carries its `github-calls` line beside its `write-step` lines.

The arithmetic, against §8's 200-character cap, which keeps its number:

- `place` `/mcp/:owner/:repo`, where every write's calls are counted, with all
  ten families at three digits and `notBilled`: **191 characters**.
- The view's longest route,
  `/view/:owner/:repo/showcase/:taskId/:token/:path{.+}` (52 characters), with
  the four families a view request makes — `ref`, `stateRead`, `journalRead`,
  `otherRead` — and `notBilled`: **140 characters**.

A line that ever did run past 200 is cut with `…` as any other event is; the
cap is not raised for it. That is what P2-N289's specification §5 needs of
the log for its criteria 2, 3, 12 and 20; the `check:*` write-step lines its
criterion 20 reads are already selected by the `writes` pattern.

## 7. The caps

§8's five caps keep their numbers: 200 events, 200 characters an event,
40,000 in an answer, 3,000 ms, 24 hours back. The milliseconds cap now bounds
one answer's calls together rather than its one call, and an answer that
reaches it is incomplete, not failed (§2). Twenty-four slices at roughly
100 ms a call is about 2.4 s, so a `24h` read lands near that cap: it will
sometimes answer `complete: false`, and because slices are consumed newest
first the part it covers is the part a diagnosis wants. D766 holds whether
3,000 ms stays.

## 8. The tests, and the one expectation this forces

Added to `test/opsRead.test.ts`: an empty page carrying a `nextToken`
continues the slice; the slices are called newest first; a client rejecting
with an `AbortError` on the second slice answers the first slice's events with
`complete: false` and `stoppedBecause: "out-of-budget"`; a window read to
exhaustion answers `complete: true` with no `searched`; the requested limit
cut answers `limit-reached`; `request` answers a killed request's `write-step`
and `service-error` lines and refuses a window outside the three; the three
message shapes parse to the same envelope, and a bare object with an
unadmitted `event` is still withheld; a wrapped `REPORT` line parses; a
`github-calls` line answers `place`, `notBilled` and its non-zero families
only, inside 200 characters.

**The one expectation this forces** is `test/opsRead.test.ts`'s "answers
out-of-budget when the AWS call does not finish in time": a budget stop is no
longer `ok: false`. It becomes an answer with `ok: true`, no events,
`complete: false` and `stoppedBecause: "out-of-budget"` — the same case, the
same client, asserted against §2's answer. No assertion is removed, and the
fake clients that change shape with §3's seam keep every assertion they make.

## 9. What does not change

- **No IAM statement is added or widened.** Paging and slicing are more
  `logs:FilterLogEvents` calls against the same log group ARN the execution
  role already holds (D657, the parent's plan §3).
- **No new subject, and no query from the caller.** `log`, `request`, `stack`
  stand; every pattern and window is still one the tool names.
- **The errors page is left alone.** `readKilledRequests` keeps its single
  call (D767's default), and `readStackInfo` is untouched.
- **The devops page goes stale.** `.claude/agents/devops.md` in this
  repository lists five patterns and gives `request` no window. It is outside
  this node's fence, so this node cannot correct it; §10's third finding
  carries it.

## 10. Three findings

**The plan's §5 and §6 differ on the allowlist.** §5 says the allowlist
"gains no new shape and no new key"; §6 admits `github-calls` with its own
keys. Both are true of what they describe — the parse path gains nothing, the
pattern does — and §5 of this page is the exact amendment: one admitted
`event` name, whose keys are counters and a route pattern, nothing a reader
could not already read on a `write-step` line.

**A `24h` read will sometimes be incomplete.** §7's arithmetic is the
consequence of D766's default, not an argument against it: the answer says so,
and the covered part is the newest. Worth the owner's eye when D766 is
answered.

**The devops page's pattern list.** The page a diagnosis session reads names
the five patterns and no window for `request`. This node cannot touch it
(§9); it is raised on the project's improvement list at this close, with
P2-N308 as its place, rather than spending an owner decision on a
documentation edit.

## 11. Terms introduced

None. The plan's three — an incomplete read, a window slice, the embedded
envelope — are D769's, and this page uses them as the plan defines them.

## 12. References

[The node's plan](../plans/p2-n308-log-reads.md); the parent's
[plan](../plans/p2-n262-service-errors.md) and
[specification](p2-n262-service-errors.md), §2, §6, §7, §8, §9 and §12;
[P2-N289's specification](p2-n289-github-calls-per-write.md), §5; D656, D657,
D658, D659, D674, D675, D766 to D769; RU-019. The service at `8b85e0b`:
`src/model/opsRead.ts`, `src/model/cloudWatchLogEventsClient.ts`,
`src/model/killedRequests.ts`, `src/model/platformLog.ts`,
`src/model/requestScope.ts`, `src/model/writeLog.ts`,
`src/model/checkBudget.ts`, `src/model/awsErrorKind.ts`, `src/opsReadTools.ts`,
`test/opsRead.test.ts`, `test/opsReadTool.test.ts`,
`test/killedRequests.test.ts`.
