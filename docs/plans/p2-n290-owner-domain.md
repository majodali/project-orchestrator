# UI served under the owner's domain (P2-N290)

Status: planned (T1195, 2026-12-08). Child of [Operations on AWS from
source control, with guardrails](p2-n223-aws-operations.md), added at the
owner's instruction on 2026-12-08: "The domain will be
orchestrator.collab-build.net. Let me know how to apply the IAM changes."
Reader: the session that specifies or executes this node, and the owner at
its gate. The work is in majodali/project-orchestrator-service; this plan
lives here, as every service node's does. Read from the service's source
at `4ff8a66`, the deployed commit — `template.yaml`, `ops/iam/*.json`,
`scripts/{deploy,ops-apply}.sh`, `.github/workflows/*.yml`,
`src/view/{routes,viewAuth,html}.ts`,
`test/deployRolePermissionCoverage.test.ts`, `docs/runbook.md`.

## What this step settles

The host name is the owner's. This plan settles which resources declare
it, how it is switched on and off without touching the old address, which
two IAM statements the deploy role gains and how they reach AWS, and what
the owner does by hand. It supersedes decision 9 of [the service skeleton
plan](../archive/plans/p2-n002-service-skeleton.md) ("deployed to the
default endpoint URL with no custom domain... a custom domain buys nothing
until the endpoint is shared"), which deferred a domain to the Backlog;
`template.yaml`'s comment at the `HttpApi` resource still says "No custom
domain (plan decision 9)", a contradiction the execute step corrects.

## What exists today, read in the source and not assumed

- **The API has no domain and a fixed stage.** `HttpApi`
  (`AWS::Serverless::HttpApi`) sets `StageName: "$default"`, so the
  invoke URL carries no stage segment and the `Endpoint` output is
  `https://025si0pve6.execute-api.us-west-2.amazonaws.com` in production.
  Every route is declared explicitly (`AWS::ApiGatewayV2::Route`, about
  forty of them, P2-N069), so a root-mapped domain changes no path.
- **Nothing in `src/` holds the host.** No base-URL setting exists;
  `grep -rn "execute-api" src/` answers only `awsSigV4.ts`'s own
  `${service}.${region}.amazonaws.com` construction and the S3 marker's
  bucket host. The production address is written down in three places
  only: each repository's `.mcp.json`, `README.md`, and the App's Webhook
  URL (`docs/runbook.md`, O-N025-3).
- **The view is tied to no host, and its cookie to one.**
  `viewCookieHeader` (`src/view/viewAuth.ts`) sets `HttpOnly; Secure;
  SameSite=Strict; Path=/view` and **no `Domain` attribute**, so the
  cookie belongs to the host that set it: the owner signs in once at the
  new host and the old host's session is unaffected. `methodGuard`
  (`src/view/routes.ts`) compares the `Origin` header's host with
  `new URL(c.req.url).host`, the host the request was made to, and the CSP
  (`viewSecurityHeaders`, `src/view/html.ts`) names `'self'` and `'none'`
  only; both hold at any host.
- **API Gateway is already granted; ACM and Route 53 are not.** The
  production document's `ApiGatewayV2AuthoringHasNoResourceLevelPermissions`
  allows `apigateway:POST|GET|PATCH|DELETE` on `"*"`, covering a domain
  name and an API mapping; neither `ops/iam/deploy-role.policy.json` nor
  `ops/iam/operations-boundary.policy.json` names one `acm:` or `route53:`
  action.
- **So the boundary is the binding constraint.** It is attached to both
  deploy roles as a permissions boundary, and
  `ops/iam/operations-role.policy.json` denies the operations role
  `iam:CreatePolicyVersion`, `iam:SetDefaultPolicyVersion`,
  `iam:DeletePolicyVersion` and `iam:DeletePolicy` on
  `policy/ops-project-orchestrator-service-boundary`. A statement added to
  the deploy role grants nothing until the boundary names the same
  actions, and only the owner can version the boundary — a bootstrap
  document (`ops/iam/manifest.json`, `kind: "bootstrap"`), pasted by hand.
- **The apply path itself is proven.** Ops apply run 47585969278 ran plan,
  waited for the owner's approval and applied, and the following
  production and preview deploys passed (`docs/ops-apply-first-run.md`);
  the containment check, run 47894994053, was denied all four attempts
  (P2-N233's note). This node therefore needs no dependency on P2-N233,
  whose own verification is held only for its review.
- **Every resource type needs a Sid in both documents.**
  `test/deployRolePermissionCoverage.test.ts` fails a pull request that
  adds a `Type: AWS::*` to `template.yaml`'s `Resources` block without an
  entry in `COVERED_RESOURCE_TYPES` naming a statement Sid present in
  **both** `docs/deploy-role-permissions.md` and its preview sibling. There
  is room: the production document minifies to 6,172 characters
  (`jq -c . | wc -c`, 2026-12-08) against IAM's 10,240-character inline
  role policy limit, and the owner recreated this role once already "due
  to a text size limitation" (D587).
- **An optional parameter has a pattern here.** `HELD_STATE` and two
  others reach `sam deploy` as an override `scripts/deploy.sh` omits
  entirely when its environment variable is empty, because
  `--parameter-overrides` refuses an empty shorthand value (P2-N099,
  fault A); `preview.yml` sets its own env block and passes none of
  production's variables.

## The design

### 1. Four resources, each conditioned on the parameter

`template.yaml` gains a condition, `HasDomain`, true when the `DomainName`
parameter is not empty, and four resources that carry it:

1. `AWS::CertificateManager::Certificate` — `DomainName` the parameter,
   `ValidationMethod: DNS`, and one `DomainValidationOptions` entry whose
   `DomainName` is **identical** to it with `HostedZoneId` the parameter.
   CloudFormation then validates the certificate itself: validation "is
   handled automatically if ... the certificate domain is hosted in Amazon
   Route 53, the domain resides in your AWS account, and you are using DNS
   validation", and an unequal pair "will result in failure to create the
   domain validation records in Route53" (CloudFormation Template
   Reference, `AWS::CertificateManager::Certificate`, read 2026-12-08). No
   `SubjectAlternativeNames`, no wildcard, no apex.
2. `AWS::ApiGatewayV2::DomainName` — the parameter, with one
   `DomainNameConfigurations` entry: `EndpointType: REGIONAL`,
   `SecurityPolicy: TLS_1_2`, `CertificateArn` a `Ref` to it.
3. `AWS::ApiGatewayV2::ApiMapping` — `ApiId: !Ref HttpApi`,
   `Stage: "$default"`, no `ApiMappingKey`, so the domain maps at its root
   and `/view`, `/health` and `/mcp/<owner>/<repo>` answer at the paths
   they answer at today.
4. `AWS::Route53::RecordSet` — an A alias in the hosted zone the
   parameter names, `Name` the domain, `AliasTarget` the domain name
   resource's `RegionalDomainName` and `RegionalHostedZoneId`
   (CloudFormation Template Reference, `AWS::ApiGatewayV2::DomainName`,
   read 2026-12-08). IPv6 (a second AAAA alias) is not in this slice.

`DisableExecuteApiEndpoint` is **not** set, so the execute-api address
keeps answering (§5). Raw resources, not SAM's `Domain` property on the
`HttpApi` resource: a raw resource takes `Condition`, which is what keeps
the preview stack and an unset variable clear of all four, and the
template declares every other `AWS::ApiGatewayV2::*` resource raw already
(P2-N015, I4). The one thing left to the work is the mapping's ordering
against the stage SAM generates: the execute step reads that stage's
logical id out of `sam build`'s transformed template and names it in a
`DependsOn`, rather than assume CloudFormation orders the mapping after
the stage.

### 2. Two parameters, and the switch

`DomainName` and `HostedZoneId`, both `Type: String`, both `Default: ""`.
`scripts/deploy.sh` passes each as an override only when its environment
variable (`DOMAIN_NAME`, `HOSTED_ZONE_ID`) is non-empty, exactly as
`HELD_STATE` is passed; `deploy.yml` sets them from
`vars.SERVICE_DOMAIN_NAME` and `vars.SERVICE_HOSTED_ZONE_ID`;
`preview.yml` sets neither, so the preview stack declares no domain
resource and cannot collide over the one domain name. Neither value is a
secret and neither reaches `src/`. The two variables are the switch:
unset, the merged template changes nothing; set, the next Deploy creates
the domain; cleared, it removes it (§5).

### 3. The deploy role's two new statements

Two statements in `ops/iam/deploy-role.policy.json`, embedded in
`docs/deploy-role-permissions.md` by `scripts/sync-ops-iam-docs.mjs`, each
action cited to the service authorization reference as the document's
other statements are (ACM and Route 53 tables, read 2026-12-08):

| Statement | Actions, resources and conditions |
| --- | --- |
| `AcmCertificateForTheCustomDomain` | `acm:RequestCertificate` on `*`, the one resource the action takes, conditioned on `acm:ValidationMethod` `DNS` and `acm:DomainNames` the one domain; `acm:DescribeCertificate`, `acm:DeleteCertificate`, `acm:AddTagsToCertificate` and `acm:ListTagsForCertificate` on `arn:aws:acm:<REGION>:<ACCOUNT_ID>:certificate/*`, the id not being known before the request |
| `Route53RecordsInTheOneHostedZone` | `route53:ChangeResourceRecordSets`, `route53:ListResourceRecordSets` and `route53:GetHostedZone` on the one hosted zone's ARN, the change conditioned on `route53:ChangeResourceRecordSetsNormalizedRecordNames` matching the domain and `_*.<domain>` and on `...RecordTypes` being `A` or `CNAME`; `route53:GetChange` on `arn:aws:route53:::change/*`, the only resource type it takes |

`route53:ChangeResourceRecordSetsActions` is left off this slice: which
of `CREATE`, `UPSERT` and `DELETE` CloudFormation issues for a validation
record has not been read here, and a condition that guesses fails a
deploy rather than containing one (§5 lists the tightening). No API
Gateway statement is added: the existing one allows the four verbs on
`"*"`, and `apigateway:PUT`, which the production role does not hold, is
needed for neither a domain name nor a mapping.

The **preview** document carries a statement with the same Sid for each
new type — the coverage test's demand — but as a `Deny`: the preview
stack declares none of these resources, and a preview run must never
reach the owner's hosted zone. Granting the preview role the same access
instead buys nothing and widens what one stray variable could change.

`ops/iam/operations-boundary.policy.json` gains the same two statements,
with the same resources and conditions, so the ceiling stays as narrow as
the grant. The operations role cannot apply it, so the owner pastes the
new policy version in the IAM console — a bootstrap document, as O11's
were. The runbook gains that step beside O11 and O12.

### 4. The order of operations

Each step is the owner's, in this order: (1) paste the new version of
`ops-project-orchestrator-service-boundary` in the console and make it
default; (2) merge this node's pull request — the specify step raises its
merge rule to `owner-approves`, as P2-N232 and P2-N233 carry it, because
it changes `ops/` and `.github/` (D509), and the deploy the merge triggers
creates nothing new, the variables still being unset; (3) read the plan
diff of an Ops apply run and approve its `operations` environment;
(4) set `SERVICE_DOMAIN_NAME` and `SERVICE_HOSTED_ZONE_ID` and re-run
Deploy, which requests the certificate, waits for its DNS validation and
creates the domain, the mapping and the record; (5) sign in once at the
new address. Steps 1 and 3 no revert undoes; step 4 is undone by clearing
the variables (§5).

### 5. What keeps working, and what moves later

The execute-api address is untouched: no `.mcp.json`, no scheduled task
and no webhook changes on the day, and the pull request edits none of
them. What moves to the new name later, when the owner asks, each its own
change: `.mcp.json` in majodali/project-orchestrator,
majodali/project-orchestrator-service and majodali/methodology-tools
(P2-N006), after which each repository's sessions restart, a session being
unable to reload its own MCP configuration; `README.md`'s view link here
(line 43); the App's **Webhook URL** (`docs/runbook.md`, O-N025-3), the
owner's own page; the runbook's "Which address to use (node P2-N069)"
section and its `$ENDPOINT` recipes; and two tightenings held back for
want of a reading, the `route53:ChangeResourceRecordSetsActions` condition
(§3) and an AAAA alias (§1).

**Removing the domain again.** Clear both variables and run Deploy:
CloudFormation deletes the record, the mapping, the domain name and the
certificate, and the stack returns to the execute-api address alone. If
the first domain deploy does not finish — its certificate's validation
being the only step that can wait — clear the variables and run Deploy
again rather than wait the stack out. The runbook says both.

### 6. Cost and risk

A regional custom domain, a DNS-validated ACM certificate and one alias
record are each free, and the hosted zone the owner already pays for, so
the expected figure is **$0.00 a month** against the stack's measured
$0.64 (`docs/runbook.md`); the execute step records what it finds,
whichever way it falls (RU-019). The new standing power — a merged pull
request can write records in the owner's hosted zone, within the record
names and types the condition allows — is **R20**'s own power (a merged
pull request can rewrite the deploy roles) bounded the same way, so it
joins R20 rather than opening a risk of its own; the execute step says so
in `docs/open-risks.md` if R20's wording does not carry it.

