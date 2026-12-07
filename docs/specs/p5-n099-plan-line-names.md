# Specification of P5-N099, A name and a purpose for each plan line

Reader: the session that breaks this node down, the sessions that
execute its two children, and the reviewer of their check nodes and of
this node's own. Node P5-N099, child of P5-N001, the view and the
owner's experience, which carries no plan document of its own.
Written by the specify step T942, 2026-12-06, and amended by the
break down step T946, 2026-12-07 — refinement 2's invariant number,
the children as entered, and the criteria D590 touched —
from [the plan](../plans/p5-n099-plan-line-names.md) (T935), the node's
note, D583, and a read of the two repositories named under *What was
read* below.

The plan's prose stands except where this document replaces it, and
each replacement is named where it is made. This document adds what
the plan could not settle without reading the code: the five
refinements, the split of the plan's criteria across the two children,
where the six entries are actually written, the pin, and the fence.

The node offers **break down**, not execute: the work is two children,
one repository each, and a child writes to one repository (the
planner's page, the break down step).

## What was read, and what it confirmed

In `majodali/project-orchestrator-service` at commit
`44edf3f21ce3268bfd54f74b76e2e13e84006ccc`, the deployed build, read
through a shallow clone:

- `src/model/schema.ts:574` is `stateSchema`; `highlights` is
  `highlightsSchema.optional()` at line 594, `fences` a
  `z.record(...).optional()` at 585, each with the comment the plan
  describes. The section the plan asks for copies that pattern.
- `src/model/render.ts:114` is `renderPlan`; it pushes `"## The plan"`
  at line 201 and `` `### ${nodeLabel(root, state.project)}` `` at 204.
  That is the **one** site the rendering change touches.
- `src/view/treePage.ts:513` emits `<ul class="tree" data-tree …>` and
  line 514 maps the roots into it. That is the **one** site the view
  change touches: the three other traversals of `n.parent === null`
  (lines 234, 288, 322) count nodes below a row and render nothing.
- A row is `<li data-node="…">` (lines 503, 508). Every client
  behaviour in `src/view/appScript.ts` selects `li[data-node]`: the
  fold restore (275, 285, 344, 423), the "n of m shown" count (400,
  405), the search (534, 564, 570–592) and the selection (656–675).
- `src/model/check.ts` findings carry an invariant number — `find(
  "warning", 4, …)` at 777, `find("warning", 5, …)` at 805 — and
  `src/view/treePage.ts:160` prints it as `invariant ${f.invariant}`.
  [The state model](../process/state-model.md) lists fifteen;
  the code already raises 16 (refinement 2).
- `highlights_set` (`src/stateTools.ts:3602`) is declared to need "no
  open task and no ownerInstruction". It is **not** the precedent for
  `line_set`; `fence_add` is.

In this repository at `b379aef`:

- `orchestration/orchestrator.json` carries no `fenceRequired` key, so
  it is false: no close is refused for want of a fence.
- The service pin is `package.json:26` and `package-lock.json` (lines
  16 and 3905), at `c6c946a7`, behind the deployed `44edf3f2`.

## Five refinements to the plan

1. **The argument is `line`, not `id`.** The plan writes
   `line_set(id, name, purpose, …)`. `node_add` already names this
   argument `line` ("The plan line of a root node, such as P5"), and
   `id` everywhere else in the tools means a node, task or decision
   identifier. The tool is
   `line_set(line, name, purpose, reason, session, task |
   ownerInstruction, idempotencyKey)`. Plan criterion 2 is amended.
2. **The two warnings are invariant 17, not 16.** A finding carries an
   invariant number, and the fences took their own (12 to 15) rather
   than joining invariant 1. But 16 is already taken: in the service's
   `src/model/check.ts`, read at `7fdb16a`, the deployed commit,
   `find("violation", 16, …)` reports an acceptance-check path not
   provably disjoint from its node's fence (P6-N006's plan, The
   disjointness rule), and P6-N045's criterion 3 puts that row on
   [the state model](../process/state-model.md)'s invariant list. This
   document first counted that list, which stands at fifteen because
   P6-N045 has not landed, and took 16; the code says otherwise, and
   the code is what the view prints as `invariant ${f.invariant}`.
   So: invariant 17, *every key of `lines` names a plan line that
   holds a node, and every plan line that holds a node has an entry —
   both warnings, neither a violation*. It is added to the state
   model's invariant list, which is child B's work, and child B waits
   on P6-N045 so the list it writes 17 into already carries 16. Plan
   criteria 4 and 14 are amended. Corrected by T946.
