# Diagnosis of a service error from its own log (P2-N262)

Status: specified (T1095, 2026-12-08); [the
specification](../specs/p2-n262-service-errors.md) carries the log envelope,
the read-only tool's fixed set, its caps and each child's fence. Child of
[operations on AWS from source control](p2-n223-aws-operations.md), added at
the owner's instruction on 2026-12-08 (IE-69). Reader: the session that specifies, breaks down or
executes it, and the owner at its gate. Read from the service's source at
`de247c2`, the commit its own `/health` reports, and this repository at
`77e55ad`.

**Outcome.** Every error the service catches or is killed by is in its own
log, on an errors page in the UI, and diagnosable by a devops agent through
one read-only service tool, with no AWS credential in any session.

## The gap

Nothing the service fails at reaches anybody. P2-N258's cause was found only
when the owner opened CloudWatch by hand on 2026-12-07 (D648): six requests
in one hour killed at 29 seconds with 255 MB of 256 MB used, each having
committed 10 to 14 seconds in. The function had written no line of its own
about any, so P2-N258's criterion 1 — its own lines for three such calls —
had to be rewritten around what the platform prints.

## What exists today, read in the source and not assumed

- **The function logs almost nothing.** `console.error` appears in
  production paths eleven times (`src/model/store.ts` ×3,
  `src/heldState/mirror.ts` ×3, `src/view/routes.ts` ×4, `src/httpApp.ts`
  ×1), each free text in a `catch` that swallows the failure. No line for a
  request's start, steps or end, no request identifier, no shape a query can
  select on.
- **One error surface exists, and it writes state.** `recordUnhandledError`
  (`src/httpApp.ts`) adds an improvement entry through a full `store.write`,
  the heaviest write available, inside a request that has already failed;
  three more sites do the same for other symptoms (`src/stateTools.ts` ×2,
  `src/model/loop.ts` ×1, all P5-N113), and 28 of the list's 69 entries are
  `source: "service"`.
- **A journal line needs no state write.** `appendJournalLine`
  (`src/model/store.ts`) appends to `orchestration/journal/<YYYY-MM>.jsonl`
  and commits that file alone, leaving `state.json` (2.83 MB) and its three
  renderings untouched; `.../decision/<id>/discuss` already does this
  (P5-N051), and the view already reads the journal
  (`src/view/mergeWatchFailures.ts`, `nodePage.ts`, `nodePanel.ts`).
  `/view/<owner>/<repo>/improvements` (P5-N111) is a page of just this shape.
- **The function holds no AWS read right over its logs or stack.** Its
  execution role's inline statements (`template.yaml`, `Policies:`) are
  Secrets Manager on two prefixes, S3 on two prefixes of `PlanStateBucket`,
  DynamoDB on `HeldStateTable`, SQS on `HeldStateMirrorQueue`: no `logs:`, no
  `cloudformation:`, no `cloudwatch:`. And no `AWS::Logs::LogGroup` is
  declared, so Lambda makes the group, with CloudFormation's random suffix and
  AWS's never-expire default, handing the function its name in
  `AWS_LAMBDA_LOG_GROUP_NAME`.
- **No role is authenticated.** `src/mcpServer.ts` registers 30 tools and
  gates none on a role, so the bearer token is the only boundary.

## The design

### 1. What counts as an error, and where it lands

A **service error** is a failure the service catches, or is killed by, while
answering a request; a refusal is not one, being an answer in words that the
caller asked for what the plan does not allow. An error lands in three
places, cheapest first, each independent of the next:

1. **An error line** in the function's own log: one JSON object on one line
   with the request identifier, the project, the tool or route, the step, the
   error's class, its message and the milliseconds spent, holding no secret,
   no token and no file content. Every `catch` in a production path writes
   one, in place of the eleven free-text calls, in the shape P2-N258's
   criterion 7 writes for a write's steps, so one query selects both.
2. **A journal line**, `service-error`, through `appendJournalLine`: no state
   write, so an error inside the write path cannot provoke a second, heavier
   write of the file whose size is implicated in the kill; its own failure is
   logged, never raised.
