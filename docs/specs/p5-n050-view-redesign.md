# The view's redesign, specified (P5-N050)

Node P5-N050, under P5-N001. Specified by T624, 2026-12-03. The node's
[plan](../plans/p5-n050-view-redesign.md) measures the present view
and proposes the three-band layout the owner approved as shown (D437).
This document takes that layout to the depth the work needs: D438's
nine-to-six status mapping, the contract in the page each browser
check asserts, what each figure on the strip is computed from, and the
seven children with their dependencies and criteria. Reader: the
sessions that work the children. It does not replace [the view's
target form](p5-n003-view-target-form.md) — one page, the tree as the
organising form, the panel beside it, the calls and the path scheme
all stand — and designs nothing in the service's store.

## The answers this is written to

| Answer | What it settles here |
|---|---|
| D437 | The layout as shown, with one correction: the row beside a decision's summary in the panel carries "Context" and "Ask the assistant" and no "Answer"; the answer buttons appear only after the context (P5-N051, criterion 2) |
| D438 | Six gutter marks, not nine: `in-progress` is read from the children's bar, `paused` shows as waiting, `parked` sits behind a filter |
| D439 | No child waits for P5-N048, P5-N051 or P5-N052: "each is independent, and the redesign takes whatever has merged" |
| P5-N050's note | Two sections go in the panel when their nodes merge — a Showcase section (P5-N056) and iterations in place of the flat Tasks list (P5-N057). Where a child touches how a title reads in a one-line row it may propose clearer titles for the owner to approve |
| D204, RU-016 | Every child's work is in `majodali/project-orchestrator-service`, `src/view/`, already in approved scope, so no child's start waits on the owner |

## What changed since the plan measured

The plan measured `orchestration/state.json` at 217 rows and 211 work
nodes; the same day at `f0d8212` it holds 228 rows and 222 work nodes,
and the section below gives every figure the strip shows at that
commit. Three consequences for the criteria.

- **The plan grows under them.** The plan's criterion 5 is a fixed
  12,000 characters; the titles and identifiers of the 133 rows
  visible at the default fold come to 6,434, so at a mean title of 41
  characters the budget is reached near 250 visible rows. C1.5 states
  it twice: the absolute budget, which a check can decide, and a
  per-row budget, which does not expire.
- **Two cannot be decided against the live plan.** No open decision
  and no parked node exists at `f0d8212`; the plan measured 5 open
  decisions, 3 of them printed inside the tree. So the plan's criterion
  6 and the parked filter would pass without exercising anything. Each
  names its fixture below.
- **The row counts stand.** C1.2 and C1.3 count rows, not fractions of
  the plan, so growth does not move them.

## What the children take as given

D439's rule is that the redesign takes whatever has merged. At
`f0d8212`:

| Node, stage | What it gives |
|---|---|
| P5-N048 `done`, a project select | Band 1's left-hand control, already built |
| P5-N031, P5-N039 `done`, the browser checks in CI | Every criterion marked *browser* runs in the pull-request checks, found by the `*Check.ts` rule in `src/view/preview/runBrowserChecks.ts` |
| P5-N051, P5-N052 `verifying`, a decision in the panel and a highlights panel | The panel's first section, with D437's correction, and band 2's right-hand two lines |
| P5-N056 `executing`, a node's showcase | Panel section 3 |
| P5-N057 `executing`, work shown as iterations | Replaces the flat Tasks section, panel section 4 |

A child whose given has not merged builds its own part and leaves the
other's place empty; it never waits and never builds the other's part.

## Nine classes, six marks

`NodeClass` in `src/model/check.ts` is
`gated | blocked | in-flight | in-progress | waiting | actionable | paused | done | parked`.
D438's mapping, stated once:

| `NodeClass` | Mark | Glyph | Accessible name |
|---|---|---|---|
| `gated` | needs you | `■` | "needs you" |
| `blocked` | blocked | `✕` | "blocked" |
| `in-flight` | running | `●` | "running" |
| `actionable` | ready | `○` | "ready" |
| `waiting`, `paused` | waiting | `–` | "waiting" |
| `done` | done | `✓` | "done" |
| `in-progress` | none | — | the row's children's bar carries it |
| `parked` | none | — | the row is not rendered unless the parked filter is on |

These six are the page's only status vocabulary: band 1's chips, the
gutter marks and every children's bar use the same six colours, and a
bar's segments always sit in this table's order. A node whose own task
closed within 24 hours keeps a green left edge beside its mark, D222's
quasi-status, which is not one of the six.

## The contract in the page

Existing attributes keep their names (`data-node`, `data-node-id`,
`data-node-link`, `data-select`, `data-unfold`, `data-count-*`,
`data-node-panel`); the row's `class="stage"`, `class="row-outcome"` and
`class="flag …"` go, with their `data-below-*`.

