# The break down offer and the planning step's repository (P2-N071)

Reader: the session that specifies, breaks down or executes this node,
and the owner at its gate. Node P2-N071, child of P2-N001
(Orchestration service), added at the owner's instruction, 2026-11-26,
under D148 (standing). Written by the plan step, T330, 2026-12-01,
from the service's source at `a28139c` of
majodali/project-orchestrator-service (this repository pins
`7022a99`).

## Outcome

`task_next` offers a planner the break down of a specified node that
is to be broken down, and resolves a plan, specify or break down step
to the coordinating repository, in the loop and the fire check alike.

## The two gaps

Both are the same kind: the loop reads the node where it should read
the step.

**The break down is never offered.** A node at `specified` admits two
steps, `execute` and `break down`, and the loop takes the first. So
`task_next` answers the node to an implementer and passes it by for a
planner, and a break down happens only when a session names it. On
P2-N063 (T252, which closed with D157 and D158) the specify step
ended at the owner's decisions and the run stopped. Afterwards
`task_next` answered a planner nothing and answered an implementer
the execute step of a node whose specification named children. The
owner had to be told not to fire an implementer, and the break down
(T264) was started by hand from another session. The fire check of
P2-N048 reads the same candidates, so it would have fired the
implementer by itself.

**A planning step resolves to the node's work repository.** A plan,
specify or break down step is done in the coordinating repository,
where plans and specifications live, whatever repository the node's
work is in; the loop does not know this. On 2026-11-30 at 11:21:41Z
the owner approved the start of P2-N080, an `identified` node carrying
majodali/project-orchestrator-service. `task_next` offered its plan
step to a planner asked with no repository, and the fire check fired
nothing: it looks a role up under the node's repository, and
`orchestration/orchestrator.json` lists a planner under
majodali/project-orchestrator only. A planner that passes its own
repository, as the service's instructions tell sessions to, would not
have been offered the node either, and `task_open` refuses a claim
naming another repository than the node's (P2-N055). The interim, on
the owner's words "clear them", was to clear the field on P2-N080 and
P2-N081 while they are planned.

## What exists today

Read in the service's source at `a28139c` and in this repository at
`4c20de0`, not taken from the node's note.

- **The steps a stage admits.** `stepsForStage` (`src/model/loop.ts`)
  answers `["execute", "break down"]` for a work node at `specified`,
  and `["verify"]` for a check node on its own `kind === "check"`
  branch, taken first.
- **The role filter.** `candidates` (same file) keeps a node whose
  **first** step's role matches the role asked for; `break down` is
  second, so no `specified` node reaches a planner.
- **The claim.** `openTask` refuses a step not in `offer.steps`,
  naming the stage and the steps offered, so `break down` is
  claimable only by naming it.
- **The repository.** `repositoryOf(node, state)` is
  `node.repository ?? state.project`. Three places read it for an
  offer: the filter in `candidates`, the refusal in `openTask`
  ("P2-N080 belongs to …, not …"), and the role lookup in
  `decideFires` (`src/fire/decide.ts`), which indexes
  `orchestration/orchestrator.json`'s `fire.repositories` by it and
  reports `no-task-configured` when nothing is found.
- **The settings file.** `orchestration/orchestrator.json` carries
  planner, implementer and reviewer under
  majodali/project-orchestrator, and implementer and reviewer only
  under majodali/project-orchestrator-service.
- **The check node.** `enterVerifying` copies the parent's
  `repository` onto the check node, so a `verify` step resolves to the
  repository the work was done in.
- **This repository's own copies.** `plugin/scripts/lib/orchestrate.ts`
  holds its own `repositoryOf` (line 916) and picks a start's
  repository with it (line 1014). `plugin/scripts/lib/session-brief.ts`
  reads `candidates` from the pinned service build, which
  `package.json` pins by commit.
- **The schema.** `nodeSchema` (`src/model/schema.ts`) is a Zod
  object, which strips an unknown key rather than failing, so an older
  pin ignores a new field instead of rejecting it.

## Design

### 1. A node says what its specified stage offers

A node gains one optional field, `nextStep`, one of `execute` or
`break down`, defaulting to `execute`. `stepsForStage` answers, for a
work node at `specified`:

| `nextStep` | Steps answered | Who is offered it |
|---|---|---|
| `break down` | `["break down"]` | the planner |
| `execute`, or absent | `["execute", "break down"]` | the implementer, and a planner that names the break down |

