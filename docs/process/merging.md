# The merge rule

Reader: a session about to claim, execute or verify a node, and the
owner. [The state model](state-model.md) carries the field in its
field rules; [the task loop](task-loop.md) links here from *Pull
requests and done*. A decision cited by number is P6-N008's own
(docs/plans/p6-n008-merge-rule-on-a-node.md,
docs/specs/p6-n008-merge-rule-on-a-node.md).

## The field and its resolution

`mergeRule` on a node: absent (most nodes), `"on-green"` or
`"owner-approves"`. In a project's `orchestration/orchestrator.json`:
the same two values at the top level, absent meaning `on-green`.

**The effective rule** is the node's own value when set, else the
project's setting, else `on-green`, answered by one function every
seam calls. It is read at each point it matters — a write-time and
close-time rule, not an invariant — so turning a project's setting to
`owner-approves` cannot wedge a file whose nodes were verified before.
`on-green` is the behaviour a node or project carrying neither value
has always had.

A session under an open task may only raise the bar: it may set the
field to `owner-approves`, under its own task, the owner's
`ownerInstruction`, or the view. Setting it to `on-green`, and
clearing it, are the owner's alone, by `ownerInstruction` or the view;
a session's write to either is refused, naming the effective rule that
stands (D433, D440). The rule says who finishes the work, not what it
is: a change to it alone closes no open task as `needs-judgment`.
`task_open` and `task_next` answer the effective rule for the
`execute` and `verify` steps, so a reviewer knows before its pass
whether it will finish the node.

## What a pass does under owner-approves

At `task_close` on a `verify` step with status `closed`, on a node
whose effective rule is `owner-approves`, the close first reads
whether every one of the node's pull requests already answers
`merged` on GitHub. When one does not, or a parked decision is still
open, the service defers the done move: no pull request merges,
nothing is marked `done`, the check node is held `gated` with the
merge rule named in the reason, and the parent stays `verifying`. This
is not a failure and not a wait — the pass is recorded, the task
closed `closed`, and the session returns to the person — and the
close is never refused for the merge rule. The view already offers
the accept on the held, `verifying` node; it offers no lift of the
`gated` hold and refuses one posted. When every pull request already
answers `merged` and no parked decision is open, this close does the
whole done move itself, in its own commit, the same as path 2 below.

## The three paths that finish the node

Each does the whole done move in one commit, with no new task: merges
the node's pull requests, lifts the hold, marks the check node and the
node `done` with the date, and climbs.

1. **The accept in the view,** on the held node.
2. **The hand merge, noticed.** When every pull request of the held
   node is merged on GitHub, `merge_rule_check` finishes it on the
   triager's hourly run: it reads, oldest hold first and at most ten a
   pass, each node held for the merge rule, and finishes one whose
   pull requests all answer merged. A node with no pull request, one
   with some unmerged, and one whose pull request was closed unmerged
   stay held, the reason unchanged, and wait for the accept — except a
   pull request the service itself has recorded **superseded**: closed
   unmerged by the service's own rework handling
   (docs/process/task-loop.md, The check node), it is out of the
   node's merge set and never holds the node here, merged or not. A hand
   merge before the verification closes is read at that close itself
   now (above), on a node with no open parked decision, finishing it
   there. `merge_rule_check` still finds the rest: a node left held
   because a pull request merged only afterward, or because a parked
   decision was still open at the close.
3. **The owner's instruction.** A `node_update` to `done` carrying
   `ownerInstruction` is the accept; one naming a task is refused.

Each finish writes a `merge-rule-finished` journal line naming the
effective rule and which path finished it.

## Composing with a parked decision

Both a parked decision and the merge rule defer the same done move.
The hold's reason names every cause outstanding, the move runs only
when none remains, and closing the last parked decision on an
`owner-approves` node finishes nothing: the hold stays, the merge rule
its remaining cause. The accept and a `decision_close`'s done move
stay refused while a parked decision is open ([parked decisions and
the run](runs.md)).
