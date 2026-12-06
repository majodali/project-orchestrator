# The acceptance check on a node (P6-N006)

Status: broken down (T902, 2026-12-06); planned by T820, 2026-12-05,
and specified by T890, 2026-12-06. Slot C3 of
[P6-N001](p6-n001-adoption-by-allegro.md). Reader: the session that
executes any of its three children, and the reviewer of their check
nodes and of this node's own.
From the node's note, P6-N001's [plan](p6-n001-adoption-by-allegro.md)
(The children, C3) and
[specification](../specs/p6-n001-adoption-by-allegro.md), [the
fence](p6-n005-fence-on-a-node.md) and [its
specification](../specs/p6-n005-fence-on-a-node.md), and this
repository's process pages at `9c73790`.

The owner settled the acceptance check on 2026-12-02 and 2026-12-03,
in its own paragraph of P6-N001's note, which is the record, adding
that an acceptance check "may be any such command, not only a test
suite, and that flexibility is wanted". This document reopens none of
it, and takes two things as settled: the service judges no acceptance
check, requiring only the record, which the reviewer judges against
the node's criteria (RU-019); and the command is the reviewer's to
run, never the service's. What it fixes is the field's shape, the rule
that decides whether its paths lie outside the node's fence, the
refusals at two closes, and the children, one per repository.

## Outcome

A node names its acceptance check as paths plus a command; the service
refuses paths inside the node's own fence, an execute close that
touches one, and a verify close that carries no output.

## What exists today

- No node field names a command or a check, and nothing on a verify
  close carries a command's output ([the state
  model](../process/state-model.md), The data model).
- The fence is built and done (P6-N005, 2026-12-05): named fences, a
  node's `fence`, the structural admission rule, and an execute close
  that reads the pull request's changed files and its base ([the task
  loop](../process/task-loop.md), The execute close's three checks).
  This node adds to those checks and builds no read of its own.
- **acceptance check** has a [vocabulary](../vocabulary.md) row,
  ratified 2026-12-02, with **oracle** and **baseline**.

## The field

`acceptanceCheck` on a node: `null`, or an object of three keys.

- `paths`: 1 to 100 patterns in the fence's syntax (the state model,
  Fences), matched by the same matcher with the same options, with one
  narrowing: a leading `!` is refused, so an acceptance check carries
  no exclusions and the rule below has one side to read.
- `command`: 1 to 500 characters, one command line, run from the root
  of a checkout of the node's repository, complete as written: the
  reviewer adds no argument.
- `note`: optional, at most 500 characters — what the output means.

Absent reads as `null`, and nothing migrates the state file.

- **Written at the specify close.** `task_close` on a `specify` step
  takes `acceptanceCheck` and applies it at status `closed`, as it
  applies `fence`, `docs` and `next`; `node_add` takes it, so a break
  down step may enter a child with one, and `node_update` corrects it.
- **Neither the worker's nor the reviewer's.** It counts as the node's
  scope, like `fence`: a close whose node's acceptance check differs
  from the task's `base` closes that task `needs-judgment` and gates
  the node. A `node_update` of it naming an open `execute` or `verify`
  task on that node is refused outright, naming the task — the owner's
  requirement, that the oracle is not the worker's to edit, holding
  against the reviewer too, who would otherwise rewrite what it is
  reporting against.
- **The node's own, not named**, where a fence is (D421): a registry
  is not foreclosed, and no setting requires an acceptance check as
  `fenceRequired` requires a fence. The renderings do not show it, so
  invariant 9 holds over a file carrying one.

## The disjointness rule

