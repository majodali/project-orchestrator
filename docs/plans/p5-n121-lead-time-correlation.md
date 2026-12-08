# Lead time read against a node's complexity and the value it delivered (P5-N121)

Status: broken down (T1090, 2026-12-08; planned T1077, specified
T1085). Eleventh child of P5-N101, continual improvement built into
the orchestrator. Reader: the sessions that execute this node's three
children, and each check node's reviewer. The work is in
`majodali/project-orchestrator-service` and in this repository, both in
this project's approved scope (RU-016), and needs no credential or
setting the owner alone holds, so the start waits on nobody (D204).

This node carries the second half of **D605**, answered 2026-12-07
after P5-N101's specification was written. Lead time itself — the days
from a node being added to it being done — is the seventh value
measure and landed with P5-N114 (done 2026-12-08). This node is the
**correlation**: where a node's complexity and the value it delivered
come from, how each is recorded when the project has no target domain
model to take it from, and how the view reads lead time against them.

The owner's words, on the node's note: "I agree with adding lead time,
but we also need a way to correlate lead time with complexity and
delivered value. Both of these depend on the target domain model, if
there is one, so these may need to wait, or be entered as estimates."

**Settled here**: both figures are estimates, entered by hand, on one
fixed five-level scale each; who may write each and when; what the
service may not infer; what the measure answers and what the view
shows; and how a project that later gains a target domain model fills
the same two fields. **The owner's** five parked decisions — the two
scales, who rates delivered value, the freeze on complexity, whether a
missing complexity is derived, the four terms — are all answered at
this document's default, D660 to D664 on 2026-12-08. One parked ask
stands, D670 from the specification: whether lead time's own figure
excludes check nodes. Parked means it stops no step and blocks only
this node's done move (runs.md).

## What was measured

Read in this repository at `48542e6` on `main`, 2026-12-08, by the
methods named; each figure repeatable.

- **Lead time has no value yet, anywhere.** `measures_read` at
  2026-12-08T02:12Z answers `leadTime.value` null in all five windows,
  each with its reason (RU-019): "N node(s) done in this window, none
  carrying an added field", N being 268, 103, 36, 41 and 6. The state
  file bears it out: of **553** nodes **1** carries `added`, and of the
  **481** done **none** does. `added` is written only by `node_add`, so
  the first readable lead time is a node added after P5-N114 landed.
- **There is no field a complexity could be derived from.** Of the 553
  nodes, **24** carry `criteria` and **0** carry an `acceptanceCheck`.
  The node's keys today are `added`, `after`, `criteria`, `docs`,
  `done`, `fence`, `hold`, `id`, `kind`, `mergeRule`, `nextStep`,
  `note`, `outcome`, `parent`, `repository`, `stage`, `start` and
  `title`. What remains — children, dependencies — says little about a
  leaf, which is where lead time is most readable, and a node's note is
  forbidden as a measure's source (P5-N101, criterion 11).
- **Nothing in the state file says what a node was worth.** No key
  above records it, and no journal event carries it.
- **The owner cannot rate every node.** 481 nodes are done and **268**
  of them were done in the last 7 days. This is the measured reason for
  part 3's inheritance.
- **No project has a target domain model.** Item 9 of P5-N001, the
  owner's words of 2026-11-30, records formal and target domain models
  as a long-term goal of line P3; P3-N001's note says of it "Nothing is
  built for it now."
- `orchestration/orchestrator.json` carries an `improve` section today
  holding `causeParent`, so part 4's setting joins one that exists.

## 1. Both figures are estimates, and the seam for a model

The owner's answer offers two routes, a target domain model or
estimates, and the measurement above closes the first. So **both
figures are entered by hand now**, each carrying a `basis` saying where
its level came from — `estimate` today, `model` when a project has one
to read. The field is written by nothing in this node's work; it exists
so that a project that gains a model fills the same two fields with no
schema change, the measure's answer saying which basis each figure had.

Neither figure waits. Lead time's own coverage starts from zero for the
same reason both of these do: the field is new. All three grow from the
moment P5-N141 lands, and part 4's measure reports the coverage.

## 2. Complexity: estimated by the planner, before the work

An optional `complexity` on the node record — `level` 1 to 5, `basis`,
`at`, and `by`, the task that set it — absent until first written, as
`added`, `highlights` and `improvements` are.

It is written at the `plan` or `specify` close, where a planner has
just read the node and costs it nothing, and by `node_update` under a
task. It is **frozen when the node leaves `specified`**: a write under
a task at `executing`, `verifying` or `done` is refused, naming the
stage. The reason is the correlation's honesty — a session whose own
lead time is being measured must not raise the complexity it is read
against after the fact. The owner's own write is not refused, the
`ownerInstruction` route standing as it does for every field.

