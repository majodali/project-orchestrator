# Specification of P5-N121, Lead time read against a node's complexity and the value it delivered

Reader: the session that breaks this node down, the sessions that
execute its three children, and the reviewer of their check nodes and
of this node's own. Node P5-N121, eleventh child of P5-N101,
continual improvement built into the orchestrator. Written by the
specify step T1085, 2026-12-08, from
[the plan](../plans/p5-n121-lead-time-correlation.md) (T1077), the
node's note, and a read of the two repositories below.

The plan's prose stands except where this document replaces it, and
each replacement is named where it is made. This document adds what
the plan could not settle without reading the code: six refinements,
the children's fences, the questions the higher review reads this node
against, and the three children as they are to be entered. The node
offers **break down**, not execute: the work is three children, each
writing to one repository (the planner's page, the break down step).

Four of the plan's five decisions stand open and **parked** — D660 the
two scales, D661 who rates delivered value, D662 the freeze on
complexity, D664 the four terms: they stop no step and block only this
node's done move (runs.md). D663, whether a missing complexity is
derived, was closed 2026-12-08 — no, the node is unrated. Nothing
below changes what the four ask; every child is built on each one's
default. This document opens one further parked ask (below).

## What was read, and what it confirmed

In `majodali/project-orchestrator-service` at commit
`1bb99da3cbdabfdaf10bb373eb1cd202bdbde7a1` — the deployed build, which
this session's start hook names as deployed and this read's clone HEAD
equals. The repository's pin is `648f9c95`, behind it; the hook
reports that drift, and nothing below rests on a line only the pin
carries.

- **The optional-field pattern is settled.** `nodeSchema`
  (`src/model/schema.ts:243`) declares `fence`, `acceptanceCheck`,
  `criteria`, `questions`, `tools` and `added` (261–332) as
  `.optional()` with no default, each saying that no record migrates
  and a file without the key validates. `complexity` and `value` take
  that pattern, and `timestamp` (94) is the type `at` takes.
- **`scopeOf`** (`src/model/loop.ts:861`) hashes eleven fields:
  title, outcome, parent, repository, fence, acceptanceCheck, tools,
  after, docs, criteria, questions. `budget` and `mergeRule` are
  deliberately outside it (`schema.ts:342`, `360`). A scope that
  differs from the task's base gates the node at the close
  (`loop.ts:1313`). This is refinement 1.
- **Where a specify close applies its fields**: one block,
  `loop.ts:1480`–`1512`, each assignment gated on the task's step and
  all of it inside the `closed` branch. `complexity` joins it beside
  `criteria`, at a `closed` close only. A close with
  `next: "break down"` is already refused unless the node carries
  questions (`loop.ts:1274`); this close carries six.
- **`leadTime`** (`src/model/projectMeasures.ts:484`) is pure over the
  state alone, reads `added` against `done`, and **already answers a
  `detail`** of `count` and `excludedForNoAddedField`; `MeasureFigure`
  (28) types `detail` as `Record<string, unknown>`, so the new cells
  need no schema change (refinement 2). It filters by `done` alone, so
  check nodes are inside the figure (refinement 3).
- **`parseImproveSettings`** (`src/improve/settings.ts:38`) reads the
  `improve` section of `orchestration/orchestrator.json` with absent,
  malformed and wrongly typed all parsing to the defaults.
  `minimumPerCell` joins `ImproveSettings` there, default 3
  (criterion 10). P5-N117, child 6, in flight as T1079, adds
  `reviewParent` to the same file: a textual overlap for whoever
  lands second, not a dependency.
- **The measures page** (`src/view/measuresPage.ts:44`) renders seven
  rows of one value per window and a list of sources, and shows no
  `detail` at all; `cell` (35) is the dash-with-`title`-reason idiom a
  thin cell reuses. Criterion 12's panel is therefore new: refinement
  4.
- **The owner's write paths from the view** are the node-action POST
  (`src/view/routes.ts:2248`), which sets a `WriteEventKind`
  (`src/model/store.ts:94`, a closed union of four), and the notice
  routes, which share `handleNotice` (`routes.ts:2414`) and set none.
  The rating control takes the node action's shape for the write and
  the notice's for the `kind`, answering on the page (P5-N087).
  `attentionForm` (`src/view/nodePanel.ts:1105`) is the nearest
  control by form, but appends a journal line, not a state field.
- **`updateNode`** (`src/model/mutations.ts:150`) is where a field's
  write gate lives; its refusal at 273 is the idiom a stage or author
  gate copies, naming what stands and that nothing was committed.

In this repository at `7b0bc2c` on `main`, by `node -e` over
`orchestration/state.json`:

- Of **553** nodes, **1** carries `added` — P2-N265, added
  2026-12-08T02:03:12Z — and of the **485** done, **none** does. The
  plan's other figures stand: 24 nodes carry criteria, 0 carry an
  acceptance check.
- **224 of the 485 done nodes are check nodes**, 46 per cent; 229
  check nodes exist in all. This is refinement 3's measured reason.
- **No node carries `questions`**: this close writes the first.
- `docs/process/state-model.md`'s field-rules list carries no rule for
  `added`, `criteria`, `questions` or `tools`, and none for a
  decision's `opened`. `questions` belongs to P6-N053 and `tools` to
  P6-N007's pages child, which name that list in their own documents;
  **`criteria` belongs to no node**. This is refinement 6.
- The fence registry holds `orchestrator-repo` over this repository
  and the derived `p5-n101-pages` that P5-N119 carries, and **none**
  over the service repository.

## Six refinements to the plan

1. **Neither figure counts as the node's scope.** `complexity` and
   `value` stay out of `scopeOf`, as `budget` and `mergeRule` do. The
   reason is criterion 5's own stage rule: the owner rates a node
   while it is `verifying`, which is exactly when a verify task stands
   open on it, and a changed scope at that task's close gates the node
   and sends the reviewer away over a figure the reviewer does not
   judge. Criterion 17 carries it.
2. **The measure's `detail` is extended, not replaced.** The plan says
   `leadTime` "gains a `detail`"; it has one. Its two keys stay —
   `count`, the nodes the median was taken over, and
   `excludedForNoAddedField` — and the new keys join them:
   `byComplexity`, `byValue`, `coverage`, `minimumPerCell` and
   `excludedCheckNodes`. A cell is `{ median, count }`, or
   `{ median: null, count, reason }` where the count is below
   `minimumPerCell`, mirroring the null-with-a-reason the figure
   itself answers (RU-019).
3. **The cells count work nodes only.** A check node has no plan or
   specify step, so it can carry no complexity, and its lead time is a
   review's turnaround rather than a piece of work's. Counted in the
   cells, the 224 done check nodes would put nearly half the
   population in the unrated row and read a parent's inherited value
   against a verification. So both tables count `kind: "work"`, and
   the answer names `excludedCheckNodes`, the check nodes done in the
   window that carried an `added` field. The headline
   `leadTime.value` is **unchanged** — it is P5-N114's delivered
   figure, and changing it is the ask below.
4. **The page's panel is new, and reads one window.** The measures
   page shows no detail today. The lead-time panel is a new block
   below the table, reading the **nearest window**, the last 7 days,
   and naming the window it read. Five windows times two tables times
   six rows would be sixty cells of mostly nulls; the trend stays the
   row the table already carries.
5. **The level meanings live in one table, cited from the page.**
   Criterion 3 fixes the direction: the scale is defined in
   docs/process/state-model.md, and the service and the view cite it.
   The service holds the bound, 1 to 5, and one table per scale that
   the view's picker reads for its labels; each table's doc comment
   names the page, the section and the commit it was copied from — the
   provenance line RU-015 fixes for text this project cannot generate
   across a repository boundary. Nothing checks the two copies against
   each other automatically: the gap is named here, and child 3's
   review is where the two are read side by side.
6. **Criterion 15 takes `criteria` too.** Of the four node fields with
   no rule on the page, `questions` is P6-N053's and `tools` is
   P6-N007's pages child's, each named in their own documents;
   `criteria` is nobody's. Child 3 writes `criteria` in the same act
   as `complexity`, `value`, `added` and the decision's `opened`, and
   leaves the other two to their nodes.

## The fence, and why nothing carries an acceptance check

Children 1 and 2 write to the service repository, over which the
registry holds no root fence. A root fence is the owner's (the
planner's page, Fences), and **D609 on P5-N096 already asks for one**:
this document opens no second ask. Both enter with no fence, which
`fenceRequired: false` admits, and each gains one by `node_update`
before its execute task opens.

Child 3 is fenced by **`p5-n101-pages`**, the derived fence P5-N119
already carries — this repository's `docs/`, `.claude/` and
`plugin/agents/`, the inherited `exclude` keeping the three rendered
files out. It needs no new fence and no `fence_add`.

No child carries an acceptance check. For child 3 every oracle sits
inside `docs/`, so no path is provably disjoint from the fence
(state-model.md, The disjointness rule); for a child with no fence the
rule is vacuous and the check would protect nothing. Each
service-side child gains one in the same `node_update` as its fence.

This **replaces the plan's sentence** that this node gains a fence and
an acceptance check before its execute task opens: it has no execute
task. Its children carry both.

## The children, as they are to be entered

Three `node_add` calls under the break down task, each naming that
task. This **replaces the plan's two-slice table**: the plan's first
child is cut in two at the seam between recording a figure and reading
it, so each slice is usable alone — after the first the owner can rate
a node and see both figures on its panel, after the second the
correlation reads. Children 1 and 2 take P5-N121's own repository, the
service; **child 3 must pass
`repository: "majodali/project-orchestrator"`**. Each enters
`specified` with `nextStep: execute` and the criteria of this
document's last column, and each `after` names the identifiers the
earlier calls answered.

| # | Title | Repository | Waits for | Criteria |
|---|---|---|---|---|
| 1 | Complexity and delivered value recorded on a node | service | — | 1, 2, 3, 4, 5, 6, 7, 8, 13, 14, 17 |
| 2 | Lead time by complexity level and by value level | service | 1 | 9, 10, 11, 12 |
| 3 | The node record's field rules in the process pages | this repo | 1 | 15 |

Criterion 16 binds every child. Child 3 waits only on child 1, whose
fields it describes; it does not wait on child 2, which adds no field
(RU-018).

### The outcome of each child

1. A node can carry a complexity its planner estimated before the
   work and a delivered value only the owner writes, each with its
   basis, both read on the node's own panel beside its lead time.
2. `measures_read` answers lead time by complexity level and by value
   level, each cell with its count and a thin cell null with its
   reason, and the measures page shows both tables with their
   coverage.
3. Every field the node record carries has a rule on a process page,
   and each term the owner ratified has a vocabulary row.

### What each child adds to its criteria

- **1**: both fields are declared as `added` is and stay out of
  `scopeOf` (refinement 1); `complexity` is applied beside `criteria`
  at a `closed` `plan` or `specify` close; the stage gates and the
  author gate refuse in `updateNode`'s own idiom; the owner's control
  is a POST route of its own, writing as the node action does and
  setting no `kind`; and the inheritance walk — nearest ancestor by
  `parent` carrying a `value` — is one function, computed at read time
  and written nowhere, which child 2 reads too.
- **2**: the `detail` keys of refinement 2, the work-node filter and
  `excludedCheckNodes` of refinement 3, the one-window panel of
  refinement 4, and `minimumPerCell` parsed as `causeParent` is
  (`src/improve/settings.ts`), the pull request naming the value it
  ran with.
- **3**: the five lines of each scale, read against the service's own
  table at the commit that table names (refinement 5); a rule for
  `criteria` beside the node's new fields and the decision's `opened`
  (refinement 6); a vocabulary row for each of D664's four terms the
  owner ratifies, and none for one struck.

## The questions the higher review reads this node against

Delivered at this close as the node's `questions`, this being an
interior node whose check node has criteria to read nowhere else
(P6-N009).

1. Can the owner rate a node's delivered value in one action on the
   node's panel, and does the page show the figure it recorded?
2. Is a node's complexity entered by its planner before the work,
   refused once the node leaves `specified`, and derived by nothing?
3. Does `measures_read` answer lead time by complexity level and by
   value level, each cell with its count, the unrated in their own
   cell, and a cell below the minimum null with its reason?
4. Does the answer say how thin it is: how many nodes done carry a
   complexity and by which basis, and how many a value of their own,
   an inherited one or none?
5. Can a reader see the correlation without opening the state file,
   from the measures page's two tables and a node's own two figures
   beside its lead time?
6. Does every field the node record carries have a rule on a process
   page, and does each term the owner ratified have a vocabulary row?

## Criteria

**The plan's sixteen are the children's**, split by the table above and
amended only where this document says. Nine stand as the plan writes
them — 1, 4, 5, 8, 10, 11, 13, 14 and 16. Seven are amended and one is
added; the eight read, in full:

2. The node record may carry an optional `value` of the same four
   fields, `by` being the literal `owner`, whose write stands under no
   task; absent until first written, and a state file without it
   validates.
3. The two scales are the five levels of the plan's parts 2 and 3,
   carried into docs/process/state-model.md and cited by the service
   and the view rather than restated; the one table of level meanings
   the view's picker reads names the page, the section and the commit
   it was copied from; a level outside 1 to 5 is refused, naming the
   scale and that page.
6. One control on the node detail panel sets `value` in one action,
   the level picked from the five, the answer shown on the page
   (P5-N087), writing through the view's node action and setting no
   `state-written` `kind` (P5-N101's specification, refinement 4); it
   is offered only while the node is `verifying` or `done`.
7. A node with no `value` of its own reads the nearest ancestor that
   has one; the answer marks that figure `inherited` and names the
   ancestor, and a node with no rated ancestor is counted unrated. The
   inherited figure is computed at read time and stored nowhere.
9. `measures_read`'s `leadTime` keeps its value and its two `detail`
   keys and answers beside them the median lead time by complexity
   level and by value level, over the window's **work** nodes, each
   cell with its count and the unrated in a cell of their own; a cell
   with fewer nodes than `improve.minimumPerCell` answers null with
   its reason (RU-019); and `excludedCheckNodes` names how many check
   nodes the window's figure held.
12. The measures page shows lead time against each of the two for the
    nearest window, naming the window it read, one row per level with
    the median and the count and a row for the unrated, a thin cell a
    dash carrying its reason, with criterion 11's coverage counts
    beside them.
15. docs/process/state-model.md gains field rules for `complexity`
    and `value`, for `added` and `opened`, which P5-N114 added and no
    page carries, and for `criteria`, which belongs to no other node;
    `questions` and `tools` are left to P6-N053 and P6-N007's pages
    child. docs/vocabulary.md gains a row for each term the owner
    ratifies, and `node plugin/scripts/sync_agents.ts --check` passes
    where a role page changed.
17. Neither `complexity` nor `value` is part of the node's scope
    (`scopeOf`), as `budget` and `mergeRule` are not, so the owner
    rating a node at `verifying` closes no open verify task as a
    changed scope; a test shows it.

## Not this node's work

Unchanged from the plan: an observed complexity, a correlation
coefficient or a chart, rating what the service cannot see, and
filling either figure for work already done. Two more: **changing lead
time's own figure**, which the ask below decides and which stands as
P5-N114 delivered it until then; and **a rule for `questions` or
`tools`** on the state model's page, both belonging to nodes that name
that list already.

## Asks

One, parked: it stops no step and may not leave this node finished
unanswered. The plan's four parked decisions stand as they are.

1. **Whether lead time's own figure excludes check nodes.** 224 of the
   485 done nodes are verifications and `leadTime` counts them, while
   the cells by level count work nodes only, so the page's median and
   its cells read different populations. Options: leave the figure as
   D605 defined it, the answer naming the check nodes it held; exclude
   them there too, child 2 changing P5-N114's measure; answer both.
   Default: leave the figure, the cells naming what they left out.

## Terms introduced

No terms introduced. The plan's four — complexity level, delivered
value, basis, inherited value — are D664's to ratify or strike, and
child 3 gives a vocabulary row to each one ratified.
