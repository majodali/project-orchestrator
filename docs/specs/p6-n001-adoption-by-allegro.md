# Specification of P6-N001, Adoption by Allegro

Reader: the session that breaks P6-N001 down, the session that plans
one of its children, and the reviewer of P6-N001's own check node.
Written by the specify step, T557, 2026-12-03, from
[the plan](../plans/p6-n001-adoption-by-allegro.md) (T553), the
node's note — the owner's requirements verbatim and the settlements
of 2026-12-02 and 2026-12-03 — and this repository's process pages at
`a7b1720`.

The note is the record of the owner's words and the plan fixes the
outcome, the children and the criteria. This document reopens
neither. It adds the four things the break down step and the
children's plan steps need and nowhere have: the children as field
values, the evidence each criterion is met by, the questions
P6-N001's own check node reads, and how a child works before C2, C3
and C4 have built the fence, the acceptance check and the merge rule.

## The criteria

The plan's twenty criteria stand unchanged as P6-N001's acceptance
criteria. This document does not restate them; it gives each one its
evidence below. Two carry a reading, in *Readings*.

## The children as field values

Ten children of P6-N001, in the plan's order. The break down step
enters them with `node_add` under its own task, in this order, so the
service's identifiers follow it. Each enters `identified`: the plan
puts every child's criteria at its own plan step, and this document
does not move them. `repository` is the repository the child's work
is claimed from (the state model, `repository`); `null` is this
repository. `start` is `approve` only where D204 names a cause, and
that cause is given.

| Slot | Title | `after` | `repository` | `start` |
| --- | --- | --- | --- | --- |
| G1 | The pilot's real tasks recorded | P4-N047, P2-N058, P2-N006 | null | auto |
| G2 | This project promoted to C2 | — | null | auto |
| C1 | Allegro's plan state in its own repository | G1, G2 | null | approve |
| C2 | The fence on a node | — | majodali/project-orchestrator-service | auto |
| C3 | The acceptance check on a node | C2 | majodali/project-orchestrator-service | auto |
| C4 | The merge rule on a node | P2-N057 | majodali/project-orchestrator-service | auto |
| C5 | The review rules | C3 | majodali/project-orchestrator-service | auto |
| C6 | Parked decisions, the budget and the run | — | majodali/project-orchestrator-service | auto |
| C7 | What a run measures | C6 | majodali/project-orchestrator-service | auto |
| C8 | Allegro's first budgeted run | C1, C2, C3, C4, C5, C6, C7 | majodali/allegro-plan | approve |

The outcomes, one sentence each, at most 40 words:

- **G1**: A document in this repository names every real task the
  methodology-tools pilot ran through its own project path, each with
  its identifier, date, cost and what failed.
- **G2**: `docs/classification.md` declares C-tier C2, every
  obligation methodology v1.6.0 attaches to C2 is met or its omission
  declared, and the owner's ratification of the declaration is
  recorded.
- **C1**: majodali/allegro-plan is a project of this deployment,
  Allegro's session files name it and carry no model, the interim
  backlog rule is written here, and one real Allegro node has run the
  whole loop.
- **C2**: A node carries a fence, written when it is specified, and
  an execute close is refused when its pull request touches a file
  outside the fence or its base is not the default branch.
- **C3**: A node names its acceptance check as paths plus a command;
  the service refuses paths inside the node's own fence, an execute
  close that touches one, and a verify close that carries no output.
- **C4**: Every node carries a merge rule of two values with a
  project default; under owner approves the verification's pass
  leaves the node for the owner, whose accept or hand merge finishes
  it.
- **C5**: A verify claim can withhold the worker's account, a verify
  is refused to the session that closed the previous one, a parent is
  verified against its specification's questions, and every round is
  kept as a file.
- **C6**: A parked decision stops no step and blocks only its node's
  merge, a budget on a parent stops further fires and opens one
  decision, and a run's end wakes the attached assistant.
- **C7**: A run's end report carries the owner's attention in three
  figures, the pull request and review counts, findings by kind, and
  usage by pull request and by role, each traced to its source.
- **C8**: One budgeted parent node in Allegro's plan has been worked
  end to end under the capabilities C1 to C7 built, and its end
  report is written.

Notes on the fields:

- G1 omits P4-N027 from `after`: it is `broken-down`, and its two
  remaining work children are what P4-N047 and P2-N006 wait for.
- No child waits on a sibling it needs nothing from (RU-018). C4, C6
  and C2 are independent of each other and may run alongside.
- C1 and C8 carry `start: approve` under D204: C1 needs two
  repositories new to the project (ask 1 below) and C8 needs the
  scheduled tasks, their models and the spending that runs them.