## The criteria

1. `https://orchestrator.collab-build.net/view` answers the sign-in page
   over TLS with a chain that validates (`curl -o /dev/null -w
   '%{http_code} %{ssl_verify_result}'`, a verify result of 0 recorded);
   `/health` answers 200 there unauthenticated; and
   `/mcp/majodali/project-orchestrator` answers 401 without the bearer
   token and a tools list with it. All four answers recorded.
2. The certificate covers exactly `orchestrator.collab-build.net`:
   `DomainName` identical to the one `DomainValidationOptions` entry,
   `ValidationMethod: DNS`, validated through the hosted zone the
   parameter names, and no `SubjectAlternativeNames`, wildcard or apex.
3. `template.yaml` declares the certificate, the domain name, the root
   API mapping to the `$default` stage and the A alias record, each
   carrying `Condition: HasDomain`, with the mapping's `DependsOn` naming
   SAM's generated stage as `sam build`'s transformed template spells it,
   and the comment "No custom domain (plan decision 9)" replaced by one
   naming this node and the owner's instruction.
4. With `DomainName` at its default no deploy declares any of the four,
   shown by the preview run's stack resources after the merge;
   `preview.yml` passes neither variable.
5. `DomainName` and `HostedZoneId` are parameters defaulting to `""`,
   passed by `scripts/deploy.sh` from `DOMAIN_NAME` and
   `HOSTED_ZONE_ID`, omitted when empty as `HELD_STATE` is, and read in
   `deploy.yml` from `vars.SERVICE_DOMAIN_NAME` and
   `vars.SERVICE_HOSTED_ZONE_ID`. No host name, domain or zone id is a
   literal under `src/`: `grep -rn "collab-build\|execute-api" src/`
   recorded, naming nothing new.
