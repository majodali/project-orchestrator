# The view redesigned for comprehension, attention, progress and reach (P5-N050)

Status: broken-down (T593, 2026-12-03). Child of P5-N001.
This plan settles the view's layout against the four outcomes the
owner named: comprehension; knowing what needs attention; a sense of
progress and velocity; and reaching detail in few steps. It measures
the present view on each, proposes one layout, shows it in three
pictures and states the criteria the built view is judged by. It does
not replace the target form specified on P5-N003
(docs/specs/p5-n003-view-target-form.md) — one page, the tree as the
organising form, the node panel, the calls and the path scheme all
stand — but is the second pass over it, after the owner read it in use
and called it "way too crowded, chaotic and difficult for the eye to
navigate".

## Outcome

The view's landing page fills one screen: one-line node rows with
status in colour, each parent showing its children's progress, the
project's progress and velocity, the owner's queue, and any node
reached in two actions.

## The present view, measured

**Method.** The installed service package
(`node_modules/project-orchestrator-service`, pinned at `cdd03fa`) ran
as the local view server with `VIEW_FIXTURE_DIR` set to this checkout,
so the view rendered this project's real plan; Chromium was driven at
1600 × 1000 and at 1280 × 800, signed in, and the landing page
measured from the DOM. 2026-12-03; 217 rows, 211 work nodes.

| What | At 1600 × 1000 | At 1280 × 800 |
| --- | --- | --- |
| Page height | 9,770 px, 9.77 screens | 11,264 px, 14.08 screens |
| Node rows fully on the first screen | 22 of 217 (10.1%) | 15 of 217 (6.9%) |
| Height above the first node row | 323 px | — |
| Text on the page | 38,733 characters | — |

Against each of the owner's four outcomes:

**(a) Comprehension.** A node row is 60 px at the median and carries,
besides its title: a status flag, the identifier, the stage word in
brackets, up to four "N … below" prose flags, and the whole outcome
sentence on a second line. 149 rows carry two text badges, 30 three,
one five; the mean is 1.83. The outcome sentences come to 23,482
characters over 212 rows. Above the tree: a header row of repository,
requested ref, 40-character commit and fetch time (38 px); a "Rendered
from orchestration/state.json …" paragraph (32 px); the heading; seven
counts of equal weight (21 px); four fold presets, a button and nine
legend pills (20 px).

**(b) Attention.** The counts line opens with "12 nodes waiting on you
· 5 open decisions" and the tree marks those nodes (P5-N019). But
three open decisions are printed in full inside the tree — 1,884
characters over 524 px — and the page carries 57 flags, 35 of them
"N … below" prose, in five colour combinations, so what needs the
owner competes with four other kinds of mark for the eye.

**(c) Progress and velocity.** "154 of 211 done" sits as the seventh
item of the counts line. There is no percentage anywhere on the page,
no figure per plan line, and no figure of any kind for velocity: the
words "per day", "per week", "last 7" and "velocity" do not occur, and
no element reads a `done` date or a task's `closed` timestamp. The
state file holds both. Today 8 nodes reached `done`, 18 did yesterday,
77 in the last 7 days; 62 tasks closed in the last 24 hours and 324 in
7 days; by line the plan stands at P1 14/14, P2 77/97, P3 12/21,
P4 30/35, P5 20/29, P6 1/15.

**(d) Reach.** A node's detail is already one click away once its row
is on screen: clicking a title opens the panel beside the tree, 707 px
tall, five sections, 527 characters for the node measured. The fault
is finding the row. There is no search box and no filter input on the
page — zero `input` elements, one button — so reaching a node not in
the first 10% of the page means scrolling up to nine screens, or
knowing the `?open=` link.

**(e) The node panel.** Five sections in the target form's order —
what this node needs from you; outcome and criteria; tasks;
dependencies; the note — all open at once. Nothing names how many
criteria are met, because no field records it; the pull-request check
state landed with P5-N036.

