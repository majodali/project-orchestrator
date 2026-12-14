# The bare address redirecting to the UI (P2-N309)

Status: planned (T1272, 2026-12-14). Child of [Operations on AWS from source
control, with guardrails](p2-n223-aws-operations.md), added at the owner's
instruction on 2026-12-14 ("Yes it should redirect"), after the owner typed
the bare address first and `https://orchestrator.collab-build.net/` answered
`404 {"message":"Not Found"}`. Reader: the session that specifies or
executes this node, and the owner at its gate. The work is in
majodali/project-orchestrator-service; this plan lives here, as every
service node's does. Read from the service's source at `8b85e0b`, the
deployed commit — `template.yaml`, `src/httpApp.ts`, `src/view/routes.ts`,
`test/routeGatewayCoverage.test.ts`, `test/previewEndpointCheck.test.ts`,
`scripts/preview-endpoint-check.sh`, `scripts/smoke-test.sh`,
`.github/workflows/deploy.yml`, `test/deployRolePermissionCoverage.test.ts`
— and from this repository at `0c3dc37`.

## What this step settles

That the 404 is a missing route and not a missing page; which two files
carry the redirect; why one route key serves the owner's domain and the
execute-api address together; where the change is proven before it merges;
and why the owner's own curl of the live domain is not one of this node's
criteria.

## What exists today, read in the source and not assumed

- **No route for `/` exists on either side.** `template.yaml` declares about
  forty `AWS::ApiGatewayV2::Route` resources explicitly (P2-N069) and not
  one of their `RouteKey`s is `GET /`; `src/httpApp.ts` registers
  `/health`, `/mcp` and `/mcp/:owner/:repo`, and `registerViewRoutes`
  registers the `/view` paths. So a request for `/` is refused by API
  Gateway before it reaches the Lambda at all, which is why the answer is
  API Gateway's own `{"message":"Not Found"}` and not a page of the
  service's.
- **Both sides are already checked against each other.**
  `test/routeGatewayCoverage.test.ts` reads `template.yaml`'s `RouteKey`s
  and the Hono app's own `app.routes`, and fails a path registered on one
  side without its counterpart on the other, in both directions (P2-N069
  criterion 2, P2-N072). A `GET /` added to one file alone therefore fails
  the suite, not only production.
- **The redirect shape is already in the source.** The old single-project
  paths answer `c.redirect(target, 302)` with a host-relative target and the
  request's own `search` carried over (`src/view/routes.ts`, `/view/node/:id`
  and `/view/task/:id`, P2-N054 and P2-N057 criterion 3). Hono writes that
  target into `Location` as given, so it names no host.
- **The view's guards all skip a path outside `/view`.** `methodGuard`,
  `configGuard` and `cookieGuard` each open with `if (!isViewPath(c.req.path))
  return next();`, and `isViewPath` is `path === "/view" || path.startsWith("/view/")`
  (`src/view/routes.ts`). A handler for `/` therefore needs no view cookie
  and sets none, exactly as `/health` needs none.
- **One route key serves both hosts.** The production `ApiMapping` carries
  no `ApiMappingKey` and maps `DomainName` at the root of the same
  `HttpApi` (`template.yaml`, `ServiceDomainApiMapping`; P2-N290), and
  `DisableExecuteApiEndpoint` is not set, so the execute-api address keeps
  answering. A path answers alike at both, and a `Location` that names no
  host keeps the reader on the host they arrived at.
- **The preview proves gateway routing; the smoke test does not.**
  `scripts/smoke-test.sh` runs against the `preprod` **Function URL**,
  which never touches API Gateway, so it cannot prove a route key;
  `scripts/preview-endpoint-check.sh` runs against the preview stack's own
  API Gateway `Endpoint` after `live` is promoted, and exists for exactly
  the fault class P2-N054 found. `.github/workflows/deploy.yml` has no
  equivalent step after its promote.
- **This resource type is already covered.** `AWS::ApiGatewayV2::Route` has
  an entry in `COVERED_RESOURCE_TYPES`
  (`test/deployRolePermissionCoverage.test.ts`), so another route of that
  type needs no new statement `Sid` in either deploy-role page.
- **The preview stack has no domain.** `HasDomain` is false there, so the
  preview exercises the route key and not the custom domain.

## The design

Two lines of declaration and one handler.

1. **`template.yaml`** gains one resource, `RootRedirectRoute`, of type
   `AWS::ApiGatewayV2::Route`, with `ApiId: !Ref HttpApi`,
   `RouteKey: "GET /"` and `Target: !Sub "integrations/${McpIntegration}"`
   — the same integration and `live` alias every other route targets.
   Nothing else in the template changes: not the four `HasDomain`
   resources, not `DisableExecuteApiEndpoint`, not another route key.
2. **`src/httpApp.ts`** registers `app.get("/")` beside `/health`, before
   `registerViewRoutes`, answering `c.redirect("/view" + new URL(c.req.url).search, 302)`.
   It is outside `/view`, so no view guard runs on it and no cookie is
   required or set; a signed-out reader is carried to `/view`, which sends
   them to `/view/sign-in` itself.

