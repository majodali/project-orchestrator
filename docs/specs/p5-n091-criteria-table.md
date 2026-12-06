# Specification of P5-N091, A node's criteria shown as a table

Reader: the session that executes P5-N091, and the reviewer of its
check node. Written by the specify step, T925, 2026-12-06, from [the
plan](../plans/p5-n091-criteria-table.md) (T922), the node's note,
D137, D532, RU-019, and P5-N003's [node
panel](p5-n003-view-target-form.md), *Which criteria are met, today
and later*. The view's code was read in
`majodali/project-orchestrator-service` at `a8bf880`, the deployed
commit; the plan's measurements were re-run independently over
`orchestration/state.json` at `3596ea1`, this document's base.

Work is in `majodali/project-orchestrator-service`, which this
project's approved scope already holds (RU-016, D204), so the start
waits on nobody. The node offers **execute** next.

The plan's prose stands except where this document replaces it, each
replacement named where made. Its twenty criteria are superseded by
the twenty below.

## What this document settles

The plan fixed the rule, the source and the table. Four things it
left open, each settled here against what the notes and the code
actually hold:

1. **A node with both a note list and a document.** The panel today
   prefers the document and never reads the note
   (`src/view/nodePanel.ts`, `criteriaSection`). The rule reads the
   note, so the two orders disagree. Settled in *Section 2, branch by
   branch*: the table wins, and the document's link line still shows
   after it. Two nodes are affected, P4-N059 and P2-N218.
2. **Whether the note's free text survives.** The plan's criterion 10
   read as removing it. It stays. 204 of 282 work nodes have a note
   with no criteria line, and for them that block is the only thing
   section 2 shows; removing it would lose what P5-N003 put there.
   This replaces the plan's criteria 9 and 10.
3. **Which existing assertions change.** None. The two tests at
   `test/viewNodePanel.test.ts:218` and `:225` keep their fixture
   nodes, and both answer no list, so both branches they assert are
   untouched. The plan's criterion 19 is kept as a guard, not as an
   expected cost.
4. **Which parts of the rule no live note exercises.** Four: the
   `**Criteria**` heading, the `N)` item, the continuation line and
   the blank line inside a list. They are specified by their tests
   alone (criterion 16).

## What the notes hold, measured at `3596ea1`

A script applying the rule below, written for this step and run
independently of T922's, answers T922's numbers again: of 282 work
nodes, **76 answer a list** — 66 in form A, 10 in form B — and 206
answer none. Of the 47 nodes neither `done` nor `parked`, 6 answer a
list.

The shapes, which the rule must fit and the tests must cover:

| What | Count |
|---|---|
| Form A notes, heading `Criteria` plain with a trailing `.` or `:` | 66 (61 `.`, 5 `:`) |
| Form A notes using `**Criteria**` | 0 |
| Form A items written `N.` | 390 |
| Form A items written `N)`, or indented | 0 |
| Form A lists with a blank line or a continuation line inside | 0 |
| Notes with more than one `Criteria` heading line | 0 |
| Form B paragraphs held on one line | 10 of 10 |
| Notes whose `Criteria` line points elsewhere | 2 (P6-N030, P6-N031) |
| List-answering nodes that also name a document | 2 (P4-N059, P2-N218) |
| Longest criterion | 560 characters (P2-N218) |
| Longest list | 15 items (P2-N073) |

Two things follow. The parser the live notes need is small: one
heading line, one item per line. And the rule's tolerant parts earn
their tests rather than their data — a note written tomorrow may use
them, and the rule should not reject it.

## The rule

One module, `src/view/criteria.ts`, holds the whole rule. It takes a
node and answers either a list — each entry the number **as written**
and the criterion's text — or no list with one of four reasons:
`no-criteria-line`, `points-elsewhere`, `numbering`, `over-20`.

**Form A.** A line whose whole content is `Criteria`, optionally
wrapped in `**`, with an optional trailing `.` or `:`. The items
follow: each begins a line with `N.` or `N)`, leading whitespace
allowed. A line that is neither blank nor a new item joins the item
above it with one space. A blank line ends the list, unless a further
item line follows it, blank lines between them included. Where a note
carries more than one heading line, the first that yields at least one
item is the list.

**Form B.** A line that begins `Criteria.` or `Criteria:`, optionally
wrapped in `**`, and continues `(1)` on that same line. The paragraph
runs from that line to the first blank line after it. The items are
the `(N)` markers in that paragraph, each running to the next marker
or the paragraph's end.

**When a list is answered.** Only when its numbers run 1 to n with no
gap and no repeat, and n is at most 20 — the ceiling the planner's
page already puts on a criteria list. Otherwise no list, with the
reason `numbering` or `over-20`.

**A pointer, not a list.** A `Criteria` line carrying text after it
that does not begin `(1)` answers no list, reason `points-elsewhere`.

Notes are not rewritten to fit the rule. The rule fits the notes.

## Section 2, branch by branch

`criteriaSection` in `src/view/nodePanel.ts` keeps its shape — the
outcome, then the criteria, then the pull-request block and the one
verify judgement. The criteria part becomes four branches:

| The node | What section 2 shows | `data-criteria-source` |
|---|---|---|
| A list is answered | the table; then the document's link line when it names one | `note` |
| No list, names a document | the document's link line, as today | `document` |
| No list, no document, has a note | the note as free text, as today | `note` |
| No list, no document, no note | "No criteria recorded.", as today | `none` |

