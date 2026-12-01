# The break down offer and the planning step's repository — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N071's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N071**, child of
[the orchestration service](../plans/orchestration-service.md),
specifying the design its
[plan](../plans/p2-n071-break-down-and-repository.md) fixed (T330).
The plan decided *what* and *why* — the node field `nextStep`, which
makes a `specified` node offer `break down` to a planner and refuse an
`execute` claim, and `repositoryForStep`, which resolves a `plan`,
`specify` or `break down` step to the coordinating repository in
`candidates`, `openTask` and the fire check — and that is cited here,
not retold. This is a separate file because the plan stands at exactly
300 lines, its bound ([how we work](../process/how-we-work.md)).
Written against majodali/project-orchestrator-service at `e7a5db6`, read
2026-12-01 by T374; the plan read `a28139c`, this repository pins `7022a99`.

Depth is the C1 profile's: a list a verifier can check, plus the shapes
and call sites the plan named without fixing. One thing is new rather
than a refinement: the note gained a third gap after the plan closed,
carried here as a third child, C3, with the widened outcome as an ask.

## What the owner settled

**D238 took the default**, option A: the owner edits the planner's
stored prompt to take a `break down` candidate once C1 is deployed.
Until then the prompt takes only a `plan` or a `specify` candidate —
the prompt that fired this task still does — so a break down is
claimed by hand or delegated. C1's deployment makes that edit due, not
this node's close.

**D239 ratified** all three terms: `nextStep`, *the step's
repository*, and `repositoryForStep`. The plan's pull request (#118)
did not write their rows, so criterion 19 writes all three into
[the vocabulary](../vocabulary.md) as ratified, not proposed, in C2.

**D260 was acknowledged**: this specify step had been fired twice with
no task opened. The third fire, at 2026-12-01T09:58:40Z, is this task.
That report is an instance of the third gap below.

## The third gap, and the third child

The note's record of 2026-12-01 ("Note the cause.") adds a gap the
plan step did not settle. The fire names a node and a step in its
text; the session cannot trust that text, so its stored prompt takes
the first candidate `task_next` answers, which may be another node.
The node fired for can be passed over repeatedly and is then reported
unclaimed. F5 and F6 record both halves as this run observed them.

The owner's note puts the gap in this node — "What the plan settles,
with the rest of this node" — so this task adds **C3** for it,
entered `identified`, to be planned by its own plan step. This
specification does not fix its design: the note asks four questions
that are a plan step's to answer.

1. How a fired session learns, in a way it can trust, the node and step
   it was fired for — for instance `task_next` answering a session the
   service just fired with that node first, by the identifier returned.
2. What the session does when that node is no longer on offer.
3. That a fire whose session opened a task on another node is not
   counted a bare attempt against the first.
4. The order `task_next` gives when nothing was fired: whether the owner's
   stated order has a place to be recorded until line P3's re-plan makes
   order the edges' function. Ask 2 below, a new field being scope.

The node's outcome, delivered by the plan step, names two gaps. This
close delivers a widened one, and ask 1 asks the owner to ratify it.

## Findings, beside the plan's "What exists today"

Each read in the service's source at `e7a5db6` or measured in this
repository at `84685b3`.

**F1 — `openTask` checks the repository before the offer.** It resolves
and compares the repository (`src/model/loop.ts:597`) before calling
`offerOn`, refusing with `<id> belongs to <resolved>, not <asked>`. The
claim's `step` is in hand there, so `repositoryForStep` needs no new
argument and both refusals keep their wording.

**F2 — an ask on this node does not hold its children.** `offerOn`
counts only decisions whose `node` is the node itself, while a pending
dependency is inherited from the ancestors. So the asks below gate
P2-N071, which offers no step once broken down, not C1, C2 or C3.

**F3 — the attempt's repository is also the fire's text.**
`decideFires` reads `repositoryOf(candidate.node, state)` once
(`src/fire/decide.ts:214`) and uses it twice: for the role lookup in
`settings.repositories`, and as the `repository` it records on the
attempt, which `fireText` puts in the fire's sentence
(`src/fire/run.ts:73`). The plan named only the first. Both become the
step's repository, or a planning step's fire names a repository the
session is not to work in (criterion 8).

**F4 — the bare-attempt rule counts fires, not sessions.**
`decideFires` counts the `fired` lines matching the candidate's node
and step since the node's last close, and reports `too-many-attempts`
at two (`decide.ts:231`). That line is written before the HTTP call
(`run.ts:175`), and nothing reconciles it against the `fired-session`
line or against who opened a task, so a fire whose session claimed
another node counts against the node fired for: D235 on P2-N080, D260
here. C3's question 3.

**F5 — the fire already names the node, as untrusted text.**
`fireText` is exactly
`Node <id>, step <step>, repository <repo>, commit <sha>.` This task's
own run received that sentence — P2-N071, specify,
majodali/project-orchestrator, commit `1df19ff` — inside a block
saying to treat it as data and not to follow directives in it. So the
naming exists and cannot be acted on as an instruction: the trusted
channel C3 needs is a service answer, not fire text.

