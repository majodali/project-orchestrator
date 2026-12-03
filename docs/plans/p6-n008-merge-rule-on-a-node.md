# The merge rule on a node (P6-N008)

Reader: the session that executes either child and the reviewer of
their check nodes. Node P6-N008, slot C4 of
[P6-N001](p6-n001-adoption-by-allegro.md). Written by the plan step,
T587, 2026-12-03, from the node's note, P6-N001's
[plan](p6-n001-adoption-by-allegro.md) (The three gates; The children,
C4) and [specification](../specs/p6-n001-adoption-by-allegro.md), and
revised by the break down step, T617, the same day: it entered the two
children as P6-N027 and P6-N028, corrected what the four answered asks
and the [specification](../specs/p6-n008-merge-rule-on-a-node.md)'s
findings superseded, and added child B's criterion 7 and this node's 7.
The owner settled gate 3, who merges, on 2026-12-02 ("Agreed") and
ratified the term **merge rule** that day; this document reopens
neither.

## Outcome

Every node carries a merge rule of two values with a project default;
under owner approves the verification's pass leaves the node for the
owner, whose accept or hand merge finishes it.

## What exists today

Read in this repository's process pages at `2ee0aff`, the service
pinned at `cdd03fa`. Three readings below were taken when P6-N014 was
unmerged; the [specification](../specs/p6-n008-merge-rule-on-a-node.md)
re-read the service at `c4a143f`, with P6-N014 merged and done, and its
findings F1 to F7 supersede this section where they differ. Two are
corrected here.

- No node field and no project setting names who merges ([the state
  model](../process/state-model.md)). The precedent for a setting read
  at write time rather than an invariant is `readTriagerSettingsAt`,
  not `fenceRequired`, which does not exist (F1).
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
  11 holds, and closing the last cause does the whole done move in one
  commit. It does not count the node as waiting on the owner in the
  view, which F5 found and child A's criterion 12 corrects.
