# The bare address redirecting to the UI — specification (P2-N309)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, the session that verifies it,
and the owner. Assumes
docs/plans/p2-n309-bare-address-redirect.md (the node's plan, which
holds the design, the reading of the source and why the live curl is
not a criterion) and does not repeat it.

This specification supersedes that plan's criteria list. The design is
unchanged: one route key, `GET /`, and one `app.get("/")` answering
`302` to a host-relative `/view`. What this step adds is the depth the
work needs — the three pieces of work the plan's criteria did not name,
one correction to the plan, and who takes each of the two readings.

Read from the service's source at `8b85e0b`, the deployed commit:
`template.yaml`, `src/httpApp.ts`, `src/view/routes.ts`,
`test/routeGatewayCoverage.test.ts`, `test/previewEndpointCheck.test.ts`,
`scripts/preview-endpoint-check.sh`,
`test/deployRolePermissionCoverage.test.ts`,
`.github/workflows/preview.yml` and `.github/workflows/deploy.yml`.

## 1. What this specification settles

Five things the plan left open or got wrong.

1. **The plan names the wrong resource.** It cites `ServiceApiMapping`
   as the production mapping that carries no `ApiMappingKey`. The
   resource is `ServiceDomainApiMapping` (`template.yaml:936`), with
   `Condition: HasDomain`, `DependsOn: HttpApiApiGatewayDefaultStage`,
   `ApiId: !Ref HttpApi`, `DomainName: !Ref ServiceDomainName` and
   `Stage: "$default"`. The plan's conclusion stands — the mapping
   carries no key, so the domain maps at its root — but the name in
   the plan is wrong and is corrected here.
2. **The existing endpoint check's fake `curl` answers by method, not
   by path.** `test/previewEndpointCheck.test.ts`'s `FAKE_CURL` answers
   `${FAKE_HEALTH_STATUS:-200}` to *every* non-`POST` invocation. A
   third `GET` check added to the script would be answered `200` by
   that fake, so the existing case "passes both checks …" would fail
   until the fake branches on the requested path. The plan's criterion
   4 said "beside the two checks already there" and did not name this.
3. **The script's checks are numbered in their own output.** Every
   progress and failure line in `scripts/preview-endpoint-check.sh`
   reads `check 1/2` or `check 2/2`. A third check renumbers all of
   them. No existing assertion matches on those strings, so the
   renumbering breaks nothing, but it is work and is named here.
4. **The new check must read the raw `Location` header.** `curl`'s
   `%{redirect_url}` is the *resolved absolute* URL curl would follow,
   so it answers `https://<host>/view` for a host-relative `Location`
   and cannot tell `/view` from `https://host/view`. A check built on
   it would pass a regression that names the host — the one thing the
   node's outcome rests on. The check reads the response headers
   instead.