The owner's refusal — a node whose acceptance-check paths lie inside
its own fence — asks whether two patterns can match a common path,
which is what the fence's admission rule was built to avoid deciding
by judgement (P6-N005's note, point 4). So this rule is structural and
conservative: the write is refused unless the service can **prove**
every acceptance-check path disjoint from the fence.

Read the fence resolved (the state model, Fences, Resolving), and
every pattern with a trailing `/` replaced by `/**`, the expansion the
matcher already makes. A pattern's segments are its parts between `/`,
and a segment is *literal* when it carries no `*` and no `?`. A path A
of `acceptanceCheck.paths` is **provably disjoint** from the fence
when either holds.

1. **Covered by an exclusion.** Some entry E of the fence's resolved
   `exclude` is character-identical to A, or E is literal in every
   segment, ends in `/**`, and its directory part is a prefix of A.
   Everything A can match is then excluded from the fence.
2. **Divergent from every inclusion.** For every entry I of the
   fence's resolved `include`, A and I *diverge*: at some segment
   position both have a literal segment, the two literals differ, and
   neither pattern has a `**` segment before it. Two patterns that
   diverge can match no common path.

A node carrying both a fence and an acceptance check is admitted only
when every path is provably disjoint. Any other pair is refused, with
nothing committed, naming the path, the fence entry, and which case
failed. The rule refuses pairs that are in truth disjoint —
`docs/oracle.sh` against a fence including `docs/*.md` among them —
and the remedy is that of any such refusal: a derived fence, which a
planner adds under its own task with no approval, narrowing the fence
off those paths; or an earlier node moving the files. A node with no
fence takes any acceptance check.

**Where it runs.** At the specify close, at `node_add`, and at
`node_update` of either field — pointing a node at a wider fence is
checked against the acceptance check it carries. And as invariant 16,
in the service and in CI: a fence is never redefined (P6-N005), so the
pair drifts only by a write to the node, and no node carries an
acceptance check yet, so the invariant wedges no file.

## The refusals at two closes

**At an execute close**, a fourth check joins the three P6-N005 built,
at status `closed`, before anything commits, stopping at the first
that fires.

1. **Scope changed**, now counting `acceptanceCheck`: the task closes
   `needs-judgment` and the node is gated. Not a refusal.
2. **The base** is not the default branch of the pull request's
   repository: refused, naming both.
3. **A file inside the acceptance check**: when the node has one,
   refused, naming up to ten such files and counting the rest. A
   rename counts both its paths; a deleted file counts like any other.
   It fires whether or not the node has a fence.
4. **A file outside the fence**: as today.

The acceptance check before the fence: where a node has both, the
disjointness rule puts every acceptance-check path outside the fence,
so either refusal would fire, and this is the one a session can act
on. A file outside the fence parks a widening question (P6-N010); a
file inside the acceptance check is never permitted, and the session
reverts it or another node's pull request moves the oracle. The
changed files are the read P6-N005 built: no new GitHub read and no
new App permission. Not refused: a close at `blocked` or
`needs-judgment`, recorded with those files named so the next task
knows; a planning close; and a node with no acceptance check.

**At a verify close** at status `closed`, when the node has an
acceptance check, the close carries `acceptance`, the acceptance
record.

- `command`, what the reviewer ran, character-identical to the node's
  `acceptanceCheck.command` or the close is refused, naming both: an
  oracle a reviewer may quietly substitute is no oracle. A command
  needing an argument names it in the field, which `node_update`
  corrects under a planning task.
- `exitCode`, an integer, recorded and read by nothing: a non-zero
  exit refuses no close and changes no stage, the settlement wanting a
  command that shows a metric moving the right way, which the reviewer
  judges against the criteria (RU-019).
- `output`, what the command printed, standard output and standard
  error in the order they arrived, at least one character. Stored
  bounded: over 8,000 characters, the first 4,000 and the last 4,000
  are kept and the middle replaced by one line counting what was
  dropped; over 200,000 given, the close is refused, naming the cap.

A `closed` verify close without `acceptance` is refused, naming the
node's command; at `blocked` or `needs-judgment` it is recorded when
given and its absence noted, so a failed verification is never held up
by a command that would not run. The record lives on the task, and
`task_open`, `task_next` and `plan_read` answer the node's
`acceptanceCheck` within its record, which P2-N081 answers whole, so a
reviewer is given what to run. Keeping every round as a file is review
rule 6, C5's (P6-N009).

## What this node does not build, and what it cannot

The service has no checkout and runs no project command (the note's
custom-tools settlement); nothing here starts a workflow, and the
three tool points are slot C3a, P6-N007.

- **A baseline cannot be an acceptance check.** Lowering a committed
  count edits the baseline file, and an execute close touching an
  acceptance-check path is refused. Allegro's reply named this and the
  owner's answer is custom tools: a tool before the close that passes
  if the count has not risen, and one after the merge that commits the
  lower value (the note). That is P6-N007, not this node.
- **The output is the reviewer's word**, the service running nothing;
  what catches a record the command never printed is the check node
  above (review rule 5), or a tool point.
- **A broad fence leaves little room.** This project's root fence
  `orchestrator-repo` (D429) includes `docs/`, `.claude/`, `plugin/`,
  `test/` and `package.json`, so a node fenced by it can name almost
  no path here. Ask 2, answered by D532: none yet.

## The children

**Re-cut from two to three.** [The
specification](../specs/p6-n006-acceptance-check-on-a-node.md) (The
children as field values) re-cut this section's two children into
three. The plan's child A carries a node field whose value is an
object of three keys, a structural rule with its own algorithm and its
own invariant, three write refusals, a fourth check at the execute
close, and a record on a second close with its own two refusals and
its own bounding, which will not fit one pull request ([the acceptance
check in the
service](../specs/p6-n006-acceptance-check-in-the-service.md), Why
there are two service children). The one-repository-per-child cut
survives, which is P6-N001's requirement (its
[specification](../specs/p6-n001-adoption-by-allegro.md), Notes on the
fields): a node carries one repository, so an interior node's plan
step cuts one child per repository rather than reaching across.