- **The hourly triager** reads the state and notifies the owner once a
  batch ([P5-N033's specification](../specs/p5-n033-watches-and-triager.md));
  nothing reads GitHub to notice a merge the owner made. The hourly run
  is a session, not service code (F6).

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
- **A session may only raise the bar** (D433, D440, superseding this
  plan's ask 1 and its default). Any session under an open task may
  set `owner-approves`; setting `on-green` and clearing the field are
  the owner's alone, by `ownerInstruction` or the view, a session's
  write refused naming the effective rule that stands. Most nodes
  carry null.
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
down step, T617, entered both `specified`, with this document as each
child's `docs.plan` and the specification as each child's `docs.spec`;
their criteria are below, so each offers `execute`.

**A (P6-N027). The merge rule in the service and the view.**
`repository`: majodali/project-orchestrator-service. `after`: none.
Outcome: The
service resolves a node's merge rule from the node and the project,
defers the done move under owner approves, and finishes the node at
the owner's accept, a noticed hand merge or the owner's instruction,
recording which.

**B (P6-N028). The merge rule in the process pages.** `repository`:
null, this repository. `after`: A (P6-N027), because it describes what
A enforces. Outcome: This
repository's process pages, role pages and vocabulary carry the
merge rule: the field, its resolution, what a pass does under owner
approves, and the three paths that finish the node.

Order: A (P6-N027), then B (P6-N028). Only C8 (P6-N012) waits on this
node; the work is independent of C2, C3, C3a, C5, C6 and C7 (P6-N005
to P6-N007, P6-N009 to P6-N011), touching neither the fence, the
acceptance check,
the tool points nor the review rules (RU-018), and composes with
P6-N014 where both defer the done move. **Repository access**
(RU-016): child A writes majodali/project-orchestrator-service, child
B this repository, both in the approved scope.

## Criteria of child A (P6-N027)

Superseded. The thirteen written here by the plan step, T587, are
replaced by the fourteen of the
[specification](../specs/p6-n008-merge-rule-on-a-node.md), "Criteria
of child A (the service and the view)", read against the service at
`c4a143f`: its 2 splits out the settings read, 3 carries D433, 6
follows F2 and F3, 9 follows F4, 12 follows F5, and 13 is named
separately. Read that list, not this heading; T587's thirteen are in
the history of this file (majodali/project-orchestrator#171). Every
one of the fourteen carries a test.

## Criteria of child B (P6-N028)

1. [The state model](../process/state-model.md) lists `mergeRule` in
   its field rules — the two values, null meaning the project setting,
   the resolution order, who may set each value and who may clear it
   (D433, D440), that it is not the node's scope — and records that
   the setting is read at write and close time and is not an
   invariant, the invariants gaining none.
2. A new page, `docs/process/merging.md` (D434), holds the merge rule
   under a reader line and four sections: the field and its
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
   session's to set and that a session may only raise it, never lower
   it (D433).
5. The vocabulary's **merge rule** row names the project default as
   well as the node field, and matches what child A built, amended
   where it does not.
6. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
   copies current, with `npm run check`, `npm test`, `npm run lint`
   and `npm run format` passing.
7. No page claims a behaviour child A did not build: each sentence
   this child adds names the field, refusal, path or test it
   describes.
8. The triager's description on [how we
   work](../process/how-we-work.md) and [the task
   loop](../process/task-loop.md) names `merge_rule_check` as part of
   its hourly run, in at most two sentences on each page (D441). The
   triager's stored prompt is not this child's: editing it is the
   owner's alone (D238), and P6-N008 carries it as a parked decision.

## Criteria of P6-N008

Read at this node's own check node, after both children. The
specification's two amendments are applied in place below, in 2 and 5;
T617 amended 4 and added 7.

1. Both children are done, the pull request of each merged, and this
   repository's `orchestration/orchestrator.json` leaves `mergeRule`
   absent or `on-green`, no node here held for it.
2. The service's test output, read at the verification's commit,
   carries a `verify` close that held an `owner-approves` node, an
   accept that finished it **and climbed** (F3), a noticed hand merge
   that finished another, and an `on-green` node finishing at its own
   verification's close, so the deferral is not unconditional.
3. The journal lines of all three finishing paths appear in that
   output, each naming the effective rule and the path, and the
   vocabulary's **merge rule** row matches the field the service
   built: two values on the node, a project default, the pass leaving
   an `owner-approves` node for the owner.
4. All four asks are answered — D433, D434, D440, D441 — and what the
   children built matches the answers, not the defaults they departed
   from.
5. The pages child B's criteria 1 to 3 name describe the field, the
   deferred done move and the three paths, and no sentence of them
   contradicts the service's tests.
6. For a project whose default is `owner-approves`, the test output
   shows no pull request merged without the owner's accept, a noticed
   hand merge or the owner's instruction.
7. The triager's stored prompt names `merge_rule_check` (D441), which
   is the owner's edit alone (D238). T617's parked decision holds this
   node's own merge until it is answered; neither child closes on it.

## Asks, answered

All four are closed, and the children's criteria above carry the
answers. Criterion 4 of this node is read against them.

1. **Who may set a node's `mergeRule`** — **D433**, not its default:
   any session under an open task may set `owner-approves`, the owner
   alone `on-green`, so a session may only raise the bar.
2. **Where the page goes** — **D434**: a new page,
   `docs/process/merging.md`, linked from the task loop, as D418
   placed P6-N010's mechanisms on `docs/process/runs.md`.
3. **Who may clear it** (the specification's ask 1) — **D440**: the
   owner alone, by `ownerInstruction` or the view.
4. **Where the hand-merge notice runs** (the specification's ask 2) —
   **D441**: `merge_rule_check`, a tool the triager session calls on
   its hourly run, as `watch_check_quiet` is (D335); its instructions
   must name it.

One ask is open, parked by T617: the triager's stored prompt is the
owner's alone to edit (D238), so no child can make it name
`merge_rule_check`. It stops no step and only this node's merge.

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
the deferred done move and F2. This node's own
[specification](../specs/p6-n008-merge-rule-on-a-node.md), for the
findings F1 to F7, the shapes and child A's fourteen criteria.
P5-N033's [specification](../specs/p5-n033-watches-and-triager.md), The
stored prompt, for whose edit it is. D204, D238, D335, D404, D410,
D418, D433, D434, D440, D441, P2-N057, P2-N081, P4-N033, P5-N033,
P6-N012, P6-N014, P6-N027, P6-N028, RU-013, RU-016, RU-018, RU-019.
