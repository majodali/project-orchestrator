# Service change verified before it is deployed: record (P2-N063)

Reader: the owner, and the sessions that read this node later. Assumes
[the plan](p2-n063-verify-before-deploy.md),
[the specification](../specs/p2-n063-verify-before-deploy.md) and
[how we work](../process/how-we-work.md).

## Result

The demonstration happened on node **P2-N073** ("Preview deployment of
an unmerged pull request", child B of P2-N063): its pull request,
`majodali/project-orchestrator-service#71`, was verified against the
preview deployment and merged by the service's own GitHub App
(`majodali-project-orchestrator[bot]`, the merge's `merged_by`) at
2026-11-29T21:26:16Z — the owner's hand touched neither the merge nor
the deploy it triggered. All six of P2-N063's own criteria are met,
below; sources are `orchestration/journal.jsonl`, the pull request and
the GitHub Actions run logs for `majodali/project-orchestrator-service`,
read directly by this task, and `docs/runbook.md`'s "Preview
deployments" section, written across node P2-N073's own tasks.

## Criterion 1 — one demonstration, end to end

- **Node**: P2-N073.
- **Pull request**: `majodali/project-orchestrator-service#71`
  ("refuse a non-open pull request in the preview gate, with a test").
- **Endpoint**: the preview stack's API Gateway endpoint,
  `https://atdn9hupl2.execute-api.us-west-2.amazonaws.com` (preview
  deploy run 14, `workflow_dispatch`, 2026-11-29T21:13:05Z–21:15:11Z,
  run id `46310891482`).
- **Commit tested**: `29b85e0cf47ec6c0357376161383ab79345dfcfd` (#71's
  merge ref). Run 14's own "Confirm the preview's own API Gateway
  endpoint" step called the endpoint itself: `GET /health` → 200, and
  `POST /mcp/majodali/orchestrator-preview` → `service_identity` at
  commit `29b85e0cf47ec6c0357376161383ab79345dfcfd` — the deployed
  commit exactly, read through the gateway, not the Function URL.
- **The verification's close**: task **T306**, verifying check node
  P2-N093, closed `closed` 2026-11-29T21:26:17Z: "Checked the preview
  endpoint myself — /health 200 and service_identity at 29b85e0 (#71's
  merge ref) through the Endpoint ... npm test 458 passed, lint,
  format and build pass; #71's four checks green." That close merged
  #71 (merge timestamp 21:26:16Z, one second earlier) and marked
  P2-N073 done — no merge by the owner's hand, and the node's criteria
  needed the running preview to be checked at all.
- **The two merges before it** (D200). P2-N073's earlier pull
  requests, `majodali/project-orchestrator-service#63` and `#69`, the
  owner merged by hand (D181, D193), because GitHub dispatches a
  workflow only from the default branch and `preview.yml` had to be on
  `main` before any preview could run. So the demonstration is #71's
  merge, not P2-N073's whole life.

## Criterion 2 — production untouched across that demonstration

Read from the `Deploy` workflow's own job logs in
`majodali/project-orchestrator-service`, the two runs either side of
#71's merge, with no other merge landing on `main` between them:

| | Run | Triggered by | Completed | `live` `FunctionVersion` | Deployed commit |
|---|---|---|---|---|---|
| Before | #66 (id `46308863384`) | merge of #69 | 2026-11-29T20:54:05Z | 60 (promoted from 59) | `24caf25db92b8dbbddc5669c90364f2df30600e0` |
| After | #67 (id `46312144537`) | merge of #71 | 2026-11-29T21:28:27Z | 61 (promoted from 60) | `26cd4871c863a38c1093f7d57ccc9adda6275e6d` |

Both runs' own log lines: run #66 — "live currently points at version
59" / "live now points at version 60 (promoted from 59)"; run #67 —
"live currently points at version 60" / "live now points at version 61
(promoted from 60)". Both completed every step (deploy, read stack
outputs, point `preprod`, smoke test, promote) successfully. The
deployed commit is the run's own checked-out `head_sha`, since
`scripts/deploy.sh` builds and deploys exactly that checkout; no
session called `service_identity` against production in this window,
so this record reads the build's own provenance rather than a live
call. Between these two runs' completion and start, the repository's
own merge history shows no third merge to `main`. The only difference
between the before and after readings is #71's own merge and deploy.

## Criterion 3 — nothing the preview holds reaches production

- **The OIDC subject.** Preview run 14's "Print the OIDC claim's sub"
  step: `== OIDC claim sub:
  repo:majodali@576567/project-orchestrator-service@1347863895:environment:preview ==`
  / `OK — ends ':environment:preview', the environment form D157
  requires.` The production deploy workflow's own expected subject
  (`deploy.yml`'s `EXPECTED_OIDC_SUBJECT`, printed in runs #66 and #67's
  job environment) is
  `repo:majodali@576567/project-orchestrator-service@1347863895:ref:refs/heads/main`
  — a different subject, so a token carrying the preview's `:environment:preview`
  suffix is not one the production role's trust policy, keyed to the
  `:ref:refs/heads/main` form, accepts (D157, F1).
- **The policy.** `docs/deploy-role-permissions-preview.md`'s preview
  role policy names no production resource: CloudFormation only
  `stack/project-orchestrator-service-preview/*` and the SAM managed
  stack; Lambda, IAM and Secrets Manager scoped to names and secrets
  beginning `project-orchestrator-service-preview-` /
  `project-orchestrator-service-preview/`, a prefix the production
  stack's own names do not share (the service repository's naming
  caveat, read the other way round).