6. `DisableExecuteApiEndpoint` is not set, and with the domain live
   `$ENDPOINT/health` and `$ENDPOINT/mcp/majodali/project-orchestrator`
   answer as they did before, both recorded. The pull request changes no
   `.mcp.json`, no scheduled task's prompt and no webhook URL, and §5
   lists every place the old address is written down.
7. The host-name ties in the UI are named and handled: the cookie carries
   no `Domain` attribute (host-only, so one fresh sign-in), the
   cross-site guard compares the request's own host, and the CSP names
   only `'self'`. A sign-in and one write through the view (a decision
   closed or a node action) are exercised at the new address.
8. The deploy role gains the two statements §3's table gives and no
   others, each action cited to the service authorization reference as
   the document's other statements are. The preview document carries a
   statement with the same Sid for each new resource type, denying those
   actions, and `COVERED_RESOURCE_TYPES` in
   `test/deployRolePermissionCoverage.test.ts` names all four types.
9. `ops/iam/deploy-role.policy.json` stays under IAM's 10,240-character
   inline role policy limit, its minified length recorded whichever way it
   falls (RU-019); the boundary document gains the same two statements,
   and the runbook carries the owner's step to paste the new boundary
   version, beside O11 and O12.
10. The two statements reach AWS through Ops apply, never by hand: the run
    id, the plan diff naming the two new Sids and the owner's approval
    recorded in `docs/ops-apply-first-run.md`'s form, with nothing printed
    naming the account number.
11. The runbook says how to remove the domain again — clear both
    variables, run Deploy, what CloudFormation deletes, what to do if the
    first domain deploy does not finish — and its "Which address to use"
    section names the new address.
12. A test asserts this slice's own wiring — each of the four resources
    carrying the condition, and `scripts/deploy.sh` omitting each override
    when its variable is unset — in the form of
    `test/deployScriptHeldState.test.ts`.
13. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named in
    the pull request. The repository's checks pass: in the service, build,
    tests, lint, format, `sam validate --lint`, the ops/iam drift check
    and the browser checks; here, `npm run check`, `npm test`,
    `npm run lint`, `npm run format` and `npm run render` with no diff. No
    pull request changes a file the service owns.
14. The month's cost of the domain and the certificate is recorded,
    whichever way it falls (RU-019). Criteria 1, 4, 6, 7, 10 and this one
    can only be measured after the owner's steps 1, 3 and 4 of §4; one ask
    of this step puts to the owner how the verification handles that.

## Terms introduced

None. "Root mapping" is API Gateway's own term for a mapping with no
mapping key; the boundary, Ops apply, the deploy roles and the preview
stack are all P2-N223's vocabulary, as is the operations environment.