The break down step, T902, 2026-12-06, entered all three `specified`,
with this document as each child's `docs.plan`, so none needs a plan
or a specify step of its own and each offers `execute`.

- **P6-N043**, slot A1, a node's acceptance check and the disjointness
  rule. `repository`: majodali/project-orchestrator-service. `after`:
  none. `fence`: none.
- **P6-N044**, slot A2, the acceptance check's refusals at the two
  closes. `repository`: majodali/project-orchestrator-service.
  `after`: P6-N043, there being no field to check a close against
  before A1. `fence`: none.
- **P6-N045**, slot B, the acceptance check in the process pages.
  `repository`: this repository. `after`: P6-N044, because it
  describes what A1 and A2 enforce. `fence`: `p6-n006-pages`, derived
  from `orchestrator-repo` by T902 with `fence_add`, needing no
  approval.

Each child's outcome and criteria are where the specification put
them: A1's thirteen and A2's fourteen in [the acceptance check in the
service](../specs/p6-n006-acceptance-check-in-the-service.md), B's
fifteen in [the node's
specification](../specs/p6-n006-acceptance-check-on-a-node.md). Both
repositories are in this project's permanently approved scope
(RU-016), so no child waits for the owner (D204). A1 and A2 carry no
fence: the registry holds none for
majodali/project-orchestrator-service, and a root fence for it is a
widening and so the owner's, which this node does not ask for.
Nothing else of P6-N001 waits on the three; P6-N012 (C8) is `after`
this node, and so is P6-N009 (C5), whose review rule 1 gives the
verify claim the acceptance check this node adds.

## Criteria of P6-N006, superseded

This node's check node reads the ten criteria of [the
specification](../specs/p6-n006-acceptance-check-on-a-node.md),
Criteria of P6-N006, which restate this list to read D531 and D532:
criterion 1 counts three children, criterion 7 names **disjointness
rule** and **acceptance record** in place of "each term of ask 1", and
criterion 9 records that this project's nodes carry no acceptance
check and that criterion 2's evidence is P6-N043's tests. Read that
list, not this section; git holds the superseded one.

## Asks, answered

Both were answered on 2026-12-05, each taking its default.

1. **The terms** — D531: ratify both, with this document's wording and
   a vocabulary row each. **disjointness rule** and **acceptance
   record** stand as Terms introduced gives them, and child B's
   criterion 11 adds the two rows to [the
   vocabulary](../vocabulary.md). No branch of any criterion is left
   for a striking.
2. **An acceptance check for a node of this project** — D532: none
   yet. This project's nodes carry none, criterion 9 of the
   specification is met by P6-N043's tests, and Allegro is the first
   user; the reason is D429's root fence `orchestrator-repo`, which
   leaves a node fenced by it almost no path here. P6-N045 records
   that, its criterion 14, and adopts nothing.

One decision came after the specify step: **D567**, 2026-12-06 — this
node's `repository` is majodali/project-orchestrator, the repository
its own steps land in, and P6-N043 and P6-N044 name
majodali/project-orchestrator-service themselves, which T902 did.

## Terms introduced

- **disjointness rule**: the structural rule above, which admits a
  node's acceptance check only when every path of it is provably
  disjoint from the node's fence.
- **acceptance record**: what a verify close carries on a node with an
  acceptance check — the command run, its exit code and its bounded
  output.

D531 ratified both, with this wording, and child B's criterion 11
gives each a vocabulary row. No other term is new: **acceptance check**, **oracle** and **baseline** have rows,
ratified 2026-12-02, and the fence's five are P6-N005's.

## References

P6-N001's note, for slot C3 and the settlements; its
[plan](p6-n001-adoption-by-allegro.md), The children, C3, and
[specification](../specs/p6-n001-adoption-by-allegro.md), the
children's cut. [The fence](p6-n005-fence-on-a-node.md) and its two
specifications, for the registry, the matcher and the admission rule.
[The state model](../process/state-model.md), Fences and The
invariants; [the task loop](../process/task-loop.md); [the
vocabulary](../vocabulary.md). D204, D421, D429, D531, D532, D567,
P2-N081, P6-N007, P6-N009, P6-N010, RU-013, RU-016, RU-019.