**(f) Where the height goes.** Of the 9,770 px: 323 px above the
tree, 524 px of printed decisions, the rest the tree, whose rows are
twice as tall as their titles need.

## The proposed layout

Three pictures, rendered over this project's real plan at the same
width. They are mock-ups, not the built view: each node's status in
them is an approximation of the view's `NodeClass`, as their caption
says.

- [The landing page](p5-n050/landing.png), nothing selected
- [A node selected](p5-n050/selected.png): P6-N005, its panel open
- [Search](p5-n050/search.png): "decision" typed, matches and their
  ancestor paths — each picture's page is beside it as `.html`

The page is three bands and never scrolls itself; the tree pane and
the panel scroll within it.

**Band 1, the project bar, one row of 40 px.** The project select
(P5-N048) at the left; then one chip per status that can need action —
needs you, blocked, running, ready — each with its count, filtering
the tree when clicked; at the right `main · f1c7000 · updated 3s ago`,
collapsed, opening to the repository, the full commit, the requested
ref and the fetch time.

**Band 2, the progress strip, about 90 px.** Left: "154 of 211 done,
73%", then one segmented bar per plan line with its own `done/total`,
so the owner sees that P2 is nearly finished and P6 has barely
started. Middle: "Finished — 8 today · 77 in 7 days · 62 tasks closed
in 24 h", over a chart of nodes done per day for 14 days. Right: the
highlights panel (P5-N052), its latest account in two lines.

**Band 3, the work area.** The tree left, the panel right, each
scrolling on its own.

**The tree row is one line of 22 px**: a status mark in the gutter,
the fold triangle, the title, a decision count when the node has open
decisions, the children's progress bar when it has children, and the
identifier in faint type at the right edge. The stage word goes; the
outcome sentence goes to the panel; the "N … below" prose flags go.

**Status is carried by colour and by glyph**, six in all, so a reader
who cannot separate the colours still reads the mark: needs you `■`
(orange-red), blocked `✕` (red), running `●` (blue), ready `○`
(green), waiting `–` (grey), done `✓` (pale green), each with its
status as its accessible name. "In progress" is not a mark: a parent
in progress is read from its children's bar. "Paused above" shows as
waiting; parked nodes sit behind a filter. A node finished in the last
24 hours keeps a green left edge, D222's quasi-status.

**A parent shows its children's progress on its own row**, what the
owner asked for: a segmented bar of its descendants by status, in the
same six colours in the same order every time, present whether the
parent is folded or open. The bar is what says whether a parent's
outcome is close.

**Above the tree**: a search box that filters as the owner types over
title, identifier and outcome, showing every match with its ancestor
path dimmed and the matched text marked; a "Next needing you →"
button; "Collapse all"; and the count shown of the total.

**The default fold**: every root open, and the path open to every node
that needs the owner. Over this plan that is 142 rows of 211.

**With nothing selected the panel is the owner's queue**: the open
decisions, the starts waiting on approval and the held nodes, each a
link that selects its node. This is what the counts line gestures at
today without being actionable.

**With a node selected the panel is that node**, six sections, the
first two open and the rest folded: what needs you (its decisions with
their default and P5-N051's three actions — answer, context, ask the
assistant); outcome and criteria, with the met count and the check
state; children, with their bar; tasks; dependencies; the note. The
order leaves room at the end for the items still to come.

## What is removed from the page

The "Rendered from orchestration/state.json at …" paragraph, the
40-character commit, the "Ref requested" and "Fetched" text, all into
the collapsed control; the nine-pill legend, into a `?`; the four fold
presets, replaced by search and "Collapse all"; the stage word and the
outcome sentence on every row; every decision's question and default
from inside the tree; the "N … below" flags, replaced by the
children's bar and the decision count.

## Where the four nodes added the same day sit

