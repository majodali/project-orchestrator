# Diagnosis of a service error from its own log — specification (P2-N262)

Status: specified (T1095, 2026-12-08). The plan is
[the node's plan](../plans/p2-n262-service-errors.md); this page takes it to
the depth its criteria 8 and 9 defer here — the read-only tool's fixed set,
its caps — and settles the one log-line shape both kinds of line share.
Reader: the session that breaks this node down, and the session that executes
each child. Read from the service's source at `bcd2f27` (its `main`, the
merge of its pull request #216) and this repository at `b647d1f`.

## 1. What this page settles

The plan fixes the outcome, the three places an error lands, the children and
what is read from AWS. It leaves four things to the specification, and this
page is where they are:

1. **One envelope** for the error line and for P2-N258's write-step line, so
   the plan's "one query selects both" (§1.1) is true of a real shape (§2).
2. **The fixed set** of subjects, patterns and windows the read-only tool
   takes, criterion 8's "fixed set the specification names" (§7).
3. **The caps** in lines, characters and milliseconds, criterion 9's "caps
   named in the specification" (§8).
4. **What is never shown**, by an allowlist of shapes and a masking table,
   criterion 9's four crafted cases (§9).

It also names each child's fence (§11) and records three findings about the
plan's reading of the source (§12).

## 2. The log line: one envelope, two events

Every line the service writes about itself is one JSON object on one line,
written with `console.log`, carrying these keys and no others:

| Key | On which | Value |
|---|---|---|
| `event` | both | `write-step` or `service-error` |
| `requestId` | both | the Lambda context's `awsRequestId`, or `null` outside Lambda |
| `project` | both | `owner/repo` of the project the request named, or `null` |
| `place` | both | the tool's name, or the route's path pattern (`/view/:owner/:repo/errors`), or `null` |
| `step` | both | `read`, `commit`, a post-commit check's name, or the catch site's name |
| `ms` | both | whole milliseconds the step took |
| `sha`, `node`, `task` | both, optional | identifiers already public in the state file |
| `deferred` | write-step, optional | the step ran out of its own budget |
| `class` | service-error | the error's constructor name, or `Error` |
| `message` | service-error | the error's message, cut at 500 characters |

`src/model/writeLog.ts` on P2-N258's branch
(`t1049-p2-n258-bound-post-commit`) writes
`{"event":"write-step","step","ms",…}` and no `requestId`, `project` or
`place`. E1 adds those three to that same module and uses it for both events:
one module, one envelope, one query. Adding keys weakens no assertion
P2-N258's tests make on the keys they already name (criterion 15).

`message` is the error's own message and nothing else: never a request body,
never a header, never file text, never `process.env`, which holds
`MCP_AUTH_TOKEN`, `GITHUB_APP_PRIVATE_KEY` and `VIEW_TOKEN` (`template.yaml`).
A test asserts the builder drops every key not in the table above, so a
caller cannot widen a line by passing more.

## 3. Where the identifier comes from

`src/lambda.ts` wraps the app with `hono/aws-lambda`'s `handle()`, so the
Lambda context reaches the routes but not `src/model/store.ts`, where most of
the swallowed failures are. E1 adds a request scope to the same module as the
log helper: `setRequestScope({ requestId, project })` called once per request
by the app, cleared when it answers, and read by the helper. A module-level
value is enough, a Lambda container serving one request at a time;
`AsyncLocalStorage` is permitted and changes nothing else here. Outside Lambda
the scope is empty and the keys are `null`, which every existing test already
satisfies.

## 4. The journal line

One `service-error` line per service error, appended with
`store.appendJournalLine(message, buildLine)` — which commits
`orchestration/journal/<YYYY-MM>.jsonl` alone and leaves
`orchestration/state.json` and its three renderings untouched. The line is
the §2 envelope with `ts` added, the time in RFC 3339, matching the journal's
other lines (`src/fire/run.ts`'s `fire-no-session`, for one).

The append is best-effort: its own failure writes one error line with
`step: "journal-append"` and is never raised, so the caller's answer is
unchanged. On the unhandled-error path (`recordUnhandledError`,
`src/httpApp.ts`) the error line and the journal line are written **before**
the improvement entry, whose own failure changes neither the answer nor the
record.

## 5. The errors page

`GET /view/<owner>/<repo>/errors`, built like the improvements page
(`src/view/routes.ts`, `/view/:owner/:repo/improvements`), behind the same
`cookieGuard` that covers every `/view` route but sign-in, and refused
without the cookie. Its rows come from the journal's `service-error` lines,
read with the view's existing `readJournalTextOf`, which reads the current
and previous month; newest first; each row showing the time, the place as a
link to the node or task where one is named, the class, the message and the
request identifier. An unreadable journal leaves the page rendering and
saying so, in the shape the view already uses for a journal it cannot read.
The landing page carries the count of the last 24 hours, linking here.

## 6. The request killed at its limit

A request killed at 29 seconds (`Timeout: 29`, `template.yaml`) writes no line
of its own, so the page reads the function's own log group for it as it
renders: `logs:FilterLogEvents` on `AWS_LAMBDA_LOG_GROUP_NAME` over the last
24 hours, for the `timeouts` pattern of §7's table. Each match is listed as
an error naming the request identifier, the duration, the memory used and the
log stream. The read is bounded by `remainingBudgetMs(getRemainingTimeMs,
CHECK_TIME_MARGIN_MS)` — `src/model/checkBudget.ts`, the same 5,000 ms margin
a write's post-commit checks leave — so a slow read degrades the page, never
the request. Absent the permission, refused the read, or out of budget, the
page says which of the three and still renders.

## 7. The read-only tool

**`service_ops_read`**, named for the `*_read` tools beside it (`plan_read`,
`run_read`, `measures_read`), answers for the deployment's own project only,
writes nothing, and takes exactly these arguments:

| `subject` | Other arguments | Answers |
|---|---|---|
| `log` | `pattern` (required, from the table below), `window` (`1h`, `6h`, `24h`; default `24h`), `limit` (default 50) | the newest matching log events, newest first |
| `request` | `requestId` (required) | every event for that one request, oldest first |
| `stack` | none | §10's stack, function and alias facts |

The patterns, by name, each a CloudWatch Logs filter pattern the tool holds
and the caller never writes:

| `pattern` | Filter | For |
|---|---|---|
| `timeouts` | `?"Status: timeout" ?"Task timed out"` | a request killed at its limit |
| `errors` | `{ $.event = "service-error" }` | the service's own errors |
| `writes` | `{ $.event = "write-step" }` | a write's steps |
| `slow-writes` | `{ $.event = "write-step" && $.ms > 5000 }` | a step that ran long |
| `reports` | `?"REPORT RequestId"` | every request's duration and memory |

No argument names a resource: the log group is
`AWS_LAMBDA_LOG_GROUP_NAME`, the function `AWS_LAMBDA_FUNCTION_NAME`, the
stack a new `STACK_NAME` environment variable set to `!Ref AWS::StackName`
(none is configured today). `requestId` is the one value a caller supplies,
and it is matched against
`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$` before it
is used, so it cannot carry filter syntax; ask 1 puts admitting it to the
owner.

**It refuses**, naming what was asked and the set it was not in: a `subject`
outside the three; `pattern` absent, unknown, or given with `stack` or
`request`; `window` outside the three; `requestId` absent or not matching the
pattern above; `requestId` given with `log` or `stack`; and any argument the
schema does not name. A test covers each of those seven refusals.

## 8. The caps

| Cap | Value | On exceeding |
|---|---|---|
| events in one answer | 200 (`limit` clamped) | the answer says how many were cut |
| characters per event | 200 | cut, with `…` |
| characters in the answer | 40,000 | cut at an event boundary, saying how many were dropped |
| milliseconds on AWS calls | 3,000, or the request's own `remainingBudgetMs` less `CHECK_TIME_MARGIN_MS`, whichever is smaller | the answer holds what arrived and says it was cut short |
| how far back | 24 hours | no window reaches further |

A test covers each cap. The same five caps bound §6's read on the errors
page, so one diagnosis cannot exhaust a request's budget.

## 9. What is never shown

**The allowlist of shapes.** An event reaches an answer or the page only when
it is one of:

1. the service's own JSON line, whose `event` is `write-step` or
   `service-error`: only the §2 keys are kept, every other key dropped;
2. a platform line beginning `START`, `END`, `REPORT` or `Task timed out`:
   only the request identifier, duration, billed duration, memory size, max
   memory used, status and log stream are parsed out of it.

Anything else is answered as its timestamp and `withheld (unrecognised
shape)`. Nothing the service did not itself shape is ever shown verbatim, so
a stray `console.log` of a secret, a token or file content cannot reach a
reader through this path.

**The masking table**, applied to every value that survives the allowlist:

| What | Rule |
|---|---|
| the account number | every run of exactly 12 digits → `<account>`, in ARNs and log stream names too |
| a GitHub token | `gh[pousr]_[A-Za-z0-9]{16,}`, `github_pat_[A-Za-z0-9_]{20,}` → `<token>` |
| an authorization value | `(?i)\b(authorization|bearer)\b\s*[:=]?\s*\S+` → the word and `<token>` |
| a JWT | three base64url runs separated by dots, the first beginning `eyJ` → `<token>` |

Criterion 9's crafted batch holds one line of each of the four kinds — a
secret value, a token, file content, the account number — and the test shows
each withheld by the allowlist or masked by the table.

## 10. The permissions, exactly

The execution role gains these statements in `template.yaml` and no others,
each scoped to the service's own resource, each cited to IAM's actions table
in the pull request that adds it:

| Action | Resource | Child |
|---|---|---|
| `logs:FilterLogEvents` | the function's own log group ARN | E2 |
| `cloudformation:DescribeStacks`, `cloudformation:DescribeStackEvents` | the service's own stack ARN | E3 |
| `lambda:GetFunctionConfiguration`, `lambda:GetAlias` | the function and its `live` and `preprod` aliases | E3 |

`stack` answers from them: the stack's status, status reason and last update
time; the last ten events whose status ends `_FAILED`, each with its time,
logical id, status and reason; the function's runtime, memory size, timeout,
code sha and last update status; and the version each alias points at.
Nothing account-wide, no data-plane read, no write anywhere. The log group
stays undeclared, for the reason the plan gives (§4 there).

## 11. The children, their fences and their order

The plan's four children stand as written. Each writes to one repository and
takes one fence:

| Child | Repository | Fence | `after` |
|---|---|---|---|
| E1 — every service error in the log and on an errors page | service | `service-repo` | P2-N258 |
| E2 — the request killed at its limit, on the errors page | service | `service-repo` | E1 |
| E3 — a read-only tool that answers from the service's log and stack | service | `service-repo` | E2 |
| E4 — the devops agent's page, and the risk and vocabulary entries | this one | `p2-n262-devops-page` | E3 |

`service-repo` is the root fence D609 approved (`src/`, `test/`, `docs/`,
`scripts/`, `template.yaml`, `README.md`, `package.json`,
`package-lock.json`), which covers every path E1 to E3 touch and leaves
`ops/` and `.github/` outside — as §12's first finding says, no `ops/` change
is needed. `p2-n262-devops-page` is a derived fence off `orchestrator-repo`,
for the break down step to add with `fence_add`, selecting `docs/`,
`.claude/agents/`, `plugin/agents/` and `package.json`: E4 writes a role page
and the generated copy `sync_agents.ts` makes of it, which
`p2-n223-process-pages` does not admit.

Each child carries no acceptance check: an oracle for a log line's shape is
its own test, and the break down step may add one per child where it finds a
command worth running.

## 12. Three findings

**The plan's eleven call sites are 42.** Criterion 1 names "the eleven
`console.error` calls", from `src/model/store.ts` ×3, `src/heldState/mirror.ts`
×3, `src/view/routes.ts` ×4 and `src/httpApp.ts` ×1, read at `de247c2`. At
`bcd2f27` the production paths hold 42: `src/stateTools.ts` ×22,
`src/view/routes.ts` ×6, `src/model/store.ts` ×3, `src/heldState/mirror.ts`
×3, `src/fire/run.ts` ×3, `src/httpApp.ts` ×2, `src/webhook/route.ts` ×1,
`src/toolRun/afterMergeDispatch.ts` ×1 and `src/lambda.ts` ×1, counting
neither `src/view/preview/` (the browser checks), nor `src/model/cli.ts`, nor
`src/localServer.ts`, none of which runs in a request. Criterion 1 is
restated to the real count; its own words, "each one left, with why", stay the
escape for a site an implementer judges better left.

**P2-N258's shape carries no identifier.** Criterion 2 calls the error line
"P2-N258 criterion 7's shape", but that shape, in
`src/model/writeLog.ts` on `t1049-p2-n258-bound-post-commit`, is
`{event, step, ms, sha?, node?, task?}`: no request identifier, no project,
no place. §2 is the envelope that makes criterion 2's list true of both
events, and E1 extends that module rather than writing a second one.

**The service repository has a root fence now.** The plan's last paragraph
reasons from D555, which left the service repository without one. D609 has
since added `service-repo`, so E1 to E3 take it and no fence question is
left open there.

## 13. Terms introduced

- **the log envelope** — the single set of keys in §2 that both the
  write-step line and the error line carry, so one query selects both.
- **the allowlist of shapes** — the rule in §9 that only the service's own
  JSON lines and the platform's own `START`, `END`, `REPORT` and
  `Task timed out` lines are ever shown, anything else withheld.
- **the request scope** — the per-request identifier and project, set once by
  the app and read by the log helper (§3).

## 14. References

[The node's plan](../plans/p2-n262-service-errors.md); [the parent's
plan](../plans/p2-n223-aws-operations.md) and [its
specification](p2-n223-aws-operations.md); P2-N258 (criteria 6 and 7, and its
branch `t1049-p2-n258-bound-post-commit`); P5-N111 and P5-N113; D148, D204,
D544 as D656 amends it, D555, D609, D648, D656 to D659; RU-016, RU-019. The
service at `bcd2f27`: `template.yaml`, `src/lambda.ts`, `src/httpApp.ts`,
`src/mcpServer.ts`, `src/model/store.ts`, `src/model/checkBudget.ts`,
`src/model/writeLog.ts` (on P2-N258's branch), `src/stateTools.ts`,
`src/view/routes.ts`.
