# Specification of P2-N223, Operations on AWS from source control

Reader: the session that breaks P2-N223 down, the sessions that execute
children C2, C3 and C4, and the reviewers of their check nodes. Written
by the specify step T838, 2026-12-05, from
[the plan](../plans/p2-n223-aws-operations.md) (T833), the node's note
and the owner's answers D542 (a script over IAM's API), D543 (both
gates), D544 (no AWS power in the function) and D545 (the three terms
ratified). Read from majodali/project-orchestrator-service at `1f124a2`
and this repository at `5539e27`. Corrected by the re-offered specify
step T852, 2026-12-05: C1b's `start` reads `approve`, the value the
field takes ([the state model](../process/state-model.md), `start`),
where the table first wrote `owner`. Nothing else changed.

It carries the names, the two findings, the children as field values,
and the criteria of C2, C3 and C4. The documents, the script, the
workflow, the two operations roles and the boundary, with C1a's and
C1b's criteria, are in
[the IAM documents in source control](p2-n223-iam-in-source-control.md),
a second document, because one carrying both would pass the 300-line
bound ([how we work](../process/how-we-work.md), Documents); the break
down step gives that path as C1a's and C1b's `docs.spec`.

**The plan's prose stands except where this document or that one
replaces it, each replacement named where made.** The plan's seventeen
criteria are superseded by twenty: thirteen there and eight here, the
last of each being the same checks criterion.

## The names, fixed once

No child invents a name. `service` below is
majodali/project-orchestrator-service.

| Thing | Name |
| --- | --- |
| the operations role (apply) | `ops-project-orchestrator-service` |
| the operations read role (diff) | `ops-read-project-orchestrator-service` |
| the operations boundary (managed policy) | `ops-project-orchestrator-service-boundary` |
| the GitHub environment | `operations`, the owner its required reviewer |
| the repository variables | `AWS_OPS_ROLE_ARN`, `AWS_OPS_READ_ROLE_ARN` |
| the workflow, the script | `.github/workflows/ops-apply.yml`, `scripts/ops-apply.sh` |
| the documents | nine JSON files and `manifest.json`, under `ops/iam/` |
| the two inline policies | `project-orchestrator-service-deploy-permissions`, `project-orchestrator-service-preview-deploy-permissions` |
| the view's route | `POST /view/<owner>/<repo>/node/<id>/operation` |
| the journal event | `operation-started` |
| the allowlist | `rerun-failed-run`, its only member in this slice |
| the owner's bootstrap | `O11`, in `docs/runbook.md` |

Applying the documents is **not** in the view's allowlist: the merge
triggers it, and `workflow_dispatch` is there for the owner. The plan's
§4 item 1 is narrowed to that.

## Two findings

1. **The plan's role names are inside the deploy role's reach.** The
   production deploy role's `IamExecutionRoleManagement` statement
   grants `iam:CreateRole`, `iam:PutRolePolicy`, `iam:DeleteRole` and
   `iam:DeleteRolePolicy` on
   `arn:aws:iam::<ACCOUNT_ID>:role/project-orchestrator-service-*`
   (`docs/deploy-role-permissions.md` at `1f124a2`). The plan's names,
   `project-orchestrator-service-ops` and `-ops-read`, match that
   wildcard, so any merged change that triggers a deploy — most merged
   by the service, with no owner approval — could rewrite or delete the
   operations roles. The names above sit outside it, which is why they
   are shaped `ops-…`.
2. **The existing preflight prints the account number.**
   `.github/workflows/deploy.yml` line 102 at `1f124a2` runs
   `aws sts get-caller-identity --query Arn --output text`, whose
   output carries the account number into a public log. No decision
   forbids it (S-001 governs secret values) and it is outside this
   node's scope; recorded because this node's own criteria forbid the
   same print.

## The children as field values

Six, re-cut from the plan's five: its C1 is split, because one node
cannot close across the owner's console sitting in its middle — O11
needs the documents and the apply needs O11 — and the files should land
without waiting for it. Every child's `docs.plan` is
`docs/plans/p2-n223-aws-operations.md`. Each enters `specified` with
`nextStep` `execute`, except C5.

| Slot | Title | `after` | `repository` | `start` | `fence` |
| --- | --- | --- | --- | --- | --- |
| C1a | The deploy roles' policies in source control | — | service | `auto` | — |
| C1b | The first applied change, with the containment shown | C1a | service | `approve` | — |
| C2 | Rerunning a failed run from the view | — | service | `auto` | — |
| C3 | A stack's last failure in plain words | — | service | `auto` | — |
| C4 | The new power's risk and vocabulary entries | C1b | majodali/project-orchestrator | `auto` | `p2-n223-process-pages` |
| C5 | The rest of the hand-set configuration, declared | C1b | service | `auto` | — |

`docs.spec` is
[the IAM documents in source control](p2-n223-iam-in-source-control.md)
for C1a and C1b, and this document for C2, C3, C4 and C5.

