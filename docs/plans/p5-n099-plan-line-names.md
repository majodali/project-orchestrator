# A name and a purpose for each plan line (P5-N099)

Status: broken down into P5-N104 and P5-N105 (T946, 2026-12-07;
planned T935, specified T942). Child of P5-N001, the view and the
owner's experience. Reader: the sessions that specify and execute this
node, and the reviewer of its check node. The node's work is in
`majodali/project-orchestrator-service`, which this project's approved
scope already holds (RU-016, the Planner declares the repository a node
needs; D204, a node starts by itself unless a merge cannot undo it), so
the start waits on nobody. One piece of the work is in this
repository and is a child of its own, below.

The node was added at the owner's instruction on 2026-12-06, answering
D583 with its default: "a node under P5-N001 that gives each plan line
a name and a one-sentence purpose, shown above its roots in the view
and in docs/plan.md".

## The fault

D583 was raised by the planner of P5-N093, the review of the entire
tree's titles, as finding 2 of its first read
([that plan](p5-n093-whole-tree-titles.md), What the first read found):

> **The top level is one flat list of 105 roots** under the single
> heading "The plan": 9 in P1, 13 in P6, 19 in P5, 4 in P3, 21 in P4,
> 39 in P2. A plan line has no title and no purpose sentence — not in
> the state file, not in `docs/plan.md`, not in the view. … **No
> title can fix this.**

A **plan line** is the `P<n>` namespace a node's identifier begins
with: the unit `node_add`'s `line` argument names and `highWater`
counts. The plan has six — P1 to P6 — each holding exactly one root
today, whose own children are the 105 rows the finding counted. A line
may hold several roots, and nothing in the state file, the renderings
or the view says what a line is for. Measured over
`orchestration/state.json` at commit 7ebb315: 486 nodes, 6 roots, one
per line, in file order P1, P6, P5, P3, P4, P2.

## What this step settles, and what is the owner's

The node's note splits the work: the plan step settles the field and
who writes the words; "the words themselves are the owner's to
approve".

- **Settled here**: the field, its bounds, the tool that writes it,
  what the checker says when a line has no entry, where docs/plan.md
  and the view show it, the order shown, and how the work splits
  across the two repositories.
- **The owner's**: the six names and purposes. The owner gave their
  own six names on 2026-12-07 (D590) and left the purposes open; this
  close asks the purposes again, **parked** — it stops no step and
  blocks only this node's own done move (docs/process/runs.md, The
  parked decision) — so the field, the tool and the renderings are
  built while the words wait. Amending one later is a single
  `line_set` call.

## The field

`lines`, a top-level record of the state file, beside `nodes`,
`tasks`, `decisions`, `fences`, `highWater` and `highlights`. A key
matches `^P\d+$`. A value carries two fields and no more:

- `name`: at least two words, at most 80 characters. The line's name
  in the plain words the owner uses.
- `purpose`: 1 to 240 characters, one sentence saying what the thread
  is for.

The section is **optional**, absent until the first write, as
`highlights` is (P5-N052): a state file without it validates, so no
other project's file — `majodali/allegro-plan`'s among them — is
invalidated by the schema change. The record carries a comment in
`src/model/schema.ts` saying what it is for, as `highlights` does, and
the section carries no order (see *The order the lines are shown in*).

## The writer, and what the checker says

`line_set(line, name, purpose, reason, session, task |
ownerInstruction, idempotencyKey)` writes one line's entry and
commits, one commit per call, setting an entry or replacing it: unlike
`fence_add`, a name is not fixed for the file's life, because the
owner may amend a word. The argument is `line`, not `id`, as the
specification's refinement 1 has it. It obeys the rule every other
write obeys — refused without the open task it names unless it carries
`ownerInstruction` (docs/process/task-loop.md, A session's write needs
a task) — and is refused, naming the identifier, when no node's
identifier is in that line. Nothing removes a key: a line can lose its
last node only to `node_remove`, and a left-over key is a warning, as
invariant 15 already states for `fenceRequired`.

`plan-state check` raises two warnings, neither an error: a line with
at least one node and no entry, naming the line; and an entry whose
line has no node, naming the key. A warning is what the check already
uses for a judgment it cannot make (invariant 4's title idiom, one
warning standing today on P2-N252). An error would fail CI for every
project that has not yet named its lines.

## What docs/plan.md shows

Today `renderPlan` (`src/model/render.ts`) writes `## The plan` and
then one `### <title> (<id>)` per root. With the section present it
writes, above each line's roots:

```
### <name> (P5)

<purpose>
```