`data-criteria-source` keeps exactly its three values, so today's
assertions stand. Where no list is answered, the markup carries
`data-criteria-reason` with the reason that applied — the fact the
next chunk's status needs, recorded rather than announced at the
owner.

The note stays in the panel's own folded note section
(`data-panel-note`, P5-N069) in every branch.

## The table

Two columns: the number as written, and the criterion's text. No
status column, no tick, no evidence column — those are the next
chunk, and `src/view/criteria.ts` is the only place that changes when
they come.

- `<div class="table-wrap"><table class="criteria">`, the convention
  the tasks table already uses (`src/view/html.ts`,
  `.table-wrap{max-width:100%;overflow-x:auto}`).
- The table carries `data-criteria-table`; each row carries
  `data-criterion` with its number as written.
- The number column does not wrap; the text column does, with
  `overflow-wrap:anywhere` so a 560-character criterion with no space
  in it still cannot push the page sideways.

## What this node does not build

A status per criterion. It needs a criterion to be data, which it is
not today; the question is **D582**, open and parked on this node:
*Do criteria become a field of the node record?* Parked, it stops no
step — this node's execute and verify go ahead unanswered — and holds
only the node's own done move. P5-N092 carries the status and waits on
this node and on that answer.

## The fence and the acceptance check

The node carries **no fence** and **no acceptance check**.

- No fence in the registry selects this work. `orchestrator-repo`,
  this project's one root fence (D429), includes `docs/`, `.claude/`,
  `plugin/`, `test/`, `package.json`, `package-lock.json`,
  `README.md` and `CLAUDE.md`; this work is in `src/view/` of another
  repository, which no derived fence can reach, since a derived fence
  admits only a subset of its parent's paths ([the state
  model](../process/state-model.md), *The admission rule*). A root
  fence is the owner's to approve, `fenceRequired` is false for this
  project, and P5-N091's siblings P5-N088, P5-N089 and P5-N090 carry
  none. Asking for one here would spend the owner's attention on a
  question this node does not need answered.
- **D532** settles the acceptance check: this project's nodes carry
  none yet, Allegro being the first user.

## Criteria

1. `src/view/criteria.ts` holds the whole rule and answers either a
   list — each entry the number as written and the text — or no list
   with one of the four reasons `no-criteria-line`,
   `points-elsewhere`, `numbering`, `over-20`. Nothing else in the
   view parses a criterion.
2. Form A is read as *The rule* states it, including the continuation
   line, the blank line a further item follows, and the first heading
   that yields an item winning.
3. Form B is read as *The rule* states it, the paragraph running to
   the first blank line after the heading's own line.
4. A list is answered only when the numbers run 1 to n with no gap or
   repeat and n is at most 20; otherwise no list, with the reason.
5. A `Criteria` line carrying text that does not begin `(1)` answers
   no list, reason `points-elsewhere`; P6-N030 and P6-N031 are the
   two such notes in the live state.
6. No node's note is edited by this pull request, no field is added
   to the state file, and its schema does not change.
7. Section 2 shows an answered list as a table inside
   `<div class="table-wrap">`, one row per criterion, two columns —
   the number as written and the text. No status, tick or evidence
   column.
8. The table carries `data-criteria-table` and each row
   `data-criterion` with its number as written.
9. `data-criteria-source` keeps exactly its three values `note`,
   `document` and `none`, assigned as *Section 2, branch by branch*
   sets them out.
10. Where a list is answered, section 2 does not also show the note as
    free text, and the folded note section still shows the whole note.
11. Where a list is answered and the node also names a plan or
    specification document, the document's link line still shows,
    after the table. P4-N059 and P2-N218 are the two such nodes.
12. Where no list is answered, section 2 keeps today's three branches
    unchanged, and the markup carries `data-criteria-reason` with the
    reason that applied.
13. The panel reads nothing but `orchestration/state.json` at the
    page's commit: no second file is read and no GitHub call is added.
14. `src/view/nodePage.ts` gains no criteria section; it carries none
    today.
15. The number column does not wrap, the text column does, and the
    panel of a node with a 560-character criterion reads at a phone's
    width with no horizontal scrolling of the page.
16. Tests cover form A; form B; a `**Criteria**` heading; `N)` items;
    a continuation line; a blank line inside a list with a further
    item after it; a pointer line; a gap in the numbering; a repeated
    number; 21 items; a note with no criteria line; a node with a
    document and a list; and a node with a document and no list.
17. No assertion in an existing test is removed or weakened; any
    expectation this change forces is named in the pull request
    (D451, RU-014 by analogy). The two assertions at
    `test/viewNodePanel.test.ts:218` and `:225` are expected to stand
    unchanged.
18. A browser check under `src/view/preview/` whose name ends in
    `Check.ts`, picked up by `npm run view:browser-checks`
    (`runBrowserChecks.ts`) and so by the `browser-checks` job with no
    change to `.github/workflows/checks.yml` (D131, P5-N031), shows
    the rows for
    P2-N073 (form A, 15 items) and P2-N048 (form B, 10 items) and the
    document line for P1-N001 — all three in the preview fixture at
    `f2c9d46`.
19. The pull request records, with the script that counted them, how
    many work nodes in the live state answer a list under each form,
    how many answer none under each reason, and the panel's bytes for
    one node that answers a list, before and after. Met by the numbers
    whichever way they fall (RU-019).
20. `npm test`, the typecheck, `npm run lint`, `npm run format` and
    `npm run view:browser-checks` pass on the pull request.
