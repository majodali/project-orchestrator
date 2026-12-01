# What a reviewer needs from the preview (P2-N116)

Reader: the session that specifies, breaks down or executes this node,
and the owner at its gate. Node P2-N116, child of
[the orchestration service](orchestration-service.md), P2-N001, added
at the owner's instruction on 2026-12-01 as the later node D269's
answer names. Written by its plan step, T390, from the service's
source at `e5a8716` and this repository at `62d0e81`.

## Outcome

A reviewer verifies a criterion that needs a running deployment from
the service's own answer, without calling the preview from its session.

## The gap

P2-N075 put into `.claude/agents/reviewer.md` that a criterion needing
a running deployment is verified by calling the preview with
`PREVIEW_MCP_AUTH_TOKEN`. A fired reviewer cannot do it: on 2026-12-01
one such call was refused by its own session's permission check
("Reason: [Unauthorized Access]", D269 on P5-N007), though earlier
fired sessions were allowed the same call (T303, T306). The owner will
not widen the session's permissions: the test of 2026-11-19 found this
repository's permission rules are not applied in these sessions, and
widening them is what the check guards. D269's answer sends the work
here, and until this node is done such a node is verified from an
attached assistant session.

D148 (standing) sends such work into the service, which already holds
the two pieces this needs: it dispatches the preview run at a `verify`
claim (P2-N074) and reads each pull request through its own App
(P2-N087).

## What exists today

Read in the service's source at `e5a8716`, not assumed.

- **The dispatch, and what the claim answers.** `previewForVerify`
  (`src/stateTools.ts:791`) runs only for a `verify` claim, resolves
  the verified node's repository against `PREVIEW_DEPLOYS`
  (`src/previewDeploys.ts`, items `<owner>/<repo>|<workflow file>|<endpoint>`)
  and dispatches `preview.yml` per pull request, answering a `preview`
  array: endpoint, workflow, `dispatched`, `runsUrl`, and that
  `workflow_dispatch` gives no run identifier and nothing polls. No
  code in `src/` then calls that endpoint.
- **One POST is enough to read it.** `/mcp` is stateless streamable
  HTTP with `enableJsonResponse: true` (`src/httpApp.ts`), so one
  `tools/call` POST with a bearer token answers in a single JSON body
  with no `initialize` handshake, as
  `scripts/preview-endpoint-check.sh` already does. A token is needed:
  `/health` carries only `status`, `service` and `version`, and the
  commit is `service_identity`'s own field (`src/serviceInfo.ts`).
- **The commit the preview serves is the merge ref's, not the pull
  request's head.** `scripts/preview-gate-check.sh:76` prints
  `ref=refs/pull/<n>/merge` and `scripts/deploy.sh` passes that
  checkout's `HEAD` as `ServiceCommit`; D292 on P2-N114 recorded a
  reviewer comparing against the wrong commit for this reason. That
  merge commit is already in the one GitHub call the details come from:
  `pullRequestDetails.ts` reads `/repos/{owner}/{repo}/pulls/{n}` for
  `head.sha` and `mergeable`, leaving `merge_commit_sha` unread.
- **A secret can be read at run time with no owner action.**
  `getFireToken(secretName)` (`src/fire/secrets.ts`) reads Secrets
  Manager over SigV4 with the execution environment's own credentials,
  under a statement in `template.yaml`'s own `Policies`, which
  CloudFormation creates under the deploy role's existing
  `IamExecutionRoleManagement` grant. A deploy-time
  `{{resolve:secretsmanager:...}}` would not: that role's Secrets
  Manager grant is three ARNs written out by name
  (`docs/deploy-role-permissions.md:297`), kept in the IAM console.
- **The preview's own secret and project are already named**:
  `project-orchestrator-service-preview/mcp-auth-token` (O-prev-3) and
  `PREVIEW_MCP_PROJECTS`, the fixture D150 settled. `PREVIEW_DEPLOYS`
  itself is a repository variable the owner sets (`deploy.yml:67`),
  passed to the stack by `scripts/deploy.sh`.

## The design

### 1. What the service reads: a reading

A **reading** is what the service answers about a preview at one
moment: the endpoint and project path it called, `GET /health`'s HTTP
status and body `status`, `service_identity`'s commit, project and
invoked qualifier, the expected commit, and whether the two agree.
Each call is one HTTP request, to the endpoint field 3 of the
`PREVIEW_DEPLOYS` item names.

The **expected commit** is the pull request's current
`merge_commit_sha`, read at the time of the reading from the GitHub
call the pull request's details already come from. It is what
`preview.yml` deploys, and it changes when the base or the head moves,
so it is read again at every reading, never carried from the claim.

### 2. A named call

A reading may carry one **named call**: a preview tool's name and its
arguments, given in the node's criteria and made by the service, whose
result is answered under a named answer budget (P2-N081). That is what
lets a criterion like P2-N114's twelfth — a `task_next` answer shaped
a particular way — be met without the reviewer calling out.