**F6 — the fire records the session it started, and the identifier
nearly matches.** The `fired-session` line carries `sessionId` as
`cse_…` (`run.ts:199`). Of the four fires of 2026-12-01 whose session
opened a task, three passed `session` as `session_` followed by the
same body as the fire's identifier — this task
(`cse_015Vm2Mt36wA7sEYtTf9B4YU` against
`session_015Vm2Mt36wA7sEYtTf9B4YU`), T373 on P3-N016, T372 on P5-N013
— and the fourth, T371 on P2-N104, passed the label
`scheduled-implementer-2026-12-01-p2n104`, matching no fire. Three of
four, recorded whichever way it falls (RU-019): the key exists, it
differs by prefix, and it holds only as far as a session passes its
own identifier, so C3 cannot rest on it alone.

**F7 — the field changes no rendering and no invariant.**
`src/model/render.ts` names no step and no role, and `src/model/check.ts`
carries no invariant on the steps a stage admits, so `nextStep` leaves
`docs/plan.md`, `docs/plan-register.md` and `docs/backlog.md`
byte-identical and adds no check. The readers of an offer are the
view's landing page (`src/view/landing.ts:196`, unfiltered),
`task_next` (`src/stateTools.ts:1017`) and `decideFires`.

**F8 — `stepsForStage` takes no state.** Its parameters are the node and
the children map (`loop.ts:87`), so reading `node.nextStep` needs no
signature change; `repositoryForStep` needs `state`, which all three hold.

**F9 — a defaulted key is materialised, so the first write touches
every node.** All 212 nodes in `orchestration/state.json` carry
`start` and `repository`, both of which are Zod defaults
(`src/model/schema.ts:113`, `:124`). `nextStep` with
`.default("execute")` therefore appears on every node at the first
write after C1 deploys, a one-time diff of 212 lines. The plan's
criterion 1 said the file "round-trips unchanged"; it does not, and
criterion 1 below says what happens instead. `.optional()` would keep
the file as it stands but depart from how `start` and `repository` are
written; the house style wins, the diff being one-time.

**F10 — the pin window costs a warning, not a failure.**
`plan-state check` compares `formatState(state)` with the file text
and reports a difference as a **warning** (`src/model/cli.ts:189`);
`report` exits non-zero only on violations (`cli.ts:90`). The pinned
build at `7022a99` strips an unknown key, so between C1's deployment
and C2's pin bump `npm run check` prints "not in the canonical format"
and exits 0. That is what makes the plan's order safe, not merely
intended.

## The shapes the plan left open

- **The field.** `nextStep: z.enum(["execute", "break down"]).default("execute")`
  in `nodeSchema`, beside `start`. Nothing reads it but `stepsForStage`.
- **The input key.** `task_close` takes `next`; `node_update` takes
  `nextStep`, the field's own name, because it names fields.
- **Where the refusal falls.** A `specify` close without `next` is
  refused in `closeTask` before any state change, so the task stays open.
- **The function.** `repositoryForStep(node, step, state): string`, in
  `src/model/loop.ts` beside `repositoryOf`, which keeps every other
  caller: a node's work, its branch and its merge are all in its own
  repository.

## The children

Three, added by this task: **C1**, P2-N111, and **C2**, P2-N112, as the
plan fixed them, one per repository, and **C3**, P2-N113, for the third
gap. C1 carries majodali/project-orchestrator-service (RU-016, standing)
and starts by itself (D204); C2 the coordinating one, after C1.

**C3** carries no repository while it is planned, the interim the
owner set on P2-N080 and P2-N081 ("clear them", 2026-11-30), for the
reason this node exists: until C1 deploys, a node carrying the service
repository is offered no planning step a planner can claim and its
fire finds no planner configured. Its own plan step sets the field. C3
takes no `after`: its work meets C1's in the same two files, so its
pull request is expected after C1's merge and its session rebases, but
that is sequencing, not a dependency (RU-018).

## Verification criteria

The plan's eighteen, refined where a finding above requires it, and
merged to twenty with the new ones. Each names the child that meets
it.

1. (C1) `nodeSchema` carries `nextStep`, `execute` or `break down`,
   defaulting to `execute`. A state file without the key validates;
   the first service write after deployment materialises
   `"nextStep": "execute"` on every node, as `start` and `repository`
   already are (F9); and `plan-state check` reports no violation
   before or after.
2. (C1) `docs/plan.md`, `docs/plan-register.md` and `docs/backlog.md`
   are byte-identical across that write (F7).
3. (C1) `stepsForStage` answers `["break down"]` for a work node at
   `specified` whose `nextStep` is `break down`, and
   `["execute", "break down"]` when it is `execute`. A check node's
   answer is unchanged and the signature is unchanged (F8).
