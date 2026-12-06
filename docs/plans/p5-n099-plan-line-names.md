# A name and a purpose for each plan line (P5-N099)

Status: planned (T935, 2026-12-06). Child of P5-N001, the view and the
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
> the state file, not in `docs/plan.md`, not in the view. A reader
> going down the list passes from "Process specification maintenance"
> to "The fence on a node" to "A responsive view" to "Common risk
> catalogue" to "Freeze and declare" with nothing saying these belong
> to six separate threads. **No title can fix this.**

A **plan line** is the `P<n>` namespace a node's identifier begins
with: the unit `node_add`'s `line` argument names when it adds a root,
and the unit `highWater` counts. The plan has six — P1 to P6 — and
each holds exactly one root today, whose own children are the 105 rows
the finding counted. The line is not the root: a line may hold several
roots, and nothing in the state file, the renderings or the view says
what a line is for.

Measured over `orchestration/state.json` at commit 7ebb315 with a Node
one-liner over `nodes`: 486 nodes, 6 roots, one per line — P1-N001,
P6-N001, P5-N001, P3-N001, P4-N001, P2-N001, in that order in the
file.

## What this step settles, and what is the owner's

The node's note splits the work: "The plan step settles the field in
the state file and who writes the six names and purposes; the words
themselves are the owner's to approve."

- **Settled here**: the field, its bounds, the tool that writes it,
  what the checker says when a line has no entry, where docs/plan.md
  and the view show it, the order the lines are shown in, and how the
  work splits across the two repositories.
- **The owner's**: the six names and purposes. This document drafts
  them and the close asks them as one decision, **parked** — it stops
  no step and blocks only this node's own done move (docs/process/runs.md,
  The parked decision), so the field, the tool and the renderings are
  built while the words wait. The draft words are written with the
  tool under the execute task, which is what the owner sees in the
  view and answers from; amending one is a single `line_set` call.

## The field

`lines`, a top-level record of the state file, beside `nodes`,
`tasks`, `decisions`, `fences`, `highWater` and `highlights`. A key
matches `^P\d+$`. A value carries two fields and no more:

- `name`: at least two words, at most 60 characters. The line's name
  in the plain words the owner uses.
- `purpose`: 1 to 240 characters, one sentence saying what the thread
  is for.

The section is **optional**, absent until the first write, as
`highlights` is (P5-N052, the highlights panel): a state file without
it validates, so no other project's file — `majodali/allegro-plan`'s
among them — is invalidated by the schema change. The record carries
a comment in `src/model/schema.ts` saying what the section is for, as
`highlights` does.

The section carries **no order**: see *The order the lines are shown
in* below.

## The writer

`line_set(id, name, purpose, reason, session, task | ownerInstruction,
idempotencyKey)` writes one line's entry and commits, one commit per
call. It sets an entry or replaces it — unlike `fence_add`, a name is
not fixed for the file's life, because the owner may amend a word.

It obeys the rule every other write obeys: refused without the open
task it names, unless it carries the owner's own words as
`ownerInstruction` (docs/process/task-loop.md, A session's write needs
a task). It is refused, naming the identifier, when no node's
identifier is in that line, so a key is never made for a line that
does not exist.

Nothing removes a key. A line can lose its last node only to
`node_remove`, and a left-over key is a warning, not an error, so the
file is never wedged — the rule invariant 15 already states for
`fenceRequired`.

## What the checker says

`plan-state check` raises two warnings, neither an error:

- a line with at least one node and no entry, naming the line;
- an entry whose line has no node, naming the key.

A warning is what the check already uses for a judgment it cannot
make (invariant 4's title idiom, one warning standing today on
P2-N252). An error here would fail CI for every project that has not
yet named its lines.

## What docs/plan.md shows

Today `renderPlan` (`src/model/render.ts`) writes `## The plan` and
then one `### <title> (<id>)` per root. With the section present it
writes, above each line's roots:

```
### <name> (P5)

<purpose>
```

and the root heading becomes `#### <title> (<id>)`. Everything else in
a root's block — the stage line, the outcome, the documents, the note,
and every node row beneath it — is unchanged. A line with no entry
keeps today's output: its roots directly under `## The plan`, at
`###`.

`docs/plan-register.md` and `docs/backlog.md` do not change. The
node's outcome names the view and docs/plan.md, and nothing else.