The five levels, fixed so that two sessions and two projects agree:

| Level | What it means |
|---|---|
| 1 | One file or one setting, no design left to make. |
| 2 | One component, a design already settled, tests already shaped. |
| 3 | A design decision of its own, or two components changed together. |
| 4 | A design decision with alternatives to weigh, or a change across repositories. |
| 5 | A new mechanism, or a change whose shape is not known until work starts. |

A node whose planner entered none is **unrated**, counted as such and
read against nothing. The service derives no level (D663): the
measurement above says there is no field to derive one from.

## 3. Delivered value: the owner's, and inherited down

An optional `value` on the node record, the same four fields, written
**only by the owner** — one control on the node in the view, or
`node_update` with `ownerInstruction` — and only while the node is
`verifying` or `done`, a value before then not being one delivered. A
session's write under a task is refused, naming who may write it. The
service never infers it, as it never infers what it cannot see
(P5-N101, Not this node's work).

268 nodes were done in the last 7 days, so a rating per node would
spend the owner's attention, which the measures exist to protect. So a
node with no `value` of its own **reads the nearest ancestor that has
one**, marked `inherited` and naming that ancestor. The owner rates the
few nodes whose worth they know — the ones they accept, approve or open
— and every descendant has a value to be read against. A node with no
rated ancestor is unrated, counted as such.

The same five levels, by what the outcome was worth:

| Level | What it means |
|---|---|
| 1 | Nothing would be missed if it had not been done. |
| 2 | A small convenience, or a tidying the owner noticed. |
| 3 | Work the owner asked for, worth what it cost. |
| 4 | Work that removed a recurring cost or a standing risk. |
| 5 | Work that changed what the project can do. |

The control writes through the view's node action and sets no
`state-written` `kind`: the four kinds are work the orchestrator left
to the owner, and a rating only the owner can give is not that (the
specification's refinement 4, the same reason a notice sets none).

## 4. What the measure answers, and what the view shows

`measures_read`'s `leadTime` keeps its value, unit, direction and
source, and gains a `detail` carrying:

- the median lead time **by complexity level** and **by value level**,
  each cell with the count of nodes in it, and the unrated counted in a
  cell of their own;
- a cell with fewer nodes than `improve.minimumPerCell` answering null
  with its reason, never a median over one or two nodes (RU-019);
- the coverage: how many nodes done in the window carry a complexity
  and by which basis, and how many carry a value of their own, an
  inherited one, or none.

`improve.minimumPerCell` is a setting of
`orchestration/orchestrator.json`, read the way `measure`'s own are —
absent, malformed and wrongly typed all parse to the default, **3**
(the specification's refinement 6).

The measures page's lead-time panel shows the two tables, one row per
level with the median and the count and a row for the unrated, and the
coverage counts beside them, so a reader sees how thin the figure is
without reading the state file. The node detail panel shows the node's
own complexity with its basis, its value with its own-or-inherited
source and the ancestor it came from, and its lead time once done; the
owner's control sits there.

## How the work splits

**Three children**, entered by the break down step T1090 on
2026-12-08. The specification cut this plan's first slice in two at the
seam between recording a figure and reading it, so each slice is usable
alone; a child writes to one repository (the planner's page).

| Node | Title | Repository | After | Criteria |
|---|---|---|---|---|
| P5-N141 | Complexity and delivered value recorded on a node | service | — | 1–8, 13, 14, 17 |
| P5-N142 | Lead time by complexity level and by value level | service | P5-N141 | 9–12 |
| P5-N143 | Field rules for every field the node record carries | this repo | P5-N141 | 15 |

Criterion 16 binds all three, and the specification amends criteria 2,
3, 6, 7, 9, 12 and 15 and adds a seventeenth, which the children carry
at these numbers. P5-N143's title replaces the specification's "The
node record's field rules in the process pages", an article in front of
a project term (node-titles.md, rule 8); its work is more than this
node's own two fields, because **P5-N114 added
`added` to the node and `opened` to the decision and no page carries
either** and `criteria` belongs to no other node, while P5-N101's
criterion 17, which P5-N119 holds, names `improvements` and `flows`
only.

P5-N141 and P5-N142 enter with no fence, as their siblings in the
service repository do, each gaining one with an acceptance check before
its execute task opens; **D609 on P5-N096 already asks** for the root
fence over that repository. P5-N143 carries `p5-n101-pages`, the derived
fence P5-N119 holds, and no acceptance check: its oracles sit in `docs/`.

## Criteria

1. The node record may carry an optional `complexity` — `level`, an
   integer 1 to 5; `basis`, one of `estimate` and `model`; `at`; and
   `by`, the task that set it — absent until first written, and a state
   file without it validates.
2. The node record may carry an optional `value` of the same four
   fields, `by` being the owner, absent until first written, and a
   state file without it validates.
3. The two scales are the five levels of parts 2 and 3, carried into
   docs/process/state-model.md and cited by the service and the view
   rather than restated; a level outside 1 to 5 is refused, naming the
   scale.
4. `complexity` is written by `task_close` on a `plan` or `specify`
   step and by `node_update` under a task, and only while the node's
   stage is `identified`, `planned` or `specified`; a write under a
   task at any later stage is refused, naming the node's stage.
5. `value` is written only by the owner — the view's control, or
   `node_update` with `ownerInstruction` — and only while the node's
   stage is `verifying` or `done`; a session's write under a task is
   refused, naming who may write it, and no code path infers a level.
6. One control on the node detail panel sets `value` in one action, the
   level picked from the five, the answer shown on the page (P5-N087),
   writing through the view's node action and setting no
   `state-written` `kind` (the specification's refinement 4).
7. A node with no `value` of its own reads the nearest ancestor that
   has one; the answer marks that figure `inherited` and names the
   ancestor, and a node with no rated ancestor is counted unrated.
8. The service derives no complexity level: a node whose planner
   entered none is unrated, and no field written during or after a
   node's work is read as its complexity.
9. `measures_read`'s `leadTime` answers, beside its value, the median
   lead time by complexity level and by value level, each cell with its
   count and the unrated in a cell of their own; a cell with fewer
   nodes than `improve.minimumPerCell` answers null with its reason
   (RU-019).
10. `improve.minimumPerCell` is read as `measure`'s settings are —
    absent, malformed and wrongly typed all parse to the default, 3
    (the specification's refinement 6) — and the pull request names the
    value it ran with.
11. The answer names, per window, how many nodes done carry a
    complexity and by which basis, and how many carry a value of their
    own, an inherited one or none, whichever way the counts fall
    (RU-019).
12. The measures page shows lead time against each of the two, one row
    per level with the median and the count and a row for the unrated,
    with criterion 11's coverage counts beside them.
13. The node detail panel shows the node's own complexity with its
    basis, its value with its own-or-inherited source and the ancestor
    it came from, and its lead time once the node is done.
14. `basis: "model"` is written by nothing in this node's work, and the
    pull request says so: no project carries a target domain model
    (P5-N001 item 9, P3-N001's note, "Nothing is built for it now"),
    and the field exists so that one that gains a model fills the same
    field without a schema change.
15. docs/process/state-model.md gains field rules for `complexity` and
    `value` and for `added` and `opened`, which P5-N114 added and no
    page carries; docs/vocabulary.md gains a row for each term below
    the owner ratifies; `node plugin/scripts/sync_agents.ts --check`
    passes where a role page changed.
16. No pull request of this node edits a file the service owns, and
    `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass at each pull request's head in the repository it writes to
    (P5-N101, criterion 18).

## Not this node's work

**An observed complexity.** No session records how hard a node turned
out to be. Such a figure would be read from the work whose lead time it
explains — rework, task count, elapsed time — and the correlation would
restate itself.

**A correlation coefficient, or a chart.** The measure answers medians
by level with their counts. With coverage starting at zero a
coefficient would read as a finding where there is none; a chart is the
measures page's own work, not this node's.

**Rating what the service cannot see.** Unchanged from P5-N101: a
session's reading and the owner's searching are recorded by the actor,
never inferred. Delivered value joins them.

**Filling the figures for work already done.** 481 nodes are done
without `added`; none gains a complexity or a value after the fact.
Coverage starts now, and the measure says so.

## Terms introduced

Four, all ratified as written by D664 on 2026-12-08, and each given a
row in docs/vocabulary.md by P5-N143.

- **complexity level**: a node's place on the project's fixed
  five-level complexity scale, estimated before its work begins.
- **delivered value**: the owner's rating of what a node's outcome was
  worth, on a fixed five-level scale, recorded once the node is
  delivered and never inferred.
- **basis**: where a complexity or a delivered value came from — an
  estimate entered by hand, or a reading from the project's target
  domain model.
- **inherited value**: a delivered value a node reads from its nearest
  rated ancestor, having none of its own.
