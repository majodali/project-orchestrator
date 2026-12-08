# Diagnosis of a service error from its own log (P2-N262)

Status: broken-down (T1100, 2026-12-08). Its four children are entered
`specified`, each carrying the criteria below, so each offers `execute` as its
turn comes. [The specification](../specs/p2-n262-service-errors.md) carries
the log envelope, the read-only tool's fixed set, its caps and what is never
shown, and its §12 corrects three of this page's readings of the source — the
eleven `console.error` calls being 42 among them. Child of [operations on AWS
from source control](p2-n223-aws-operations.md), added at the owner's
instruction on 2026-12-08 (IE-69). Reader: the session that executes a child,
and the owner at its gate. Read from the service's source at `de247c2`, and
the specification's corrections from `bcd2f27`.

## The gap

Nothing the service fails at reaches anybody. P2-N258's cause was found only
when the owner opened CloudWatch by hand on 2026-12-07 (D648): six requests in
one hour killed at 29 seconds with 255 MB of 256 MB used, each having committed
10 to 14 seconds in, the function writing no line of its own.

## What exists today, read in the source and not assumed

- **The function logs almost nothing.** `console.error` appears in production
  paths 42 times at `bcd2f27`, counted by file in the specification's §12,
  each free text in a `catch` that swallows the failure. No request
  identifier, no shape a query can select on.
- **One error surface exists, and it writes state.** `recordUnhandledError`
  (`src/httpApp.ts`) adds an improvement entry through a full `store.write`,
  the heaviest write available, inside a request that has already failed;
  three more sites do the same (`src/stateTools.ts` ×2, `src/model/loop.ts`
  ×1, all P5-N113). A journal line needs no such write:
  `appendJournalLine` commits `orchestration/journal/<YYYY-MM>.jsonl` alone,
  leaving `state.json` (2.83 MB) and its three renderings untouched.
- **The function holds no AWS read right over its logs or stack.** Its
  execution role's inline statements (`template.yaml`, `Policies:`) are
  Secrets Manager, S3, DynamoDB and SQS on the service's own resources: no
  `logs:`, no `cloudformation:`, no `cloudwatch:`. No `AWS::Logs::LogGroup` is
  declared, so Lambda makes the group, with AWS's never-expire default.
- **No role is authenticated.** `src/mcpServer.ts` registers 30 tools and
  gates none on a role, so the bearer token is the only boundary (D658).

## The design

### 1. What counts as an error, and where it lands

A **service error** is a failure the service catches, or is killed by, while
answering a request; a refusal is not one, being an answer in words that the
caller asked for what the plan does not allow. An error lands in three places,
cheapest first, each independent of the next: **an error line** in the
function's own log, one JSON object in the specification's §2 envelope,
written by every `catch` in a production path; **a journal line**,
`service-error`, through `appendJournalLine`, so an error inside the write path
cannot provoke a second, heavier write of the file whose size is implicated in
the kill, its own failure logged and never raised; and **the errors page**,
`GET /view/<owner>/<repo>/errors`, built like the improvements page, with a
24-hour count on the landing page.

The improvement list keeps what it has: its entries are the owner's attention
list, and P5-N113 owns them, while the errors page is the error record, for
diagnosis. Moving P5-N113's four state writes to journal lines is not in this
node. One ordering is fixed here, because it costs nothing: on the
unhandled-error path the log line and journal line are written before the
improvement entry, so the record survives a request killed during that write.

### 2. The request that is killed

