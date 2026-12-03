# The outcome-and-edge form, worked on one subtree

Reader: the owner, and the sessions that plan C2 to C5
([the specification](specs/p3-n025-outcomes-and-dependencies.md)). It
carries node **P3-N026** (child C1 of P3-N025): the form a verifiable
outcome and a dependency edge take, and that form applied by hand to
one subtree, so C2's schema and C5's order have a worked example to
match before either is built. It changes no code and no process page
(F4 of the specification): the subtree's own plan and specification
documents are untouched.

Terms used here — **verifiable outcome**, **evidence kind**,
**dependency edge**, **required outcome**, **bare edge**, **project
outcome**, **removal test** — are the ratified rows of
[the vocabulary](vocabulary.md#ratified-2026-11-30), defined in
[the plan's](plans/p3-n025-outcomes-and-dependencies.md) §2 and §3. No
term is introduced here.

## 1. A verifiable outcome

A node's **outcome** is one sentence; its **criteria** are the tests
of that sentence, each carrying an **evidence kind**:

| Kind | What shows a criterion is met |
|---|---|
| **enforced** | An invariant `plan-state check` applies on every write; the property cannot be false while the file validates. |
| **run** | A named, re-runnable command and its output (a test, `npm run check`, an acceptance suite). |
| **observed** | An explicit result of a tool or service call that is not a repeatable test: a refusal, `service_identity`'s answer, a file fetched and read by a tool. |
| **read** | A trusted role's reading against a written criterion — the reviewer's `verify` step. |

They rank in that order: a change upstream re-runs *enforced* and
*run* for nothing, re-checks *observed* with one tool call, and spends
a session judging *read*. A kind of *read* on a criterion a command
could instead check is a defect (the plan's §2).

## 2. A dependency edge

A **dependency edge** names three things: the **delivering** node, the
**required outcome** — a clause of that node's outcome sentence, or
one of its numbered criteria — and the **requiring** node. It reads:
*the requiring node cannot be verified until the required outcome
holds.*

Against `after`: unlabelled, node to node, and it only withholds a
step until the named node is `done` — it cannot say *what* was needed,
so a changed outcome names nothing downstream and build sequencing
reads the same as a real requirement. An `after` entry with no
required outcome yet named is a **bare edge**. Against a parent link:
that is composition, not a requirement — a child's outcome is part of
its parent's, never an input to it, and the hierarchy is never derived
from edges.

## 3. The five graph conditions

| # | Condition | Today |
|---|---|---|
| 1 | No cycles; every edge names an existing node and an existing outcome clause or criterion of it. | Partly enforced: invariant 2 (no cycles, every `after` names an existing node). Naming a *clause or criterion* is new — nothing checks it. |
| 2 | Every node's outcome is required by some edge, or it is a **project outcome**. | New. No invariant asks what a node's outcome is *for*. |
| 3 | A `done` node is never removed on condition 2 alone. | Enforced today, not by a numbered invariant: `node_remove` refuses a node with a `done` descendant unless every one is named in `confirmDone` (P2-N091, the interim form). |
| 4 | `after` is derived from the edges, never held beside them. | New. `after` is written directly by `node_add`, `node_update` and inherited at `enterVerifying`; nothing derives it from an edge set, because no edge set exists yet. |
| 5 | A check node requires its parent's work and nothing else. | New, though true by construction today: every check node read below carries `after: []`, but no invariant forbids a check node from gaining an edge. |

## 4. The subtree, in the form

**Subtree:** P2-N026 ("Several projects and repositories in one
instance"), [its specification](specs/p2-n026-several-projects.md).
**Read at** commit `bb39fe564d5356669c19728816141796b776b65f` on
`main`, with `plan_read`, pinned across every call below so the whole
record is one snapshot. **Eleven descendants**: P2-N026's seven
children (P2-N054, P2-N055, P2-N056, P2-N057, P2-N058, P2-N059,
P2-N065) and the check node under each of the four `done` children
(P2-N062, P2-N064, P2-N066, P2-N068); P2-N057, P2-N058 and P2-N059 each
offer no check node yet, not being `done`. **Three not `done`**:
P2-N057, P2-N058, P2-N059. **Seven `after` entries** in the subtree,
each appearing as exactly one edge below; every check node's `after`
is empty (condition 5). The count is re-readable with `plan_read` at
the named commit, whichever way a later read finds it (RU-019).

### 4.1 Bare edges carried mechanically

Each `after` entry becomes a bare edge first; §4.2 and §4.3 give each
one a required outcome or say why none can be named.

| Delivering | Requiring |
|---|---|
| P2-N054 | P2-N055 |
| P2-N054 | P2-N057 |
| P2-N054 | P2-N058 |
| P2-N055 | P2-N056 |
| P2-N055 | P2-N065 |
| P2-N065 | P2-N056 |
| P2-N058 | P2-N059 |

### 4.2 Required outcomes the documents name

- **P2-N054 → P2-N057.** P2-N057's outcome is to index and link "the
  deployment's projects" and serve each "under its own path"; that
  needs P2-N054's outcome clause *"One deployment serves two projects
  on their own endpoint paths"*.
- **P2-N054 → P2-N058.** P2-N058 criterion 2 (a session calls
  `service_identity` and it answers `majodali/methodology-tools`)
  needs P2-N054's criterion 1 (one deployment answers `service_identity`
  for two projects, each its own).
- **P2-N055 → P2-N056.** P2-N056 criterion 1 (the pin names "child 2's
  merged commit") needs P2-N055's criterion 8, the merge and deploy
  P2-N055's own note names as the order's hinge: "this child merges
  and deploys, then child 3 moves the pin".
- **P2-N065 → P2-N056.** P2-N056 criterion 6 writes the `repository`
  field onto six existing nodes with `node_update`, under its own
  task — the capability P2-N065's outcome delivers ("`node_update`
  sets and clears a node's repository under a task or the owner's
  instruction").
- **P2-N058 → P2-N059.** P2-N059's note gives the reason directly:
  "After P2-N058, so that no enlisted repository is left on the bare
  path" — it needs P2-N058's criterion 1, `.mcp.json` there naming
  methodology-tools' own project path, before the compatibility route
  closes.

### 4.3 Edges the documents cannot name

Two of the seven stay bare; their own notes give a reason, but not an
outcome:

- **P2-N054 → P2-N055.** Nothing in P2-N055's criteria or note reads
  on P2-N054's outcome; the two share no capability. The documents
  give no reason at all for the wait, and none could be read off
  them — a gap in the record itself, not only in a required outcome.
- **P2-N055 → P2-N065.** P2-N065's own note names the reason: "It
  waits for P2-N055 because both change `src/stateTools.ts`." That is
  build sequencing — avoiding a conflicting edit to one file — not a
  requirement on anything P2-N055's outcome delivers. The edge-and-
  clause form has no vocabulary for "do not conflict with"; sibling
  order, which the model otherwise retires, is what this edge actually
  encodes.

### 4.4 The three nodes not `done`, carrying a kind per criterion

**P2-N057 — The view over several projects.** Outcome: *The view's
first page indexes the deployment's projects with their counts, each
project's tree, node, task and form pages serve it under its own path,
and the old paths redirect.*

1. `/view` indexes the deployment's projects, each row with its
   counts and a link to its tree. [run]
2. `/view/<owner>/<repo>` and its node, task and form paths serve each
   project; `acceptsPost`'s two regexes match at the new depth. [run]
3. The old `/view`, `/view/node/:id` and `/view/task/:id` redirect to
   the first project's paths. [run]
4. One view cookie covers every project, with no change to issuance.
   [run]
5. A decision answered or a hold lifted in one project's view commits
   to that project's repository alone, with its journal line there.
   [observed]
6. The owner merges the pull request, and that merge deploys.
   [observed]

**P2-N058 — The pilot on this deployment.** Outcome: *majodali/
methodology-tools reaches this deployment on its own project path, a
session there confirms it by `service_identity` and reads that
repository's own plan, and the enlistment page says so.*

1. `.mcp.json` there names `/mcp/majodali/methodology-tools`, the
   bearer header and timeout unchanged, no token in the file.
   [observed]
2. A session there calls `service_identity` and it answers
   `majodali/methodology-tools`. [observed]
3. `plan_read` there answers that repository's own
   `orchestration/state.json`. [observed]
4. [how we work](process/how-we-work.md), "Enlisting a repository",
   says a project's `.mcp.json` names its own project path, and the
   file stays at or below 209 lines. [run]

**P2-N059 — The bare endpoint path retired.** Outcome: *No enlisted
repository names the bare endpoint any more, the route that served the
first project without a project segment is gone, and the smoke test
calls a project path.*

1. This repository's `.mcp.json` names `/mcp/majodali/project-
   orchestrator`, merged before the service change. [observed]
2. The `/mcp` route with no project segment is gone; a call to it is
   refused, naming that a project path is required. [run]
3. `scripts/smoke-test.sh` calls a project path and its four checks
   pass against the deployed commit. [run]
4. No enlisted `.mcp.json` names the bare path, and
   `docs/mcp-enlistment.template.json` carries a project path.
   [observed]
5. The owner merges the pull request, and that merge deploys.
   [observed]

## 5. The removal test, answered

The test (the plan's §3, conditions 2 and 3 together): a node's
outcome is required by some edge, named, or it is a project outcome,
or — not `done` — it contributes nothing and may be removed.

- **P2-N057.** No edge in this subtree requires its outcome (§4.1:
  nothing delivers to P2-N057). Whether it is a **project outcome**
  needs the project's own outcomes, which the plan's §5(i) leaves to
  C4's gate; until then the test cannot be answered for this node.
- **P2-N058.** Required: P2-N059's edge names P2-N058's criterion 1
  (§4.2). The test is answered — P2-N058 is not removable unseen.
- **P2-N059.** No edge in this subtree requires its outcome. As with
  P2-N057, whether it is a project outcome is deferred to C4's gate.

## 6. What the form could not express

- **The removal test needs the project's own outcomes** for P2-N057
  and P2-N059, which no record states yet (§5); C4's gate settles it
  (the plan's §5(i)).
- **Two of the seven edges carry no required outcome**, and one of
  those (P2-N054 → P2-N055) carries no documented reason at all for
  the wait, not merely a missing label (§4.3). The edge form can only
  ever be as honest as the plan text it reads; where that text gives a
  build-sequencing reason instead of a requirement, the form correctly
  refuses to invent one.
- **The edge names one requiring node**, not a repository: P2-N058's
  own work lands in two repositories under one task
  (`majodali/methodology-tools` and, for the process page, this one),
  which neither `after` nor an edge can say.
- **The `repository` field, not the edge form, is where a second gap
  sits**: P2-N054, P2-N055 and P2-N065 are `done` with `repository:
  null` though each merged its work into
  `majodali/project-orchestrator-service`; the field was only given a
  setter after they closed (P2-N065) and the retroactive write of
  P2-N056's criterion 6 named six other nodes, not these three. Not
  this node's work to change (F4); left for C4, which already asks
  what a `done` node's edges and kind should carry.

## 7. What this node changed

No file under `orchestration/`, `plugin/`, `src/`, `test/` or
`docs/process/` changes, and no document of another node: this file
alone.
