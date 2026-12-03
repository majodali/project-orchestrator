# The fence on a node (P6-N005)

Reader: the session that specifies or breaks this node down, the
session that executes any of its three children, and the reviewer of
their check nodes. Node P6-N005, slot C2 of
[P6-N001](p6-n001-adoption-by-allegro.md). Written by the plan step,
T561, 2026-12-03, from the node's note, P6-N001's
[plan](p6-n001-adoption-by-allegro.md) (The children, C2, and What the
settlements did not cover) and
[specification](../specs/p6-n001-adoption-by-allegro.md), and from
this repository's process pages at `eb965c6`.

The owner settled the fence in the assistant session, 2026-12-03 ("A
fence on each node, agreed"; "1 and 3 agreed"), and P6-N001's plan
settled the base refusal as mechanism. This document reopens neither.
It fixes the field's shape and the two refusals; the specification
re-cut the children and replaced the three criteria lists.

## Outcome

A node carries a fence, written when it is specified, and an execute
close is refused when its pull request touches a file outside the
fence or its base is not the default branch.

## What exists today

Read in this repository's process pages at `eb965c6`.

- No node field names paths ([the state
  model](../process/state-model.md), The data model).
- Nothing reads a pull request's changed files. An execute close
  records the pull request's head, and the merge checks only that the
  head has not moved ([the task loop](../process/task-loop.md), Pull
  requests and done).
- Nothing reads a pull request's base. The merge goes through
  GitHub's merge endpoint, so branch protection decides the rest.
- A `specify` close already delivers a field of its own, `next`, which
  sets `nextStep`, and a close without it is refused. A `fence` on the
  same close is the same shape of delivery.
- **fence** has a [vocabulary](../vocabulary.md) row, ratified by the
  owner on 2026-12-03.

## The field

`fence` on a node: null, or a list of 1 to 100 patterns.

- **Written at the specify step.** `task_close` on a `specify` step
  takes `fence` and applies it at status `closed`, as it applies
  `docs` and `next`. `node_add` takes it, so a break down step may
  enter a child `specified` with its fence. `node_update` corrects it.
- **Not the worker's to widen.** The fence counts as the node's scope,
  like its title, outcome, parent, dependencies, documents and
  repository: a fence that differs from the task's `base` at a close
  closes that task `needs-judgment` and gates the node. A
  `node_update` of `fence` naming an open `execute` task on that same
  node is refused outright, naming the task.
- **Pattern syntax.** A path is repository-relative, with forward
  slashes and no leading `/`. `*` matches within one segment, `?` one
  character other than `/`, `**` across segments, and a pattern
  ending in `/` matches that directory and everything under it. A
  pattern beginning with `!` excludes. Matching is case-sensitive.
  The matcher is `picomatch` (D413), configured and called as [the
  specification](../specs/p6-n005-fence-on-a-node.md) (The matcher)
  fixes it, which also fixes the syntax the schema admits.
- **Inside the fence** means at least one including pattern matches
  and no excluding pattern does. Order does not matter. A fence of
  only exclusions includes nothing and is refused.
- **Required where a project says so.** `fenceRequired` in a project's
  `orchestration/orchestrator.json`, false by default, refuses a
  `specify` close at status `closed`, and a `node_add` at stage
  `specified`, that leaves the node without a fence. It stays false in
  this project; Allegro sets it true at C1. It is a write-time
  refusal and not an invariant of the state file, so turning it on
  cannot wedge a file whose nodes were specified before.

## The two refusals

Both at `task_close` on an `execute` step with status `closed`, before
anything is committed. A refusal commits nothing and names the reason,
as the merge's refusals do.

1. **Outside the fence.** When the node has a fence, the service reads
   the pull request's changed files from GitHub and refuses the close
   when any lies outside it, naming up to ten such files and counting
   the rest. A rename counts both its paths. A file the pull request
   deletes is touched like any other.
2. **The base.** The service reads the pull request's base and refuses
   the close when it is not the default branch of the pull request's
   own repository, naming both. By P6-N001's plan this carries the
   owner's two items that the settlements left: a branch takes `main`
   by a merge, and no task is cut from a task not yet merged, whose
   branch would be the base. It holds whether or not the node has a
   fence.

Also:

- At status `blocked` or `needs-judgment` neither refuses: the close is
  recorded, and the files outside the fence are named in the answer so
  the next task knows. A node reaches `verifying` only through a
  `closed` close, which is checked.
- Where the close names a `branch` and not a pull request, the service
  opens the pull request first and then checks it, so a refusal leaves
  that pull request open.
- A `plan`, `specify` or `break down` close is not checked: its pull
  request is in the coordinating repository (P2-N071) and merges at
  its own close.
- Each execute close checks the pull request it names; a node's other
  pull requests were each checked at their own close.
- When GitHub cannot be read, or reports more than 3000 changed files,
  the endpoint's cap, the close is refused naming the reason. The
  check never passes for want of an answer (RU-013).

## Known limits

- The base refusal does not see a rebase or a forced push on the
  branch itself. What sees a moved head is the head check at the
  merge; the rest binds sessions, as P6-N001's plan says.
- The changed files are read at the close, so a session learns of a
  stray file after the work, not before. The named files at a
  `blocked` close are the earlier signal.

## The children

**Re-cut from two to three.** [The
specification](../specs/p6-n005-fence-on-a-node.md) (The children as
field values) re-cut this section's two children into three, because
D421 added the registry, the narrowing rule, the roles rule, the
approval refusal and a tool, and one service child carrying all of
that with the node's field and both close refusals would be too large
for one pull request. The one-repository-per-child cut survives: a
node carries one repository, so this node's work cannot reach across
(the specification, Notes on the fields).

The break down step, T599, entered all three `specified`, with this
document as each child's `docs.plan`, so none needs a plan or a
specify step of its own and each offers `execute`.

- **P6-N019**, slot A1, the fence registry and its narrowing rule.
  `repository`: majodali/project-orchestrator-service. `after`: none.
- **P6-N020**, slot A2, a node's fence and the execute close's
  refusals. `repository`: majodali/project-orchestrator-service.
  `after`: P6-N019, a node being unable to name a fence before fences
  exist.
- **P6-N021**, slot B, the fence in the process pages. `repository`:
  null, this repository. `after`: P6-N020, because it describes what
  A1 and A2 enforce.

Each child's outcome and criteria are where the specification put
them: A1's and A2's in [the fence in the
service](../specs/p6-n005-fence-in-the-service.md), B's in the node's
specification. Nothing else of P6-N001 waits on any of them, beyond
C3, which is `after` this node.

## Criteria of child A, superseded

Child A became P6-N019 and P6-N020, and this list is re-cut into
A1's thirteen criteria and A2's seventeen, both in [the fence in the
service](../specs/p6-n005-fence-in-the-service.md). That document
carries the specification's amendments to this list, picomatch's
configuration among them (D413). Read it, not this section; git holds
the superseded list.

## Criteria of child B, superseded

Child B became P6-N021, and this list is re-cut into the thirteen
criteria of [the specification](../specs/p6-n005-fence-on-a-node.md),
Criteria of child B, which add the registry, the four invariants, the
approval rule, the `fence_add` tool and the service pin. Read that
list, not this section.

## Criteria of P6-N005, superseded

This node's check node reads the ten criteria of [the
specification](../specs/p6-n005-fence-on-a-node.md), Criteria of
P6-N005, which cover all three children, the derived fence accepted
without approval and the root fence refused for want of it. Read that
list, not this section.