Two things follow from the first row with no further code: `candidates`
answers the node to a planner, because the first step's role is the
planner's, and `openTask` refuses an `execute` claim with the message
it already has. The fire check, the session brief and the view's
landing page read the same candidates, so they agree without a second
rule.

The field is set by the step that knows: `task_close` on a `plan` or a
`specify` step takes `next` and records it with the title, the outcome
and the documents; `node_update` takes `nextStep` for a correction. A
`specify` step closed `closed` without `next` is refused, so the one
step that always knows must say; a `plan` step may leave it, because a
node is often planned before its shape is settled.

Why a field and not a stage: a new stage value touches invariant 5's
classes, the renderings, the view's labels and `plan-state check`,
where a field with a default touches the schema, one switch and the
three callers. Why not read the documents: the loop parses no prose —
a note is "rendered in the plan, never parsed" (the state model) — and
a rule reading a specification makes every plan's wording
load-bearing.

RU-020 (standing) is untouched. When a specify task adds the children
itself, `node_add` makes the node `broken-down` at once (invariant 3),
its close leaves that stage, and `nextStep` never matters. The field
is for the other case: a specify step that ends before the children
are entered, which is how P2-N063 went.

The ten work nodes at `specified` today keep today's behaviour, an
absent field meaning `execute`. Where a breakdown is meant, a planner
or the owner sets the field; nothing migrates by itself.

### 2. The step decides the repository

A new function, `repositoryForStep(node, step, state)`:

- `plan`, `specify`, `break down` → `state.project`, the coordinating
  repository, whatever the node carries.
- `execute`, `verify` → `repositoryOf(node, state)`, as today.

It replaces `repositoryOf` in exactly the three places that answer an
offer: the repository filter in `candidates`, the check in `openTask`,
and the role lookup in `decideFires`. Everywhere else `repositoryOf`
stays, because a node's work, its pull request and its merge are in
its own repository: `stateTools.ts` keeps it for the pull request it
opens and the repository it merges in.

Two consequences:

- A node may carry its work's repository from the day it is added. The
  interim on P2-N080 and P2-N081 is then no longer needed, and each
  node's own next planning step sets the field again, as the interim
  said it would; a write to those two belongs to their own tasks.
- `orchestration/orchestrator.json` needs no planner under
  majodali/project-orchestrator-service, which is what it already
  carries: the fire check finds the coordinating repository's planner
  for a planning step on any node. No settings change is part of this
  node.

### 3. Order

C1 is built, verified and merged first; its merge deploys. C2 pins the
service at C1's merge commit, so it can only follow. Nothing writes
`nextStep` into the state file before C1 is deployed: the pinned
checker would strip the key.

### 4. What this does not do

`nextStep` records an intent and nothing checks it against the node's
specification: a planner that leaves `execute` on a node whose
specification names children still sends it to an implementer. What
changes is that the intent is recorded at all, by the step that knows.

## The children

Two, one per repository, because the design changes the service's code
and this repository's pages and local tools. C1 carries
majodali/project-orchestrator-service (standing scope, RU-016) and
starts by itself: writing to the service repository is no longer a
reason to wait for the owner (D204, standing). C2 carries the
coordinating repository and waits for C1.

### C1. The step's repository and the break down offer in the loop

Repository: majodali/project-orchestrator-service. Outcome: the
service offers a planner the break down of a node whose `nextStep`
says so, refuses an `execute` claim on it, and resolves a planning
step's repository to the coordinating repository in `task_next`,
`task_open` and the fire check.

1. `nodeSchema` carries `nextStep`, one of `execute` or `break down`,
   defaulting to `execute`; a state file without the key validates and
   round-trips unchanged, and `check` passes over the current one.
2. `stepsForStage` answers `["break down"]` for a work node at
   `specified` whose `nextStep` is `break down`, and
   `["execute", "break down"]` when it is `execute` or absent. A check
   node's answer is unchanged.
3. `task_next` with role `planner` answers such a node with step
   `break down`; with role `implementer` it passes the node by. A test
   covers both.
4. `task_open` with step `execute` on such a node is refused, the
   message naming the stage and the step offered, and commits nothing.
5. `repositoryForStep(node, step, state)` answers `state.project` for
   `plan`, `specify` and `break down`, and `repositoryOf(node, state)`
   for `execute` and `verify`.