3. **The errors page**, `GET /view/<owner>/<repo>/errors`, built like the
   improvements page, with a 24-hour count on the landing page.

The improvement list keeps what it has: its entries are the owner's attention
list, a symptom worth fixing, and P5-N113 owns them, while the errors page is
the error record, for diagnosis. Moving P5-N113's four state writes to
journal lines is not in this node; one ordering is fixed here, because it
costs nothing — on the unhandled-error path the log line and journal line are
written before the improvement entry, so the record survives a request killed
during that write.

### 2. The request that is killed

A request killed at 29 seconds (`Timeout` 29 and `MemorySize` 256 in
`Globals`; P2-N258's criteria 6 and 7, which raise the memory and log a
write's steps, are not deployed) writes nothing, so it cannot be caught from
inside. The service reads its own log group for it instead: the errors page,
as it renders, filters `AWS_LAMBDA_LOG_GROUP_NAME` for the platform's own
`REPORT` lines carrying `Status: timeout` and for `Task timed out` over the
last 24 hours, and lists each as an error naming the request identifier, the
duration, the memory used and the log stream. It is bounded by the request's
remaining time, the guard `store.ts`'s post-commit work already takes, so a
slow read degrades the page and not the request; with the permission absent or
the read refused, the page says so and still renders. That is one action,
`logs:FilterLogEvents`, on one resource: the function's own log group ARN.
Logs Insights is deliberately unused, its query actions not being scoped to a
log group the way `FilterLogEvents` is, and the executing child cites IAM's
actions table for whatever it grants, as both deploy-role pages do.

### 3. The devops agent's one read-only tool

One MCP tool, read-only and bounded, over two subjects and nothing else: the
service's own log, by one pattern from a fixed set the specification names,
newest first and capped; and the service's own stack — its status, last
failed events, live and preprod alias versions. It writes nothing, and no
session holds an AWS credential: the function's own execution role makes the
call (D148 — what is hard to do by hand goes into the service). A **devops
agent** is the role page whose sessions use it, producing a diagnosis in
words and a recommendation as an improvement entry (`improvement_add`) or an
ask; a stack change is an ordinary node with a pull request, never the agent
touching AWS.

### 4. What is read, exactly

The execution role gains these statements in `template.yaml`, no others:

| Action | Resource |
|---|---|
| `logs:FilterLogEvents` | the function's own log group ARN |
| `cloudformation:DescribeStacks`, `cloudformation:DescribeStackEvents` | the service's own stack ARN |
| `lambda:GetFunctionConfiguration`, `lambda:GetAlias` | the service's own function and its two aliases |

Nothing account-wide, nothing about another stack, no data-plane read, no
write anywhere. The log group stays undeclared: a retention period would need
new `logs:` statements on the deploy role **and** in the operations boundary,
which the ops role may not version, so the owner would set it by hand in the
console. Criterion 14 measures what the never-expiring default costs, so that
trade has a number first.

## Two findings

**Where the permission goes.** The note calls the read permission "a change
to ops/iam applied through the ops workflow the owner approves". It is not:
the execution role is generated from `template.yaml`'s `Policies:`, written
by CloudFormation under the deploy role's `IamExecutionRoleManagement`
statement — `iam:PutRolePolicy` on `role/project-orchestrator-service-*`,
which the operations boundary allows there — so it lands by an ordinary
deploy: no `ops/iam` document, no `operations` approval, no wait on P2-N233
(done at C1a, verifying at C1b). Declaring the log group would need both (§4).

**D544 says never**, its rejected option B being exactly this node's design,
and P2-N251's note leans on it; the design is written to the note, the
owner's later words, so ask 1 settles it and nothing in §2 or §3 may be built
until it is answered. Impossible either way: the page is read when opened,
over 24 hours, so an older kill is in CloudWatch only, and a function at its
memory ceiling may fail to write even its error line, which is what §2's
`REPORT` line is for.

## The children, and the repositories

Four children, each writing to one repository: three to
majodali/project-orchestrator-service, the last to this one (RU-016). None
starts on the owner's approval — no repository, grant or credential is new and
nothing spends (D204) — and E2 and E3 are held by ask 1, not a dependency.

- **E1 — every service error in the log and on an errors page** (service):
  criteria 1 to 4 and 15. The thin slice that runs end to end: an error
  happens, a line is in the log and in the journal, a row is on the page, and
  no AWS permission is needed at all. Its `after` names P2-N258, whose
  criterion 7 fixes the line's shape; the break-down step sets that.
- **E2 — the request killed at its limit, on the errors page** (service):
  criteria 5 to 7, 14, 15, after E1. The first AWS read: one action, one
  resource.
- **E3 — a read-only tool that answers from the service's log and stack**
  (service): criteria 8 to 10 and 15, after E2.
- **E4 — the devops agent's page, and the risk and vocabulary entries** (this
  repository): criteria 11 to 13 and 15, after E3. Its work is `docs/` and
  `.claude/agents/`; P2-N236's derived fence `p2-n223-process-pages` covers
  `docs/` and `package.json` but not `.claude/agents/`, so the specify step
  adds a derived fence of its own or stays at the root one.