and the root heading becomes `#### <title> (<id>)`; everything else in
a root's block is unchanged, a line with no entry keeps today's
output, and `docs/plan-register.md` and `docs/backlog.md` do not
change. Invariant 9 holds docs/plan.md equal to the renderer's output,
so this repository's copy follows the new rendering only once the pin
names the service commit that carries it; a difference before that is
pin drift (P2-N229). No pull request of this node rewrites a rendered
file by hand.

## What the view shows

`renderTree` (`src/view/treePage.ts`) lists the roots in one
`<ul class="tree">`; with the section present each line's name and
purpose stands above that line's roots, in one element per line
carrying the line's identifier, so a reader going down the top level
can tell which thread a row belongs to. The header is server-rendered
chrome, not a node: the tree API answers the same node list, a
background update leaves the headers in place, and a file with no
section — or a line with no entry — renders as today. The
specification's refinement 3 fixes the element and what follows from
it.

## The order the lines are shown in

The roots stand in the state file's `nodes` order, today P1, P6, P5,
P3, P4, P2. That order carries no meaning — invariant 10 orders
siblings by dependency, and decision 12 of the rebuild says the order
itself means nothing — and a reader shown six *named* threads in it
would read a meaning that is not there. So the rendering and the view
show the lines in **ascending numeric order of the line's number**, P1
before P2 before P10; within a line the roots keep the file's order.
No field records an order and nothing in the state file moves.

## The six names and purposes

The names are the **owner's own**, given verbatim in D590 on
2026-12-07. That answer also recorded why the drafted ones were not
taken: they "sound like headings an AI agent would write …
conversational and requiring familiarity with the context", and all
six needed "more detail and a slightly different tone". The owner gave
six names and no purposes, so the purposes below are redrafted in that
direction — self-contained, no insider shorthand, one sentence of at
most 40 words each — and asked again at this close, parked, with
adoption as the default.

