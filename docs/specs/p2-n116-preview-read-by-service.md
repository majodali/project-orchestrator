# What a reviewer needs from the preview — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N116's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N116**, child of [the orchestration
service](../plans/orchestration-service.md), P2-N001, specifying the
design its [plan](../plans/p2-n116-preview-read-by-service.md) fixed
(T390). The plan decided *what* and *why*, cited here and not retold.
A separate file because the plan stands at its 300-line bound ([how we
work](../process/how-we-work.md)).

Written by T428 against majodali/project-orchestrator-service at
`e6138bb`, read 2026-12-01, the commit `package.json` pins (the plan
read `e5a8716`), and this repository at `778b9fe`. Three findings move
the plan's criteria: **F4**, the statement cannot be scoped from
`PREVIEW_DEPLOYS` at all; **F5** and **F6**, which put criterion 12's
agreeing case out of reach before the merge.

## What the owner settled

**D297** allows a named call any tool the preview serves, writes
included, bounded by the fixture project (D150) and by the open
`verify` task; **D298** accepts the production function holding the
preview's token on design 4's bounds; **D299** ratifies the plan's
three terms, whose rows criterion 16 writes. All three took the plan's
default, so no design section changes.

## Findings, beside the plan's "What exists today"

Read in the service at `e6138bb`, every file and line named.

**F1 — the claim's `preview` is an array, and three entry shapes carry
no endpoint.** `previewForVerify` (`src/stateTools.ts:793`) answers
`{ preview: runs }` (`:895`), one entry per pull request, but
`{ preview: { error } }` — an object — when `PREVIEW_DEPLOYS` is
malformed (`:808`). An entry carries no `endpoint` when its ref is not
`owner/repo#number`, is outside the previewed repository, or is known
merged or closed; a reading nests in exactly the entries carrying one.

**F2 — the merge commit is in a read the claim already makes,
unread.** `describeOne` reads `/repos/{owner}/{repo}/pulls/{n}` and
keeps `head.sha` (`src/planRegister/pullRequestDetails.ts:116`), never
`merge_commit_sha`. `previewForVerify` is already passed that answer as
`verification`, so once `PullRequestDetail` carries the field a claim's
reading needs no further GitHub call; `preview_read` reads it itself.

**F3 — the wire shape is settled by a script in the tree.**
`scripts/preview-endpoint-check.sh` POSTs `<endpoint>/mcp/<owner>/<repo>`
with `Content-Type: application/json`, `Accept: application/json,
text/event-stream` and `Authorization: Bearer <token>`, one JSON-RPC
`tools/call` body, and reads `result.structuredContent` and
`result.isError`. `GET /health` is unauthenticated and carries only
`status`, `service` and `version` (`src/httpApp.ts`), so the commit is
`service_identity`'s.

**F4 — the statement cannot be scoped from `PREVIEW_DEPLOYS`.** The
secret's name arrives inside field 4 of a composite environment
string, which CloudFormation cannot parse; the existing statement is a
literal name prefix, `agent/project-orchestrator*`
(`template.yaml:302`); and the secret's own name is not in git — it is
the value of the repository variable `PREVIEW_AUTH_TOKEN_SECRET_NAME`
(`.github/workflows/preview.yml:185`), the owner's. So criterion 2's
"scoped to the configured secret's name" is met by a name or prefix
written in `template.yaml` covering that secret and nothing beyond the
preview deployment's own, the runbook naming what it must match — so
the name O-n116-1 sets must fall under it. A denied read is a reason
in the reading, not a thrown error.

**F5 — no preview stack carries `PREVIEW_DEPLOYS`.** `preview.yml`'s
Deploy step passes five environment variables and not that one
(`:182-190`), and `scripts/deploy.sh` omits the override when it is
empty (`:89-91`), so a `preview_read` called on a preview answers that
no reading is configured.

**F6 — a preview can only read a fixture pull request's merge
commit.** The preview's App is installed on
`majodali/orchestrator-preview` alone (O-prev-1, O-prev-2), so the
expected commit a preview can read is a fixture pull request's, never
the service pull request the preview deploys. With F5 that puts
criterion 12's agreement out of reach before C1 merges: production
carries the code only after the merge, which is what the
verification's close does.

**F7 — the envelope reduces nothing in `preview`, and one module
names every budget.** `buildEnvelope` (`src/model/claimEnvelope.ts`)
reduces `tasks`, `decisions` and `standing` only; `preview` reaches it
as a fixed field counting toward the 24 KB claim budget and never cut,
so a reading at the claim must be small by construction.
`ANSWER_BUDGETS` (`src/model/answerBudgets.ts`) holds P2-N081's four
shapes and says nothing else may name a budget: a reading needs its
own entries there, with numbers.

## The shapes

### 1. A reading

One object: what `preview_read` answers, and an entry's `reading` at
the claim.

- `endpoint`, the item's field 3, any trailing slash stripped;
  `project`, its field 5.