`302` and not `301`: it matches every redirect the source already writes,
and a browser does not cache it, so the answer can be changed by a later
merge rather than living in readers' caches. The redirect goes to `/view`,
the index over this deployment's projects, not to one project's tree: the
index is what `/view` is for (P2-N057 criterion 1).

### Where it is proven

- **Before the merge, statically:** the new unit test and
  `routeGatewayCoverage`, which now has `GET /` on both sides to agree on.
- **Before the merge, against a real API Gateway:**
  `scripts/preview-endpoint-check.sh` gains a third check, so the pull
  request's own preview deploy answers `GET /` with `302` and
  `Location: /view` through API Gateway, or fails the run.
- **Before the merge, at the owner's host:** `GET /health` on
  `https://orchestrator.collab-build.net` answers `200` today, which shows
  the root mapping reaches the application at that host. With the preview
  reading above, the pair covers both hosts without waiting for a deploy:
  the mapping carries no path key and the redirect names no host.

### Why the live curl is not a criterion

The owner's note asks for "the live check after the deploy". This node's
pull request merges when its **verification** closes (the task loop), and
the production deploy runs after that, so no session under this node can
read the owner's domain answering the redirect: the reading exists only
once the node is done. Rather than spend a second execute round and a
second pull request on one curl (the shape D764 chose for P2-N290's apply
record), the node is verified on the three proofs above, and the owner's
own first visit to the bare address is the confirmation. If it does not
redirect, the node offers `execute` again and nothing was lost.

## What stays out

- **No workflow file changes.** `.github/workflows/deploy.yml` gains no
  post-promote endpoint check here: the App cannot touch a workflow file
  (D509), which would force `owner-approves` and a merge by hand for a
  one-route change. A production endpoint check is worth its own node.
- **No other path gains a handler.** A request for any path that is
  neither `/`, `/health`, `/mcp…` nor `/view…` keeps answering API
  Gateway's 404.
- **No `HEAD /` and no `ANY /`.** `GET /` is what a reader typing the
  address sends.
- **No IAM, no new resource type, no new dependency.**

## Verification criteria

Superseded by [the specification](../specs/p2-n309-bare-address-redirect.md)
(T1276, 2026-12-14), which carries the node's current criteria list: it
keeps this design unchanged and adds the three pieces of work this list
did not name (the endpoint check's fake `curl` answering by method
rather than path, the renumbering of the script's own check lines, and
reading the raw `Location` header rather than curl's `%{redirect_url}`),
and it says which step takes each of the two readings. The list below is
kept as the plan step's own record.

1. `template.yaml` declares one new route resource with
   `RouteKey: "GET /"`, `ApiId: !Ref HttpApi` and the same
   `integrations/${McpIntegration}` target every other route carries. No
   other route key is added, removed or changed, and no `HasDomain`
   resource, parameter, condition or output is touched.
2. `src/httpApp.ts` registers `app.get("/")` outside `/view`, answering
   `302` with a host-relative `Location` of `/view` and the request's own
   query string carried over unchanged. The handler reads no cookie and
   sets none.
3. A test in `test/`, built on `createApp`, asserts that `GET /` answers
   `302`; that `Location` is exactly `/view`, with no scheme and no host;
   that `GET /?ref=abc` answers `Location: /view?ref=abc`; and that the
   answer carries no `Set-Cookie`. `test/routeGatewayCoverage.test.ts`
   passes unchanged, with `/` now on both sides.
4. `scripts/preview-endpoint-check.sh` fails the run unless `GET /` on the
   API Gateway endpoint answers `302` with `Location: /view`, and
   `test/previewEndpointCheck.test.ts` covers that check passing and
   failing, beside the two checks already there.
5. Two readings are recorded in the pull request, whichever way each falls
   (RU-019): `GET /health` on `https://orchestrator.collab-build.net`
   before the merge, with its status code; and this pull request's own
   preview endpoint check answering `GET /` with `302` and
   `Location: /view`, named by its run.
6. `/health`, `/mcp`, `/mcp/{owner}/{repo}`, `/view`, `/view/sign-in` and
   `/view/{proxy+}` answer as they do today: no handler, guard, route key
   or security header of theirs changes. No assertion in an existing test
   is removed or weakened; an expectation this behaviour forces may be
   updated, each one named in the pull request.
7. No file under `.github/workflows/` changes, so the node keeps the
   project's default merge rule and needs no merge by hand (D509). The
   service repository's checks pass: build, tests, lint, format,
   `sam validate --lint` and the route check.

## Decisions for the owner, asked at this gate

No decisions. The owner's instruction of 2026-12-14 settled that the bare
address should redirect; the status code, the target and where the change
is proven are the plan step's own, and every criterion above can be met in
one round.

## Terms introduced

No terms introduced. "Route key", "the view" and "the preview endpoint
check" are the words the service's own source and this project's plans
already use.

## References

[Operations on AWS from source control](p2-n223-aws-operations.md), the
parent; [UI served under the owner's domain](p2-n290-owner-domain.md), the
root mapping and the four `HasDomain` resources; P2-N054, P2-N057, P2-N069,
P2-N072, P2-N073 (the preview endpoint check); D509, D764; RU-019;
[the node title rules](../process/node-titles.md). The service's source at
`8b85e0b`, the files named at the head of this plan.
