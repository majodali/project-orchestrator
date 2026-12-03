# The merge rule on a node (P6-N008)

Reader: the session that specifies or breaks this node down, the one
that executes either child, and the reviewer of their check nodes.
Node P6-N008, slot C4 of [P6-N001](p6-n001-adoption-by-allegro.md).
Written by the plan step, T587, 2026-12-03, from the node's note,
P6-N001's [plan](p6-n001-adoption-by-allegro.md) (The three gates; The
children, C4) and
[specification](../specs/p6-n001-adoption-by-allegro.md). The owner
settled gate 3, who merges, on 2026-12-02 ("Agreed") and ratified the
term **merge rule** that day; this document reopens neither.

## Outcome

Every node carries a merge rule of two values with a project default;
under owner approves the verification's pass leaves the node for the
owner, whose accept or hand merge finishes it.

## What exists today

Read in this repository's process pages at `2ee0aff`, the service
pinned at `cdd03fa`. P6-N014's work on parked decisions, the budget
and the run (majodali/project-orchestrator-service#115, `349575b`) is
in verification, not merged; this document builds on it.

- No node field and no project setting names who merges ([the state
  model](../process/state-model.md)); `fenceRequired` in
  `orchestration/orchestrator.json` is the precedent for a setting
  read at write time rather than an invariant.
- **The service merges.** A `verify` close `closed` merges the node's
  pull requests through GitHub's endpoint and marks the check node and
  the node `done`; the owner's accept in the view and a `node_update`
  to `done` merge the same way, and no mode exists in which the accept
  is what merges ([the task loop](../process/task-loop.md), Pull
  requests and done). Two seams: `mergesAtClose` chooses the pull
  requests, `closeOut` moves the node (P6-N010's
  [specification](../specs/p6-n010-parked-decisions-and-runs.md), F2).
- **A deferred done move exists,** built by P6-N014 for the parked
  decision: nothing merges or is marked `done`, the check node is held
  `gated` naming each cause, the parent stays `verifying` so invariant
  11 holds, the view counts the node as waiting on the owner, and
  closing the last cause does the whole done move in one commit.
- **The hourly triager** reads the state and notifies the owner once a
  batch ([P5-N033's specification](../specs/p5-n033-watches-and-triager.md));
  nothing reads GitHub to notice a merge the owner made.

## The field and its resolution

`mergeRule` on a node: null, `"on-green"` or `"owner-approves"`; and
in a project's `orchestration/orchestrator.json`: the same two values,
absent meaning `on-green`.

- **The effective rule** is the node's own value when set, else the
  project's setting, else `on-green`, answered by one function every
  seam calls. It is read at each point it matters, a write-time and
  close-time rule, so turning a project's default to `owner-approves`
  cannot wedge a file whose nodes were verified before. `on-green` is
  today's behaviour.
- **The owner's to set** (ask 1). `node_add` and `node_update` take
  `mergeRule` only with `ownerInstruction`, the owner's own words, or
  from the view's own write; a session's write naming only its task is
  refused, naming the project default that applies. Gate 3 is the
  owner's condition, and a field any planning session could set to
  `on-green` would not hold it. Most nodes carry null.
- **Not the node's scope.** The rule says who finishes the work, not
  what it is, so a change to it alone closes no open task as
  `needs-judgment`, as a budget change does not (P6-N014's criterion
  6): the owner may raise a node's rule while its task runs.

## What a pass does under owner approves

At `task_close` on a `verify` step with status `closed`, on a node
whose effective rule is `owner-approves`, the service takes P6-N014's
deferred done move with the merge rule as the cause: no pull request
merges, nothing is marked `done`, the check node is held `gated` with
the merge rule named in the reason, and the parent stays `verifying`.
This is not a failure and not a wait — the pass is recorded and the
session returns to the person — and the close is never refused for the
merge rule. Three paths then finish the node, each doing the whole
done move in one commit and no new task: merge, lift the hold, mark
the check node and the node `done` with the date, and climb.

1. **The accept in the view,** on the held node; the view offers no
   lift of that `gated` hold and refuses one posted (P4-N033).
2. **The hand merge, noticed.** When every pull request of the held
   node is merged on GitHub, the service finishes it; a node with no
   pull request is never finished this way and waits for the accept.
   The notice runs in the triager's hourly pass, which reads GitHub
   only for nodes held for the merge rule. A hand merge before the
   verification closes is the same rule read at the close: a `verify`
   close `closed` whose pull requests are all merged already does the
   done move in that commit.
3. **The owner's instruction.** A `node_update` to `done` carrying
   `ownerInstruction` is the accept; one naming a task is refused.

Each finish writes a journal line naming the effective rule and the
path, so a run's record can show that no pull request merged without
the owner (P6-N001's criterion 3). `task_open` and `task_next` answer
the effective rule for the `execute` and `verify` steps, within
P2-N081's budget, so the reviewer knows its pass will not finish it.

**Composing with a parked decision.** Both defer the same done move.
The hold's reason names every cause outstanding, the move runs only
when none remains, and closing the last parked decision on an
`owner-approves` node finishes nothing: the hold stays, the merge rule
its remaining cause. The accept and a `decision_close`'s done move
stay refused while a parked decision is open (P6-N014's criterion 5).

## Known limits

- With the triager off or its pass not due, a hand merge is noticed
  late; the accept finishes the node at once. Only the node's own pull
  requests are read, so a merge on some but not all finishes nothing,
  and one closed without merging leaves the node held.
- Allegro's setting is written by a pull request of C1 (P6-N004),
  before this node; until it lands, gate 3 there rests on branch
  protection (D410).

## The children

Two, one per repository: a node carries one repository, so this work
cannot reach across (the specification, Notes on the fields), and the
view is in the service repository, so it goes with child A. The break
down step enters both `specified`, this document each child's
`docs.plan`; their criteria are below, so each offers `execute`.

**A. The merge rule in the service and the view.** `repository`:
majodali/project-orchestrator-service. `after`: none. Outcome: The
service resolves a node's merge rule from the node and the project,
defers the done move under owner approves, and finishes the node at
the owner's accept, a noticed hand merge or the owner's instruction,
recording which.

**B. The merge rule in the process pages.** `repository`: null, this
repository. `after`: A, because it describes what A enforces. Outcome:
This repository's process pages, role pages and vocabulary carry the
merge rule: the field, its resolution, what a pass does under owner
approves, and the three paths that finish the node.

Order: A, then B. Only C8 (P6-N012) waits on this node; the work is
independent of C2, C3, C3a, C5, C6 and C7 (P6-N005 to P6-N007,
P6-N009 to P6-N011), touching neither the fence, the acceptance check,
the tool points nor the review rules (RU-018), and composes with
P6-N014 where both defer the done move. **Repository access**
(RU-016): child A writes majodali/project-orchestrator-service, child
B this repository, both in the approved scope.

## Criteria of child A

Every refusal and behaviour below carries a test of its own.

1. `nodeSchema` and the project setting both take `mergeRule`:
   `"on-green"` or `"owner-approves"`, null on a node and absent in
   the settings meaning the default; any other value is refused,
   naming it, and a malformed setting is refused when the settings are
   read, no read falling back (RU-013). One function answers a node's
   effective rule — its own value, else the setting, else `on-green` —
   and every seam calls it. Tests cover each value and each case.
2. `node_add` and `node_update` set and clear `mergeRule` with
   `ownerInstruction` or from the view; a write naming only a task is
   refused, naming the project default, with nothing committed. Tests
   show both. (Ask 1.)
3. A change to `mergeRule` alone closes no open task as
   `needs-judgment`: a test shows an execute task closing `closed`
   across one. (Not the node's scope.)
4. A `verify` close `closed` on an `owner-approves` node merges no
   pull request, marks nothing `done`, records the task, and holds the
   check node `gated` with the merge rule named in the reason; the
   parent stays `verifying` and `plan-state check` reports no
   invariant 11 finding. Both seams are covered: `mergesAtClose`
   answers no pull request and `closeOut` holds the check node.
5. The view's accept on such a node merges its pull requests, lifts
   the hold, marks the check node and the node `done` with the date
   and climbs, in one commit with no new task; the view offers no lift
   of that hold and refuses one posted (P4-N033). A `node_update` to
   `done` naming a task is refused, naming the merge rule; with
   `ownerInstruction` it does the whole done move.
6. When every pull request of such a held node is merged on GitHub the
   done move runs, and a `verify` close `closed` whose pull requests
   are all already merged does it in that commit; a held node with no
   pull request is never finished either way. Tests show each.
7. The notice runs in the triager's hourly pass, reading GitHub only
   for nodes held for the merge rule; a node whose pull requests are
   not all merged, and one whose pull request was closed unmerged, are
   both left held with the reason unchanged. Tests show each.
8. Each finish of an `owner-approves` node writes a journal line
   naming the effective rule and which path finished it. A test shows
   each of the three.
9. Where a parked decision is also open, the hold's reason names both
   causes, the done move runs only when neither remains, closing the
   last parked decision finishes nothing, and the accept and a
   `decision_close`'s done move stay refused while one is open
   (P6-N014's criterion 5). Tests show each.
10. `task_open` and `task_next` answer the effective rule for the
    `execute` and `verify` steps, within P2-N081's budget. A test
    records the answer's bytes.
11. A project and nodes carrying no `mergeRule` behave exactly as
    today: a `verify` close `closed` merges the node's pull requests
    and marks it done. A test pins it.
12. The node panel of a node held for the merge rule says it waits for
    the owner's accept and names the rule, and the project's
    waiting-on-the-owner count includes it. Tests show both.
13. The service's build, tests, lint, format and browser checks pass,
    and `plan-state check` passes over a state file carrying
    `mergeRule`.

## Criteria of child B

1. [The state model](../process/state-model.md) lists `mergeRule` in
   its field rules — the two values, null meaning the project setting,
   the resolution order, who may write it, that it is not the node's
   scope — and records that the setting is read at write and close
   time and is not an invariant, the invariants gaining none.
2. The page ask 2 names holds the merge rule: the two values, the
   resolution, what a pass does under owner approves, the three paths
   that finish the node, and the composition with a parked decision.
3. [The task loop](../process/task-loop.md) says under Pull requests
   and done that the merge rule decides whether the verification's
   close merges and links to that page, its stage table or a sentence
   beside it says a pass does not finish an `owner-approves` node, and
   the page is at most 300 lines after. [How we
   work](../process/how-we-work.md) names the rule where it lists what
   a node carries and the owner's actions, in at most three sentences.
4. `.claude/agents/reviewer.md` says a pass under `owner-approves`
   leaves the node for the owner and is neither a failure nor a wait,
   correcting its sentence that the service then merges;
   `.claude/agents/implementer.md` says the rule is not the executing
   session's to set.
5. The vocabulary's **merge rule** row matches what child A built,
   amended where it does not, and `node
   plugin/scripts/sync_agents.ts --check` reports the plugin's copies
   current, `npm run check`, `npm test`, `npm run lint` and `npm run
   format` passing.
6. No page claims a behaviour child A did not build: each sentence
   this child adds names the field, refusal, path or test it
   describes.

## Criteria of P6-N008

Read at this node's own check node, after both children.

1. Both children are done, the pull request of each merged, and this
   repository's `orchestration/orchestrator.json` leaves `mergeRule`
   absent or `on-green`, no node here held for it.
2. The service's test output, read at the verification's commit,
   carries a `verify` close that held an `owner-approves` node, an
   accept that finished it, a noticed hand merge that finished
   another, and an `on-green` node finishing at its own verification's
   close, so the deferral is not unconditional.
3. The journal lines of all three finishing paths appear in that
   output, each naming the effective rule and the path, and the
   vocabulary's **merge rule** row matches the field the service
   built: two values on the node, a project default, the pass leaving
   an `owner-approves` node for the owner.
4. Asks 1 and 2 are answered, and what the children built matches the
   answers.
5. The pages describe the field, the deferred done move and the three
   paths, and no sentence of them contradicts the service's tests.
6. For a project whose default is `owner-approves`, the test output
   shows no pull request merged without the owner's accept, a noticed
   hand merge or the owner's instruction.

## Asks

1. **Who may set a node's `mergeRule`.** Gate 3 is the owner's
   condition, so a field any planning session could set to `on-green`
   would not hold it. Options: the owner alone, by `ownerInstruction`
   or the view, a session's write refused and the project default
   applying; any session under an open task, as the fence is written
   at the specify step; the owner alone for `on-green` and any session
   for `owner-approves`. Default: the owner alone.
2. **Where the page goes.** P6-N001's specification puts this node's
   pages at the task loop, which is 300 lines against the 300-line
   bound how we work states, and C3a, C5 and C7 each add to it too.
   Options: a new page, `docs/process/merging.md`, linked from the
   task loop, as D418 placed P6-N010's mechanisms on
   `docs/process/runs.md`; a section in the task loop, that page
   compressed to stay inside its bound; a section of
   `docs/process/runs.md`. Default: the new page, which neither loses
   the task loop's content nor changes a stated bound.

## Terms introduced

No term is new: **merge rule** has its [vocabulary](../vocabulary.md)
row, ratified 2026-12-02, `mergeRule` is that term as the field and
the setting name it, and `on-green` and `owner-approves` are the two
values the row already names.

## References

The node's note, for slot C4 and the owner's words of 2026-12-02.
P6-N001's [plan](p6-n001-adoption-by-allegro.md) and
[specification](../specs/p6-n001-adoption-by-allegro.md). [The task
loop](../process/task-loop.md) and [the state
model](../process/state-model.md), for the close, the done move and
the node's fields. P6-N010's
[plan](p6-n010-parked-decisions-and-runs.md) and
[specification](../specs/p6-n010-parked-decisions-and-runs.md), for
the deferred done move and F2. D204, D404, D410, D418, P2-N057,
P2-N081, P4-N033, P5-N033, P6-N014, RU-013, RU-016, RU-018.