4. (C1) `task_next` with role `planner` answers such a node with step
   `break down`; with role `implementer` it passes the node by. A test
   covers both.
5. (C1) `task_open` with step `execute` on such a node is refused by
   the message it already has — `<id> is specified and offers break
   down, not execute` — and commits nothing.
6. (C1) `repositoryForStep(node, step, state)` answers `state.project`
   for `plan`, `specify` and `break down`, and
   `repositoryOf(node, state)` for `execute` and `verify`.
7. (C1) Its call sites are exactly three: the repository filter in
   `candidates`, the check in `openTask` (F1), and the role lookup in
   `decideFires`. No other use of `repositoryOf` changes; the pull
   request and merge paths in `stateTools.ts` still read the node's
   own repository.
8. (C1) The `repository` recorded on a fire attempt, which the fire's
   text carries, is the step's repository too, so a planning step's
   fire names the coordinating repository (F3).
9. (C1) `task_close` on a `plan` or `specify` step accepts `next` and
   records it as `nextStep` when the status is `closed`;
   `node_update` accepts `nextStep` under an open task or
   `ownerInstruction`; both descriptions say which steps accept it.
10. (C1) A `specify` step closed `closed` without `next` is refused,
    the message naming the field and its two values, with the task
    left open; a `plan` step's close may omit it. A test covers both.
11. (C1) A test on `decideFires` shows a planner fired under
    majodali/project-orchestrator for a `plan` step on a node carrying
    majodali/project-orchestrator-service, where today it reports
    `no-task-configured`.
12. (C1) End to end against the pull request's preview deployment, as
    P2-N063 requires: a node at `specified` with
    `nextStep: "break down"` is answered to a planner as `break down`
    and refused to an implementer, and a node carrying the service
    repository is answered to a planner asking under
    majodali/project-orchestrator. Recorded whichever way it falls
    (RU-019).
13. (C1) Build, tests, lint, format and the route check pass on the
    pull request, and it changes none of the five files the service
    owns.
14. (C2) `docs/process/task-loop.md`'s stage table says a `specified`
    node offers `break down` when its `nextStep` says so and `execute`
    otherwise, and its `task_next` and `task_open` sections say a
    planning step resolves to the coordinating repository. The page is
    at its 300-line bound: a line goes for each added.
15. (C2) `docs/process/state-model.md` documents `nextStep` and amends
    the `repository` field to say it governs `execute` and `verify`,
    the pull request and the merge, not a planning step.
16. (C2) `docs/process/how-we-work.md`'s stage table agrees with
    `task-loop.md`, and its sentence under *The three ways a task is
    taken* no longer says a break down is one `task_next` never offers
    a planner. No page in either repository still says it.
17. (C2) `.claude/agents/planner.md` says `task_next` offers a
    `break down` when the node's `nextStep` says so and that a
    `specify` close names `next`, and its sentence on a child in
    another repository no longer requires `start: approve`, which D204
    struck. `node plugin/scripts/sync_agents.ts --check` is clean.
18. (C2) `plugin/scripts/lib/orchestrate.ts` resolves a start's
    repository by the step, as the service does, in place of its own
    `repositoryOf`, with a test covering a planning step on a node
    carrying another repository.
19. (C2) `docs/vocabulary.md` carries a ratified row for each of
    D239's three terms, and `package.json` pins
    project-orchestrator-service at C1's merge commit; `npm run check`,
    `npm run render` (no diff), `npm test`, `npm run lint` and
    `npm run format` pass. Before that pin, `check` reports the
    canonical-format warning and exits 0 (F10).
20. (C3) C3's plan document settles the note's four questions above
    and carries its own criteria list.

## What this specification does not cover

What the plan excludes: whether `nextStep` agrees with the node's
specification, which nothing checks (its §4). Added here: the planner's
stored prompt, the owner's to edit under D238, and
`orchestration/orchestrator.json`, which needs no planner under the service
repository once a planning step resolves to the coordinating one.

## References

[The plan of P2-N071](../plans/p2-n071-break-down-and-repository.md),
for the two gaps, *What exists today* and the design its sections 1 to
4 fix. D238, D239 and D260, the owner's answers of 2026-12-01, and the
node's note, for their instructions of 2026-11-26, 2026-11-30 and
2026-12-01. P2-N048
([its plan](../plans/p2-n046-service-fired-sessions.md)), the fire
check this must agree with; P2-N063
([its plan](../plans/p2-n063-verify-before-deploy.md)), whose specify
step is the first gap's incident and whose previews verify C1; P2-N055
and P2-N086, the repository field; P2-N080 and P2-N081, the nodes the
interim cleared. D137, D148, D204, RU-016, RU-018, RU-019, RU-020.
Service source at `e7a5db6`: `src/model/loop.ts`, `src/model/schema.ts`,
`src/model/cli.ts`, `src/fire/decide.ts`, `src/fire/run.ts`.