- C1, and each of C2 to C7 whose work changes both the service and
  this repository's process pages, is an interior node: a node
  carries one `repository`, so its plan step cuts one child per
  repository rather than reaching across.
- C8's work is a run in Allegro's own plan, held in a second state
  file in majodali/allegro-plan. The node here carries the run's
  budget, its records and its end report.

## What each child's plan step reads

Every child's design is settled in the note; no plan step reopens it.
Each reads: the note's settlement named here, the plan's paragraph
for its slot, and the pages below.

| Slot | The settlement it implements | The pages it changes |
| --- | --- | --- |
| G1 | — (a record, not a design) | a new document here |
| G2 | — (gate 2) | `docs/classification.md` |
| C1 | where Allegro's plan state lives; who writes Allegro's backlog; the machine | `docs/process/how-we-work.md`, Allegro's own files |
| C2 | the fence; *What the settlements did not cover*, the base refusal | `docs/process/state-model.md`, `docs/process/task-loop.md` |
| C3 | the acceptance check | `docs/process/state-model.md`, `docs/process/task-loop.md` |
| C4 | gate 3, who merges | `docs/process/task-loop.md`, the view |
| C5 | the review rules, 1 to 6 | `docs/process/task-loop.md` |
| C6 | rulings that park, the budget and the run | `docs/process/state-model.md`, `docs/process/task-loop.md` |
| C7 | what is measured, 1 to 4 | `docs/process/task-loop.md` |
| C8 | — (the run) | majodali/allegro-plan |

## The evidence each criterion is met by

Read at P6-N001's own verification. The slot in brackets is the child
that must produce the evidence; a criterion that measures is met by
the record, whichever way the number falls (RU-019).

1. [G1] The document G1 delivers, read identifier by identifier
   against the task records of majodali/methodology-tools' project.
2. [G2] `docs/classification.md` at the verification's commit, and
   the closed decision that records the owner's ratification.
3. [C4, C8] Every work node of the run in Allegro's state file
   carries its merge rule; the project's default is `owner approves`;
   and the journal of the run carries, for each merge, the owner's
   accept or the noticed hand merge.
4. [C1, C8] The listing named in *Readings*, run on
   majodali/allegro's default branch; the expected count is zero.
5. [C1, C8] The diff of Allegro's backlog and changelog over the run,
   by author; and each work node's note or plan naming its Allegro
   backlog item.
6. [C2, C8] Each execute task's node carries a fence set before the
   task opened, read from the state file's history; and C2's own test
   of the refusal, with the file named in the refusal's answer.
7. [C3, C8] For each node of the run with an acceptance check: its
   paths against its fence, and the verify close's recorded output;
   and C3's two tests.
8. [C5, C8] One recorded verify claim of the run, read field by
   field.
9. [C5, C8] C5's test of the refusal, and the run's verify tasks read
   by session against the previous round's closer.
10. [C5, C8] The run's parent check node: its task's model and the
    scheduled task that fired it, and its report against the
    questions the run's parent specification fixes.
11. [C5, C8] The files in majodali/allegro-plan, one per round, and
    the node's page in the view linking each.
12. [C6, C8] The run's decisions by kind, each parked one's node and
    its `done` date; where none arose, the end report's statement
    that none did, and C6's own tests.
13. [C6, C8] The budget on the run's parent node, the journal's last
    fire under it, and the one decision it opened.
14. [C8] The end report, read for its four parts, and the mailbox
    wake that preceded it in the journal.
15. [C7, C8] The end report's three figures, each with the source it
    was read from, and the first two labelled estimates.
16. [C7, C8] The end report's counts, each traced to the state file
    or the journal.
17. [C7, C8] The end report's usage lines against the tasks' cost
    records, and its count of sessions that opened no task.
18. [C1, C8] A search for every model identifier across
    majodali/allegro and majodali/allegro-plan at the verification's
    commit; and one task's cost record naming its model.
19. [C1] Allegro's own session instructions at the verification's
    commit.
20. [C8] The merged pull request, and `plan-state check` over
    majodali/allegro-plan's state file at that commit.

## Readings

Two criteria are read as follows, because their words admit a reading
that cannot be met:

- **Criterion 4** counts the commits the service *pushed* to
  majodali/allegro's default branch — state, journal or renderings —
  and not the merge commits the loop makes there, which criterion 20
  requires. The listing: the commits on that branch authored by the
  GitHub App that are not the merge commit of a pull request the loop
  opened. Expected: zero.
- **Criterion 12**'s second limb is met by the end report stating
  that no question of the owner's arose during the run, together with
  C6's tests of the parked decision. A run that raised none does not
  fail the criterion.

## The questions P6-N001's check node reads

