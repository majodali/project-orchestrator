# Operations on AWS from source control, with guardrails (P2-N223)

Status: planned (T833, 2026-12-05). Child of [the orchestration
service](orchestration-service.md), added at the owner's instruction on
2026-12-05. Reader: the session that specifies, breaks down or executes it,
and the owner at its gate. Read from the service's source at `3f574c1` and
this repository at `b47b04d`; every file named below was read there.

**Outcome.** The owner changes the service's AWS configuration, the deploy
roles included, by merging a pull request and approving one GitHub
environment, from a phone, with every change in source control and bounded
by guardrails AWS enforces.

## The gap

The two deploy roles are in no file a deploy applies: the owner pastes their
JSON into the IAM console from `docs/deploy-role-permissions.md` (801 lines)
and its preview sibling (356). Three times in three days a merged template
change needed a statement nobody had applied — `PlanStateBucket`,
2026-12-03, run 47214781659, 403 on `s3:CreateBucket` (P2-N188); the held
state's queues, 2026-12-04, every production deploy since `ad4689d` failing
on `sqs:createqueue` and rolling back (P2-N190, P2-N222, open decisions
D525, D527, D533); the preview stack the same way at 2026-12-05T02:32Z — and
through those hours the owner was on a phone and could not edit AWS. Nor is
there any operation in the view: P2-N080's "the owner reruns it" means
GitHub's web UI.

## What exists today, read in the source and not assumed

- **Two subjects, one proven shape.** `deploy.yml` assumes
  `vars.AWS_DEPLOY_ROLE_ARN` by OIDC on `push` to `main`; that production
  role trusts the `ref:refs/heads/main` subject, while the preview role
  trusts the **environment** form, `...:environment:preview` (D157), and
  `preview.yml` binds its job with `environment: preview` and asserts the
  claim's own `sub` at run time.
- **The service dispatches workflows already.** `GithubAppPreviewDispatch`
  (`src/planRegister/previewDispatch.ts`) POSTs
  `/actions/workflows/{file}/dispatches` through the installed App, which
  holds `Actions: Read and write` here. **The view already writes**, through
  the store a tool call uses, and `.../decision/<id>/discuss` writes a
  journal line and no state at all (P5-N051); every `POST` is refused
  cross-site and without the view cookie (V17).