Each stands on its own and none waits for this one; the layout places
them. P5-N048, the project select, is the left of band 1. P5-N049,
node titles that read as the plan, is what makes a title-only row
legible — the redesign depends on it in substance, not in code.
P5-N051, an open decision in the node panel, is the panel's first
section, and its collapse of the tree's decision text to a count is
the change this plan measures at 1,884 characters. P5-N052, the
highlights panel, is the right of band 2.

## The children this plan proposes

Entered by T649, 2026-12-03, after the owner answered A1, in the
order below: P5-N063, P5-N064, P5-N065, P5-N066, P5-N067, P5-N068,
P5-N069. Each is work in majodali/project-orchestrator-service,
`src/view/`, a repository already in this project's approved scope
(RU-016), so none needs the owner's approval to start (D204).

1. **The page that fits one screen** — the thin slice, end to end:
   three bands, the header collapsed, the row cut to one line, the
   tree and the panel scrolling within a page that does not. Criteria
   1 to 6, 19.
2. **The status vocabulary** — six statuses, each a colour and a glyph
   with an accessible name. Criteria 7, 8.
3. **The children's progress on a parent row** — the segmented bar.
   Criteria 9, 10.
4. **The progress strip** — per-line figures, the percentage, the
   velocity figures, the 14-day chart. Criteria 11 to 13.
5. **Search and reach** — the search box and the two-action path to
   any node. Criteria 14, 15.
6. **The owner's queue in the empty panel** — criterion 16.
7. **The node panel reordered** — six sections, four folded, the met
   count and the check state. Criteria 17, 18.

## Criteria

Each is decided by a browser check in the service repository's
pull-request checks (P5-N031, P5-N039) or by a count, over this
project's plan at the same widths as the measurements above. A number
in brackets is what the present view measures, for comparison.

Criteria 1 to 5's built-view measurement, criterion 20's record: taken
2026-12-04, after the last child, P5-N075, closed, with all 25 browser
checks passing. Method: Chromium (Playwright), signed in at
`/view/sign-in`, driven headless at 1600 × 1000 and at 1280 × 800
against `tsx src/localServer.ts` from the service repository pinned at
`f34f28b` (f34f28bc4c2efb511dd35a0c3bbb349a6946f345, this repository's
`package.json` pin), with `VIEW_FIXTURE_DIR` a checkout of this
repository and `VIEW_FIXTURE_SHA` both pinned to commit `51a99e6`
(51a99e6573b172d62d782924a8f47cf6fff0a7f3) — the plan commit the
figures below are measured at, not the moving real plan T781 read
without naming a commit, which is why they did not reproduce (T782).
Rows fully on screen: `getBoundingClientRect()` over every `[data-node]`
row against `window.innerHeight`. Page text: `document.body.innerText`,
its length. A row's text elements: `[data-node-id]` and `.dcount`
counted per row; `.stage`, `.row-outcome` and `.flag` counted over the
whole page to confirm none remain. At `51a99e6` the state file holds
420 nodes, 253 work and 167 check; the tree renders 259 rows — the 253
work nodes plus 6 check nodes each carrying an open decision of its
own (P2-N187, P2-N212, P5-N061, P5-N084, P6-N035, P6-N036), against 217
rows (211 work nodes) at the measurement above.

1. At 1600 × 1000 the landing page does not scroll: the document's
   scroll height equals the viewport height. [9,770 px, 9.77 screens;
   built: no scroll, scrollHeight 1,000 px = innerHeight 1,000 px]
2. At 1600 × 1000, with the default fold, at least 32 node rows are
   fully inside the first screen. [22; built: 52 of 259]
3. At 1280 × 800 the page does not scroll and at least 24 node rows
   are fully inside the first screen. [15, and 14.08 screens; built:
   no scroll, scrollHeight 800 px = innerHeight 800 px; 29 of 259]
4. A node row holds, besides its title, at most two text elements:
   its identifier and, where it has open decisions, their count. No
   stage word, no outcome sentence, no "N … below" flag. [up to five
   badges, plus a 111-character outcome sentence on 212 rows; built:
   259 of 259 rows carry one text element, the identifier; 9 of 259
   also carry the decision-count badge, two; 0 carry a stage word, an
   outcome sentence or a flag]
