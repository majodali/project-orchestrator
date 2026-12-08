# UI served under the owner's domain — specification (P2-N290)

Status: specified (T1202, 2026-12-08). Reader: the session that executes
this node, and the owner at its gate. The plan is
[docs/plans/p2-n290-owner-domain.md](../plans/p2-n290-owner-domain.md); this
document adds the depth the execute step needs and reopens none of its
design. The work is in majodali/project-orchestrator-service, read here at
`ed9fbcf`, the deployed commit. Three decisions the plan raised are open and
parked — D713 (the owner pastes the new boundary version), D714 (the domain
and the zone id as literals), D715 (the verification waits for the domain);
this document is written on all three defaults, and §7 says what a different
answer changes.

## 1. What this step settled, by reading

**a. SAM's generated stage is `HttpApiApiGatewayDefaultStage`.** The plan
left the stage's logical id to the work. Method: `aws-sam-translator`
1.118.0, `samtranslator/model/api/http_api_generator.py` line 462 — a
string `StageName` of `$default` takes
`stage_logical_id = self.logical_id + "ApiGatewayDefaultStage"` — and a
transform of `HttpApi` as declared (`StageName: "$default"`, `Tags`),
which answered `HttpApiApiGatewayDefaultStage => AWS::ApiGatewayV2::Stage`,
`AutoDeploy: true`. The execute step confirms it against `sam build`'s own
transformed template and records what it finds (RU-019).

**b. Every condition key the plan's table uses exists, and the operators
are not free.** Read in the service authorization reference, 2026-12-08
(`list_awscertificatemanager.html`, `list_amazonroute53.html`) and
Route 53's `specifying-conditions-route53.html`:

- `acm:RequestCertificate` **has no resource type**, so `Resource` must be
  `"*"` — not something the work may narrow. It supports
  `acm:ValidationMethod` (String) and `acm:DomainNames` (ArrayOfString).
  `acm:DescribeCertificate`, `DeleteCertificate`, `AddTagsToCertificate`
  and `ListTagsForCertificate` each require the `certificate` type,
  `arn:aws:acm:${Region}:${Account}:certificate/${CertificateId}`.
- `route53:ChangeResourceRecordSetsNormalizedRecordNames`,
  `...RecordTypes` and `...Actions` are multi-valued and belong to
  `route53:ChangeResourceRecordSets` alone, so each takes a `ForAllValues:`
  operator. A record name must be lowercase and carry no trailing dot; a
  type and an action must be uppercase. That action,
  `ListResourceRecordSets` and `GetHostedZone` require
  `arn:aws:route53:::hostedzone/${Id}`; `GetChange` requires
  `arn:aws:route53:::change/${Id}`.

**c. The plan's two grants are four IAM statements.** A statement carries
one `Resource` element, and the three Route 53 keys are absent from every
call but `ChangeResourceRecordSets`, so the plan's two table rows cannot
be two statements. §2 writes the four out.

**d. "Run Deploy again" cannot undo a stuck first domain deploy.**
`CloudFormationServiceStack` in `ops/iam/deploy-role.policy.json` grants
fourteen `cloudformation:` actions and **neither `CancelUpdateStack` nor
`ContinueUpdateRollback`**. While the stack is `UPDATE_IN_PROGRESS` waiting
on the certificate's validation, CloudFormation refuses `UpdateStack`, so
the plan's §5 remedy — clear both variables and run Deploy — fails until
that update ends. The owner cancels the update in the CloudFormation console
first, with their own credentials, as O11's pastes are theirs; the runbook
says so, and no IAM action is added for it.