The higher-level review of review rule 5. Fixed here, read against
this project's goals — one process for every portfolio project, the
owner's attention spent only where it is the owner's, and the model
and context cost kept down.

1. Did the run need a capability the owner's list names that the
   service still lacks? Name each gap and where it showed.
2. Did any session work around the loop: a merge outside the merge
   rule, an edit to a state file, a journal or a rendering, a pull
   request not under an open task, a rebase or a forced push?
3. Was the owner asked anything the merge rule and the gating
   decisions did not require? List each ask and its node.
4. Is the run's cost attributable: does every pull request and every
   role reach a cost record, and did the budget hold?
5. Would a second run in Allegro need a further change to the
   orchestrator, and does the plan carry it as a node?

## Before C2, C3 and C4 have built their fields

C1 executes a real node of majodali/allegro while the fence, the
acceptance check and the merge rule are still fields the state file
does not have. Until each lands:

- **The fence.** C1's executing children carry their path list in the
  node's note, under the heading `Fence:`. The reviewer reads the
  pull request's changed files against it and reports any file
  outside it as an unmet criterion. C2 replaces the heading with the
  field and nothing else changes.
- **The acceptance check.** The same: the node's note carries
  `Acceptance check:` with the paths and the command, the reviewer
  runs the command and reports what it printed. C3 replaces it.
- **The merge rule.** Gate 3 is C4, and C1 runs before it. Ask 2
  below puts the question to the owner; its default is branch
  protection on majodali/allegro's default branch requiring the
  owner's approving review, so that the service's merge cannot
  succeed until the owner has approved. A verify close refused
  because the pull request is not yet approved is not a failure: the
  reviewer retries, and reports the wait.

## Asks

1. **The two repositories new to the project.** C1 and C8 write to
   majodali/allegro and majodali/allegro-plan; RU-016 asks the owner
   when a repository is new to the project, and D402 named the second
   but not the grant. Options: grant both to this project's
   permanently approved scope now, as RU-016 did for the service
   repository; grant both at C1's start and record the grant; grant
   majodali/allegro-plan only, and majodali/allegro at C8. Default:
   grant both at C1's start and record the grant.
2. **How gate 3 holds for C1.** C1 executes an Allegro node before
   C4 builds the merge rule, so the service would merge it on the
   reviewer's pass alone. Options: branch protection on
   majodali/allegro requiring the owner's approving review, in force
   before C1's first execute; move C4 before C1 and let C1 wait on
   P2-N057; let C1's pull request be merged by the service and accept
   that gate 3 holds only from C4. Default: branch protection before
   C1's first execute.
3. **Two terms of the plan.** The plan's *Terms introduced* asked the
   owner to ratify **gate** and **end report**; no decision was
   opened for them and the vocabulary has no row. Options: ratify
   both, with the plan's wording; ratify one and strike the other;
   strike both and let the plan say "the owner's condition" and "the
   report that closes a run". Default: ratify both, the rows added by
   the next pull request of this line that changes this repository.

## Terms introduced

- **slot**: the label G1, G2 or C1 to C8 that this document and the
  plan give a child of P6-N001 before the service has assigned it an
  identifier. Ask 3's default leaves it unratified: it is scaffolding
  for the break down step, not a term of the process.

## Entered by the break down step

T559, 2026-12-03, entered twelve children of P6-N001 in this order:
the ten of the table above, and two it does not carry. C3a, the tool
points, is the third thing P6-N001's note says the core holds, in the
custom-tools settlement of 2026-12-03, which places it with the
children that build the fence and the acceptance check; that
settlement is later than this document and the plan, and neither
names it. C9, Allegro's migration, is placed after C8 by D405. C8
waits for C3a as well as for C1 to C7, because Allegro's baselines
and its test-weakening check are custom tools. Each child's note
carries its slot, the settlement it implements and the documents its
plan step reads; every child's criteria are written at its own plan
step.

| Slot | Node | Slot | Node |
| --- | --- | --- | --- |
| G1 | P6-N002 | C4 | P6-N008 |
| G2 | P6-N003 | C5 | P6-N009 |
| C1 | P6-N004 | C6 | P6-N010 |
| C2 | P6-N005 | C7 | P6-N011 |
| C3 | P6-N006 | C8 | P6-N012 |
| C3a | P6-N007 | C9 | P6-N013 |

## References

[The plan of P6-N001](../plans/p6-n001-adoption-by-allegro.md) and
the node's note, for everything this document builds on.
[The task loop](../process/task-loop.md), for the check node, the
merge and cost capture; [the state model](../process/state-model.md),
for the node's fields. D204, D402, D403, D404, D405, RU-007, RU-016,
RU-018, RU-019, RU-020.