| Line | Root today | Name (the owner's, D590) | Purpose (redrafted, T946) |
|---|---|---|---|
| P1 | Orchestrator v1: process specification and plugin | Orchestrator v1 | The first version of the orchestrator — a written process specification and a Claude Code plugin that ran role-based agent sessions on one managed project — now complete and kept for its record and the rules it set. |
| P2 | Orchestration service | The Orchestrator Service | The deployed service that every agent session calls over MCP: the only writer of a project's plan file, the task loop, the fired sessions, the watches and the checks, with the infrastructure it runs on. |
| P3 | Project comprehension and continuous implementation | Improved project model: outcomes, evidence and dependencies | Work to give every node a stated outcome, the recorded evidence that it holds, and the dependencies between nodes, so a change shows what it puts in question and what can be removed. |
| P4 | Rebuild: the orchestrator runs on a checked data model | Orchestrator v2: a formal data model | The rebuild that replaced hand-written registers with one checked state file per project as the single record of progress, written by the service, shown by the view, with a minimal task loop over it. |
| P5 | The view and the owner's experience | User experience | The continuing thread on what the project's owner sees and does: the web view's speed, layout and clarity, and assistant sessions and that view working as one surface. |
| P6 | Adoption by Allegro | Requirement for adoption by Allegro | Everything the orchestrator must gain before it can carry a project that is not itself, Allegro being the first, with each missing capability that attempt reveals. |

The owner's P3 name is **59 characters** of the 60 the plan step
bounded `name` at, leaving no room to amend a word, so criterion 1
raises the bound to 80. Criterion 13 no longer judges a name: the six
are the owner's, and a criterion that could reject them would be
wrong.

## The children, as entered

Two children, one repository each, as P6-N005 and P6-N008 split the
same kind of change. Both are entered **`specified`**, offering
`execute`: their criteria are already written, in the specification, at
the depth a plan and a specify step would produce, and the planner's
page enters a child `specified` when they are. The specification's
sentence "entered `identified` by the break down step" is superseded
here; `node_add`'s own `fence` and `acceptanceCheck` arguments are
documented for exactly this entry.

| | Node | Title | Repository | After | Fence |
|---|---|---|---|---|---|
| A | P5-N104 | The plan line's name and purpose in the service | `majodali/project-orchestrator-service` | — | none |
| B | P5-N105 | The plan line's name and purpose in the process pages | `majodali/project-orchestrator` | P5-N104, P6-N045 | `p6-n006-pages-and-copies` |

- **P5-N104** carries the field, `line_set`, the two warnings, the
  rendering, the view and the tests — the specification's thirteen
  criteria for child A. No fence: its work is `src/` and `test/` of
  the service repository, which no registry fence admits, and one that
  did would be a root fence, the owner's.
- **P5-N105** carries the six entries, the pin, and the state model,
  task loop and vocabulary pages — the specification's nine criteria
  for child B. It waits on P5-N104 because `line_set`, the renderer
  and the view must be **deployed** before its criteria can be met,
  and on **P6-N045** because that node puts invariant 16 on the state
  model's invariant list, which invariant 17 is numbered after.
- **Neither child carries an acceptance check.** D532 settled that
  this project's nodes carry none yet, and one for P5-N104 would have
  to name service test files that do not exist until its own work
  writes them.

## Invariant 17, not 16

The specification's refinement 2 numbered the two warnings invariant
16. The deployed service already uses 16, for the acceptance-check
disjointness rule, and P6-N045 puts that row on the state model's
list, so they are **invariant 17**: *every key of `lines` names a plan
line that holds a node, and every plan line that holds a node has an
entry — both warnings, neither a violation.* The read that found the
collision is in the specification, with the amendment of refinement 2.
Criteria 4 and 14 below, and both children's criterion 4, are amended.

## Criteria

1. `orchestration/state.json` may carry a top-level `lines`: a record
   whose key matches `^P\d+$` and whose value is `name` (at least two
   words, at most 80 characters — raised from the plan step's 60 by
   T946, the owner's own P3 name being 59) and `purpose` (1 to 240
   characters), and nothing else. The section is optional — a state
   file without it validates — and its schema record says what it is
   for and that it is absent until the first write.
2. `line_set(line, name, purpose, reason, session, …)` writes one
   entry and commits, setting it or replacing it.
3. `line_set` is refused without the open task it names, unless it
   carries `ownerInstruction`; and refused, naming the identifier,
   when no node's identifier is in that line.
4. `plan-state check` raises a warning, naming the line, for a line
   with at least one node and no entry, and a warning, naming the key,
   for an entry whose line has no node. Both are raised under
   invariant 17, and neither is an error: no state file is wedged by
   the section.
5. `docs/plan.md`'s "The plan" section shows, above each line's roots,
   the line's name with its line identifier as a `###` heading and the
   purpose under it; the root heading becomes `####` and the rest of
   the root's block and every node row below it are unchanged.
6. A line with no entry renders as today — its roots directly under
   "The plan", at `###` — and a state file with no `lines` section
   renders byte for byte as it does today.
7. `docs/plan-register.md` and `docs/backlog.md` are unchanged by this
   node.
8. The rendering and the view show the lines in ascending numeric
   order of the line's number, the roots within a line keeping the
   state file's order; no field records an order and no node moves in
   the file.
9. The view's node tree shows each line's name and purpose above that
   line's roots, in one element per line carrying the line's
   identifier.
10. The line header is not a skeleton node: the tree API answers the
    same node list as before, and a background update of the page
    leaves the headers in place.
11. Tests in the service repository cover the schema's bounds,
    `line_set`'s two refusals and its replacement of an entry, the
    check's two warnings, the rendering with and without entries, and
    the view's header with and without entries.
12. The six entries, P1 to P6, are written with `line_set` under the
    executing task: the owner's six names from D590 and the purposes
    this document redrafts, or the words the owner gives in answer to
    the decision this close opens.
13. Each purpose is one sentence of at most 40 words, self-contained
    and free of insider shorthand. A name is not judged: the six are
    the owner's own (D590).
14. `docs/process/state-model.md` gains a `lines` section beside
    Fences — the key, the two fields, their bounds, `line_set`'s two
    refusals, the two warnings, and that nothing removes a key — with
    the section in its `jsonc` example and invariant 17 in The
    invariants.
15. `docs/process/task-loop.md` names `line_set` beside `fence_add`,
    and in the list of writes that need an open task.
16. `docs/vocabulary.md` gains a row for *plan line*, a term the
    tools and the plan use today with no row.
17. No pull request of this node edits a file the service owns:
    `orchestration/state.json`, the journal, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md`.
18. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass at the head of each pull request in this repository, and the
    service repository's own checks pass at the head of its pull
    request.

## Not this node's work

- **Editing a line's words in the view.** The owner approves them
  through the decision this plan opens and amends one by asking for a
  `line_set` call. A field the view edits is a node of its own if the
  owner wants one.
- **An order the owner chooses.** The lines are shown in numeric
  order; an order the owner sets would need a field and a way to set
  it, and nothing today asks for one.
- **Grouping the 105 rows below a line.** The finding counted the flat
  list under one heading; naming the six threads answers the heading.
  Whether a line's own children want grouping is P5-N093's and the
  view's, not this node's.
- **A line's own outcome or stage.** A line is a namespace, not a
  node: it gains a name and a purpose, nothing a step runs on.

## Terms introduced

- **plan line**: the `P<n>` namespace a node's identifier begins with,
  which `node_add`'s `line` argument names and `highWater` counts.
  Used by the tools and the plan today with no vocabulary row;
  criterion 16 adds one.
