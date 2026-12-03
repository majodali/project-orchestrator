# The fence on a node (P6-N005)

Reader: the session that specifies or breaks this node down, the
session that executes either of its two children, and the reviewer of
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
It fixes the field's shape, the two refusals, the two children and
their criteria.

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

Two, one per repository: a node carries one repository, so this node's
work cannot reach across (the specification, Notes on the fields). The
break down step enters both `specified`, with this document as each
child's `docs.plan`. Their criteria are below, so neither needs a plan
or a specify step of its own, and each offers `execute`.

**A. The fence field and the execute close's refusals.** `repository`:
majodali/project-orchestrator-service. `after`: none. Outcome: The
state file carries a node's fence, written at its specify close, and
an execute close reads its pull request's changed files and its base
and refuses what the fence or the default branch forbids, naming it.

**B. The fence in the process pages.** `repository`: null, this
repository. `after`: A, because it describes what A enforces. Outcome:
This repository's process pages and role pages carry the fence: the
field and its syntax, which step writes it, and the two refusals at an
execute close.

Order: A, then B. Nothing else of P6-N001 waits on either, beyond C3,
which is `after` this node.

## Criteria of child A

1. The schema takes `fence`: null, or 1 to 100 non-empty patterns,
   each without a leading `/`, a `\` or a `..` segment; a fence of
   only excluding patterns is refused. A test covers each refusal.
2. The matcher is `picomatch`, configured and called as [the
   specification](../specs/p6-n005-fence-on-a-node.md)'s amendment A2
   fixes it (D413), under the inside-the-fence rule, with the
   table-driven test that amendment names. A2 replaces this
   criterion's earlier text, which had the matcher written in the
   service.
3. `task_close` on a `specify` step takes `fence` and applies it at
   status `closed`; a test shows the node's record carrying the list.
4. `node_add` takes `fence`, and `node_update` sets or clears it,
   counting as the node's scope. Tests show both.
5. `node_update` of `fence` naming an open `execute` task on that same
   node is refused, naming the task, with nothing committed.
6. A fence that differs from an execute task's `base` at its close
   closes that task `needs-judgment` and gates the node, as the other
   scope fields do. A test shows it.
7. At an execute close with status `closed` on a node with a fence,
   the service reads the pull request's changed files from GitHub and
   refuses the close when any lies outside, naming up to ten and
   counting the rest, with nothing committed.
8. A rename is refused on either of its two paths, and a deletion
   outside the fence is refused. Tests show both.
9. At status `blocked` or `needs-judgment` the close is recorded and
   the files outside the fence are named in the answer. A test shows
   it.
10. An execute close with status `closed` is refused when the pull
    request's base is not the default branch of its repository,
    naming the base and the default branch, with nothing committed,
    whether or not the node has a fence.
11. A node with no fence takes an execute close as before: a test
    shows one closing with files no fence covers.
12. A `plan`, `specify` or `break down` close is checked against no
    fence. A test shows one closing with files outside its node's
    fence.
13. When GitHub cannot be read, or reports more than 3000 changed
    files, the close is refused naming the reason, and no close
    passes for want of an answer. Tests show both.
14. `fenceRequired` true in a project's `orchestration/orchestrator.json`
    refuses a `specify` close at status `closed` and a `node_add` at
    stage `specified` that leave the node without a fence; false, the
    default, refuses neither. Tests show all four.
15. `task_open` for `execute` and `verify` answers the node's fence
    within P2-N081's budget. A test shows it.
16. The service's own checks, tests, lint and format pass, and
    `plan-state check` passes over a state file carrying a fence.

## Criteria of child B

1. [The state model](../process/state-model.md) lists `fence` in its
   field rules: the shape, the pattern syntax, the inside-the-fence
   rule, the step that writes it, and that it counts as the node's
   scope.
2. The state model records that `fenceRequired` is a write-time
   refusal and not an invariant, and the invariants gain none.
3. [The task loop](../process/task-loop.md) describes both refusals in
   `task_close` and under Pull requests and done, each naming what the
   answer carries.
4. The task loop records the three cases that are not refused: a
   `blocked` or `needs-judgment` close, a planning close, and a node
   with no fence.
5. [How we work](../process/how-we-work.md) names the fence where it
   lists what a node carries, in no more than two sentences.
6. `.claude/agents/planner.md` says the specify step delivers the
   fence; `.claude/agents/implementer.md` says the fence is not the
   executing session's to change and that the close reads the pull
   request's files.
7. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
   copies current, and `npm run check`, `npm test`, `npm run lint` and
   `npm run format` pass.
8. No page claims a behaviour child A did not build: each sentence
   this child adds names the refusal, field or test it describes.
9. The vocabulary carries what ask 2 decided — a row for
   `fenceRequired`, or no row where the term is struck and the pages
   say "the project setting" in its place.

## Criteria of P6-N005

Read at this node's own check node, after both children.

1. Both children are done, and the pull request of each merged.
2. One node of this project's state file carries a fence, and
   `plan-state check` passes over the file at the verification's
   commit.
3. The service's test output, read at that commit, carries a refused
   execute close naming a file outside the fence, and one naming a
   base that is not the default branch.
4. The service's test output carries an execute close that passed both
   checks, so neither refusal is unconditional.
5. The process pages describe the field and both refusals, and no
   sentence of them contradicts the service's tests.
6. The ratified meaning of **fence** in the vocabulary matches the
   field the service built: one list of paths, exclusion patterns
   allowed, everything unlisted forbidden, checked at the execute
   close.
7. Asks 1 and 2 are answered, and what the children built matches the
   answers.
8. The `fenceRequired` default is false in this project's
   `orchestration/orchestrator.json`, and no node of this project is
   held for want of a fence.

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