- **`cloudformation:DescribeStackEvents` is already granted** to both deploy
  roles by their `CloudFormationServiceStack` statement; **the App cannot
  touch a workflow file** (D509: GitHub's 403, "without `workflows`
  permission"); both pages keep `<ACCOUNT_ID>` and `<REGION>` as
  placeholders (S-001); and there is no `.github/CODEOWNERS`.

## The design

### 1. What is in source control

Four JSON documents under `ops/iam/` in
majodali/project-orchestrator-service: each deploy role's permissions policy
and each one's trust policy, carrying the placeholders the pages carry
today, and the source of truth from then on. The two markdown pages keep
every word of their derivation — their value — and embed their JSON from the
files, with a drift check in `checks.yml` that fails when the two differ
(RU-012). Repository variables, the secrets' existence and the webhook are
**not** in the first slice: comparing them against a declaration needs an
App permission the App does not hold, an owner grant, so they move in C5. No
secret value and no account number ever enters a file.

### 2. Who applies it

The service's function gains no AWS power. A workflow applies the documents,
in two jobs. `plan` assumes `project-orchestrator-service-ops-read`, which
may only read the two roles, and prints the diff between what AWS holds and
what the files render to. `apply` `needs: plan`, is bound to the GitHub
environment `operations` with the owner as required reviewer, assumes
`project-orchestrator-service-ops`, and writes each permissions document
with `iam:PutRolePolicy` and each trust document with
`iam:UpdateAssumeRolePolicy`. So the diff is printed before anything is
applied, and the owner's approval is the gate between the two — one tap,
from a phone.

The role is bound by the environment subject, not by the workflow file: the
environment form is the one subject shape this repository has proven against
AWS (D157) and carries the approval gate with it, where a `workflow_ref`
condition would rest on a claim never put to AWS here.

The containment is AWS's, not a convention: a managed policy,
`project-orchestrator-service-ops-boundary`, is attached as a **permissions
boundary** to both deploy roles and both ops roles, and the ops role is
denied every action that would change a boundary or that policy's versions,
and every `iam:` action on itself. A wide statement written into a deploy
role therefore grants nothing outside the boundary. The design does **not**
rest on `iam:PutRolePolicy` carrying the `iam:PermissionsBoundary` condition
key — IAM's actions table lists that key for `CreateRole` — and the
executing child cites the table for every action it grants, as both pages
already do.

### 3. The guardrails, and what enforces each

| Guardrail | What enforces it |
|---|---|
| No free command: a named allowlist | the allowlist in the service's source; a name outside it is refused |
| Every change by a merged pull request | `.github/CODEOWNERS` over `ops/**`, `.github/workflows/**` and `scripts/ops-apply.sh`; `owner-approves` on the node (P6-N008) so the service does not merge; D509 for workflow files |
| The diff shown before it is applied | job order (`apply` `needs: plan`) and the `operations` environment's approval between them |
| The applier cannot grant past the boundary, or reach another role | the permissions boundary on all four roles and the ops role's deny statements; its `Resource` is the two deploy-role ARNs |
| Every operation recorded, with who started it | one journal event per operation naming the actor; `orchestration/state.json` is not written |
| No secret value in a file, a log or an answer | placeholders in the files, substitution at run time, `::add-mask::` as the OIDC preflight already uses it (S-001) |
| No model call in the service | an operation is a GitHub API call and a journal line |
| A stated way back | the files are in git: the way back from an apply is a revert commit applied the same way; a rerun and a failure reading change nothing |

### 4. The operations in the first slice

1. **Apply the roles' documents** — `workflow_dispatch` of `ops-apply.yml`,
   the mechanism `previewDispatch` already uses.
2. **Rerun a failed run** — GitHub's
   `/actions/runs/{run_id}/rerun-failed-jobs` through the App, with the
   permission it holds: no AWS credential at all, and what P2-N080 already
   says the owner does by default.
3. **Read a stack's last failure in plain words** — a step in `deploy.yml`
   and `preview.yml` that runs on failure and writes the first `*_FAILED`
   event to the job summary, under the `DescribeStackEvents` the deploy role
   already holds.

Operations 2 and 3 add no AWS power and no GitHub permission; only operation
1 needs the bootstrap below, and nothing that deletes data or a stack is in
the slice.

### 5. The owner's one-time bootstrap

The first role cannot create itself. One sitting at a computer, written up
as owner action **O11** in `docs/runbook.md` in the form of the others
there: the boundary policy; the two ops roles with their trust policies and
that boundary; the boundary attached to both deploy roles; the `operations`
environment with the owner as required reviewer; the variables
`AWS_OPS_ROLE_ARN` and `AWS_OPS_READ_ROLE_ARN`; and `.github/CODEOWNERS`.
The JSON is pasted from `ops/iam/` — the last paste the owner does.

### 6. Cost and risk

No new AWS resource is created: IAM roles and policies are free and the
apply runs in Actions minutes, free on a public repository, so the expected
figure is **$0.00 a month** against the stack's measured $0.64
(`docs/runbook.md`); C1 records the figure it finds, whichever way it falls
(RU-019). The new standing power — a merged pull request can rewrite the
deploy roles — becomes **R20** in `docs/open-risks.md`.

## What stays impossible this way

- **A workflow file on `main` is the trust boundary.** Any job on `main`
  naming `environment: operations` can assume the ops role; nothing in AWS
  prevents that, and CODEOWNERS and D509 are what do.
- **The boundary caps permissions, not trust.** A trust-policy change
  written into a deploy role is outside its reach; the merge gate and the
  ops role's two-ARN `Resource` are its only bounds. And nothing is applied
  without GitHub.

## The children, and the repositories

Each child carries its own repository (RU-016, D204). C1 creates roles and a
boundary, so it starts only on the owner's approval; the rest start by
themselves. C1 and C3 change workflow files, so each carries
`owner-approves` (P6-N008) and is merged by the owner (D509). C4 falls
inside the `orchestrator-repo` fence and the service repository has no fence
registered, so no root fence is asked for.

- **C1 — the deploy roles' documents in source control, applied by a
  workflow** (service): criteria 1 to 9 and 17, the thin slice that runs end
  to end and ends with one real apply.
- **C2 — rerunning a failed run from the view** (service): criteria 10 to 12
  and 17, independent of C1 (RU-018).
- **C3 — a stack's last failure in plain words** (service): criteria 13, 14
  and 17, independent of C1.
- **C4 — the new power's risk, vocabulary and process entries** (here):
  criteria 15 to 17, after C1.
- **C5 — the rest of the hand-set configuration, declared and checked**
  (service): the repository variables, the secrets' names and the webhook,
  after C1, entered `identified` because the App permission it needs must be
  settled before its criteria can be written.

## Verification criteria

1. (C1) The two roles' permissions and trust policies are four JSON files
   under `ops/iam/`, carrying `<ACCOUNT_ID>` and `<REGION>` placeholders and
   no real account or region (S-001); both pages keep their prose and embed
   those files verbatim; a check in `checks.yml` fails on any drift between
   the two (RU-012).
2. (C1) `scripts/ops-apply.sh` renders each file by substituting the account
   from `aws sts get-caller-identity` and the region from `AWS_REGION`,
   applies each with `iam:PutRolePolicy` or `iam:UpdateAssumeRolePolicy`,
   and on a second run with nothing changed writes nothing and says so. No
   rendered document, account number or token reaches a log line or an
   artifact.
3. (C1) `.github/workflows/ops-apply.yml` runs on `push` to `main` touching
   `ops/**` and on `workflow_dispatch`, in the design's two jobs, `apply`
   bound to the `operations` environment and `needs: plan`, with one
   concurrency group that does not cancel; `plan` prints the diff for all
   four documents whether any changed or not.
4. (C1) The ops role grants `iam:PutRolePolicy`,
   `iam:UpdateAssumeRolePolicy`, `iam:GetRole` and `iam:GetRolePolicy` on
   exactly the two deploy-role ARNs and nothing else, and denies boundary
   changes on those ARNs, every `iam:` action on itself and on the ops-read
   role, and version or deletion changes to the boundary policy; the
   ops-read role grants only the two reads. Every action is cited to IAM's
   actions table, as both pages cite theirs.
5. (C1) The containment is shown, not asserted: three attempts recorded with
   AWS's answer to each — the ops role calling an action outside its
   boundary, calling `iam:PutRolePolicy` on a third role, and calling
   `iam:DeleteRolePermissionsBoundary` on the production deploy role.
   Recorded whichever way each falls (RU-019).
6. (C1) One apply end to end: after O11, a merged change under `ops/iam/`
   runs `plan`, waits for the owner's approval, applies, and a following
   production deploy passes. The runs and the before and after of the
   changed statement are recorded, and nothing printed names the account
   number.
7. (C1) `docs/runbook.md` carries O11 — the boundary policy, the two roles,
   the `operations` environment with the owner as required reviewer, the two
   repository variables, `.github/CODEOWNERS` — each with its console steps
   and the check that it took, in the form of the runbook's other owner
   actions.
8. (C1) Both pages' O7 instructions say the policies are now applied from
   `ops/iam/` by that workflow, that the pages are the derivation and no
   longer the thing pasted, and that a pull request adding a resource type
   to `template.yaml` changes the JSON file in the same pull request.
   P2-N222's criterion 4 is recorded as carried here.
9. (C1) No pull request asks the App for a `workflows` permission, and one
   touching `ops/**`, `.github/workflows/**` or `scripts/ops-apply.sh` is
   merged by the owner: the node carries `owner-approves` and CODEOWNERS
   requires the owner's review (D509, P6-N008).
10. (C2) An operation is one name from a fixed allowlist in the
    service's source, with the node it runs on and no free command,
    `rerun-failed-run` its only member here; `POST
    /view/<owner>/<repo>/node/<id>/operation` is refused, naming why,
    for a name outside the allowlist, a project outside the
    deployment's list, a missing view cookie and a cross-site post.
11. (C2) The rerun calls GitHub's `rerun-failed-jobs` endpoint through
    the App with the `Actions: Read and write` it already holds, shown
    by one real rerun of a failed post-merge check and by a test with
    the dispatcher stubbed; no new App permission is requested, and the
    answer names the run it restarted.
12. (C2) Every operation writes one journal event naming the operation,
    project, node, run, who started it and GitHub's status, and writes
    `orchestration/state.json` not at all; the `merge-watch-failed` report
    and the decision P2-N080 opens carry the button.
13. (C3) `deploy.yml` and `preview.yml` each gain a step that runs on
    failure, reads the stack's events under the `DescribeStackEvents`
    already granted, writes to the job summary the first `*_FAILED`
    event in plain words — logical resource, status reason, the stack's
    status, whether it rolled back — and cannot itself fail the run.
14. (C3) The view's `merge-watch-failed` report names the run and links its
    summary, recorded against one real failure or a deliberately failing
    preview deploy (RU-019).
15. (C4) `docs/open-risks.md` carries R20, the standing power to rewrite the
    deploy roles from a merged pull request, with the three bounds that hold
    it; `docs/vocabulary.md` carries a row for each term ask 4 ratifies; and
    `package.json` pins the service at C1's merge commit.
16. (C4) `docs/process/how-we-work.md` gains at most two sentences saying
    that an AWS configuration change is a merged pull request plus an
    approval in the `operations` environment, and that the view starts
    operations from an allowlist, within its line bound.
17. (every child) The repository's checks pass: in the service, build,
    tests, lint, format, `sam validate --lint` and the route check; here,
    `npm run check`, `npm run render` with no diff, `npm test`, `npm run
    lint` and `npm run format`. No pull request changes a file the service
    owns.

## Decisions for the owner, asked at this gate

1. **How the documents are applied.** Default: a script over IAM's API,
   because both roles already exist, CloudFormation would need a resource
   import before it could manage them, and the stack that deploys the
   service cannot hold the role that deploys it. Option B: import both roles
   into a `project-orchestrator-service-roles` stack and apply change sets —
   drift detection and a real change set as the plan, for an import the
   owner drives once.
2. **Two gates or one.** Default: both, the owner merging under CODEOWNERS
   and then approving the `operations` environment, so the printed diff is
   read before anything is applied. Option B: the merge alone, the apply
   unattended: one tap less, no look at the diff.
3. **Whether the service's function ever holds AWS power for an operation.**
   Default: never — every AWS operation runs in an Actions job under an OIDC
   role, and the service only starts a workflow or reruns a run. Option B:
   grant the function read-only CloudFormation describe rights so an
   operation answers from the service directly.
4. **Ratify or strike the three terms** below. Default: ratify all three.

## Terms introduced

- **an operation** — one named, allowlisted action on the deployment's
  infrastructure that the owner or the service starts and the service
  records, never a free command.
- **the operations role** — the IAM role the apply job assumes, the only
  principal that may change the two deploy roles' documents.
- **the operations boundary** — the managed policy attached as a permissions
  boundary to those roles, which none of them may change.

## References

[The orchestration service's plan](orchestration-service.md); [P2-N080's
plan](p2-n080-deploy-report.md), the post-merge report and the rerun;
[P2-N121's plan](p2-n121-preview-reservation.md), the preview dispatch and
R19; P2-N188, P2-N190, P2-N222, the three faults; D509, D204, D151, D157,
D243, D525, D527, D529, D533; P5-N051, P6-N008; RU-012, RU-016, RU-018,
RU-019; S-001. The service's source at `3f574c1`: `deploy.yml`,
`preview.yml`, `checks.yml`, `previewDispatch.ts`, the two deploy-role
pages, `src/view/routes.ts` and `docs/runbook.md`.