5. **Who takes which reading.** The preview deploy runs on
   `workflow_dispatch` and `schedule` only, never a `pull_request`
   event (`.github/workflows/preview.yml`, D151's four bounds), and
   the preview stack is held by one verification at a time through
   `preview_reserve`, which the reviewer holds. So the execute step
   cannot take the preview reading; it takes the owner's-domain
   reading, and the verify step takes the preview one. Criteria 10 and
   11 below say so.

## 2. What was read and confirmed, not assumed

- **No route for `/` exists on either side.** `template.yaml` declares
  39 `AWS::ApiGatewayV2::Route` resources and not one `RouteKey` is
  `GET /`; `grep` for a handler registered at `"/"` across `src/`
  finds none. The new one is the fortieth.
- **`HealthRoute` is the shape to copy.** `template.yaml:1002-1005`:
  `ApiId: !Ref HttpApi`, `RouteKey: "GET /health"`,
  `Target: !Sub "integrations/${McpIntegration}"`. Nothing else.
- **`DisableExecuteApiEndpoint` is not set anywhere in the template**,
  so the execute-api address keeps answering beside the domain.
- **The coverage test needs no edit.** `segmentsOf("/")` filters out
  both empty strings and returns the empty segment list, on the
  application side and the template side alike, so `pathsMatch("/", "/")`
  is true on a zero-length match. `appRoutes()` skips only the `/*`
  entry Hono records for `app.use("*", …)`, so a route registered at
  `"/"` is kept. Both `describe` blocks generate their cases from those
  two lists, so each gains one passing case for `GET /` with no source
  change and no `EXEMPTIONS` entry.
- **No view guard touches `/`, twice over.** `isViewPath(path)` is
  `path === "/view" || path.startsWith("/view/")`, and
  `securityHeaders`, `methodGuard`, `configGuard` and `cookieGuard`
  each open with a `return next()` for a path it rejects. Separately,
  all four are registered by `registerViewRoutes`, which `createApp`
  calls *after* `app.get("/health")`, and Hono composes matched
  handlers in registration order — so a handler registered beside
  `/health` returns before those middlewares are reached at all.
- **`/view` sends a signed-out reader on itself.** `cookieGuard`
  answers `c.redirect(SIGN_IN_PATH, 303)` for a `/view` path with no
  valid cookie. So `/` → `/view` → `/view/sign-in` needs nothing of
  this node.
- **The resource type needs no IAM change.**
  `AWS::ApiGatewayV2::Route` already has an entry in
  `COVERED_RESOURCE_TYPES`
  (`test/deployRolePermissionCoverage.test.ts:91`), production and
  preview both naming
  `ApiGatewayV2AuthoringHasNoResourceLevelPermissions`.
- **The preview check needs no new environment variable.**
  `.github/workflows/preview.yml` already passes `ENDPOINT`,
  `AWS_REGION`, `AUTH_TOKEN_SECRET_NAME`, `MCP_PROJECT` and
  `EXPECTED_COMMIT`, and runs the script from the deployed ref's own
  workspace, so a pull request's own version of the script is what
  runs.
- **`deploy.yml` has no post-promote endpoint check.** It smoke-tests
  the `preprod` Function URL, which never touches API Gateway, then
  promotes `live`. Production gains no check here (section 4).

## 3. The fence

`p2-n309-root-route`, added under this task, derived from `service-repo`
(the root fence D609 approved, which supersedes D555's "leave the
service repository without a root fence" of two days earlier). It
selects `template.yaml`, `src/httpApp.ts`, `test/`,
`scripts/preview-endpoint-check.sh` and `docs/`.

The rest of `src/` and `scripts/`, `README.md`, `package.json` and
`package-lock.json` stay outside: no guard, no view route, no deploy
script and no dependency changes. `docs/` is left in for an operational
note, as P2-N299's fence does — a note is not required by any criterion,
but a fence cannot be widened while an execute task stands on the node,
so the room is given now rather than wedging the worker. `.github/` and
`ops/` are outside the root fence itself, which is what makes criterion
9 structural rather than a promise.

## 4. The acceptance check

None. P2-N269's acceptance check works because its oracle
(`plugin/scripts/sync_agents.ts --check`) lies outside that node's
fence. Here every path that could serve as an oracle — the new test,
`test/routeGatewayCoverage.test.ts`, `test/previewEndpointCheck.test.ts`
— is inside `test/`, which this node's fence includes, so no pair would
be provably disjoint and the write would be refused (the disjointness
rule, docs/process/state-model.md). The node is judged by its criteria
and the repository's own checks instead.

## 5. The tools

None named; the project's defaults fill all three points. The node adds
no workflow and needs no tool run of its own.

## 6. Criteria

1. `template.yaml` declares exactly one new resource, of type
   `AWS::ApiGatewayV2::Route`, whose `ApiId`, `RouteKey` and `Target`
   are `!Ref HttpApi`, `"GET /"` and
   `!Sub "integrations/${McpIntegration}"` — the same three properties
   `HealthRoute` carries, with nothing else. The 39 route keys the file
   declares today are unchanged, none is added or removed besides this
   one, and no `HasDomain` resource, parameter, condition or output is
   touched: `ServiceDomainName`, `ServiceDomainApiMapping`,
   `ServiceDomainAliasRecord` and the domain-name resource keep their
   text.
2. `src/httpApp.ts` registers `app.get("/")` inside `createApp`, before
   its `registerViewRoutes(app, …)` call, answering `302` with a
   `Location` of `/view` followed by the request's own query string
   unchanged: `GET /` answers `/view`, `GET /?ref=abc` answers
   `/view?ref=abc`. The handler reads no cookie, sets no cookie, and
   makes no GitHub, AWS or state read.
3. The answer to `GET /` carries no view security header and passes
   through no view guard, the standing `/health` already has. No
   `isViewPath` test, no `viewSecurityHeaders` entry and no guard in
   `src/view/routes.ts` changes.
4. A new test file under `test/`, built on `createApp()` with no
   options, asserts for `GET /`: the status is `302`; `Location`
   compared as a whole string is exactly `/view`; `Location` matches
   neither `^https?:` nor `^//`, so it names no scheme and no host;
   `GET /?ref=abc` answers `Location: /view?ref=abc`; and neither
   answer carries a `Set-Cookie` header.
5. `test/routeGatewayCoverage.test.ts` passes with no edit to its
   source and no new `EXEMPTIONS` entry: both of its generated suites
   gain a passing case for `GET /`.
6. `scripts/preview-endpoint-check.sh` gains a third check that fails
   the run unless `GET ${BASE_URL}/` answers `302` with a `Location`
   response header of exactly `/view`. It reads that header from the
   response itself — `curl`'s `-D` header dump or `-i`, matched
   case-insensitively with the trailing carriage return stripped —
   and never from `%{redirect_url}`, which resolves to an absolute URL
   and so would pass a `Location` that names the host. The script keeps
   `set -euo pipefail`, requires no new environment variable, and its
   progress and failure lines are renumbered `1/3`, `2/3`, `3/3`.
7. `test/previewEndpointCheck.test.ts` covers the new check passing and
   failing, beside the five cases already there. Its `FAKE_CURL`
   answers by requested path — `/health` from `FAKE_HEALTH_STATUS`, `/`
   from new variables for its status and the `Location` it writes to
   the `-D` header file, the `POST` branch unchanged — and the
   `bash -n` case, the `BASE_URL` case and both existing failure cases
   still assert exactly what they assert today.
8. `/health`, `/mcp`, `/mcp/{owner}/{repo}`, `/github/webhook` and
   every `/view` path answer as they do today: no handler, guard, route
   key, security header or CORS rule of theirs changes. No assertion in
   an existing test is removed or weakened; an expectation this
   behaviour forces may be updated, and each one is named in the pull
   request.
9. No file under `.github/workflows/` and none under `ops/` changes —
   both outside the `service-repo` fence this node's fence derives from
   — so the node keeps the project's default merge rule and needs no
   merge by hand (D509). The service repository's checks pass: build,
   tests, lint, format, `sam validate --lint` and the route check.
10. The execute step records in the pull request, before its close,
    `GET /health` on `https://orchestrator.collab-build.net` with the
    status code it answered, whichever way it falls (RU-019). It is a
    reading of whether the root mapping reaches the application at the
    owner's host, not a pass condition.
11. The verify step records the preview endpoint check's own answer for
    `GET /`: a preview deploy of this pull request's merge ref,
    reserved with `preview_reserve` and dispatched by hand, with the
    run named and the check's `3/3` line quoted. A preview that runs
    and answers anything but `302` with `Location: /view` is a failed
    verification. If the preview stack is unavailable — the gate
    refuses the dispatch, the stack is torn down, or AWS refuses the
    deploy — that is recorded with its reason and the criterion is met
    by the record (RU-019).

## 7. What stays out

- **No production endpoint check.** `deploy.yml` gains no step after
  its promote: the GitHub App cannot touch a workflow file (D509),
  which would force `owner-approves` and a merge by hand for a
  one-route change. A production endpoint check is a separate node, not
  asked as a decision here, because an open decision on this node would
  stop its `execute` step over a question about different work.
- **No `HEAD /`, no `ANY /`.** `GET /` is what a reader typing the
  address sends.
- **No redirect to a project's own tree.** `/view` is the index over
  this deployment's projects (P2-N057 criterion 1), and `/view/go` is
  the route that takes a reader on to one.
- **No IAM, no new resource type, no new dependency, no new
  environment variable.**

## 8. Terms introduced

No terms introduced. "Route key", "the view", "the preview endpoint
check" and "the fence" are the words the service's own source, this
project's plans and docs/process/state-model.md already use.

## 9. References

[The node's plan](../plans/p2-n309-bare-address-redirect.md);
[Operations on AWS from source control](../plans/p2-n223-aws-operations.md),
the parent; [UI served under the owner's domain](../plans/p2-n290-owner-domain.md);
[the state model](../process/state-model.md), the disjointness rule and
the field rules; [the task loop](../process/task-loop.md). P2-N054,
P2-N057, P2-N069, P2-N072, P2-N073 (the preview endpoint check),
P2-N269 (the one acceptance check in the plan today); D151, D509, D555,
D609; RU-019. The service's source at `8b85e0b`, the files named at the
head of this specification.
