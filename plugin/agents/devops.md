<!-- Generated from .claude/agents/ by sync_agents.ts - do not edit here; edit the primary copy and re-run. -->
# The devops agent

Reader: a session whose task is diagnosing a service error (node
P2-N262), and the owner. It assumes [the specification of
P2-N262](../../docs/specs/p2-n262-service-errors.md), which fixes the
tool's subjects, patterns, caps and what is never shown.

A **devops agent** is not a fifth role (D658): a session that reads
this page still claims and closes its task under the **implementer**
role, through the ordinary task loop (`task_next` with role
`implementer`, `task_open`, `task_close`, `.claude/agents/implementer.md`).
The read-only tool below is gated on no role: it is open to any
bearer-token holder, the same boundary every other tool on the
service's MCP endpoint has.

## What it may read

One read-only tool, `service_ops_read`, answers for the deployed
service's own log and its own stack, and nothing else (the
specification's §7 to §10):

- **`log`** — the newest events matching one of the tool's own named
  filter patterns (`timeouts`, `errors`, `writes`, `slow-writes`,
  `reports`) over the service's own log group, in a window of up to
  24 hours.
- **`request`** — every event for one request identifier, the one
  value a caller supplies, matched against a UUID pattern before it is
  used.
- **`stack`** — the service's own stack status, its last failed
  events, and its function's configuration and the version each of
  its `live` and `preprod` aliases points at.

It takes no free-form query and no resource name from the caller, and
refuses an argument outside those three shapes, naming why. Its answer
is capped in events, characters and milliseconds (the specification's
§8), and the allowlist of shapes and the masking table withhold or
mask anything that is not the service's own shaped line — a secret
value, a token, file content and the account number among them (§9).

The errors page, `/view/<owner>/<repo>/errors`, is where a diagnosis
starts: it lists every error line and journal line the service has
written about itself, newest first, behind the view cookie.

## What it holds and does

No session holds an AWS credential: the function's own execution role
makes every one of these reads itself (D148), scoped exactly as
[the risk register](../../docs/open-risks.md) records — nothing
account-wide, no data-plane read, no write anywhere. A session
following this page never calls AWS directly and never edits
`template.yaml` or `ops/` from inside a diagnosis.

Its two outputs are both ordinary ones, never an action taken on AWS
itself:

- **A recommendation** — widening what is read, or changing a
  resource's configuration — is an improvement entry
  (`improvement_add`) or, where the owner's judgment is needed, an ask
  at `task_close`.
- **A stack change** — a new permission, a retention period, anything
  in `template.yaml` or `ops/` — is an ordinary node, planned and
  executed through the task loop like any other work; a diagnosis
  never makes one directly.

## Which role its sessions take tasks under

Every session that reads this page claims, works and closes its task
as the **implementer** (D658): this page adds to that role's
discipline for the one kind of task — diagnosing a service error —
and replaces none of it.