6. The filter in `candidates`, the check in `openTask` and the role
   lookup in `decideFires` use `repositoryForStep` with the
   candidate's or the claim's step. No other use of `repositoryOf`
   changes: the pull request and merge paths in `stateTools.ts` still
   read the node's repository.
7. `task_close` on a `plan` or `specify` step accepts `next` and
   records it on the node when the status is `closed`; `node_update`
   accepts `nextStep` under an open task or `ownerInstruction`.
8. A `specify` step closed `closed` without `next` is refused, the
   message naming the field and its two values; a `plan` step's close
   may omit it. A test covers the refusal.
9. A test on `decideFires` shows a planner fired under
   majodali/project-orchestrator for a `plan` step on a node carrying
   majodali/project-orchestrator-service, where today the plan reports
   `no-task-configured`.
10. End to end against the pull request's preview deployment, as
    P2-N063 requires: a node at `specified` with
    `nextStep: "break down"` is answered to a planner as `break down`
    and refused to an implementer, and a node carrying the service
    repository is answered to a planner asking under
    majodali/project-orchestrator. Recorded whichever way it falls
    (RU-019).
11. Build, tests, lint, format and the route check pass on the pull
    request, and it changes none of the five files the service owns.

### C2. The offer rule in this repository's pages and tools

Repository: majodali/project-orchestrator (the coordinating
repository). After C1. Outcome: this repository's process pages state
the break down offer and the step's repository, its orchestrator
script resolves a start's repository by the step, and its service pin
carries the change.

12. `docs/process/task-loop.md`'s stage table says a `specified` node
    offers `break down` when its `nextStep` says so and `execute`
    otherwise, and its `task_next` and `task_open` sections state that
    a planning step resolves to the coordinating repository. That page
    is at its 300-line bound: a line goes for each added.
13. `docs/process/state-model.md` documents `nextStep` in the data
    model and amends the `repository` field to say it governs the
    `execute` and `verify` steps, the pull request and the merge, not
    a planning step.
14. `docs/process/how-we-work.md`'s stage table and its task-loop
    section agree with `task-loop.md`, and no page in either
    repository still tells a session that a break down happens only
    when a person names it.
15. `.claude/agents/planner.md` says `task_next` offers a `break down`
    when the node's `nextStep` says so, and its sentence on a child in
    another repository no longer requires `start: approve`, which D204
    struck. `node plugin/scripts/sync_agents.ts --check` is clean
    after the change.
16. `plugin/scripts/lib/orchestrate.ts` resolves a start's repository
    by the step, the same way the service does, and a test covers a
    planning step on a node carrying another repository.
17. `docs/vocabulary.md` has a row for each term this plan introduces
    that the owner ratifies, and none for one struck.
18. `package.json` pins project-orchestrator-service at C1's merge
    commit; `npm run check`, `npm run render` (no diff), `npm test`,
    `npm run lint` and `npm run format` pass.

## Asks for the owner

1. **The planner's stored prompt.** The planner's scheduled task takes
   the first candidate whose step is `plan` or `specify`, and a
   `break down` only after a specify step it closed itself. Once
   `task_next` offers `break down`, that prompt declines the offer.
   Options: A, the owner edits the stored prompt to take a `break
   down` candidate like the other two, when C1 is deployed; B, leave
   it, and a break down stays claimed by hand. Default: A.
2. **The three terms.** Ratify or strike the node field `nextStep`,
   the phrase *the step's repository* and `repositoryForStep`, its
   function. Options: A, ratify all three; B, ratify the field and the
   phrase, rename the function; C, strike and say what to use instead.
   Default: A.

## Terms introduced

- **`nextStep`**: the node field saying which step a `specified` node
  offers, `execute` or `break down`.
- **the step's repository**: the repository a step is claimed from and
  worked in — the coordinating repository for `plan`, `specify` and
  `break down`, and the node's own for `execute` and `verify`.
- **`repositoryForStep`**: the service function answering it.

## References

The node's note, for the owner's instructions of 2026-11-26 and
2026-11-30 and the two records. P2-N048
(`docs/plans/p2-n046-service-fired-sessions.md`), the fire check this
must agree with; P2-N063
(`docs/plans/p2-n063-verify-before-deploy.md`), whose specify step is
the incident and whose previews verify C1; P2-N055 and P2-N086, the
repository field; P2-N080 and P2-N081, the nodes the interim cleared.
D137, D148, D157, D158, D204, RU-016, RU-019, RU-020.
