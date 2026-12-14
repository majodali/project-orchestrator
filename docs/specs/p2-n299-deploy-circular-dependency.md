# Deploy restored: the log-read permission without a circular dependency — specification (P2-N299)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, the session that verifies it,
and the owner. Assumes
docs/plans/p2-n299-deploy-circular-dependency.md (the node's plan,
which holds the design, the three rejected alternatives and the
reading of the template) and does not repeat it.

This specification supersedes that plan's criteria list. The design is
unchanged: move P2-N267's `ReadFunctionLogs` statement out of
`McpFunction.Properties.Policies`, which SAM renders onto the
generated role, into an `AWS::IAM::Policy` attached to that role.

## 1. What this specification settles

Four things the plan left open, and one it got wrong about where a
fact can be measured.

1. **Where each fact is measured** (§2). Four of the plan's nine
   criteria could only be measured at production, after the merge.
   The service merges an `execute` step's pull request when its
   verification closes, so production changes only after the close
   that would have to judge it. A `verify` close at `closed` must
   carry `met` for every criterion, so those four would have left the
   node unable to complete. The criteria below are measured before
   the merge, on the preview stack, and the production facts are
   carried where the process already carries them.
2. **The fence** (§3): `p2-n299-template-tests-docs`, added under
   this task.
3. **The acceptance check** (§4): none, with the reason.
4. **The tools** (§5): none at any of the three tool points, with the
   reason.

The node offers `execute` next. It has no work children, so it
carries no `questions`.

## 2. Where each fact is measured

### Before the merge, on the preview stack

`.github/workflows/preview.yml`, read at
majodali/project-orchestrator-service b90ee16 on 2026-12-14, deploys
the merge ref of one same-repository open pull request to the stack
`project-orchestrator-service-preview` by running
`./scripts/deploy.sh` — the same script and the same `template.yaml`
the production deploy runs. A circular dependency between
`McpFunction` and `McpFunctionRole` is a property of the template
after the SAM transform, not of the stack, so it surfaces at the
preview's changeset exactly as it surfaces at production's. **The
preview run is therefore this node's one pre-merge proof that the
cycle is gone**, and criterion 2 requires it.

Three ways a preview run is had, any of which satisfies criterion 2:
the service's own preview dispatch at the `verify` claim (P2-N074),
a session's `preview_reserve`, or the owner dispatching preview.yml
by hand with the pull request's number. The run also reads the
stack's outputs with `describe-stacks` and runs the smoke test, whose
first check is `GET /health` (scripts/smoke-test.sh, check 1 of 5),
so a rollback state or a dead endpoint fails the run rather than
passing quietly.

Precedent: P2-N267, the node that added this statement, proved the
killed-request read itself on the preview deployment — its criterion
3, "One real killed request, or one provoked on the preview
deployment". Criterion 4 below follows it.

### After the merge, at production

Three facts about production are not criteria of this node, because
nothing before the merge can measure them. The pull request states
where each lands (criterion 9):

- **The Deploy run for the merge commit.**
  `.github/workflows/deploy.yml` triggers on `push` to `main` only.
  Its own deploy, smoke and promote steps gate the result: the
  promote step points the `live` alias only if the smoke test passed,
  so a failed deploy leaves production serving what it served before.
  A failed Deploy run on the merge commit is reported as a decision
  on this node by the post-merge check (P2-N129), the way a failed
  deploy is reported today (P2-N080).
- **`GET /health` answering the merged commit.** `src/httpApp.ts:289`
  answers `status`, `service`, `version`, `commit` and
  `githubRateLimit`; `commit` is the build commit (P2-N229, criterion
  15). The owner, or any session, reads it unauthenticated.
- **The first use of `service_ops_read`.** Production serves ed9fbcf
  of 2026-12-08, which predates P2-N268's tool: this session's own
  tool list carries no `service_ops_read`, so the tool is live for
  the first time only after this fix deploys. Reading the production
  stack's status with it is the natural first exercise of it, and is
  work for the node that wants it, not a criterion here.

This node's merge rule is left at the project's setting. Raising it
to `owner-approves` would hold the merge for the owner and keep
production stale, which is the one thing the node exists to end.

## 3. The fence

`p2-n299-template-tests-docs`, derived from `service-repo`, added
under task T1247. Its `select` is `template.yaml`, `test/` and
`docs/`; roles are inherited, so every role.

`src/`, `scripts/`, `README.md`, `package.json` and
`package-lock.json` stay outside. The permission's one reader,
`src/model/killedRequests.ts`, and the one deploy path,
`scripts/deploy.sh`, are unchanged by this fix: the statement keeps
the same action and the same resource ARN, so nothing that calls
`FilterLogEvents` changes. `.github/` and `ops/` are already outside
the parent fence, because a change there is merged by the owner — and
§4 of the plan concludes that neither needs one.

