# Deploy restored: the log-read permission without a circular dependency (P2-N299)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, and the owner. Assumes
docs/plans/p2-n262-service-errors.md (the parent's plan, §2 and §3)
and its specification.

This node has its own plan file rather than a section in the parent's,
for two reasons: the parent's plan is at 299 lines, one short of the
limit a hand-written document keeps (CLAUDE.md, the style cache), and
this node was added at the owner's instruction on 2026-12-14, after
P2-N262 was broken down, so it is not one of the four children that
plan describes.

## What happened

Two Deploy runs failed at changeset creation, for service commits
ea4fcb3 (06:31 UTC) and 4edd420 (08:43 UTC) on 2026-12-14, with
"Circular dependency between resources: [... McpFunction,
McpFunctionRole ...]" (the node's note). Production still serves
ed9fbcf, of 2026-12-08. Everything merged since — seven pull requests
up to and including #247 — is not live. The failure is at the
changeset, so the stack itself was not changed and nothing rolled
back; the deployed service is the one that was already there.

## What exists today, read in the source and not assumed

Read at majodali/project-orchestrator-service 4edd420, 2026-12-14:

- `McpFunction` (template.yaml:361) is an `AWS::Serverless::Function`
  with no `Role:` and no `FunctionName:`. SAM therefore generates both:
  the execution role at logical id `McpFunctionRole`, and the physical
  function name from the stack name and the logical id. The stack is
  `project-orchestrator-service` (scripts/deploy.sh:125).
- `McpFunction.Properties.Policies` (template.yaml:485) is one
  statement list, which SAM renders as an inline policy **on that
  generated role**. Six statements sit there today: `ReadFireTokens`,
  `ReadPreviewToken`, `ReadWriteVersionMarker`,
  `ReadWriteHeldStateVersions`, `ReadWriteHeldStateTable`,
  `ReadWriteMirrorQueue` — and, from P2-N267, `ReadFunctionLogs`
  (template.yaml:594).
- `ReadFunctionLogs`'s `Resource` is
  `!Sub "arn:aws:logs:${AWS::Region}:${AWS::AccountId}:log-group:/aws/lambda/${McpFunction}:*"`
  (template.yaml:597). `${McpFunction}` is a `Ref` to the function.
- The other five statements' references (`HeldStateTable.Arn`,
  `HeldStateMirrorQueue.Arn`, `PlanStateBucket.Arn`) point at other
  resources, so none of them cycles.
- `src/model/killedRequests.ts` is the one reader: it calls
  `FilterLogEvents` over the function's own log group for the
  platform's `Status: timeout` and `Task timed out` lines, because a
  killed request writes no line of its own.
- `sam validate --lint` runs on every pull request (the
  `sam-validate-lint` job, .github/workflows/checks.yml:107). The
  statement reached main all the same, so that job did not reject this
  cycle.
- The deploy role holds `iam:PutRolePolicy`, `iam:DeleteRolePolicy`
  and `iam:GetRolePolicy` on
  `arn:aws:iam::<ACCOUNT_ID>:role/project-orchestrator-service-*`
  (`IamExecutionRoleManagement`, ops/iam/deploy-role.policy.json:132).
- `test/routeGatewayCoverage.test.ts` already reads template.yaml as
  text and asserts a cross-cutting property over it. It is the
  precedent for the check §4 below adds.

## Why the cycle exists

`McpFunction` depends on `McpFunctionRole`, because a Lambda function
cannot be created without its execution role. `McpFunctionRole`
carries the statement list from `McpFunction.Properties.Policies`, and
`ReadFunctionLogs` in that list refers to `McpFunction`. So the role
depends on the function that depends on the role, and CloudFormation
refuses the changeset.

Nothing about the permission is wrong: D656 admits exactly this read,
named, read-only and scoped to the service's own log group. Only its
placement is wrong. The log group's **name** is derived from the
function, and the role must exist before the function does.

## The design

**Move the statement out of the role, into a policy attached to the
role.** Declare one new resource in template.yaml:

```yaml
  McpFunctionLogReadPolicy:
    Type: AWS::IAM::Policy
    Properties:
      PolicyName: ReadFunctionLogs
      Roles:
        - !Ref McpFunctionRole
      PolicyDocument:
        Version: "2012-10-17"
        Statement:
          - Sid: ReadFunctionLogs
            Effect: Allow
            Action: logs:FilterLogEvents
            Resource: !Sub "arn:aws:logs:${AWS::Region}:${AWS::AccountId}:log-group:/aws/lambda/${McpFunction}:*"
```

and delete `ReadFunctionLogs` from `McpFunction.Properties.Policies`,
moving its explanatory comment with it.

The dependency graph then runs one way: the new policy depends on
`McpFunctionRole` (its `Roles`) and on `McpFunction` (its `Resource`);
neither of those depends on the policy. The function's own permission
is unchanged in substance — same action, same single resource ARN,
same role — because an `AWS::IAM::Policy` naming a role is written
with the same `iam:PutRolePolicy` call that renders
`AWS::IAM::Role.Policies`, which the deploy role already holds for
`role/project-orchestrator-service-*`. So no `ops/iam` document
changes, no boundary changes, and no owner action under D509.

Two consequences to carry, neither a blocker:

- The `McpFunctionRole` logical id is SAM's, not ours. SAM's
  `<FunctionLogicalId>Role` naming is documented and stable, and a
  break would be loud: an unresolved `Ref` fails the changeset, the
  same place this failure already surfaces.