| Band | New attribute | What it holds |
|---|---|---|
| 1, 40 px | `data-band="project"` | the project select; one chip per status that can need action — needs you, blocked, running, ready — each `data-chip="<status>"` with its count, filtering the tree when clicked; at the right a control `data-provenance` reading `<ref> · <7-character sha> · updated <n>s ago`, holding the repository, the full commit, the requested ref, the fetch time and the provenance sentence only when opened |
| 2, ~90 px | `data-band="progress"` | left `data-progress-total` and one `data-line-progress="<line>"` per plan line; middle `data-velocity` and `data-velocity-chart`; right the highlights panel (P5-N052) |
| 3 | `data-band="work"` | the tree `[data-tree]` left, the panel `[data-node-panel]` right, each its own scroll container |
| a tree row | `data-node` | `data-mark="<status>"` in the gutter, the fold triangle, the title, `data-decisions-of` when the node has open decisions (a count, never the question), `data-bar` when the node has descendants, and the identifier |
| above the tree | `data-search` | the search box, a "Next needing you →" control (`data-next-attention`, which exists), "Collapse all", and the count shown of the total |

The page never scrolls: `document.documentElement.scrollHeight` equals
`window.innerHeight`, and band 3's two panes scroll within it.
`src/view/treePage.ts` renders bands 1 and 3, `src/view/nodePanel.ts`
the panel, `src/view/appScript.ts` the filtering, searching and
selecting. Band 2's figures are computed server-side from the state
the view already holds: no call is added to the six [the target
form](p5-n003-view-target-form.md) names.

## Where each figure comes from

| Figure | Computed from | At `f0d8212` |
|---|---|---|
| done against total, the percentage | work nodes whose `stage` is `done` | 158 of 222, 71% |
| per line | the same, grouped by the `P<n>` prefix of the identifier | P1 14/14 … P6 4/22 |
| nodes done today, and in 7 days | the `done` date on a work node | 12, 81 |
| tasks closed in 24 hours | a task's `closed` timestamp | 85 |
| the 14-day chart | work nodes' `done` dates bucketed by day | `1,1,2,3,3,1,1,7,4,7,2,31,18,12`, peak 31 |
| a band 1 chip | nodes in that status over the whole plan | needs you 15 |

Some nodes done before the service recorded dates carry no `done`
date; the velocity figures count only nodes with a date, and the strip
says so.

## The children's bar

A node's bar is its **descendants** by status, not its children: the
owner asked whether the parent's outcome is close, and a parent whose
one child is itself the parent of thirty says nothing. `countBelow` in
`src/view/treePage.ts` already sums a subtree. The bar is one row of
segments, the six colours in the table's order, each width
proportional to that status's count over the descendants; it renders
folded or open, so a folded parent still answers the question; its
accessible name is the counts in words. No descendants, no bar.

## Search, and reach in two actions

The box filters as the owner types, over a node's title, identifier
and outcome, case-insensitively. A node shows when it matches, when an
ancestor matches, or when a descendant matches — so every match is
reachable and no branch shows whose subtree holds no match. Ancestor
paths are dimmed and matched text marked. Clicking a matched row is
the second action: it selects the node, unfolds its path and opens its
panel.

## The panel

With nothing selected the panel is **the owner's queue**: every open
decision, every node whose start waits on approval and every held
node, each a link that selects its node. With a node selected it is
that node, in this order, the first two open, the rest folded shut:

