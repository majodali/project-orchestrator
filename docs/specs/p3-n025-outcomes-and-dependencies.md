# Outcomes and dependencies: specification of the re-plan of line P3 (P3-N025)

Status: specified (T324, 2026-11-30). Specifies
[the plan](../plans/p3-n025-outcomes-and-dependencies.md), which
stands as written except where "Corrections to the plan" says
otherwise. Reader: the session that breaks this node down, the
sessions that then plan and build its children, and the owner. It
assumes the plan, [how we work](../process/how-we-work.md),
[the state model](../process/state-model.md) and
[the task loop](../process/task-loop.md). Figures are read from
`orchestration/state.json` at commit `1d987dc`, where the file holds
189 nodes.

What it adds: the owner's answers as the exact writes the break down
step makes, each child's criteria at the depth its own task needs,
five findings, and the subtree C1 runs on. Every criterion carries its
evidence kind in brackets, the plan's §2, so this document is the
first instance of the form C1 writes down.

## Asks

No asks. The plan's seven are answered: D210 (a), adopt §1's outcomes
for P3-N001 and P3-N002; D211 (a), remove P3-N009 and P3-N004; **D212
(b), not the plan's default — keep P3-N008**, restated as C4, with its
decisions D031 to D036 and its gate; D213 (b), restate P3-N005 and let
P3-N016 take §1's outcome and wait on P2-N050; D214 (a), P3-N012
stands, waiting until the owner has carried P4-N026's batch; D215 (a),
C1 may start before P2-N051 has run and C2 to C5 wait; D216 (a),
ratify all seven terms, done in this task's pull request, where the
rows move to "Ratified 2026-11-30" in
[the vocabulary](../vocabulary.md).

## Findings