- Between the function's creation and the policy's, a read would be
  refused. The read only happens when the errors page asks for it, so
  no deploy-time path depends on it.

### Alternatives considered and not taken

- **A narrower wildcard in place of the `Ref`** —
  `/aws/lambda/${AWS::StackName}-McpFunction-*:*`, relying on
  CloudFormation's generated-name format. One line, no new resource,
  no dependency. Not taken: if that format ever changed, the grant
  would silently stop matching and the errors page would lose the
  killed-request read with an `AccessDenied` nobody sees. This is the
  fallback if the design above is refused at the changeset.
- **An explicit `FunctionName:`** on `McpFunction`. Not taken: naming
  a function that CloudFormation already named replaces the resource,
  which would churn the aliases, versions, the API Gateway integration
  and the invoke permissions on the live service, to fix a permission.
- **Declaring `AWS::Logs::LogGroup`** and reading `!GetAtt .Arn`. Not
  taken here: the group already exists, created by Lambda, so a plain
  `CREATE` collides with it, and the deploy role would need new
  `logs:` statements and a boundary change — which template.yaml:590
  already prices and leaves to the node that wants a retention period.

## Preventing a reintroduction

`sam validate --lint` runs on every pull request and did not reject
this cycle. Whether cfn-lint can see a cycle that only exists after
the SAM transform is a question the execute step answers by running it
against the pre-fix template and recording what it reports, either way
(RU-019: a measurement is met by its record).

Independently of that answer, add a check in
`test/routeGatewayCoverage.test.ts`'s style: read template.yaml,
and fail when any statement under `McpFunction.Properties.Policies`
refers to `McpFunction`. That is the exact shape of this failure, it
needs no AWS call, and it runs in `npm test`, which is already a
required check.

A changeset dry run on pull requests would catch the whole class, not
just this shape. It is not proposed here: checks.yml deliberately
requests no OIDC token permission, so no job there can assume the
deploy role, and changing that is the owner's call about a security
property, not this node's. It is left as a possible follow-up node
rather than an ask, because an open decision on this node would gate
its own `execute` step, and production is stale until that step runs.

## Restoring production

The fix's merge is the first push to main since 2026-12-08 that can
deploy, so the Deploy run will carry everything merged since — seven
pull requests — in one changeset. That is the normal path
(deploy, smoke, promote in .github/workflows/deploy.yml), not a
special case, but the execute step should expect a larger diff at the
changeset than a single-node deploy and read the smoke step's result
before promoting.

Once the deploy succeeds, P2-N268's read-only tool, `service_ops_read`,
is live for the first time, and the execute step can use it to confirm
the stack's status and the read itself (criteria 4 and 7 below).

## Criteria

Superseded by docs/specs/p2-n299-deploy-circular-dependency.md,
§6, which keeps criteria 1, 5, 6, 7 and 9 below and re-homes the
four that could only be measured at production, after the merge
(T1247). The list below is kept as the plan step left it.

1. `ReadFunctionLogs` no longer appears under
   `McpFunction.Properties.Policies` in template.yaml, and the
   statement it moved to names the same action
   (`logs:FilterLogEvents`) and the same single resource — this
   function's own log group — and no other log group, no `*` and no
   account-wide `log-group:*`. The pull request shows the statement
   before and after.
2. The Deploy workflow run for the merge commit creates and executes
   its changeset with no circular-dependency error, and its deploy,
   smoke and promote steps all pass. The close names the run.
3. `GET /health` at the production endpoint answers the merged
   commit's SHA. The close records the SHA it answered.
4. After the promote, the stack's status is read and recorded — by
   `service_ops_read`, or by the owner if the read is unavailable —
   and is an `UPDATE_COMPLETE`, not a rollback state.
5. The pull request states whether the deploy role or the operations
   boundary needs a new statement, with the reason. If one is needed,
   the pull request names it for the owner and the session does not
   apply it (D509).
6. `npm test` fails when `ReadFunctionLogs` is restored to
   `McpFunction.Properties.Policies` — shown by running the new check
   against the pre-fix template, recorded in the pull request.
7. The result of `sam validate --lint` over the pre-fix template is
   recorded in the pull request, whether or not it reports the cycle
   (RU-019).
8. The killed-request read is exercised once against production after
   the promote — the errors page, or `service_ops_read` — and the
   result is recorded, success or the exact error (RU-019).
9. No assertion in an existing test is removed or weakened. An
   expectation a new behaviour forces may be updated, each one named
   in the pull request. `npm run build`, `npm test`, `npm run lint`,
   `npm run format`, `sam validate --lint`, the route check and the
   `ops/iam/` drift check pass.

## Terms introduced

None. The plan uses the parent's vocabulary (a service error, a
killed request, the log envelope — D659, D675) and CloudFormation's
and SAM's own terms.

## References

- docs/plans/p2-n262-service-errors.md, §2 and §3 — the killed
  request and the one read-only tool
- D656 — the amendment to D544 that admits this read
- D657 — how wide the read is: the service's own log group, stack and
  function only
- D509 — an IAM change the owner applies
- RU-019 — a measurement criterion is met by its record
- majodali/project-orchestrator-service: template.yaml:361, 485, 594,
  597; ops/iam/deploy-role.policy.json:132;
  .github/workflows/checks.yml:107; src/model/killedRequests.ts;
  test/routeGatewayCoverage.test.ts; scripts/deploy.sh:125