1. what needs you — its decisions, each a summary with "Context" and
   "Ask the assistant" beside it and the answer buttons only after the
   context (D437's correction, P5-N051)
2. outcome and criteria — the met count where that record exists, the
   check node's one verify judgement where it does not, and the
   pull-request check state (P5-N036)
3. showcase — when P5-N056 has merged; absent until then
4. work — the node's tasks, as iterations with the latest first when
   P5-N057 has merged, as the flat list until then
5. dependencies
6. the note

Sections 3 and 4 are where the two nodes in flight land; the end of
the list stays free for the items the owner has said will follow.

## How a criterion is decided

A criterion marked *browser* is a `*Check.ts` script under
`src/view/preview/`, picked up by `runBrowserChecks.ts` with no change
to `.github/workflows/checks.yml`, serving the view from its own
in-memory fixture as every check there already does (D131, P5-N031). A
criterion marked *count* is a number recorded in the child's pull
request beside the present view's, which the plan's criteria list
holds and no criterion here repeats. Two fixtures are named:

- **the plan fixture** — `test/fixtures/state.<sha>.json`, the set
  `src/view/preview/fixtureSet.ts` assembles, refreshed by the first
  child to a commit of this repository carrying at least one open
  decision and at least one parked node, so C1.6 and the parked filter
  exercise something. That child records the commit and its row count.
- **a hand-built fixture** — a state built in the check itself, for a
  criterion needing a shape the real plan does not hold.

The plan's criterion 20 gathers every measurement into the plan
document when the last child closes.

## The children

Seven, each in `majodali/project-orchestrator-service`, entered
`specified` — criteria here — with `nextStep` `execute`. C1 is the
thin slice; the rest land into it. Only `after` holds a node (RU-018).

**C1, The page that fits one screen.** `after`: none. Outcome: the
landing page is three bands that do not scroll, its tree rows one line
each, its tree and panel scrolling within the page.
1. *browser* At 1600 × 1000 the landing page does not scroll:
   `document.documentElement.scrollHeight` equals
   `window.innerHeight`.
2. *browser* At 1600 × 1000, with the default fold, at least 32 node
   rows are fully inside the first screen.
3. *browser* At 1280 × 800 the page does not scroll and at least 24
   node rows are fully inside the first screen.
4. *browser* A node row holds, besides its title, at most two text
   elements: its identifier and, where the node has open decisions,
   their count. No stage word, no outcome sentence, no "N … below"
   flag.
5. *count* Over the plan fixture the landing page's text is at most
   12,000 characters, and no node row carries more than 60 characters
   of text besides its title.
6. *browser* No decision's question, default or answer form appears
   inside `[data-tree]`, on a fixture carrying at least one open
   decision.
7. *browser* Band 1 is one row of at most 40 px holding the project
   select, the status chips and the collapsed `data-provenance`
   control; the repository, full commit, requested ref, fetch time and
   provenance sentence appear only when it is opened.

**C2, The status vocabulary.** `after`: C1. Outcome: six statuses,
each one colour and one glyph with an accessible name, used by the
gutter, the chips and the bars alike.
1. *browser* Each of the six marks differs from the other five in both
   computed colour and glyph: the check asserts six distinct colours
   and six distinct glyphs.
2. *browser* Every gutter mark's accessible name equals its status
   label, asserted for one row of each of the six.
3. *browser* The nine `NodeClass` values map to the gutter as this
   document's table gives them — `in-progress` no mark, `paused`
   waiting, `parked` not rendered until the parked filter is on — on a
   hand-built fixture carrying all nine.

**C3, The children's progress on a parent row.** `after`: C1, C2 — it
uses C2's six colours in C2's order. Outcome: every parent row carries
a segmented bar of its descendants by status.
1. *browser* Each segment's width is proportional to the state's count
   of that node's descendants in that status, asserted for three
   parents of different shapes.
2. *browser* A folded parent with descendants carries the bar at its
   own row, with non-zero width.
3. *browser* The segments sit in the six statuses' fixed order, and
   the bar's accessible name gives the counts.

**C4, The progress strip.** `after`: C1. Outcome: the first screen
carries the project's progress by line and its velocity.
1. *browser* Without scrolling, the first screen carries the done
   count against the total, the percentage, and the same for every
   plan line.
2. *count* Without scrolling, the first screen carries nodes `done`
   today and in 7 days and tasks closed in 24 hours, each computed as
   this document's table says and correct against the fixture; met by
   the figures being shown and correct, whichever way they fall
   (RU-019).
3. *browser* The first screen carries a chart of nodes done per day
   over the last 14 days, and the strip says that nodes without a
   `done` date are not counted.

**C5, Search and reach.** `after`: C1. Outcome: any node is reached
from the landing page in two actions.
1. *browser* The box filters the tree as the owner types over title,
   identifier and outcome; the check types a term, asserts every match
   shows with its ancestor path, and asserts no row shows whose
   subtree holds no match.
2. *browser* Two actions reach a node five levels deep — type the
   term, click the row — and the click selects it, unfolds its path
   and opens its panel.
3. *browser* Clearing the box restores the fold state the owner had
   before typing.

**C6, The owner's queue in the empty panel.** `after`: C1. Outcome:
with nothing selected the panel is what the owner has to act on.
1. *browser* The panel lists every open decision, every start waiting
   on approval and every held node, each a link that selects its node;
   the counts match the fixture's.

**C7, The node panel reordered.** `after`: C1. Outcome: the panel
leads with what is actionable and folds the rest.
1. *browser* The sections appear in this document's order, sections 3
   to 6 folded shut, over whichever of P5-N056 and P5-N057 has merged.
2. *browser* The outcome-and-criteria section names how many criteria
   are met of how many where that record exists, the node's
   pull-request check state, and, where no met count exists, the check
   node's one verify judgement, as [the target
   form](p5-n003-view-target-form.md) specifies.

## Risks

The plan's risks stand. One is this document's own: C1 is a wide
slice, none of whose parts shows without the others. Too wide for one
pull request, C1.4 and C1.5 separate from C1.1 to C1.3 and C1.7.

## Terms introduced

Four come from the plan unchanged: **the progress strip**, **the
children's bar**, **the owner's queue**, **the gutter mark**. Two are
new:

- **The plan fixture** — the state file
  `src/view/preview/fixtureSet.ts` assembles for the browser checks,
  as distinct from one a check builds for itself.
- **The thin slice** — child C1, the child that touches every band, so
  the page is seen whole before the rest is built.