### 3. When: a tool of its own, and a reading at the claim

`preview_read` is a tool of its own, not a field of `plan_read` and
not only part of the claim: the dispatch takes minutes, so a reading
taken at the claim is always of the previous commit; the reviewer must
read again while the run finishes; a named call needs arguments no
claim can carry; and in `plan_read` every read of a node would call
out. P2-N087 could answer the same "read it again later" problem from
`plan_read` because its answer needs no arguments and no call beyond
the App.

`preview_read` answers a reading for a check node whose `verify` task
the calling session holds open. It reads once per call and polls
nothing (P2-N074, criterion 2); when the commit does not yet agree it
says so, names both commits and gives the seconds to wait.

The claim keeps its dispatch answer and gains a reading **inside each
`preview[]` entry** — the preview as it is when the run is dispatched,
which tells the reviewer whether the stack is up at all. Nothing in
`pullRequests` (P2-N087) and nothing the dispatch answers is touched.

### 4. The token, and where it lives

The service reads the preview's bearer token at run time from Secrets
Manager through the function's execution role, by the module
`src/fire/secrets.ts` already uses, under one statement in
`template.yaml` scoped to the configured secret's name. Not a
deploy-time environment variable: that needs an ARN added to the
deploy role's hand-maintained policy, the owner's hand in the IAM
console, and it would put the preview's token in the production
function's configuration. The token never reaches an answer, a log
line, a refusal message or the journal; a reading names the endpoint
and project path only.

D151 settled that no preview holds the production App key or the
production token. This is the other direction and it is new: the
production function can drive the preview. It is bounded by the
preview serving one fixture project (D150), by one configured secret,
and by `preview_read` answering only the session holding the open
`verify` task. Ask 2 puts the boundary to the owner.

### 5. Configuration, not code (D067)

The token secret's name and the project path join the `PREVIEW_DEPLOYS`
item as a fourth and fifth field:
`<owner>/<repo>|<workflow file>|<endpoint>|<token secret>|<project path>`.
The pair is optional: a three-field item dispatches as today and
answers that no reading is configured, rather than failing. A
malformed item, or one of the pair alone, is refused naming what was
required and found (RU-013). No code in `src/` names a repository.

## What stays impossible this way

- **Anything the preview does not serve over HTTP**: alias versions,
  CloudFormation state, CloudWatch logs, a run's output. Those are met
  from the run's log in the pull request, as today.
- **A page of the view behind its sign-in**, which needs a second
  credential, the preview's view token, and a cookie exchange. A
  criterion needing one stays verified from an attached assistant
  session.
- **Any judgement about what a page looks like**: no rendering, no
  screenshot, and no latency as a reviewer's own session would see it.
- **Open-ended exploration**: each named call is one tool with its
  arguments, written into the node's criteria beforehand.
- **A preview pinned to one pull request.** One shared stack under
  concurrency group `preview-stack`, so a second verification's
  dispatch still overwrites the deploy. A reading names the mismatch,
  it cannot prevent it: D294 on P2-N114, a node of its own by default.
- **Production.** It is never read this way.

## The children, and the repository

The work falls in both repositories, so this node keeps `repository`
clear: D156 on P2-N065 put the field into `scopeOf`, so a node's own
plan task cannot set it without its close seeing a changed scope. Its
children carry it, the shape D280's still-open default takes.

- **C1**, in **majodali/project-orchestrator-service** (RU-016,
  standing): the reading, `preview_read`, the token and the
  configuration — criteria 1 to 13. `start: approve`, because the
  repository variable O-n116-1 sets is the owner's alone (D204).
- **C2**, in **majodali/project-orchestrator**: the reviewer's page,
  the two process pages, the vocabulary rows and the service pin —
  criteria 14 to 16. After C1.

## Verification criteria

1. (C1) A `PREVIEW_DEPLOYS` item takes an optional fourth and fifth
   field, the token secret's name and the project path, as a pair. A
   three-field item answers a `verify` claim exactly as today, field
   for field, shown by a test; a malformed item, or one of the pair
   alone, is refused naming what was required and found (RU-013).
2. (C1) The preview's bearer token is read at run time from Secrets
   Manager through the function's execution role, by the module
   `src/fire/secrets.ts` uses, under one statement in `template.yaml`
   scoped to the configured secret's name. No
   `{{resolve:secretsmanager:...}}` is added and
   `docs/deploy-role-permissions.md` needs no new ARN.
3. (C1) A reading answers the endpoint, the project path, `health`
   (HTTP status and the body's `status`), `identity` (commit, project,
   invoked qualifier), the expected commit and whether the preview
   serves it. The expected commit is the pull request's
   `merge_commit_sha`, read at the time of the reading from the same
   GitHub call its details come from; tests cover a reading where it
   agrees and one where it does not.
4. (C1) A disagreeing commit is not an error: the answer names both
   commits and the seconds to wait before reading again, and the
   service polls nothing (P2-N074, criterion 2).