3. **The view's element is an `<li>` carrying `data-line` and no
   `data-node`.** A child of `ul.tree` is an `<li>`, and an element
   with no `data-node` is invisible to every client behaviour listed
   above — so the headers are not counted in "n of m shown", not
   folded, not selected, and the tree API answers the same node list.
   Two consequences the plan does not settle:
   - The search marks `li[data-node]` with `data-search-hidden`. A
     line header must not be left standing over a line with no
     visible root, so the search hides and restores the headers by the
     same rule it applies to rows.
   - A root row's visual indentation does not change: the headers are
     added above the roots, not a level the roots move under. Whether
     the 105 rows below a line want grouping is not this node's work,
     and the plan says so.

   Plan criteria 9 and 10 are amended.
4. **`line_set` needs an open task.** Plan criterion 3 stands, and the
   reading above is why it must be stated: the nearest-looking tool,
   `highlights_set`, needs none. `line_set` writes the plan, so it
   obeys [the task loop](../process/task-loop.md)'s rule, as
   `fence_add` does.
5. **No fence on this node.** `fenceRequired` is absent, so none is
   required, and a node that offers `break down` has no implementer
   work to fence. The fences belong to the children: child A, in the
   service repository, touches `src/` and `test/`, which no fence in
   the registry admits — the same position P2-N218's children recorded
   ("No child of P2-N218 carries a fence and none waits on one:
   fenceRequired is absent … the question belongs to whichever node
   turns fenceRequired on"), and a fence admitting `src/` would be a
   root fence, which is the owner's. Child B's paths are
   `docs/`, `package.json` and `package-lock.json`, all admitted by the
   existing registry name **`p6-n006-pages-and-copies`**; the break
   down step sets it on child B and sets none on child A.

   For the same reason this node carries **no acceptance check**: an
   acceptance check is an execute step's oracle, and a node that
   offers `break down` runs no execute step. The break down step may
   give each child one over paths disjoint from its fence — child A's
   the service repository's own test command, child B's `npm run
   check` — and neither is this node's.

## Where the six entries are actually written

The plan puts "the six entries are written with `line_set` under the
executing task" (criterion 12) in the service child. It cannot be
there: `line_set` does not exist until child A's pull request merges
**and deploys**, which is after child A's task closes. The same
sequence was followed when fences shipped — `fence_add` landed in the
service, and T774, in this repository, added the two fences and set
one.

So criterion 12 moves to **child B**, with criterion 13, which judges
the words. Child B's session confirms with `service_identity` that the
deployed commit has child A's merge as an ancestor before it calls
`line_set`, exactly as T517 and T543 confirmed a deploy before bumping
the pin.

## The pin, and invariant 9

Nothing in this node hand-edits `docs/plan.md`: the service rewrites
it on its next write after the deploy. Child B bumps the pin in
`package.json` and `package-lock.json` to the service commit that
carries the renderer — new criterion 19 — and the bump is taken after
the service has written at least once post-deploy, so
`npm run check` at the pull request's head sees a `docs/plan.md` the
new renderer produced. If invariant 9 is red at that head, the
criterion waits for the service's next write; it is never met by
editing a rendered file (P6-N037's T794 is the record of what that
costs).

## The children

Two children of P5-N099, entered **`specified`** by the break down
step T946 and offering `execute`, each with its own criteria below as
its Backlog entry. This document's earlier reading, `identified`, is
superseded: the criteria are already written here at the depth a plan
and a specify step would produce, and the planner's page enters a
child `specified` when they are.

| | Node | Title | Repository | After | Fence |
|---|---|---|---|---|---|
| A | P5-N104 | The plan line's name and purpose in the service | `majodali/project-orchestrator-service` | — | none |
| B | P5-N105 | The plan line's name and purpose in the process pages | `majodali/project-orchestrator` | P5-N104, P6-N045 | `p6-n006-pages-and-copies` |

Child A took its parent's repository, which is already the service
repository. Child B named `majodali/project-orchestrator` in its own
`node_add` call, so the service never offers or fires it under its
parent's.

Child B waits on A for a real reason: `line_set`, the renderer and the
view must be deployed before its own criteria can be met. T946 added
the second wait, on **P6-N045**, for the invariant number in
refinement 2.

**Neither child carries an acceptance check.** D532 settled that this
project's nodes carry none yet, and one for child A would have to name
service test files that do not exist until its own work writes them.

## Criteria of child A, in the service repository

The plan's criteria 1 to 11, with 2, 4, 9 and 10 as amended above, and
17 and 18. Thirteen in all:

1. Plan criterion 1 — the optional `lines` record, its key and its two
   bounded fields, nothing else, with the schema comment.
2. Plan criterion 2, amended: the tool is `line_set(line, name,
   purpose, …)`, setting an entry or replacing it, one commit a call.
3. Plan criterion 3 — refused without the open task it names unless it
   carries `ownerInstruction`, and refused, naming the identifier, when
   no node's identifier is in that line.
4. Plan criterion 4, amended: both warnings are raised under
   **invariant 17** (refinement 2, corrected by T946) and neither is a
   violation.
5. Plan criterion 5 — the `###` line heading with its identifier, the
   purpose under it, the root heading at `####`, everything else in a
   root's block unchanged.
6. Plan criterion 6 — a line with no entry renders as today, and a
   state file with no `lines` section renders byte for byte as today.
7. Plan criterion 7 — `docs/plan-register.md` and `docs/backlog.md`
   unchanged.
8. Plan criterion 8 — ascending numeric order of the line's number,
   roots keeping the file's order, no field recording an order and no
   node moving.
9. Plan criterion 9, amended: one `<li data-line="P<n>">` per line,
   carrying the name and the purpose, above that line's roots in
   `ul.tree`, carrying no `data-node`.
10. Plan criterion 10, amended: the tree API answers the same node
    list, a background update leaves the headers in place, and the
    search hides and restores a line header by the rule it applies to
    rows, so no header stands over a line with no visible root.
11. Plan criterion 11 — tests over the schema's bounds, `line_set`'s
    two refusals and its replacement of an entry, the two warnings,
    the rendering with and without entries, and the view's header with
    and without entries.
12. Plan criterion 17 — no pull request edits a file the service owns.
13. Plan criterion 18 — the service repository's own checks pass at
    the head of its pull request.

## Criteria of child B, in this repository

1. Plan criterion 12 — the six entries, P1 to P6, written with
   `line_set` under this child's own task: the owner's own six names
   (D590, 2026-12-07) and the purposes the plan redrafts, or the
   owner's answer to the purposes decision if it is answered by then.
2. `service_identity` is called first and its answer recorded, showing
   the deployed commit carries child A's merge as an ancestor.
3. Plan criterion 13, amended: each purpose is one sentence of at
   most 40 words, self-contained and free of insider shorthand; a name
   is not judged, the six being the owner's own.
4. Plan criterion 14, amended: `docs/process/state-model.md` gains a
   `lines` section beside Fences — the key, the two fields and their
   bounds, `line_set`'s two refusals, the two warnings, and that
   nothing removes a key — with the section in its `jsonc` example,
   **and invariant 17 in The invariants**, written below P6-N045's
   invariant 16.
5. Plan criterion 15 — `docs/process/task-loop.md` names `line_set`
   beside `fence_add`, and in the list of writes that need an open
   task.
6. Plan criterion 16 — `docs/vocabulary.md` gains a row for *plan
   line*.
7. New criterion 19 — the pin in `package.json` and
   `package-lock.json` names the service commit that carries the
   renderer, and `npm run check` at the pull request's head reports no
   invariant 9 difference.
8. Plan criterion 17 — no pull request edits a file the service owns:
   `orchestration/state.json`, the journal, `docs/plan.md`,
   `docs/plan-register.md`, `docs/backlog.md`.
9. Plan criterion 18 — `npm run check`, `npm test`, `npm run lint` and
   `npm run format` pass at the head.

## Criteria of P5-N099 itself

1. Both children are done.
2. `docs/plan.md` on `main` shows six named lines, each with its
   purpose, above that line's roots.
3. The view's node tree shows the same six, each in one element
   carrying its line identifier.
4. The six names in the state file are the owner's own (D590), and
   the purposes are the words the owner approved, or the redrafted
   words where the parked decision adopted its default.

## What stays the owner's

The six names and purposes. The plan drafts them and this node's close
asks them as one decision, **parked**: it stops no step and blocks only
this node's own move to done
([the run](../process/runs.md), the parked decision). Amending one
after the fact is a single `line_set` call.

## Terms introduced

No terms introduced. *Plan line*, the one term this node rests on, is
the plan's (criterion 16 gives it a vocabulary row), and *root fence*,
*derived fence* and *fenceRequired* already have theirs.

## References

- [The plan](../plans/p5-n099-plan-line-names.md), T935, which this
  document refines rather than replaces.
- [The state model](../process/state-model.md), Fences and The
  invariants.
- [The task loop](../process/task-loop.md), a session's write needs a
  task.
- D583, the owner's instruction that added the node.
