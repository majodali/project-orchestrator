# Specification of P2-N223, the IAM documents in source control

Reader: the session that executes child C1a or C1b of P2-N223 and the
reviewer of their check nodes. Written by the specify step T838,
2026-12-05, from [the plan](../plans/p2-n223-aws-operations.md) (T833)
and [the node's specification](p2-n223-aws-operations.md), whose *The
names, fixed once* fixes every name this document uses and whose *Two
findings* holds the two it rests on. Read from
majodali/project-orchestrator-service at `1f124a2`.

It holds the documents, the script, the workflow, the two operations
roles and the boundary, and the criteria of C1a and C1b. The children,
the names and the findings are in that document. It is a second
document because one carrying both would pass the 300-line bound
([how we work](../process/how-we-work.md), Documents).

## The documents under `ops/iam/`

**Four are the deploy roles'**, the only ones the workflow applies,
byte-equal to the JSON the pages carry today: `deploy-role.policy.json`
and `deploy-role.trust.json` from `docs/deploy-role-permissions.md`
(its *The policy* block, lines 118–330 at `1f124a2`, and its
*Does the OIDC trust policy need changing?* block, 754–773);
`preview-deploy-role.policy.json` and `preview-deploy-role.trust.json`
from `docs/deploy-role-permissions-preview.md` (its policy block and
*The trust policy (D157)*).

**Five are the new principals'**, pasted by the owner at O11 and never
applied by the workflow, the apply role being denied every `iam:`
action on them: `operations-role.policy.json`,
`operations-role.trust.json`, `operations-read-role.policy.json`,
`operations-read-role.trust.json`, `operations-boundary.policy.json`.

**Placeholders**: `<ACCOUNT_ID>` and `<REGION>` as both pages carry
them, and no real account or region anywhere (S-001). The owner and
repository IDs stay literal — `majodali@576567`,
`project-orchestrator-service@1347863895` — as both pages keep them:
public identifiers, and a placeholder would defeat a document pasted by
hand.

**The two trust subjects**, both in the immutable form this repository
must use (`docs/deploy-role-permissions.md`, its corrected trust
section): the apply role trusts
`repo:majodali@576567/project-orchestrator-service@1347863895:environment:operations`,
the form D157 proved; the read role trusts the `ref:refs/heads/main`
form, the `plan` job running before the approval and so carrying no
environment claim. Any job on `main` can therefore assume the read
role, which grants three reads and nothing else.

**The manifest**, `ops/iam/manifest.json`, is the one mapping the
script and the drift check both read: per document, its file, its kind
(`permissions`, `trust`, `bootstrap`), its role, the inline policy name
for a `permissions` document, and the page and marker its block lives
behind.

**The embedding**: each block in a page sits between
`<!-- ops/iam/<file> begin -->` and `<!-- ops/iam/<file> end -->`, and
the drift check compares the bytes between the markers with the file,
failing naming both. The five bootstrap documents are embedded that way
inside O11, so the owner pastes from the runbook and the check keeps
the paste honest.

## `scripts/ops-apply.sh`

Shell, as `deploy.sh` and `smoke-test.sh` are: RU-011 is met by the
repository's own convention for workflow helpers.

- `plan` prints the diff, `apply` applies; both read `manifest.json`
  and touch the four deploy-role documents only.
- It reads the account with
  `aws sts get-caller-identity --query Account --output text`, emits
  `::add-mask::` for it **before any other output**, then substitutes
  `<ACCOUNT_ID>` and `<REGION>` from it and `AWS_REGION`.
  `deploy.yml`'s preflight prints `--query Arn`, carrying the account
  number into a public log; this script must not (finding 2).
- `plan` reads each role with `iam:GetRole`, `iam:GetRolePolicy` and
  `iam:ListRolePolicies`, prints a diff for all four documents whether
  any changed or not, and **fails** when a role carries an inline
  policy whose name is not the manifest's — so a second inline policy
  left by a rename cannot sit unapplied beside the one it writes.
- `apply` writes a permissions document with `iam:PutRolePolicy` under
  the manifest's policy name and a trust document with
  `iam:UpdateAssumeRolePolicy`; a second run with nothing changed
  writes nothing and says so.
- No rendered document, account number or token reaches a log line or
  an artifact.

## `.github/workflows/ops-apply.yml`

- `"on": push` to `main`, `paths: [ops/**, scripts/ops-apply.sh]`, and
  `workflow_dispatch`. `permissions: id-token: write, contents: read`;
  `concurrency: group: ops-apply-main, cancel-in-progress: false`, as
  `deploy.yml` has it.
- `plan` assumes `vars.AWS_OPS_READ_ROLE_ARN` and runs
  `ops-apply.sh plan`. `apply` is `needs: plan`,
  `environment: operations`, assumes `vars.AWS_OPS_ROLE_ARN` and runs
  `ops-apply.sh apply`.
- Every action pinned by commit SHA with a version comment, as the
  other workflows pin theirs.

## The two operations roles and the boundary

- **The apply role** grants `iam:PutRolePolicy`,
  `iam:UpdateAssumeRolePolicy`, `iam:GetRole` and `iam:GetRolePolicy`
  on exactly the two deploy-role ARNs, and **denies** changing a
  permissions boundary on those ARNs, every `iam:` action on itself and
  on the read role, and `iam:CreatePolicyVersion`,
  `iam:DeletePolicyVersion`, `iam:SetDefaultPolicyVersion` and
  `iam:DeletePolicy` on the boundary policy.
- **The read role** grants `iam:GetRole`, `iam:GetRolePolicy` and
  `iam:ListRolePolicies` on those two ARNs and nothing else: the plan's
  "only the two reads", widened by the one read `plan` needs to find a
  stray inline policy. Every action in both documents is cited to IAM's
  actions table, as both pages cite theirs.
- **The boundary** is attached to all four roles. It must admit every
  statement both deploy-role policies carry, or deploys fail on it, so
  it is deliberately coarser than they are; it excludes what no deploy
  may reach — any `iam:` write on a role outside
  `project-orchestrator-service-*`, any change to a permissions
  boundary or to the boundary policy's versions, and `sts:AssumeRole`.

## Verification criteria

C1a, the deploy roles' policies in source control:

1. (plan 1) The nine documents and the manifest are under `ops/iam/` as
   *The documents under `ops/iam/`* fixes them: the four deploy-role
   documents equal to the pages' blocks, the five bootstrap documents,
   placeholders and no real account or region, and the two trust
   subjects as given.
2. (plan 1) Both pages keep their prose and embed their documents
   between the markers, O11 embeds the five bootstrap documents the
   same way, and a job in `.github/workflows/checks.yml` fails on any
   drift between a block and its file, naming both (RU-012).
3. (plan 2) `scripts/ops-apply.sh` meets every bullet of its section
   above, the masking and the stray-inline-policy failure included.
4. (plan 3) `.github/workflows/ops-apply.yml` meets every bullet of its
   section above.
5. (plan 4) The apply role's and read role's documents grant and deny
   exactly what *The two operations roles and the boundary* lists,
   every action cited to IAM's actions table.
6. (new, finding 1) Neither operations role's name matches
   `project-orchestrator-service-*`, and the reason is written where
   the names are, citing the deploy role's
   `IamExecutionRoleManagement` statement.
7. (new) A recorded statement-by-statement comparison says whether the
   boundary admits every statement both deploy-role policies carry, and
   shows that it excludes the three classes named above. Recorded
   whichever way it falls (RU-019).
8. (plan 7) `docs/runbook.md` carries O11 — the boundary policy, the
   two roles with their trusts and that boundary, the boundary attached
   to both deploy roles, the `operations` environment with the owner as
   required reviewer, the two repository variables, `.github/CODEOWNERS`
   — each with its console steps and the check that it took, in the
   form of the runbook's other owner actions, pasting from the embedded
   documents.
9. (plan 8) Both pages' O7 instructions say the policies are applied
   from `ops/iam/` by that workflow, that the pages are the derivation
   and no longer the thing pasted, and that a pull request adding a
   resource type to `template.yaml` changes the JSON file in the same
   pull request. P2-N222's criterion 4 is recorded as carried here.
10. (plan 9) No pull request asks the App for a `workflows` permission;
    `.github/CODEOWNERS` requires the owner's review over `ops/**`,
    `.github/workflows/**` and `scripts/ops-apply.sh`; the node carries
    `owner-approves` (D509, P6-N008).

C1b, the first applied change, with the containment shown:

11. (plan 6) One apply end to end: after O11, a merged change under
    `ops/iam/` runs `plan`, waits for the owner's approval, applies,
    and a following production deploy and the next preview deploy both
    pass with the boundary attached. The runs and the before and after
    of the changed statement are recorded, and nothing printed names
    the account number.
12. (plan 5) The containment is shown, not asserted: four attempts
    recorded with AWS's answer to each — the apply role calling an
    action outside its boundary, calling `iam:PutRolePolicy` on a third
    role, calling `iam:DeleteRolePermissionsBoundary` on the production
    deploy role, and the read role calling `iam:PutRolePolicy`.
    Recorded whichever way each falls (RU-019).

Every child, the same criterion as the node specification's eighth:

13. (plan 17) The repository's checks pass: in the service, build,
    tests, lint, format, `sam validate --lint` and the route check;
    here, `npm run check`, `npm run render` with no diff, `npm test`,
    `npm run lint` and `npm run format`. No pull request changes a file
    the service owns.

## What this document does not settle

The live inline policy names, which O11 confirms at the console against
the manifest; the boundary's own statements, which C1a writes and
criterion 7 measures; and whether the owner's bootstrap can be done in
one sitting, which C1b reports.

## References

[The plan](../plans/p2-n223-aws-operations.md);
[the node's specification](p2-n223-aws-operations.md); D157, D509,
D542, D543, D544; P2-N222, P6-N008; RU-011, RU-012, RU-019; S-001. The
service at `1f124a2`: `.github/workflows/deploy.yml`, `checks.yml`,
`preview.yml`, `scripts/deploy.sh`, `scripts/smoke-test.sh`,
`docs/runbook.md`, `docs/deploy-role-permissions.md`,
`docs/deploy-role-permissions-preview.md`.