- **The write exercise**, already recorded in `docs/runbook.md`
  ("Criteria 10 and 11"): a write through the preview's own endpoint
  against the fixture node P1-N002 landed two commits on
  `majodali/orchestrator-preview`'s `main`
  (`bce48f968937b6bbc9f29dc0f8cdba6043f6eb7c`, then
  `b8b0d727500edccf8ca57a73d9d7a240d3f89990`); across that same window
  `majodali/project-orchestrator`'s own `orchestration/state.json`
  stayed at commit `82d6e632301215e723355a4a9077f740843b86cd`,
  unchanged, read directly from this repository's default branch.
- **One exception, an accepted risk** (D201). The preview role's API
  Gateway statement cannot be scoped by name, so it reaches every HTTP
  API in the account, production's included:
  [R19](../open-risks.md#r19).

## Criterion 4 — no secret value anywhere

Checked by reading: the pull request (#71) and its description, every
job log quoted in this record and in `docs/runbook.md`'s preview
section, and this document itself. Every AWS credential GitHub Actions
prints is masked (`***`); every name this record or the runbook quotes
— `project-orchestrator-service-preview/mcp-auth-token`,
`.../github-app-private-key`, `.../view-token`, the App IDs — is a
secret's *name*, never its value. No value appears.

## Criterion 5 — nothing recurs for the owner

O-prev-1 to O-prev-7, each one-time, all done:

- **O-prev-1** — the second GitHub App, installed on
  `majodali/orchestrator-preview` only, App ID `5949523` (not secret,
  printed in every preview run's job environment).
- **O-prev-2** — the fixture repository `majodali/orchestrator-preview`,
  serving every preview deploy (`MCP_PROJECTS` /
  `PREVIEW_MCP_PROJECTS=majodali/orchestrator-preview`).
- **O-prev-3** — the three preview secrets, read by every run's deploy
  and smoke test.
- **O-prev-4** — the preview deploy role, assumed successfully by every
  run's "Assume the preview deploy role" step.
- **O-prev-5** — the `preview` GitHub Environment, confirmed by the
  OIDC subject ending `:environment:preview` above.
- **O-prev-6** — done at task **T308** (node P2-N094 done, P2-N074 done,
  2026-11-29): the production App holds `Actions: Read and write` on
  `majodali/project-orchestrator-service` and the repository variable
  `PREVIEW_DEPLOYS` names this deployment's one item (`docs/runbook.md`,
  "Dispatching a preview from the service"). Since then the service
  itself has dispatched a preview run at `task_open` of a later verify
  step with no person involved (preview deploy run 15,
  `workflow_dispatch`, 2026-11-29T22:03:08Z, actor
  `majodali-project-orchestrator[bot]`) — proof the grant and the
  variable both took effect, independent of what that later run itself
  found.
- **O-prev-7** — `PREVIEW_MCP_AUTH_TOKEN` provisioned (decision D191,
  2026-11-29), used by the write exercise in criterion 3 above.

No per-pull-request owner action remains: starting, reading and tearing
down a preview, and merging the node it verifies, are now the service's
own work.

## Criterion 6 — the checks

- **This repository** (`majodali/project-orchestrator`): `npm run
  check`, `npm test`, `npm run lint` and `npm run format` pass on the
  branch carrying this record (recorded at this task's close).
- **The service repository**: #71's own description records `npm run
  build`, `npm test` (458 passed, 2 skipped), `npm run lint` and `npm
  run format` passing on both of its commits, and its four CI checks
  green; `sam validate --lint` was not run locally there (no SAM CLI in
  that session, as on every prior task of this node) but CI's own
  check was green.
- **Documentation moved with its work**: `docs/runbook.md`'s preview
  section was written across node P2-N073's own pull requests, in the
  same pull requests as the workflows and scripts it describes.
- **No pull request changes one of the five files the service owns**:
  true of #71 (it touches `scripts/`, `test/` and `docs/runbook.md`
  only) and of this one (it adds only this document).

## Terms introduced

None beyond the plan's and the specification's own
(**Preview deployment**, **Fixture project**, **Environment subject**).

## References

[The plan](p2-n063-verify-before-deploy.md) and
[the specification](../specs/p2-n063-verify-before-deploy.md) — the
outcome and criteria this record proves met; `docs/runbook.md`'s
"Preview deployments" section in
`majodali/project-orchestrator-service` — the fuller record of node
P2-N073's own criteria, O-prev-1 to O-prev-5 verbatim, and
[`docs/deploy-role-permissions-preview.md`](https://github.com/majodali/project-orchestrator-service/blob/main/docs/deploy-role-permissions-preview.md)
there; D157 (the preview's OIDC subject), D152 (the dispatch's App
permission), RU-016 (repository access).