## Verification criteria

1. (E1) Every `catch` in a production path that today swallows a failure or
   writes free text to the console writes one error line instead, the eleven
   `console.error` calls among them; the pull request lists each call site
   changed and each one left, with why.
2. (E1) An error line is one JSON object carrying the request identifier, the
   project, the tool or route, the step, the class, the message and the
   milliseconds spent — P2-N258 criterion 7's shape, which a test asserts.
3. (E1) Each service error appends one `service-error` journal line through
   `appendJournalLine` — the time, the project, the tool or route, the node
   or task where known, the class, a bounded message, the request identifier
   — and writes `orchestration/state.json` not at all. A test covers one
   whose append fails: the caller's answer is unchanged, the failure logged.
   On the unhandled-error path (`recordUnhandledError`) the log line and
   journal line are written before the improvement entry, whose own failure
   changes neither the caller's answer nor the record; P5-N113's entry itself
   is unchanged.
4. (E1) `GET /view/<owner>/<repo>/errors` lists those lines newest first,
   each with its time, its place as a link where one exists, its class, its
   message and its request identifier, behind the view cookie and refused
   without it; the landing page carries the count of the last 24 hours,
   linking to it. An unreadable journal leaves the page rendering and saying
   so.
5. (E2) The execution role gains exactly `logs:FilterLogEvents` on the
   function's own log group ARN, in `template.yaml`. The pull request cites
   IAM's actions table for it, names D544's answer that admits it, and states
   that no `ops/iam` document and no boundary change was needed, with the
   deploy-role statement that makes that so.
6. (E2) The errors page, as it renders, filters the function's own log group
   for `Status: timeout` and `Task timed out` over the last 24 hours, listing
   each as an error naming the request identifier, the duration, the memory
   used and the log stream, bounded by the request's remaining time; absent
   the permission, refused the read or out of budget, it says so and still
   renders, and tests cover all three.
7. (E2) One real killed request, or one provoked on the preview deployment,
   is shown on the deployed errors page, its output recorded whichever way it
   falls (RU-019).
8. (E3) One read-only tool answers, for the deployment's own project only:
   the newest log lines matching one pattern from the fixed set the
   specification names, and the service's own stack status, last failed events
   and live and preprod alias versions. It takes no free-form query and no
   resource name from the caller, writes nothing, and refuses anything outside
   that set naming why; a test covers each refusal. Its statements are exactly
   §4's table, each scoped to the service's own stack, function or log group
   and cited to IAM's actions table.
9. (E3) The answer is capped in lines, characters and milliseconds, the caps
    named in the specification, so one diagnosis cannot exhaust a request's
    budget; and nothing it answers, no error line and nothing the errors page
    shows carries a secret value, a token, file content or the account number.
    Tests cover each cap, and a crafted log batch holding all four shows each
    withheld or masked.
10. (E3) A recorded diagnosis: a devops session is given one real error from
    the errors page and names, from the tool alone, what failed, where and
    when, with the tool's answers quoted, whichever way it falls (RU-019).