5. The landing page's text is at most 12,000 characters. [38,733;
   built: 8,645]
6. No decision's question, default or answer form appears inside the
   tree. [3 blocks, 1,884 characters, 524 px]
7. Each of the six statuses is carried in the gutter by a mark whose
   computed colour and whose glyph both differ from the other five; a
   check asserts six distinct colours and six distinct glyphs.
8. Every gutter mark carries an accessible name equal to its status
   label; a check asserts it for one row of each of the six.
9. A node with children carries a segmented bar of its descendants by
   status; a check asserts each segment's width is proportional to the
   state file's count for that node's descendants in that status, for
   three parents of different shapes.
10. A folded parent with descendants carries that bar at its own row,
    with non-zero width; a check asserts it for a folded parent.
11. The first screen carries, without scrolling, the project's done
    count against its total, the percentage, and the same for every
    plan line. ["154 of 211 done", seventh of seven counts; no
    percentage, no per-line figure]
12. The first screen carries, without scrolling, the number of nodes
    that reached `done` today and in the last 7 days and the number of
    tasks closed in the last 24 hours, each computed from the state
    file's `done` dates and the tasks' `closed` timestamps. The
    criterion is met by the figures being shown and correct, whichever
    way they fall (RU-019). [none shown]
13. The first screen carries a chart of nodes done per day over the
    last 14 days. [none]
14. A search box filters the tree as the owner types, over title,
    identifier and outcome; a check types a term, asserts every match
    is shown with its ancestor path, and asserts no node is shown
    whose subtree holds no match. [no input element on the page]
15. Any node is reached from the landing page in two actions — type
    the term, click the row, which selects it, unfolds its path and
    opens its panel; a check counts the actions for a node five levels
    deep. [scroll up to 9.77 screens, or know the `?open=` link]
16. With nothing selected the panel lists every open decision, every
    start waiting on approval and every held node, each a link that
    selects its node; a check asserts the counts match the state file.
17. The panel's sections appear in the order: what needs you; outcome
    and criteria; children; tasks; dependencies; note — the last four
    folded shut; a check asserts the order and the folded state. [five
    sections, all open, a different order]
18. The panel's outcome-and-criteria section names how many criteria
    are met of how many where that record exists, and the node's
    pull-request check state; where it does not, it shows the one
    judgement from the check node's verify task, as
    docs/specs/p5-n003-view-target-form.md specifies. [no met count]
19. The bar above the page is one row of at most 40 px holding the
    project select, the status chips and a collapsed
    `<ref> · <7-character sha> · updated <n>s ago` control; the
    repository, full commit, requested ref, fetch time and provenance
    sentence appear only when it is opened. [323 px above the first
    node row]
20. Every check this list names runs in the service repository's
    pull-request checks, and criteria 1 to 5's measurements on the
    built view are recorded in this document, beside the present
    view's numbers, when the last child closes.

## Risks

- Criteria 2 and 3 were set from the mock-up, which showed 35 rows at
  1600 × 1000 over a 142-row default fold. The built view may lose a
  row or two to real controls, so the targets sit below the
  measurement and criterion 20 records what it reaches.
- Status by colour fails a reader who cannot separate them; criteria
  7 and 8 answer it with a glyph and an accessible name on every mark.
- The children's bar reads `NodeClass`, nine classes against six
  marks. A2 settles the mapping; keeping all nine takes criteria 7 to
  10 to nine colours and a bar harder to read at 110 px.

## Terms introduced

- **The progress strip** — band 2: the per-line progress bars, the
  velocity figures and the 14-day chart together.
- **The children's bar** — the segmented bar on a node's own row whose
  segments are its descendants by status.
- **The owner's queue** — what the panel shows with no node selected:
  the open decisions, the starts waiting on approval, the held nodes.
- **The gutter mark** — the glyph at the left of a node row carrying
  its status in colour and in shape.