## Asks, answered

Both were answered by the owner on 2026-12-03, after this plan
closed. [The specification](../specs/p6-n005-fence-on-a-node.md)
carries both: The matcher, and the amendments A1, A2 and B9.

1. **The matcher.** Answered: D413, add `picomatch`. Matching a path against a pattern needs either a
   matcher written in the service, about thirty lines with the test
   of criterion 2, or a dependency new to the service
   (`picomatch`, `minimatch`). A new dependency is the owner's.
   Options: write the matcher in the service; add `picomatch`; add
   `minimatch`; use Node's experimental `path.matchesGlob`. Default:
   write the matcher in the service, so the syntax is this project's
   and no dependency is added.
2. **The term `fenceRequired`.** Answered: D414, ratify it with this
   document's wording and a vocabulary row. Ratify the project setting named
   above, or strike it and let each project's fences rest on the
   planner's discipline alone. Options: ratify it, with this
   document's wording and a vocabulary row; strike it, and drop
   criterion 14 of child A; ratify it under another name the owner
   gives. Default: ratify it, as D411 ratified this line's other
   terms.

## Terms introduced

- **`fenceRequired`**: the project setting, false by default, that
  refuses to leave a node `specified` without a fence. Ratified by
  D414, with this document's wording and a vocabulary row.

No other term is new: **fence** has its vocabulary row, ratified by
the owner on 2026-12-03.

## References

The node's note, for slot C2 and the owner's words. P6-N001's
[plan](p6-n001-adoption-by-allegro.md), The children, C2 and What the
settlements did not cover, and its
[specification](../specs/p6-n001-adoption-by-allegro.md), Notes on the
fields and What each child's plan step reads. [The task
loop](../process/task-loop.md) and [the state
model](../process/state-model.md), for the close, the merge and the
node's fields. [The vocabulary](../vocabulary.md), for **fence**.
D383, P2-N071, P2-N081, RU-013, RU-018, RU-019.