11. (E4) `.claude/agents/devops.md` is a role page saying what the agent may
    read, that it holds no AWS credential and writes nothing to AWS, that a
    recommendation is an improvement entry or an ask and a stack change an
    ordinary node, and which role its sessions take tasks under (ask 3);
    `node plugin/scripts/sync_agents.ts --check` passes.
12. (E4) `docs/open-risks.md` carries an entry, at the next free number, for
    the new standing power — the function reads its own log group and stack —
    with the bounds that hold it (§4's statements and resources, no write, no
    account-wide read) and what widening it would take.
13. (E4) `docs/vocabulary.md` carries a row for each term ask 4 ratifies;
    `docs/process/how-we-work.md` gains at most two sentences saying that a
    service error is logged, listed in the UI and diagnosed through a
    read-only tool, within the page's bound; `package.json` pins the service
    at E3's merge commit or later.
14. (E2) The monthly cost of what this node adds is measured and recorded
    against the stack's measured $0.64 (`docs/runbook.md`): the error lines'
    ingestion and storage, the never-expiring retention's standing share and
    the log reads — whichever way it falls (RU-019) — with a reading of
    whether a retention period is worth the owner's console action.
15. (every child) No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each named in the pull
    request. The checks pass: in the service, build, tests, typecheck, lint,
    format, `sam validate --lint` and the route check; here, `npm run check`,
    `npm test`, `npm run lint`, `npm run format` and `npm run render` with no
    diff. No pull request changes a file the service owns.

## Decisions for the owner, asked at this gate

1. **D544 says the function never holds AWS power; this node's note asks it
   to read its own log group.** Default: amend D544 so it governs changes to
   AWS, admitting named, read-only, resource-scoped reads of the service's
   own log group, stack and function from the function itself, the owner's
   words of 2026-12-08 being the later instruction. Option B: keep D544 whole
   and run every read in an Actions job under the existing
   `ops-read-project-orchestrator-service` role, the agent reading the job
   summary — no new function power, at a workflow run per diagnosis and no
   timeout sweep on the page. Option C: keep D544 whole, the owner pasting
   log lines as D648 did.
2. **How wide the read is.** Default: the service's own log group, stack and
   function, as §4 lists, asking again when a diagnosis is blocked for want
   of more. Option B: the account-wide read-only grant the owner's words
   asked for — against which, AWS's `ReadOnlyAccess` carries data-plane
   reads, so it would let the function read any bucket in the account.
3. **Is the devops agent a fifth role?** Default: no — a role page whose
   sessions take tasks as implementer, with the tool open to any bearer-token
   holder, because the service cannot authenticate a role at all. Option B:
   add `devops` to the role argument of `task_next` and `task_open` and to
   how-we-work's The roles, so the plan can offer it a step; that is a
   process change, which is why it is asked.
4. **Ratify or strike the four terms below.** Default: ratify all four.

## Terms introduced

- **a service error** — a failure the service catches, or is killed by, while
  answering a request; never a refusal, an answer in words.
- **an error line** — the one JSON log line written for a service error, the
  shape P2-N258's criterion 7 also writes; **the errors page** —
  `/view/<owner>/<repo>/errors`, the UI's list of them.
- **the devops agent** — the role page whose sessions diagnose service errors
  through the read-only tool, holding no AWS credential.

## References

[The parent's plan](p2-n223-aws-operations.md) and [its
specification](../specs/p2-n223-aws-operations.md); P2-N258 (criteria 6 and
7); P5-N111 and P5-N113 (the improvement list and the service's own
symptoms); P5-N051; P2-N251, which cites D544; D137, D148, D204, D544, D648;
RU-016, RU-018, RU-019; S-001. The service's source at `de247c2`:
`template.yaml`, `src/httpApp.ts`, `src/mcpServer.ts`, `src/model/store.ts`,
`src/model/loop.ts`, `src/stateTools.ts`, `src/view/routes.ts`, `ops/iam/`
and `docs/runbook.md`.