A fence is never redefined, and a node's fence cannot be changed while
an `execute` task stands on it. If the execute step finds it must
write outside these three paths, the remedy is to say so at
`task_close` rather than to widen the fence mid-task.

## 4. The acceptance check

None.

The node's true oracle is the creation of a CloudFormation changeset,
which no command inside a session can run: `checks.yml` requests no
OIDC token permission, so no job there can assume a deploy role, and
the plan leaves a changeset dry run on pull requests as a possible
follow-up rather than this node's work. Every path-based check this
node does have — the template check of criterion 6 — is a file the
execute step writes itself, under `test/`, and so is inside the fence
by design; the disjointness rule would refuse it as an acceptance
check. Criterion 6 covers it instead, by requiring the check to fail
against the pre-fix template.

## 5. The tools

None, at any of the three tool points.

`orchestration/orchestrator.json` carries no `tools` section, so the
project default at each point is empty. No workflow in
majodali/project-orchestrator-service declares a `workflow_dispatch`
with a `tool` input: `deploy.yml` triggers on `push` to `main` alone,
and `oidc-preflight.yml`, `ops-apply.yml`,
`ops-containment-check.yml` and `preview-teardown.yml` take no
inputs. A tool that cannot be started refuses what it gates and never
passes for want of an answer (RU-013), so naming one here would
refuse this node's own execute close.

## 6. Criteria

1. `ReadFunctionLogs` no longer appears under
   `McpFunction.Properties.Policies` in template.yaml, and the
   statement it moved to names the same action
   (`logs:FilterLogEvents`) and the same single resource — this
   function's own log group — and no other log group, no `*` and no
   account-wide `log-group:*`. The pull request shows the statement
   before and after.
2. A preview deploy of this pull request's merge ref — preview.yml,
   stack `project-orchestrator-service-preview` — creates and
   executes its changeset with no circular-dependency error, and its
   deploy and smoke steps pass. The run is named. If no preview run
   can be had, the verification records the attempt and the refusal
   verbatim, and says that the cycle's absence is then proven only by
   the production Deploy run (RU-019).
3. The preview stack's status after that run is read and recorded —
   from the run's own `Read stack outputs` step, or by the owner —
   and is an `UPDATE_COMPLETE`, not a rollback state.
4. The killed-request read is exercised once against a deployed
   function carrying the moved statement — the preview deployment's
   errors page, as P2-N267's criterion 3 did, or production once it
   is live — and the result is recorded, success or the exact error
   (RU-019).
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
8. No assertion in an existing test is removed or weakened. An
   expectation a new behaviour forces may be updated, each one named
   in the pull request. `npm run build`, `npm test`, `npm run lint`,
   `npm run format`, `sam validate --lint`, the route check and the
   `ops/iam/` drift check pass.
9. The pull request names where the production facts land, as §2
   states them: deploy.yml's own smoke and promote steps gating the
   `live` alias on the merge commit; the post-merge check reporting a
   failed Deploy run as a decision on this node; and `GET /health`'s
   `commit` field as the check the owner can run by hand against the
   merge commit's SHA.

## 7. Terms introduced

None. The specification uses the parent's vocabulary (a service
error, a killed request, the log envelope — D659, D675), the
process's own terms (fence, acceptance check, tool point) and
CloudFormation's and SAM's.

## 8. What was not read

The service repository's GitHub API is not reachable from this
session: `gh api` on its workflow runs answered 403, "GitHub access to
this repository is not enabled for this session". Whether the daily
scheduled preview run has been failing on `main`'s own cycle since
ea4fcb3 is therefore not recorded here. The execute step reads it.

## 9. References

- docs/plans/p2-n299-deploy-circular-dependency.md — the design, the
  rejected alternatives and the reading of template.yaml
- docs/plans/p2-n262-service-errors.md, §2 and §3 — the killed
  request and the one read-only tool
- docs/process/task-loop.md — the tool points, the verify close's
  verdicts, pull requests and done
- docs/process/state-model.md — fences, the admission rule, the
  disjointness rule
- D509 — an IAM change the owner applies; D656, D657 — the read this
  permission is; RU-013 — a tool that cannot run does not pass;
  RU-019 — a measurement criterion is met by its record
- P2-N267, criterion 3 — the killed-request read proven on the
  preview deployment; P2-N080, P2-N129 — how a failed deploy is
  reported
- majodali/project-orchestrator-service, read at b90ee16 on
  2026-12-14: .github/workflows/preview.yml,
  .github/workflows/deploy.yml, scripts/smoke-test.sh,
  src/httpApp.ts:289