- **F1. C4 is a restatement, not a new node.** D212 keeps P3-N008, so
  §7's "Replaces P3-N008" is spent: four children are added, not five.
  P3-N008's parent stays P3-N002 — a parent cannot be changed through
  the service's tools — and its hold, `gated: owner review of the
  plan`, is untouched, so the owner reviews its restated plan there.
- **F2. P3-N012's wait cannot be an `after` entry.** P4-N026
  (Upstream proposals batch) is `done`: it delivered proposals *ready
  to carry*, and D214's wait is for the owner to carry them, which no
  node records; an `after` entry on a `done` node holds nothing. The
  wait is a `gated` hold naming D214, lifted when the batch is
  carried.
- **F3. §7's `start: approve` for C2, C3 and C5 contradicts D204.**
  D204 is standing: a node starts by itself unless a merge cannot undo
  its work, and "writing to the service repository is no longer a
  reason". The three carry `start: auto`. Nothing then starts
  unreviewed: each is `identified`, so its first task is a `plan` step
  whose close asks the owner, and the owner still merges each service
  pull request, which is the deploy.
- **F4. C1 must not edit the subtree's own plan documents.** §7's
  sketch has each node of the subtree carry the form "in its plan
  documents". Those belong to live nodes whose tasks may be open, so
  editing them courts a conflict for no added evidence. C1 writes one
  document of its own; carrying the whole project is C4's work.
- **F5. The two removals leave no dangling edge** (invariant 2):
  P3-N009 alone names P3-N008 in its `after` and is itself removed,
  and nothing names P3-N004. P3-N022, P3-N023 and P3-N024 keep their
  position under P3-N005: no move is proposed.

## The writes the break down step makes

In this order, each naming that task. No other node is written.

1. **P3-N001** `node_update`: outcome → *"Every node of a project
   states an outcome whose evidence is recorded, and the outcomes one
   node requires from another are recorded as edges, so what a change
   puts in question and what may be removed are read off."* Title
   kept. Reason: D210.
2. **P3-N002** `node_update`: outcome → *"The state file carries a
   node's outcome with its evidence and the edges to the outcomes it
   requires, and `plan-state check` enforces them, so the model is
   fields of the plan and not a second document."* Title kept.
   Reason: D210.
3. **P3-N009** `node_remove`. Reason: D211; met by `after`, by the
   state model's "Sibling order no longer implies dependency" and by
   invariant 10.
4. **P3-N004** `node_remove`. Reason: D211; measured by P2-N029 and
   priced again by P2-N051, its test standing as D204, the blast
   radius left being C3.
5. **P3-N005** `node_update`: outcome → *"W-001's four stop conditions
   are applied mechanically where a session meets them, and the
   determination on whether the sequence mode needs specialising for
   orchestrated projects is written."* Reason: D213.
6. **P3-N016** `node_update`: outcome → *"A written determination says
   whether W-001's sequence mode needs specialising for orchestrated
   multi-agent projects, either as an Article 8 proposal in RU-015's
   delivery form or as a recorded argument that it needs none."*;
   `after` → `["P2-N050"]`. Stays `identified`. Reason: D213.
7. **P3-N012** `node_update`: outcome → *"The common risk catalogue is
   an Article 8 amendment proposal in RU-015's delivery form, ready
   for the owner to carry, with this repository's Risk register citing
   the classes it carries."*; `hold` → `gated`, reason naming D214 and
   the owner's carrying of P4-N026's batch. Stays `identified`, and
   `after` stays `["P3-N011"]` (F2).
8. **C1** `node_add` under P3-N025: `specified`, no `after`,
   repository null, `start: auto`, `docs.spec` → this document.
9. **C2** `node_add` under P3-N025: `identified`, `after` → C1 and
   P2-N051, repository `majodali/project-orchestrator-service`,
   `start: auto` (F3).
10. **C3** `node_add` under P3-N025: `identified`, `after` → C2,
    repository `majodali/project-orchestrator-service`,
    `start: auto`.
11. **C5** `node_add` under P3-N025: `identified`, `after` → C2 and
    P3-N008, repository `majodali/project-orchestrator-service`,
    `start: auto`.
12. **P3-N008** `node_update`, last, so it can name C2's identifier:
    title → *"This project's nodes in the outcome-and-edge form"*;
    outcome → C4's below; `after` → `[C2]`, dropping the spent
    P3-N007; `docs.spec` → this document. Stage and gate stay (F1).
    Reason: D212.

In the same pull request,
`docs/plans/p3-n008-instance-over-this-repository.md` is rewritten in
place, so the file P3-N008 links describes the restated node and
points here for its criteria; the path is unchanged, so no
`docsOnMerge` is needed. P3-N025's own plan document is not edited:
"Corrections to the plan" below is the record.

## The children

### C1 — The outcome-and-edge form on one subtree

Outcome: *A written form for a verifiable outcome and a dependency
edge exists, and every node of one named subtree carries it in a
worked record, with the removal test run over that subtree and its
answer recorded.*

The thin slice: end to end, and it changes no code. In this
repository, `specified`, so its first task is an implementer's
`execute`, and it waits on nothing (D215). **The subtree is
P2-N026's** (Several projects and repositories in one instance):
eleven descendants, three not `done`, seven `after` entries, no
archived documents, and numbered criteria allocated child by child in
[its specification](p2-n026-several-projects.md), with children in two
repositories. It exercises the labelled edge, the evidence kind and a
cross-repository edge against text that already exists.

1. `docs/outcome-and-edge-form.md` carries the form: the four evidence
   kinds of the plan's §2 with their ranking and the reason for it,
   the three parts of a dependency edge of §3, and the five graph
   conditions of §3, each marked as enforced today by a named
   invariant or as new. [read]
2. The record carries one row per node of P2-N026's subtree that is
   not `done`: its outcome sentence, each of its criteria with one of
   the four evidence kinds, and each of its `after` entries as a
   labelled edge whose required outcome names a clause of the
   delivering node's outcome or one of its numbered criteria. [read]
3. The record names the commit it read and that commit's count of
   `after` entries in the subtree — seven at `1d987dc` — each
   appearing as exactly one edge; the count is re-readable with
   `plan_read` there, whichever way it falls (RU-019). [observed]
4. The removal test is answered for every node of the subtree not
   `done`: either an edge requires its outcome, named, or nothing
   does. Where the answer needs the project's own outcomes, which the
   plan's §5 leaves to C4's gate, the record says so. [read]
5. The record names what the form could not express, including any
   edge whose required outcome its documents cannot name. [read]
6. `git diff --name-only origin/main` is that one path: no file under
   `orchestration/`, `plugin/`, `src/`, `test/` or `docs/process/`
   changes, and no document of another node (F4). [run]
7. The document is at most 300 lines, and `npm run check`, `npm test`,
   `npm run lint` and CI pass. [run]

### C2 — The edge and the evidence kind in the schema

Outcome: *A node's outcome carries its evidence kind, its edges name
the outcome each requires, `plan-state check` enforces their integrity
and acyclicity, and `after` is derived from the edges rather than held
beside them.*

In majodali/project-orchestrator-service (RU-016, in approved scope).
`identified`: the schema, the field names and the tool signatures are
its plan step's, which the plan's §4 keeps out of scope here. Waits on
C1 and P2-N051's record (D215).

1. Graph conditions 1 and 5 of the plan's §3 are enforced on every
   write: an edge naming an absent node, an absent clause or
   criterion, or forming a cycle is refused, and a check node carries
   no edge. [enforced]
2. `after` is computed from the edges and is never written by a
   session. [enforced]
3. No node loses a dependency: in a test over this project's state
   file as a fixture, each node's derived `after` equals the `after` it
   holds today, entry for entry. [run]
4. The new fields are optional, so this project's file validates
   unchanged before C4 populates it, and a state file validates with
   them absent and with them set. [enforced]
5. The renderings print a node's edges and its evidence kind where set
   and nothing where unset, and `render`'s output still equals the
   files (invariant 9). [run]
6. The owner merges the pull request, and that merge deploys.
   [observed]

Its plan step settles: whether the evidence kind sits on the outcome
alone or on each criterion, and so whether criteria enter the state
file; whether `SCHEMA_VERSION` moves; and whether
`docs/process/state-model.md`, which lives here, is a child of its own
or a second pull request, as P2-N026 split its children 2 and 3.

### C3 — Removal and re-verification answered by the service

Outcome: *`node_remove` answers whether any edge requires the node's
outcome, and a change to an outcome names every node whose
verification it puts in question.*

In majodali/project-orchestrator-service. `identified`. Waits on C2.

1. `node_remove` on a node no edge requires, with no `done` node
   beneath it, removes it and says nothing required its outcome; on a
   node some edge requires, the refusal names each requiring node and
   outcome (condition 2). [observed]
2. P2-N091's refusal still holds whatever the edges say: a `done` node
   beneath is named by the caller or the removal is refused
   (condition 3), and the service's existing tests for it pass
   unchanged. [run]
3. A change to a node's outcome — by `node_update`, by a planning
   step's close, or in the view — reports every node with an edge to
   it that is at `verifying` or `done`. [observed]
4. What the service then does — refuse, warn, or re-open the
   verification — follows the plan's §6 figure 2, a rework round's
   cost against a verification's from P2-N051's criteria 10 and 15,
   and is settled at this node's plan step. [read]
5. The owner merges the pull request, and that merge deploys.
   [observed]

### C4 — This project's nodes in the outcome-and-edge form (P3-N008)

Outcome: *Every node not `done` carries an evidence kind and a
labelled edge for each outcome it requires, the `done` nodes keep
their edges bare, and the record names what was not reconstructed and
why.*

P3-N008 restated in place (D212, F1), under P3-N002, in this
repository, `planned`, its gate and its decisions D031 to D036 kept.
Waits on C2.

1. The counts of the plan's §5 are re-read at the commit this node's
   task reads and recorded: nodes, `done` nodes, check nodes, `after`
   entries, and `after` entries on nodes not `done`, whichever way
   they fall (RU-019). [observed]
2. Every `after` entry on a node not `done` carries a required outcome
   naming a clause or a numbered criterion of the delivering node; the
   `done` nodes' edges stay bare. [enforced]
3. Every node not `done` carries an evidence kind on its outcome.
   [enforced]
4. The record names every node whose edge or kind was not
   reconstructed and why. [read]
5. The plan's §5 questions — the project's own outcomes, whether
   `done` nodes' edges are labelled, whether a `done` node's outcome
   may be edited — are asks of this node's plan step, answered at its
   gate before any node is written. [read]
6. `plan-state check` passes and the renderings are current. [run]

### C5 — The order of work read from the edges

Outcome: *`task_next` chooses among the nodes whose required outcomes
are delivered, most-unblocking first with tree order as the tie-break,
and two readings of one state file give the same order.*

In majodali/project-orchestrator-service. `identified`. Waits on C2
and on P3-N008 (C4), since the order is only as good as the labels.

1. The order is a function of the edge set and the stages alone: no
   sibling order and no identifier order, except as the stated
   tie-break. [run]
2. Two readings of this project's state file at one commit answer the
   same ordered candidate list, in a test. [run]
3. A node is held by nothing but an edge whose required outcome is not
   delivered, its own hold, or a hold above it (condition 4, RU-018).
   [run]
4. "Most-unblocking" is defined at this node's plan step, how many
   nodes an outcome releases and whether transitively, and reaches
   `docs/process/task-loop.md` here. [read]
5. The owner merges the pull request, and that merge deploys.
   [observed]

## Corrections to the plan

- §7's C4 is P3-N008 restated, not a new node, and "Replaces P3-N008"
  is struck (D212, F1). The breakdown adds four children.
- §7's `start: approve` on C2, C3 and C5 is struck: all three carry
  `start: auto` (D204, F3).
- C1 carries P2-N026's subtree, named here rather than by its own
  task, into `docs/outcome-and-edge-form.md` and not into that
  subtree's plan documents (F4).
- P3-N012's wait is a `gated` hold, not an `after` entry (F2).
- §5's 188 nodes read 189 at `1d987dc`; the figures are re-read under
  C4, criterion 1.
- The plan's eleven criteria are the plan step's, met by T319's
  document; the criteria the line's work is checked against are the
  children's above.

## Terms introduced

No terms introduced. The plan's seven are ratified by D216 and moved
to the vocabulary's ratified rows here; this document uses them with
those meanings.