Invariant 9 holds docs/plan.md equal to the renderer's output, so this
repository's copy follows the new rendering only once the pin names the
service commit that carries it; a difference before that is pin drift,
which the session start hook already reports as such (P2-N229, the
check run with the deployed service's own commit). No pull request of
this node rewrites docs/plan.md by hand.

## What the view shows

The tree page (`src/view/treePage.ts`, `renderTree`) lists the roots
as `state.nodes.filter((n) => n.parent === null)` inside one
`<ul class="tree">`. With the section present each line's name and
purpose is shown above that line's roots, in one element per line
carrying the line's identifier, so a reader going down the top level
can tell which thread a row belongs to.

The header is server-rendered chrome, not a node: the skeleton
(`src/view/treeSkeleton.ts`, answered at
`GET /view/<owner>/<repo>/api/tree`) answers the same node list as
before, with no entry for a line, and a background update leaves the
headers in place. A state file with no `lines` section renders as it
does today, and so does a line with no entry.

## The order the lines are shown in

The roots stand in the state file's `nodes` order, which today puts
them P1, P6, P5, P3, P4, P2. That order carries no meaning —
invariant 10 orders siblings by dependency and decision 12 of the
rebuild says the order itself means nothing — and a reader shown six
*named* threads in it will read it as a meaning that is not there.

So the rendering and the view show the lines in **ascending numeric
order of the line's number**, P1 before P2 before P10; within a line,
the roots keep the state file's order. No field records an order, and
nothing in the state file moves.

## The six names and purposes, drafted

The owner's to approve; the ask at this close carries them, parked.
Each name is a noun phrase that does not repeat its line's root title,
because the line is the thread and the root is one piece of work in
it; each purpose is one sentence of at most 40 words.

| Line | Root today | Name | Purpose |
|---|---|---|---|
| P1 | Orchestrator v1: process specification and plugin | The first orchestrator | The process specification and Claude Code plugin that first ran role-based agent sessions on a managed project; finished, and kept for its record and the rules it still carries. |
| P2 | Orchestration service | The service the sessions call | The service every session reaches over MCP — the plan's only writer, the task loop, the fires, the watches and the checks — with the pilot that proved it on another repository and the infrastructure it runs on. |
| P3 | Project comprehension and continuous implementation | Outcomes, evidence and edges | Every node's outcome backed by recorded evidence, and the outcomes one node needs from another recorded as edges, so what a change puts in question and what may be removed are read off. |
| P4 | Rebuild: the orchestrator runs on a checked data model | The checked plan state | The rebuild that made one checked state file per project the progress truth, read and written by the service, shown by the view, with a minimal task loop on it. |
| P5 | The view and the owner's experience | What the owner sees and does | The standing thread on the owner's side of the orchestrator: the view's speed, layout and comprehensibility, and assistant sessions and the view working as one surface. |
| P6 | Adoption by Allegro | Use by another project | The orchestrator carrying a project that is not itself — Allegro first — and every capability that adoption shows is missing. |

## How the work splits

Two children, one repository each, as P6-N005 and P6-N008 split the
same kind of change (the service's part, then "in the process pages"):

1. **The service's part**, in `majodali/project-orchestrator-service`:
   the field, `line_set`, the two warnings, the rendering, the view,
   the tests, and the six entries written under its own task.
2. **The process pages**, in this repository, after the first: the
   state model's section, the task loop's mention of the tool, and the
   vocabulary row.

The specify step says whether this node offers `break down` for those
two or `execute` for one; this document's reading is `break down`,
because a child writes to one repository (the planner's page, the
break down step).

## Criteria

1. `orchestration/state.json` may carry a top-level `lines`: a record
   whose key matches `^P\d+$` and whose value is `name` (at least two
   words, at most 60 characters) and `purpose` (1 to 240 characters)
   and nothing else. The section is optional — a state file without it
   validates — and its schema record says what it is for and that it
   is absent until the first write.
2. `line_set(id, name, purpose, reason, session, …)` writes one line's
   entry and commits, setting it or replacing it.
3. `line_set` is refused without the open task it names, unless it
   carries `ownerInstruction`; and refused, naming the identifier,
   when no node's identifier is in that line.
4. `plan-state check` raises a warning, naming the line, for a line
   with at least one node and no entry, and a warning, naming the key,
   for an entry whose line has no node. Neither is an error: no state
   file is wedged by the section.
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
    executing task: the names and purposes this document drafts, or
    the words the owner gives in answer to the decision this plan
    opens.
13. No line's name repeats its line's root title word for word, and
    each purpose is one sentence of at most 40 words.
14. `docs/process/state-model.md` gains a `lines` section beside
    Fences — the key, the two fields, their bounds, `line_set`'s two
    refusals, the two warnings, and that nothing removes a key — and
    its `jsonc` example shows the section.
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