- **C1a** — The deploy roles' policies and trusts, the operations
  principals, the apply script and its workflow are checked files in
  the service repository, and nothing has been applied.
- **C1b** — A merged change under `ops/iam/` was applied through the
  `operations` environment after the owner's bootstrap, and what AWS
  refuses is recorded.
- **C2** — The owner reruns a failed run's failed jobs from the view,
  through one allowlisted operation the service records, and nothing
  else.
- **C3** — A failed production or preview deploy says in its job
  summary which resource failed and why, and the view's failure report
  links it.
- **C4** — This repository records the new standing power as a risk,
  the three ratified terms in the vocabulary, and the process page's
  two sentences.
- **C5** — The repository variables, the secrets' names and the webhook
  are declared in the service repository and checked against what
  GitHub holds.

C1a and C1b change workflow files, so each carries `owner-approves`
(P6-N008) and is merged by the owner (D509). C1b alone changes live
IAM, so it alone waits for the owner (D204); the plan's "C1 starts only
on the owner's approval" is replaced by that. C2 and C3 depend on
nothing (RU-018). C5 enters `identified`: the App permission its
comparison needs must be settled before its criteria can be written.
C4's work is in this repository, so its `node_add` names it; the rest
inherit the parent's. No repository is new to the project (RU-016).

The service repository has no root fence and a root fence is the
owner's to approve, which the plan declined to ask for, so the five
service children carry none. C4's work is inside `orchestrator-repo`,
and `p2-n223-process-pages` derives from it, selecting `docs/` and
`package.json`.

## Verification criteria

C2, rerunning a failed run from the view:

1. (plan 10) An operation is one name from a fixed allowlist in the
   service's source, with the node it runs on and no free command,
   `rerun-failed-run` its only member; the route is refused, naming
   why, for a name outside the allowlist, a project outside the
   deployment's list, a missing view cookie and a cross-site post
   (V17).
2. (plan 11) The rerun calls
   `POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun-failed-jobs`
   through the App with the `Actions: Read and write` it already holds,
   shown by one real rerun of a failed post-merge check and by a test
   with the dispatcher stubbed; no new App permission is requested, and
   the answer names the run it restarted.
3. (plan 12) Every operation writes one `operation-started` journal
   event naming the operation, project, node, run, who started it and
   GitHub's status, and writes `orchestration/state.json` not at all;
   the `merge-watch-failed` report and the decision P2-N080 opens carry
   the button.

C3, a stack's last failure in plain words:

4. (plan 13) `deploy.yml` and `preview.yml` each gain a step that runs
   on failure, reads the stack's events under the
   `cloudformation:DescribeStackEvents` already granted, writes to the
   job summary the first `*_FAILED` event in plain words — logical
   resource, status reason, the stack's status, whether it rolled back
   — replaces the account number with `<ACCOUNT_ID>` in what it writes,
   a step summary being public where `::add-mask::` does not reach, and
   cannot itself fail the run.
5. (plan 14) The view's `merge-watch-failed` report names the run and
   links its summary, recorded against one real failure or a
   deliberately failing preview deploy (RU-019).

C4, the new power's risk and vocabulary entries:

6. (plan 15) `docs/open-risks.md` carries R20, the standing power to
   rewrite the deploy roles from a merged pull request, with the bounds
   that hold it; `docs/vocabulary.md` carries a row for each of the
   three terms D545 ratified; `package.json`'s pin of the service is
   kept however D530 settles, and names C1b's merge commit or later
   while D530 is open.
7. (plan 16) `docs/process/how-we-work.md` gains at most two sentences
   saying that an AWS configuration change is a merged pull request
   plus an approval in the `operations` environment, and that the view
   starts operations from an allowlist, within its line bound.

Every child, the same criterion as the other document's thirteenth:

8. (plan 17) The repository's checks pass: in the service, build,
   tests, lint, format, `sam validate --lint` and the route check;
   here, `npm run check`, `npm run render` with no diff, `npm test`,
   `npm run lint` and `npm run format`. No pull request changes a file
   the service owns.

## What this document does not settle

C5's criteria, which wait on the App permission its comparison needs. A
root fence for the service repository, which the plan declined to ask
for. Whether `deploy.yml`'s account-number print is worth a risk entry,
which is C4's to judge.

## Terms introduced

None: *an operation*, *the operations role* and *the operations
boundary* are D545's, and neither document adds others.

## References

[The plan](../plans/p2-n223-aws-operations.md);
[the IAM documents in source control](p2-n223-iam-in-source-control.md);
D157, D204, D509, D530, D542, D543, D544, D545; P2-N080, P2-N188,
P2-N190, P2-N222, P6-N008; RU-011, RU-012, RU-016, RU-018, RU-019;
S-001; V17. The service at `1f124a2`: `.github/workflows/deploy.yml`,
`checks.yml`, `preview.yml`, `scripts/`, `src/view/routes.ts`,
`src/planRegister/previewDispatch.ts`, `docs/runbook.md`,
`docs/deploy-role-permissions.md`,
`docs/deploy-role-permissions-preview.md`.