5. (C1) `preview_read` answers a reading only for a check node whose
   `verify` task the calling session holds open, and refuses any other
   node or caller by naming why. One reading per call.
6. (C1) `preview_read` optionally makes one named call — a tool name
   and its arguments — and answers that call's own result under a
   named answer budget (P2-N081), saying so when it truncates.
7. (C1) Every call to the preview is one HTTP request: `GET /health`,
   and a single `tools/call` POST with no `initialize` handshake, as
   `scripts/preview-endpoint-check.sh` does. No new dependency (R14).
8. (C1) The `task_open` answer of a `verify` step carries a reading
   inside each existing `preview[]` entry, and leaves `pullRequests`
   (P2-N087) and the dispatch's own fields (P2-N074) unchanged field
   for field, shown by a test.
9. (C1) No code in `src/` branches on a repository or project name for
   this (D067), and a repository with no reading configured answers a
   `verify` claim exactly as today, shown by a test.
10. (C1) A preview that cannot be reached, answers other than 200 or
    answers no commit never fails the claim or the tool: the reason is
    in the answer, the pattern P2-N074's criterion 7 set.
11. (C1) No token value reaches an answer, a log line, a refusal
    message or the journal. A test asserts a reading's answer carries
    no token, including when the call failed.
12. (C1) End to end against this pull request's own preview
    deployment (P2-N063): `preview_read` answers the preview serving
    the merge commit the run deployed, and one named call's result.
    Recorded whichever way it falls (RU-019).
13. (C1) Build, tests, lint, format, `sam validate --lint` and the
    route check pass, and the pull request changes none of the five
    files the service owns.
14. (C2) `.claude/agents/reviewer.md` replaces P2-N075's text: a
    reviewer makes no call to the preview but reads `preview_read`,
    takes the commit from that answer, records the endpoint, the
    project path, the expected commit and the commit answered, and
    names a criterion's own call in the node's criteria; it no longer
    directs a session to call the preview with
    `PREVIEW_MCP_AUTH_TOKEN`; and it names the one case that still
    goes to an attached assistant session, a criterion needing a page
    of the view behind its sign-in. `sync_agents.ts --check` is
    clean.
15. (C2) `docs/process/task-loop.md` (Pull requests and done) and
    `docs/process/how-we-work.md` say that the service reads the
    preview on the reviewer's behalf and a reviewer session calls it
    not at all. task-loop.md is at its 300-line bound, so a line goes
    for each added; how-we-work.md is at 200 and stays within it.
16. (C2) `docs/vocabulary.md` carries a row for each term ask 3
    ratifies; `package.json` pins project-orchestrator-service at C1's
    merge commit; `npm run check`, `npm run render` (no diff),
    `npm test`, `npm run lint` and `npm run format` pass, and no pull
    request changes one of the five files the service owns.

## Owner actions

- **O-n116-1** — extend the `PREVIEW_DEPLOYS` repository variable with
  the fourth and fifth fields: the preview token secret's name
  (`project-orchestrator-service-preview/mcp-auth-token`, O-prev-3) and
  the project path the preview serves (`PREVIEW_MCP_PROJECTS`, D150).
  Set before C1's merge and that merge's deploy carries it; set after,
  and the next deploy does. Nothing else: no IAM change, no new
  secret, nothing per pull request.

## Decisions for the gate

Three questions go to the owner at this close, each with its options
and default in the view; this plan is written to the defaults.

1. **A write tool through a named call?** Default: yes, any tool the
   preview serves — its only project is the fixture (D150) and
   P2-N114's criterion 12 needed a claim on it. The alternative is a
   read-only list (`service_identity`, `plan_read`, `open_decisions`),
   and a criterion needing a write stays with an attached assistant.
2. **The production function holding the preview's bearer token.**
   D151 bars the reverse; this direction is new. Default: accept it on
   design 4's bounds. The alternative is `/health` extended to carry
   the commit, no token in the service and no named call — leaving a
   criterion's own call where it is today.
3. **Ratify or strike the three terms**: *a reading*, what the service
   answers about a preview at one moment; *the expected commit*, the
   pull request's current `merge_commit_sha`, which `preview.yml`
   deploys; *a named call*, one preview tool call a node's criteria
   name and the service makes. Default: ratify all three.

## References

[P2-N063's plan](p2-n063-verify-before-deploy.md) and
[specification](../specs/p2-n063-verify-before-deploy.md), for the
preview, its bounds and O-prev-1 to O-prev-7; P2-N074 (the dispatch)
and P2-N087 (the pull request's description and checks), the two
answers this builds beside; D269 on P5-N007, the refusal that sent the
work here; D292 and D294 on P2-N114, the wrong commit and the shared
stack; D067, D148, D150, D151, D156, D204, D280, RU-013, RU-016,
RU-019, R14. The service's own source at `e5a8716`, every file and
line named above.