- `health`: `{ http: <status code>, status: <the body's own, or null> }`.
- `identity`: `service_identity`'s `commit`, `project` and
  `invokedQualifier`, or null when none was answered.
- `expectedCommit`, the pull request's `merge_commit_sha`, or null;
  `pullRequest`, the ref it was read from.
- `serves`: true when `identity.commit` and `expectedCommit` are both
  known and equal, false when both are known and differ, null when
  either is unknown.
- `waitSeconds`, unless `serves` is true: the constant
  `PREVIEW_REREAD_WAIT_SECONDS`, 60.
- `reason`, when a leg failed: one sentence, cut to 300 characters,
  naming the leg and what it answered.
- `call`, only when the caller named one; `takenAt`, the clock at the
  reading.

### 2. `preview_read`

Inputs: `nodeId`, the check node or the node it verifies; `session`,
required; `pullRequest`, optional and required when the verified node
has more than one; `call`, optional, `{ name, arguments }`.

It refuses, naming why and naming no token, when the node is unknown;
neither it nor its parent is a check node; that check node has no open
task; the open task's step is not `verify`; the open task's `session`
is null or differs from the call's; the verified node has no pull
request; the named pull request is not one of its; the node's
repository has no `PREVIEW_DEPLOYS` item; or that item is three
fields, no reading configured. A `session` is self-asserted, as every
`session` in the journal is: the bound keeps one session out of
another's preview by mistake, and the bearer token stays the only
boundary.

It reads once per call and polls nothing (P2-N074, criterion 2). A
named call is one `tools/call` POST after the identity call, answered
as `call`: `{ name, result, isError }`, `result` being
`result.structuredContent` when the preview sent one and the text
content otherwise. The answer is bounded by
`ANSWER_BUDGETS.previewReading`, 16 KB, a cut named in `shortened`.

### 3. The reading at the claim

`previewForVerify` takes one reading per entry carrying `endpoint`,
after that entry's dispatch, nested as `reading`, with no named call.
`pullRequests` (P2-N087) and every field the dispatch already answers
are untouched. Each claim reading is bounded by
`ANSWER_BUDGETS.claimReading`, 1 KB, which the 300-character reason
keeps; a reading that throws is a `reason`, never a failed claim.

### 4. The token, the statement, the timeout

The token is read by `getFireToken` (`src/fire/secrets.ts:69`), which
already takes any secret name and caches its value five minutes, keyed
by name — so it is reused, under a name describing both callers. Every
outbound call to a preview carries
`AbortSignal.timeout(PREVIEW_HTTP_TIMEOUT_MS)`, 5,000 ms, so a claim's
worst case is two bounded calls per entry, and a timeout is a
`reason`. No new dependency: global `fetch`, and the reading's own
module `src/previewReading.ts` beside `src/previewDeploys.ts`, the
fetch and the secret read injected as
`GithubAppPullRequestDetails` takes `fetchImpl`.

### 5. The configuration

`PreviewDeploy` gains `tokenSecret` and `projectPath`, both optional.
An item of three fields parses as today; one of five parses the pair,
`projectPath` matching `owner/repo`; one of four, or of five with
either blank, is refused naming what was required and what was found
(RU-013). No code in `src/` names a repository or a project (D067).

## The children

Two, as the plan fixed them, added by this node's `break down` step,
T432 (D280's shape, D156 on P2-N065 having put `repository` into
`scopeOf`). **C1**, P2-N127, in **majodali/project-orchestrator-service**
(RU-016, standing), carries criteria 1 to 13 and starts on the owner's
approval (D204), O-n116-1 being theirs. **C2**, P2-N128, in
**majodali/project-orchestrator**, carries criteria 14 to 16, with
`after` on C1. Both are entered `specified`.

## Verification criteria

The plan's sixteen, at specification depth, split as the plan split
them. Criteria 2, 8 and 12 carry F4, F1 and F5/F6.

1. (C1) A `PREVIEW_DEPLOYS` item takes an optional fourth and fifth
   field, the token secret's name and the project path, as a pair. A
   three-field item answers a `verify` claim exactly as today, field
   for field, shown by a test; an item of four fields, one of five
   with either blank, and one whose project path is not `owner/repo`
   are each refused naming what was required and found (RU-013).
2. (C1) The preview's bearer token is read at run time from Secrets
   Manager through the function's execution role, by the module
   `src/fire/secrets.ts` uses, under one statement in `template.yaml`
   whose resource covers the configured secret and nothing beyond the
   preview deployment's own secrets (F4); `docs/runbook.md` names what
   a preview token secret's name must match. No
   `{{resolve:secretsmanager:...}}` is added and
   `docs/deploy-role-permissions.md` needs no new ARN. A read the role
   is denied is a `reason` in the reading, shown by a test.
3. (C1) A reading answers the fields *A reading* names, the expected
   commit read from `merge_commit_sha` on the same
   `/repos/{owner}/{repo}/pulls/{n}` answer the pull request's details
   come from (F2); tests cover `serves` true, false and null.
