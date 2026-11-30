# Outcomes and dependencies: the re-plan of line P3

Status: active

<!-- K-007 contract: Status transitions active → (superseded by X,
     because Y | closed → the record it delivers). Anything unmarked
     here is a live claim of current intent. Plan document of node
     P3-N025; `active` when the owner approves it at the gate. -->

Reader: the owner, at this node's gate, and the sessions that specify,
break down and build what it proposes. It assumes
[how we work](../process/how-we-work.md),
[the state model](../process/state-model.md) and
[the task loop](../process/task-loop.md), and reads without restating
[the plan of P3-N001](comprehension-and-continuous-implementation.md),
its [specification](../specs/p3-n001-comprehension-and-continuous-implementation.md)
and [P2-N051's](p2-n051-review-regimes.md).

Node **P3-N025**, a child of P3-N001, added at the owner's instruction
of 2026-11-30 ("re-plan P3"). Figures are read from
`orchestration/state.json` at commit `4996e4c`. **Nothing in this task
writes to a node:** every disposition in §1 is applied at the break
down step after the gate, which is why each removal and each change to
an approved outcome is an ask below.

## Outcome

Line P3 has a current plan: which of its goals stand, which are met
elsewhere and which are obsolete, and a model in which a node's
outcome is verifiable and its dependencies on other nodes' outcomes
are explicit.

## 1. Every node of line P3, dispositioned

Nineteen nodes, nine of them `done`. "Met elsewhere" names where.

| Node | Outcome as written | Verdict | Why |
|---|---|---|---|
| P3-N001 | A model of each part of a project and what depends on it, plus the safeguards for longer runs of work without owner review | restate (ask 1) | The safeguards half is met elsewhere: P2-N029 (rework cost, `done`) and [P2-N051](p2-n051-review-regimes.md), the regime comparison. The model half stands, narrowed to outcomes and edges |
| P3-N002 | One comprehension model as an extension of the planning and execution model, plus one instance over this repository | restate (ask 1) | That model is now the state file (RU-021); the separate instance is archived and was parked unpopulated ([project-model.md](../archive/project-model.md)). The extension is fields of the plan, not a second document |
| P3-N006 | Five real parts of this repository carried through the model | keep (`done`) | Contributed: its five entries are what P3-N007 defined its type against. Its artifact is archived |
| P3-N007 | The Project model becomes a declared type, and the K-003 amendment exists as a reviewed proposal | keep (`done`) | Contributed: the amendment was accepted upstream on 2026-10-31 and its release is proposal one of [the batch](../proposals/README.md). The type it declared is retired; the [Classification](../classification.md) declares the state file instead |
| P3-N008 | The instance describes every current part of the project | remove (ask 3) | Its [plan](p3-n008-instance-over-this-repository.md) is written against the archived type and the archived instance. What survives it is child C4 |
| P3-N009 | *(none)* Replacement of sibling ordering by recorded dependencies | remove (ask 2) | Met: `after` holds the dependencies, "Sibling order no longer implies dependency" ([the state model](../process/state-model.md)), invariant 10 says the rendered order carries no meaning, and `task_next` holds a node only on a dependency not `done`. RU-018 is thereby in force |
| P3-N003 | A catalogue of recurring risk classes, each carried from one instance to a check that reads the Risk register's class lines | keep | Met inside this repository by P3-N010 and P3-N011: the [catalogue](../archive/proposals/common-risk-catalogue.md) and its [check](../archive/common-risk-catalogue-check.md) exist as archived records. What remains is P3-N012 |
| P3-N010, P3-N011 | The catalogue with one entry; every candidate in five sources dispositioned | keep (`done`) | Contributed: they populated the catalogue and the sweep record |
| P3-N012 | *(none)* Article 8 amendment proposal | keep, with an outcome (ask 5) | The catalogue was drafted and never carried, so no other project inherits it. Its hold, set pending this re-plan, is lifted by the owner |
| P3-N004 | *(none)* Reversibility and its measurement | remove (ask 2) | Its measurement is met by P2-N029 (`done`) and priced again by P2-N051; its test stands as D204. What is left — a change's blast radius read off the record rather than guessed (G5) — is child C3 |
| P3-N005 | This project's own dispatch loop runs W-001's pre-ratified sequence mode, and the four stop conditions are applied mechanically by the roles that meet them | restate (ask 4) | The dispatch loop is retired ([dispatch.md](../archive/process/dispatch.md)), so the outcome as written can never be met. Its local half is met elsewhere: [the task loop](../process/task-loop.md), *Stop conditions as code*. Five `done` children bar removal |
| P3-N013, P3-N014 | The four stop conditions as committed predicates; the dispatch loop runs the sequence | keep (`done`) | Contributed: P3-N013's predicates are the ancestors of the task loop's stop conditions. What P3-N014 built no longer runs, and its document is archived |
| P3-N016 | *(none)* Determination on W-001 sequence mode | keep, with an outcome (ask 4) | Still owed upstream (I8's optional half) and now cheap: the task loop applies the conditions mechanically, so the determination describes a working instance. Its dependency on P2-N027 is obsolete — the service fires the work (P2-N046) |
| P3-N022, P3-N023, P3-N024 | The pinned citations; the Risk register's anchors; the checker extension-point proposal | keep (`done`) | `done` and unrelated to sequence mode. They stand under P3-N005 because their own parent was removed by mistake, which their notes record, and a node's parent cannot be changed through the service's tools. No move is proposed |
| P3-N025 | This re-plan | — | This node |

Proposed outcomes, each at most 40 words:

- **P3-N001** — *Every node of a project states an outcome whose evidence is recorded, and the outcomes one node requires from another are recorded as edges, so what a change puts in question and what may be removed are read off.*
- **P3-N002** — *The state file carries a node's outcome with its evidence and the edges to the outcomes it requires, and `plan-state check` enforces them, so the model is fields of the plan and not a second document.*
- **P3-N005** — *W-001's four stop conditions are applied mechanically where a session meets them, and the determination on whether the sequence mode needs specialising for orchestrated projects is written.*
- **P3-N012** — *The common risk catalogue is an Article 8 amendment proposal in RU-015's delivery form, ready for the owner to carry, with this repository's Risk register citing the classes it carries.*
- **P3-N016** — *A written determination says whether W-001's sequence mode needs specialising for orchestrated multi-agent projects, either as an Article 8 proposal in RU-015's delivery form or as a recorded argument that it needs none.*

## 2. A verifiable outcome

A node's **outcome** is one sentence saying what is true when it is
`done`, at most 40 words, required from `planned` on (the state
model). Its **criteria** are the tests of that sentence: at most 20,
each a thing a reviewer can check, in its plan document. It is
**verifiable** when each criterion records what shows it is met. Four
evidence kinds:

- **enforced** — an invariant `plan-state check` applies on every
  write, so the property cannot be false while the file validates.
- **run** — a named command and its output, re-runnable by someone who
  did not do the work (`npm run check`, an acceptance suite).
- **observed** — an explicit result of a tool or service that is not a
  test: a refusal, `service_identity`'s answer, `mtool`'s report.
- **read** — a reading by a trusted role against a written criterion,
  the reviewer's `verify` step; what the role reads is named.

They rank in that order by what repeating one costs: a change upstream
re-runs *enforced* and *run* for nothing and spends a session on
*read*. A measuring criterion names its method and is met by the
recorded number whichever way it falls (RU-019); one whose kind is
*read* is a defect, because it asks a person to judge what a command
could report. Today the sentence is a field of the state file and the
criteria are prose, with the kind nowhere — which is why a changed
outcome cannot say what to re-check.

## 3. A dependency as an edge

A **dependency edge** names three things: the **delivering** node, the
**required outcome** — a clause of that node's outcome sentence, or
one of its numbered criteria — and the **requiring** node. It reads:
*the requiring node cannot be verified until the required outcome
holds.*

Against `after`: that list is node to node, unlabelled, and means only
that no step is offered until the named node is `done` (the task loop,
`task_next`). It cannot say *what* is needed, so nothing checks that
it arrived, a changed outcome names nothing downstream, and scheduling
is conflated with requirement. Against a parent link: that is
composition — the parent's outcome is delivered by its children
together, and a child's outcome is *part of* its parent's, not an
input to it. The hierarchy stays the primary form because it is what a
person reads at a glance (P3-N001's specification, I2a, the owner,
2026-09-17); it is never derived from the edges, though both are read
as one graph.

What the graph must satisfy:

1. No cycles, and every edge names an existing node and an existing
   outcome clause or criterion of it. Invariant 2 says both of `after`
   today, except the clause, which nothing checks.
2. Every node's outcome is required by some edge, or it is a **project
   outcome**. New, and it answers the owner's question of 2026-11-28:
   a node whose outcome nothing requires, and that is not a project
   outcome, contributes nothing.
3. A `done` node is never removed on 2 alone: it contributed, and its
   edges say what consumed it (the owner's rule, 2026-11-28). P2-N091
   is the interim form — `node_remove` refuses one with a `done` node
   beneath it unless the caller names them.
4. `after` is derived, not kept beside the edges: a node waits for the
   nodes it requires outcomes from and is held by nothing else. The
   edge set replaces `after` as recorded edges replaced sibling order.
5. A check node requires its parent's work and nothing else.

## 4. What the service would check and offer

Three things, as the outcomes of C3 and C5 in §7, not designed here.
**Removal:** whether any edge requires a node's outcome, so a node
nothing requires, with no `done` node beneath it, is removable unseen
and anything else names what requires it (today: P2-N091's refusal).
**Re-verification:** a changed outcome names every node with an edge
to it and reports those at `verifying` or `done` as put in question
(today: the changed-scope close). **Order:** `task_next` chooses among
the nodes whose required outcomes are delivered, most-unblocking
first, in place of tree order.

## 5. Carrying this project's nodes into the form

At commit `4996e4c` the state file holds **188** nodes — the node's
note says 130, which was true earlier — of which 150 are `done`, 38
are not and 55 are check nodes, with **60** `after` entries over 46
nodes, 21 of them on nodes not `done`.

- **Carries mechanically.** Each `after` entry becomes a **bare
  edge**: both nodes set, required outcome unset — nothing invented
  and nothing lost. Parent links are untouched; check nodes take no
  edges (condition 5).
- **Needs one sentence each.** The required outcome on each bare edge
  (21 on live nodes), and the kind on each criterion of the 38 nodes
  not `done`.
- **Cannot be carried without the owner.** (i) The project's own
  outcomes, which condition 2 needs: the five root nodes' are the
  closest thing and no record says whether they *are* the project's.
  (ii) Whether the 150 `done` nodes' edges are labelled at all; their
  plans are mostly archived, so that is reading history, not planning.
  The proposal: they stay bare, so the removal test answers for live
  nodes only. (iii) Whether a `done` node's outcome may be edited at
  all, since it records what was accepted.

## 6. What P2-N051 must test first

Three of its figures are what this model needs, and **nothing need be
added to P2-N051**: its criteria already produce all three.

1. Whether criteria fixed at the parent's gate (B and C) leave fewer
   withheld-check failures than per-node planning (A) — criteria 12
   and 15. Evidence for fixing the evidence kind at the parent's gate
   rather than at each child's plan step.
2. A rework round's cost against a verification's — criteria 10 and
   15. This prices §4's re-verification: cheap, and it can be
   automatic; dear, and it stays a report for the owner.
3. Whether a reviewer told to check the named criteria and cases only
   (B) reaches the verdicts of one told to check every criterion (A) —
   criteria 6 and 12. How far the *read* kind can be trusted.

What it cannot tell: it records no edges, so nothing about whether
labelled edges reduce re-verification or make removal safe; C1
measures that here.

## 7. The children this line should have

Entered at the break down step after the gate. C1 is the thin slice:
end to end, and it changes no code. C2, C3 and C5 work in
**majodali/project-orchestrator-service** (RU-016, in approved scope)
and carry `start: approve`; C1 and C4 work here.

| Child | Outcome | Criteria sketch | After |
|---|---|---|---|
| **C1 — The outcome-and-edge form on one subtree** | A written form for a verifiable outcome and a dependency edge exists, and every node of one named subtree carries it in its plan documents, with the removal test run over that subtree and its answer recorded | The form carries §2's kinds and §3's three parts; the subtree is named first; every node in it not `done` carries a kind per criterion and a labelled edge per `after` entry; the removal test is answered for each, whichever way it falls (RU-019); the record names what the form could not express; no code or process page changes | nothing (ask 6) |
| **C2 — The edge and the evidence kind in the schema** | A node's outcome carries its evidence kind, its edges name the outcome each requires, `plan-state check` enforces their integrity and acyclicity, and `after` is derived from the edges rather than held beside them | Conditions 1 and 5 enforced on every write; `after` computed, never written by a session; an edge naming an absent clause refused; no node loses a dependency it had | C1, and P2-N051's record |
| **C3 — Removal and re-verification answered by the service** | `node_remove` answers whether any edge requires the node's outcome, and a change to an outcome names every node whose verification it puts in question | Condition 2 answered per node; condition 3 kept, so P2-N091's refusal still holds; the report names each node at `verifying` or `done` with an edge to the changed outcome; what the service then does follows §6's figure 2 | C2 |
| **C4 — This project's nodes in the new form** | Every node not `done` carries an evidence kind and a labelled edge for each outcome it requires, the `done` nodes keep their edges bare, and the record names what was not reconstructed and why | §5's counts re-read at its own commit; every live `after` entry labelled; §5's three owner questions answered at its gate first. Replaces P3-N008 | C2 |
| **C5 — The order of work read from the edges** | `task_next` chooses among the nodes whose required outcomes are delivered, most-unblocking first with tree order as the tie-break, and two readings of one state file give the same order | The order is a function of the edges alone; two readings agree on this project's file; a node is held by nothing but an edge | C2, C4 |

P3-N012 and P3-N016 stay where they are, under P3-N003 and P3-N005.

## Criteria

1. Every node of line P3 in the state file at the named commit is
   dispositioned by identifier as keep, restate or remove, and every
   "met elsewhere" names the node or document that meets it.
2. Every proposed removal, and every change to an outcome the owner
   has approved, is an ask with options and a default.
3. No node was written in this task: T319's journal lines are
   `task_open` and `task_close` and no node write.
4. A verifiable outcome is defined as the pair of sentence and
   criteria, with the evidence kinds enumerated and ranked, and a
   measuring criterion ruled met by its record (RU-019).
5. A dependency edge is defined by its three parts, with how it
   differs from `after` and from a parent link, each citing the
   document that gives today's meaning.
6. Each graph condition is a checkable rule, mapped to an invariant
   the checker enforces or marked new; the removal test says when a
   node may be removed unseen and names P2-N091 as today's rule.
7. Each thing the service would do is stated as a child's outcome: no
   schema, field name or tool signature is designed here.
8. §5 gives the counts at the named commit, what carries mechanically,
   what needs a sentence each and what cannot be carried without the
   owner; §6 names the criteria of P2-N051 that produce each figure
   the model needs, and what it cannot tell.
9. Every child has a title that names the thing, an outcome of at most
   40 words, a criteria sketch, what it waits for and its repository
   where not this one; the first changes no code.
10. Every identifier cited exists in the state file at the named
    commit or in a document this plan links, and the plan of P3-N001
    points here, so the line's intent is not claimed twice (K-007).
11. This document is at most 300 lines, the pull request changes none
    of the service's five files, and `npm run check` and CI pass.

## Asks

1. **The restated outcomes of P3-N001 and P3-N002**, approved at the
   gate of 2026-09-17. Options: (a) adopt §1's sentences; (b) adopt
   them amended; (c) leave both, which leaves P3-N002 claiming an
   archived, parked instance document. Default: (a).
2. **Remove P3-N009 and P3-N004?** Both are `identified` with no
   outcome, plan document, task or decision, so nothing is lost; §1
   says where each is met. Options: (a) remove both; (b) remove
   P3-N009 and keep P3-N004 as the blast-radius node; (c) keep both.
   Default: (a).
3. **Remove P3-N008?** Removal takes its plan document's link and its
   six closed decisions D031 to D036; the document is archived in the
   same pull request. Options: (a) remove, and C4 carries the work;
   (b) keep it, restated as C4, which keeps the decisions and its
   gate; (c) keep it as planned, against an archived type.
   Default: (a).
4. **P3-N005 restated, and what P3-N016 waits for.** Options:
   (a) restate P3-N005 as §1 proposes, give P3-N016 §1's outcome and
   let it wait on nothing; (b) the same, but P3-N016 waits on P2-N050
   (the old orchestrator parts retired), so the determination quotes
   pages that have stopped changing; (c) leave both, with an outcome
   that cannot be met. Default: (b).
5. **P3-N012: when does the catalogue go upstream?** Options: (a) §1's
   outcome, waiting until the owner has carried P4-N026's batch, so
   one batch is in flight at a time; (b) the same, with no wait, as a
   second batch; (c) strike the node and leave the catalogue a local
   record. Default: (a).
6. **May C1 start before P2-N051 has run?** C1 writes documents and
   changes no code; the node's note holds the line until P2-N051 has
   run. Options: (a) C1 may start, C2 to C5 wait on P2-N051's record;
   (b) the whole line waits; (c) C1 and C2 may start. Default: (a).
7. **The seven terms** below, added to
   [the vocabulary](../vocabulary.md) as proposed. Options: (a) ratify
   all; (b) ratify some and strike the rest, naming which; (c) strike
   all. Default: (a).

## Terms introduced

- **verifiable outcome** — a node's outcome sentence together with
  criteria that each record what shows the criterion is met.
- **evidence kind** — which of *enforced*, *run*, *observed* or *read*
  shows a criterion is met.
- **dependency edge** — the labelled triple of delivering node,
  required outcome and requiring node; the **required outcome** is the
  clause of an outcome sentence, or the numbered criterion, it names.
- **bare edge** — an edge from an `after` entry whose required outcome
  is not yet named.
- **project outcome** — an outcome the plan exists to deliver, which
  no node consumes.
- **removal test** — conditions 2 and 3 together: a node's outcome is
  required by some edge, or it is a project outcome, or it contributes
  nothing and may be removed unless `done`.

## References

- [P3-N001's plan](comprehension-and-continuous-implementation.md) and
  [specification](../specs/p3-n001-comprehension-and-continuous-implementation.md)
  — G1 to G7, I1 to I11, P1 to P6, and the gate of 2026-09-17 this
  plan asks to amend in part; [P2-N051](p2-n051-review-regimes.md) —
  the regimes and criteria 6, 10, 12 and 15; and
  [P3-N008](p3-n008-instance-over-this-repository.md) with
  [the Project model](../archive/project-model.md), which ask 3 retires
- RU-015 (the upstream delivery form), RU-016 (repository access in
  the plan), RU-018 (no queue behind an independent sibling), RU-019
  (a measurement is met by its record), RU-021 (the planning and
  execution model is the progress truth), D204 (a node starts itself
  unless a merge cannot undo its work); **W-001**, **K-003**, Article 8