**e. The CSP names one host that is not `'self'`.** `viewSecurityHeaders`
(`src/view/html.ts`) builds `connect-src 'self' <extraConnectSrc>`, and
`extraConnectSrc` carries `defaultMarkerOrigin()` — the version marker's
S3 bucket host, not the API's. All else in the policy is `'self'` or
`'none'`. The plan's criterion 7 ("the CSP names only `'self'`") is
corrected in §6: what matters is that it names no host of the API's own,
so moving the API changes nothing in it. The cookie
(`src/view/viewAuth.ts`: `HttpOnly`, `Secure`, `SameSite=Strict`,
`Path=/view`, no `Domain`) and the cross-site guard (`src/view/routes.ts`:
`new URL(c.req.url).host` against the `Origin` header's host) are as the
plan read them.

**f. Where the two variables go.** `deploy.yml`'s `deploy` job has one
`env:` block (lines 54–67 at `ed9fbcf`, `AWS_REGION` through
`PREVIEW_DEPLOYS`); the two new lines go there. `preview.yml` sets its own
env on its deploy step (lines 183–203) and gets neither. Production passes
no `HELD_STATE`, so that pattern is read from `scripts/deploy.sh` (lines
110–113), not from `deploy.yml`.

**g. The literals (D714), mechanically.** `ops-apply.sh`'s `render()` is
one `sed` with two expressions. Two more placeholders would need two more
expressions, two more `: "${VAR:?}"` preflights and two more `env:` lines
in each of `ops-apply.yml`'s two jobs — and `plan` prints the rendered
document to a public run log either way, so no placeholder hides the
values. The literals go in the file (D714's default). The drift check
(`scripts/sync-ops-iam-docs.mjs --check`) compares file with page before
rendering, so either answer passes it.

## 2. The four statements, as the deploy role gains them

`<REGION>` and `<ACCOUNT_ID>` are `ops-apply.sh`'s placeholders; the domain
and the zone id are literals (D714). The same four go unchanged into
`ops/iam/operations-boundary.policy.json`, so the ceiling stays as narrow
as the grant.

```json
{ "Sid": "AcmCertificateRequestForTheOneDomain",
  "Effect": "Allow", "Action": "acm:RequestCertificate", "Resource": "*",
  "Condition": {
    "StringEquals": { "acm:ValidationMethod": "DNS" },
    "ForAllValues:StringEquals": { "acm:DomainNames": ["orchestrator.collab-build.net"] } } },
{ "Sid": "AcmCertificateLifecycle",
  "Effect": "Allow",
  "Action": ["acm:DescribeCertificate", "acm:DeleteCertificate",
             "acm:AddTagsToCertificate", "acm:ListTagsForCertificate"],
  "Resource": "arn:aws:acm:<REGION>:<ACCOUNT_ID>:certificate/*" },
{ "Sid": "Route53ChangeRecordsInTheOneHostedZone",
  "Effect": "Allow", "Action": "route53:ChangeResourceRecordSets",
  "Resource": "arn:aws:route53:::hostedzone/<the owner's zone id>",
  "Condition": {
    "ForAllValues:StringLike": {
      "route53:ChangeResourceRecordSetsNormalizedRecordNames": [
        "orchestrator.collab-build.net", "_*.orchestrator.collab-build.net"] },
    "ForAllValues:StringEquals": {
      "route53:ChangeResourceRecordSetsRecordTypes": ["A", "CNAME"] } } },
{ "Sid": "Route53ReadsForTheCustomDomain",
  "Effect": "Allow",
  "Action": ["route53:ListResourceRecordSets", "route53:GetHostedZone",
             "route53:GetChange"],
  "Resource": ["arn:aws:route53:::hostedzone/<the owner's zone id>",
               "arn:aws:route53:::change/*"] }
```

`_*.orchestrator.collab-build.net` is the DNS-validation record ACM asks
for; `A` is the alias, `CNAME` the validation record.
`route53:ChangeResourceRecordSetsActions` is still left off (the plan's
§3): which of `CREATE`, `UPSERT` and `DELETE` CloudFormation issues has
not been read. The two reads and `GetChange` share one statement; neither
action accepts the other's resource type, so the pairing grants nothing
further.

## 3. The preview document's three denials

The boundary is attached to both deploy roles, so widening it widens the
preview role's ceiling too. These three `Deny` statements close it again,
and give `test/deployRolePermissionCoverage.test.ts` a Sid per new type in
the preview document.

| Sid | Effect, actions, resources |
| --- | --- |
| `AcmIsNotThePreviewStacks` | Deny `acm:*` on `*` |
| `Route53IsNotThePreviewStacks` | Deny `route53:*` on `*` |
| `ApiGatewayCustomDomainsAreNotThePreviewStacks` | Deny `apigateway:POST`, `apigateway:GET`, `apigateway:PATCH`, `apigateway:DELETE` on `arn:aws:apigateway:<REGION>::/domainnames` and `arn:aws:apigateway:<REGION>::/domainnames/*` |

`COVERED_RESOURCE_TYPES` gains exactly four rows:

| Resource type | production Sid | preview Sid |
| --- | --- | --- |
| `AWS::CertificateManager::Certificate` | `AcmCertificateRequestForTheOneDomain` | `AcmIsNotThePreviewStacks` |
| `AWS::Route53::RecordSet` | `Route53ChangeRecordsInTheOneHostedZone` | `Route53IsNotThePreviewStacks` |
| `AWS::ApiGatewayV2::DomainName` | `ApiGatewayV2AuthoringHasNoResourceLevelPermissions` | `ApiGatewayCustomDomainsAreNotThePreviewStacks` |
| `AWS::ApiGatewayV2::ApiMapping` | `ApiGatewayV2AuthoringHasNoResourceLevelPermissions` | `ApiGatewayCustomDomainsAreNotThePreviewStacks` |

A mapping lives under `/domainnames/{domain}/apimappings`, which the third
denial's second resource covers.

## 4. The template, as the execute step writes it

A `Conditions:` block is new to `template.yaml` (it has none today) and
goes between `Parameters:` and `Globals:`:
`HasDomain: !Not [!Equals [!Ref DomainName, ""]]`. The four resources sit
beside `HttpApi`, each with `Condition: HasDomain`:

| Logical id | Type | Properties |
| --- | --- | --- |
| `ServiceCertificate` | `AWS::CertificateManager::Certificate` | `DomainName: !Ref DomainName`; `ValidationMethod: DNS`; one `DomainValidationOptions` entry, the same `!Ref DomainName` and `HostedZoneId: !Ref HostedZoneId`; no `SubjectAlternativeNames` |
| `ServiceDomainName` | `AWS::ApiGatewayV2::DomainName` | `DomainName: !Ref DomainName`; one `DomainNameConfigurations` entry — `CertificateArn: !Ref ServiceCertificate`, `EndpointType: REGIONAL`, `SecurityPolicy: TLS_1_2` |
| `ServiceDomainApiMapping` | `AWS::ApiGatewayV2::ApiMapping` | `ApiId: !Ref HttpApi`; `DomainName: !Ref ServiceDomainName`; `Stage: "$default"`; no `ApiMappingKey`; `DependsOn: HttpApiApiGatewayDefaultStage` |
| `ServiceDomainAliasRecord` | `AWS::Route53::RecordSet` | `HostedZoneId: !Ref HostedZoneId`; `Name: !Ref DomainName`; `Type: A`; `AliasTarget` from `!GetAtt ServiceDomainName.RegionalDomainName` and `.RegionalHostedZoneId`; `EvaluateTargetHealth: false` |

`DisableExecuteApiEndpoint` is set nowhere. **If `sam validate --lint`
refuses a `DependsOn` on a logical id the transform generates**, the
mapping ships without it and the pull request records the refusal: the
condition is only ever true for the one long-deployed production stack,
whose `$default` stage was created months ago, and no deploy sets either
variable on a stack that does not exist yet.

## 5. What the execute step changes, file by file

`template.yaml` — the two parameters, the `Conditions:` block, §4's four
resources, the `HttpApi` comment replaced. `scripts/deploy.sh` — two
override arrays on `HELD_STATE`'s pattern, and the two variables in its
header comment. `.github/workflows/deploy.yml` — two lines in the `deploy`
job's `env:`. `ops/iam/deploy-role.policy.json` and
`operations-boundary.policy.json` — §2's four statements;
`preview-deploy-role.policy.json` — §3's three denials; then
`node scripts/sync-ops-iam-docs.mjs` for the pages.
`test/deployRolePermissionCoverage.test.ts` — §3's four rows, and a new
test in `test/deployScriptHeldState.test.ts`'s form. `docs/runbook.md` —
the boundary paste beside O11 and O12, the removal procedure with §1d's
console cancel, and "Which address to use (node P2-N069)" naming the new
address. `docs/ops-apply-first-run.md` — the run id, the plan diff naming
the new Sids, and the owner's approval.

## 6. The criteria

The plan's fourteen, by the same ids, with 3, 7, 8, 9, 10 and 11 refined
here; this list is the one a reviewer reads.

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
3. `template.yaml` declares §4's four resources, each carrying
   `Condition: HasDomain`, and the comment "No custom domain (plan
   decision 9)" is replaced by one naming this node and the owner's
   instruction. The mapping's `DependsOn` names
   `HttpApiApiGatewayDefaultStage`, confirmed against `sam build`'s
   transformed template and recorded; or, if `sam validate --lint` refuses
   it, the mapping carries none and the pull request records the refusal
   and §4's reason.
4. With `DomainName` at its default no deploy declares any of the four,
   shown by the preview run's stack resources after the merge;
   `preview.yml` passes neither variable.
5. `DomainName` and `HostedZoneId` are parameters defaulting to `""`,
   passed by `scripts/deploy.sh` from `DOMAIN_NAME` and `HOSTED_ZONE_ID`,
   omitted when empty as `HELD_STATE` is, and read in `deploy.yml`'s
   `deploy` job `env:` from `vars.SERVICE_DOMAIN_NAME` and
   `vars.SERVICE_HOSTED_ZONE_ID`. No host name, domain or zone id is a
   literal under `src/`: `grep -rn "collab-build\|execute-api" src/`
   recorded, naming nothing new.
6. `DisableExecuteApiEndpoint` is not set, and with the domain live
   `$ENDPOINT/health` and `$ENDPOINT/mcp/majodali/project-orchestrator`
   answer as they did before, both recorded. The pull request changes no
   `.mcp.json`, no scheduled task's prompt and no webhook URL, and the
   plan's §5 lists every place the old address is written down.
7. The host-name ties in the UI are named and handled: the cookie carries
   no `Domain` attribute (host-only, so one fresh sign-in), the cross-site
   guard compares the request's own host, and the CSP names no host of the
   API's own — `connect-src` adds only the version marker's bucket origin
   (§1e). A sign-in and one write through the view (a decision closed or a
   node action) are exercised at the new address.
8. The deploy role gains §2's four statements and no others, each action
   cited to the service authorization reference as the document's other
   statements are, with §2's condition keys and operators. The preview
   document carries §3's three denials, and `COVERED_RESOURCE_TYPES`
   carries §3's four rows.
9. `ops/iam/deploy-role.policy.json` stays under IAM's 10,240-character
   inline role policy limit, its minified length (`jq -c . | wc -c`, 6,172
   before this change) recorded whichever way it falls (RU-019);
   `operations-boundary.policy.json` gains the same four statements, and
   the runbook carries the owner's step to paste the new boundary version,
   beside O11 and O12.
10. The four statements reach AWS through Ops apply, never by hand: the
    run id, the plan diff naming the new Sids and the owner's approval
    recorded in `docs/ops-apply-first-run.md`'s form, with nothing printed
    naming the account number.
11. The runbook says how to remove the domain again — clear both
    variables, run Deploy, what CloudFormation deletes — and what to do if
    the first domain deploy does not finish: the owner cancels the stack
    update in the CloudFormation console first, because the deploy role
    holds no `cloudformation:CancelUpdateStack` and CloudFormation refuses
    an update while one is in progress (§1d). Its "Which address to use"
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
    can only be measured after the owner's steps 1, 3 and 4 of the plan's
    §4.

## 7. What a different answer to D713, D714 or D715 changes

**D713 option B** (the owner requests the certificate in the console, its
ARN arriving as a parameter): `ServiceCertificate` leaves the template, a
third parameter takes its place, criterion 2 becomes the owner's own
record, and §2's first two statements are not added; option C puts every
resource outside source control, leaving this node nothing to execute.
**D714 option B**: §1g's six edits, and §2's literals become
`<DOMAIN_NAME>` and `<HOSTED_ZONE_ID>`. **D715 option B**: the
verification runs at once with criteria 1, 4, 6, 7, 10 and 14
`not-assessed`, and again after the owner's steps.

## 8. Fence, tools and acceptance check

No fence. The registry's `service-repo` root fence (patterns approved by
D609) holds `ops/` and `.github/` outside itself, and this node must change
both, so naming it would fence the work out of its own files; widening a
root fence is the owner's (the planner's page, Fences), and D555 settled
that the service repository's nodes stand without one — P2-N232 and
P2-N233, which also change `ops/`, carry none. No custom tools, so the
project's defaults stand at all three points. No acceptance check: the
criteria that decide this node need the live domain and the owner's three
steps, which no command in a pull request can run.

## Terms introduced

None.