4. (C1) A disagreeing commit is not an error: the answer names both
   commits and `waitSeconds`, and the service polls nothing (P2-N074,
   criterion 2).
5. (C1) `preview_read` answers a reading only for a check node whose
   `verify` task the calling session holds open, refusing each case
   *`preview_read`* lists by naming why, a test per case. One reading
   per call.
6. (C1) `preview_read` optionally makes one named call — any tool the
   preview serves, writes included (D297) — and answers its result
   under `ANSWER_BUDGETS.previewReading`, naming the cut in
   `shortened` when it truncates.
7. (C1) Every call to a preview is one HTTP request — `GET /health`,
   and a single `tools/call` POST with the three headers and no
   `initialize` handshake (F3) — each under
   `PREVIEW_HTTP_TIMEOUT_MS`. No new dependency (R14).
8. (C1) A `verify` claim carries a reading inside each `preview[]`
   entry that names an `endpoint` and inside no other (F1), with
   `pullRequests` (P2-N087) and the dispatch's own fields (P2-N074)
   unchanged field for field, shown by a test. A test asserts each
   claim reading is within `ANSWER_BUDGETS.claimReading`.
9. (C1) No code in `src/` branches on a repository or project name for
   this (D067), and a repository with no reading configured answers a
   `verify` claim exactly as today, shown by a test.
10. (C1) A preview that cannot be reached, times out, answers other
    than 200, or answers no commit never fails the claim or the tool:
    the reason is in the answer, the pattern P2-N074's criterion 7
    set.
11. (C1) No token value reaches an answer, a log line, a refusal
    message or the journal. A test asserts a reading's answer carries
    no token, including when the call failed and when the secret read
    was denied.
12. (C1) End to end against this pull request's own preview deployment
    (P2-N063), recorded whichever way it falls (RU-019):
    `preview_read` on the preview answers a reading for a check node
    of its fixture project with an open `verify` task — the token read
    from Secrets Manager, `/health`, the identity's commit, the
    expected commit and one named call's result — or, on a preview
    carrying no `PREVIEW_DEPLOYS` (F5), answers that no reading is
    configured, which is then the record. The record names both
    commits and that `serves` is false or null: the preview's App
    serves the fixture alone (F6). The call is made from an attached
    assistant session, this node's note's fallback.
13. (C1) Build, tests, lint, format, `sam validate --lint` and the
    route check pass, and the pull request changes none of the five
    files the service owns.
14. (C2) `.claude/agents/reviewer.md` replaces P2-N075's text: a
    reviewer makes no call to the preview but reads `preview_read`,
    takes the commit from that answer, records the endpoint, the
    project path, the expected commit and the commit answered, and
    names a criterion's own call in the node's criteria; it no longer
    sends a session to the preview with `PREVIEW_MCP_AUTH_TOKEN`; and
    it names the case that still goes to an attached assistant
    session, a criterion needing a page of the view behind its
    sign-in. `node plugin/scripts/sync_agents.ts --check` is clean.
15. (C2) [The task loop](../process/task-loop.md) (Pull requests and
    done) and [how we work](../process/how-we-work.md) say that the
    service reads the preview on the reviewer's behalf and a reviewer
    session calls it not at all. task-loop.md is at its 300-line
    bound, so a line goes for each added; how-we-work.md is at 200 and
    stays within it.
16. (C2) [The vocabulary](../vocabulary.md) carries a ratified row for
    each of D299's three terms; `package.json` pins
    project-orchestrator-service at C1's merge commit; `npm run check`,
    `npm run render` (no diff), `npm test`, `npm run lint` and `npm run
    format` pass, and no pull request changes one of the five files the
    service owns.

## What this specification does not cover

Everything the plan's *What stays impossible this way* names, and from
F5 and F6 one more: a reading's agreeing case, which tests cover and no
session can show end to end until C1 is merged and deployed. The first
such reading production answers belongs to the next verification of a
service-repository node. A preview readable for its own pull request is
P2-N121's subject.

## References

[The plan of P2-N116](../plans/p2-n116-preview-read-by-service.md),
for the gap, *What exists today*, the design its sections 1 to 5 fix,
the children and the owner action. [P2-N063's
plan](../plans/p2-n063-verify-before-deploy.md),
[specification](p2-n063-verify-before-deploy.md) and
[record](../plans/p2-n063-verify-before-deploy-record.md), for the
preview and O-prev-1 to O-prev-7. P2-N074, the dispatch; P2-N087, the
pull request's description and checks;
[P2-N081](p2-n081-bounded-answers.md), the answer budgets. D269 on
P5-N007, the refusal that sent the work here; D292 and D294 on
P2-N114; D297, D298, D299; D067, D137, D148, D150, D151, D156, D204,
D280, RU-013, RU-016, RU-019, R14. Service source at `e6138bb`, the
files and lines named above.