A request killed at 29 seconds (`Timeout` 29 and `MemorySize` 256 in
`Globals`) writes nothing, so it cannot be caught from inside. The errors
page, as it renders, filters `AWS_LAMBDA_LOG_GROUP_NAME` for the platform's
own `Status: timeout` and `Task timed out` lines over the last 24 hours and
lists each as an error (the specification's §6), bounded by the request's
remaining budget, the guard `store.ts`'s post-commit work already takes, so a
slow read degrades the page and not the request. That is one action,
`logs:FilterLogEvents`, on one resource. Logs Insights is deliberately unused,
its query actions not being scoped to a log group the way `FilterLogEvents`
is, and the executing child cites IAM's actions table for what it grants.

### 3. The one read-only tool, and what is read exactly

One MCP tool, read-only and bounded, over the service's own log and its own
stack and nothing else; the specification's §7 to §9 fix its subjects,
patterns, windows, refusals, caps and what is never shown. It writes nothing,
and no session holds an AWS credential: the function's own execution role
makes the call (D148). A **devops agent** is the role page whose sessions use
it; its recommendation is an improvement entry (`improvement_add`) or an ask,
and a stack change an ordinary node, never the agent touching AWS. The
execution role gains these statements in `template.yaml`, no others, each
named with its child in the specification's §10:

| Action | Resource |
|---|---|
| `logs:FilterLogEvents` | the function's own log group ARN |
| `cloudformation:DescribeStacks`, `cloudformation:DescribeStackEvents` | the service's own stack ARN |
| `lambda:GetFunctionConfiguration`, `lambda:GetAlias` | the service's own function and its two aliases |

Nothing account-wide, nothing about another stack, no data-plane read, no
write anywhere (D657). The log group stays undeclared: a retention period
would need new `logs:` statements on the deploy role **and** in the operations
boundary, which the ops role may not version, so the owner would set it by
hand. P2-N267's criterion 4 measures what the never-expiring default costs, so
that trade has a number first.

**One finding.** The note calls the read permission "a change to ops/iam
applied through the ops workflow the owner approves". It is not: the execution
role is generated from `Policies:`, written by CloudFormation under the deploy
role's `IamExecutionRoleManagement` statement — `iam:PutRolePolicy` on
`role/project-orchestrator-service-*`, which the operations boundary allows —
so every statement above lands by an ordinary deploy: no `ops/iam` document,
no `operations` approval, no wait on P2-N233. Declaring the log group would
need both.

## The children

Four children, each writing to one repository and taking one fence: three to
majodali/project-orchestrator-service, the fourth to this one (RU-016). None
starts on the owner's approval — no repository, grant or credential is new and
nothing spends (D204). Each is entered `specified` with the criteria below, so
none needs a plan or a specify step of its own. Those criteria are this node's
own, regrouped under the child that meets them, with three restatements:
criterion 15 is narrowed to each child's own repository's checks; P2-N267
gains one criterion carrying the specification's §9 masking onto the platform
lines it is first to show; and the longest are split so each item is one thing
a reviewer can check. The two parked decisions stop no child: D674's `request`
subject and D675's three terms are read at those decisions' defaults, and the
criteria that depend on them say so.

Six decisions stand on this node: D656 (amending D544 to admit the function's
own read-only reads), D657 (the read held to the service's own log group,
stack and function, asking again when a diagnosis is blocked for want of
more), D658 (the devops agent a role page, its sessions taking tasks as
implementer) and D659, all answered on 2026-12-08; and D674 and D675, parked
and open.

### P2-N266 — every error the service catches, on an errors page in the UI

majodali/project-orchestrator-service, fence `service-repo`, after P2-N258
(done). The thin slice that runs end to end and needs no AWS permission at
all, extending `src/model/writeLog.ts` rather than writing a second module.

1. Every `catch` in a production path that today swallows a failure or writes
   free text to the console writes one error line instead — the 42
   `console.error` calls the specification's §12 counts at the service's
   `bcd2f27` among them; the pull request lists each call site changed and
   each one left, with why.
2. An error line is one JSON object carrying exactly the specification's §2
   keys — the request identifier, the project, the place, the step, the class,
   the message, the milliseconds, and the optional sha, node and task —
   written by the same module P2-N258's write-step line uses, so one query
   selects both; a test asserts the shape and that every other key is dropped.
   The request scope of the specification's §3 is what supplies the identifier
   and the project.
3. Each service error appends one `service-error` journal line through
   `appendJournalLine` — the time, the project, the tool or route, the node or
   task where known, the class, a bounded message, the request identifier —
   and writes `orchestration/state.json` not at all. A test covers one whose
   append fails: the caller's answer is unchanged, the failure logged. On the
   unhandled-error path (`recordUnhandledError`) the log line and journal line
   are written before the improvement entry, whose own failure changes neither
   the caller's answer nor the record; P5-N113's entry itself is unchanged.
4. `GET /view/<owner>/<repo>/errors` lists those lines newest first, each with
   its time, its place as a link where one exists, its class, its message and
   its request identifier, behind the view cookie and refused without it; the
   landing page carries the count of the last 24 hours, linking to it. An
   unreadable journal leaves the page rendering and saying so.
5. No assertion in an existing test is removed or weakened; an expectation
   this behaviour forces may be updated, each named in the pull request. The
   service's own checks pass: build, tests, typecheck, lint, format, `sam
   validate --lint` and the route check. The pull request changes no file the
   orchestration service writes (`orchestration/`, `docs/plan.md`,
   `docs/plan-register.md`, `docs/backlog.md`), and no file outside the
   `service-repo` fence — no `ops/` document and no `.github/` workflow.

### P2-N267 — a request killed at its limit on the errors page

majodali/project-orchestrator-service, fence `service-repo`, after P2-N266.
The first AWS read: one action on one resource, landing by an ordinary deploy
for the reason §3's finding gives.

1. The execution role gains exactly `logs:FilterLogEvents` on the function's
   own log group ARN, in `template.yaml`. The pull request cites IAM's actions
   table for it, names D544's answer as D656 amends it, and states that no
   `ops/iam` document and no boundary change was needed, with the deploy-role
   statement that makes that so.
2. The errors page, as it renders, filters the function's own log group for
   `Status: timeout` and `Task timed out` over the last 24 hours, listing each
   as an error naming the request identifier, the duration, the memory used
   and the log stream, bounded by the request's own remaining budget
   (`remainingBudgetMs` less `CHECK_TIME_MARGIN_MS`, specification §6); absent
   the permission, refused the read or out of budget, it says which and still
   renders, and tests cover all three.
3. One real killed request, or one provoked on the preview deployment, is
   shown on the deployed errors page, its output recorded whichever way it
   falls (RU-019).
4. The monthly cost of what this node adds is measured and recorded against
   the stack's measured $0.64 (`docs/runbook.md`): the error lines' ingestion
   and storage, the never-expiring retention's standing share and the log
   reads — whichever way it falls (RU-019) — with a reading of whether a
   retention period is worth the owner's console action.
5. What this read answers and what the page shows is bounded by the
   specification's §8 caps and §9 allowlist of shapes and masking table, so no
   secret value, token, file content or account number reaches the page: the
   same code paths P2-N268's tests cover, and this child's own test shows one
   platform line parsed to the identifier, duration, memory and stream alone.
6. The same checks criterion as P2-N266's fifth.

### P2-N268 — a read-only tool for the service's own log and stack

majodali/project-orchestrator-service, fence `service-repo`, after P2-N267.
The one tool a diagnosis works through, as narrow as D657 settled it.

1. One read-only tool, `service_ops_read`, answers for the deployment's own
   project only: the specification's §7 subjects, named filter patterns and
   windows over the service's own log, and the service's own stack status,
   last failed events and live and preprod alias versions. It takes no
   free-form query and no resource name from the caller, writes nothing, and
   refuses each of §7's seven cases naming why; a test covers each refusal.
   The `request` subject's one caller-supplied value stands on D674's default,
   admitting it validated to §7's UUID pattern; should the owner strike it,
   this criterion is read without that subject and its two refusal cases.
2. The tool's statements are exactly the specification's §10 table —
   `cloudformation:DescribeStacks` and `cloudformation:DescribeStackEvents` on
   the service's own stack ARN, `lambda:GetFunctionConfiguration` and
   `lambda:GetAlias` on the function and its `live` and `preprod` aliases —
   each scoped to the service's own resource and cited to IAM's actions table
   in the pull request, with nothing account-wide, no data-plane read and no
   write anywhere. The stack is named by a new `STACK_NAME` environment
   variable set to `!Ref AWS::StackName` (§7).
3. The answer is capped as the specification's §8 names — 200 events, 200
   characters an event, 40,000 in an answer, 3,000 ms or the request's own
   remaining budget, and 24 hours back — so one diagnosis cannot exhaust a
   request's budget; and nothing it answers, no error line and nothing the
   errors page shows carries a secret value, a token, file content or the
   account number, §9's allowlist of shapes and masking table holding that.
   Tests cover each cap, and a crafted log batch holding all four shows each
   withheld or masked.
4. A recorded diagnosis: a session is given one real error from the errors
   page and this tool, and names, from the tool alone, what failed, where and
   when, with the tool's answers quoted, whichever way it falls (RU-019). The
   devops role page is P2-N269, which follows this one, so the session is
   briefed from the specification's §7 to §9 instead.
5. The same checks criterion as P2-N266's fifth.

### P2-N269 — role page for the agent that diagnoses service errors

This repository, fence `p2-n262-devops-page`, after P2-N268, with the
acceptance check `node plugin/scripts/sync_agents.ts --check`. The fence is
derived off `orchestrator-repo` under T1100, selecting `docs/`,
`.claude/agents/`, `plugin/agents/` and `package.json`, because
`p2-n223-process-pages` does not admit `.claude/agents/` (specification §11).

1. `.claude/agents/devops.md` is a role page saying what the agent may read,
   that it holds no AWS credential and writes nothing to AWS, that a
   recommendation is an improvement entry or an ask and a stack change an
   ordinary node, and which role its sessions take tasks under (D658); `node
   plugin/scripts/sync_agents.ts --check` passes, the plugin's generated copy
   having been written by `node plugin/scripts/sync_agents.ts`.
2. `docs/open-risks.md` carries an entry, at the next free number, for the new
   standing power — the function reads its own log group and stack — with the
   bounds that hold it (the specification's §10 statements and resources, no
   write, no account-wide read) and what widening it would take.
3. `docs/vocabulary.md` carries a row for each of the four terms D659 ratified
   (a service error, an error line, the errors page, the devops agent) and for
   each term D675 ratifies, read at its answer or at its default if it is
   still open (the log envelope, the allowlist of shapes, the request scope).
4. `docs/process/how-we-work.md` gains at most two sentences saying that a
   service error is logged, listed in the UI and diagnosed through a read-only
   tool, within the page's bound; `package.json` pins the service at the merge
   commit of P2-N268, the read-only tool's node, or later.
5. No assertion in an existing test is removed or weakened; an expectation
   this change forces may be updated, each named in the pull request. This
   repository's checks pass: `npm run check`, `npm test`, `npm run lint` and
   `npm run format`, and `npm run render` leaves no diff beyond the pin drift
   the session start hook reports, which is not this task's doing (P2-N229).
   The pull request changes no file the service owns (`orchestration/`,
   `docs/plan.md`, `docs/plan-register.md`, `docs/backlog.md`) and nothing
   outside the `p2-n262-devops-page` fence.

## Terms introduced

Four, all ratified by D659: **a service error**, a failure the service catches
or is killed by while answering a request, never a refusal; **an error line**,
the one JSON log line written for it; **the errors page**,
`/view/<owner>/<repo>/errors`, the UI's list of them; and **the devops
agent**, the role page whose sessions diagnose service errors through the
read-only tool, holding no AWS credential. The specification adds three more —
the log envelope, the allowlist of shapes, the request scope — which D675
holds.

## References

[The specification](../specs/p2-n262-service-errors.md); [the parent's
plan](p2-n223-aws-operations.md) and [its
specification](../specs/p2-n223-aws-operations.md); P2-N258 (criteria 6 and
7); P5-N051, P5-N111, P5-N113; P2-N229 (the pin drift P2-N269's criterion 5
excepts); P2-N233; D137, D148, D204, D544, D555, D609, D648, D656 to D659,
D674, D675; RU-016, RU-018, RU-019; S-001. The service's source at `de247c2`
and `bcd2f27`: `template.yaml`, `src/httpApp.ts`, `src/mcpServer.ts`,
`src/model/{store,writeLog,checkBudget}.ts`, `src/stateTools.ts`,
`src/view/routes.ts`, `ops/iam/` and `docs/runbook.md`.
