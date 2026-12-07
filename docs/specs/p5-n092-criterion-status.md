# Specification of P5-N092, A status shown on each criterion

Reader: the session that breaks this node down, the sessions that
execute its children, and the reviewers of their check nodes. Written
by the specify step, T992, 2026-12-07, from [the
plan](../plans/p5-n092-criterion-status.md) (T985), the node's note,
**D582** and **D623**, and D131, D204, D429, D451, D532, RU-014,
RU-016, RU-019 and P5-N091's [specification](p5-n091-criteria-table.md).
The service's code was
read in `majodali/project-orchestrator-service` at `4550f08`, the
deployed commit; the measurements were re-run independently over
`orchestration/state.json` at `5d78fb9`, this document's base.

Work is in `majodali/project-orchestrator-service` for children A, B
and C, and in the coordinating repository for child D — both in this
project's approved scope (RU-016, D204), so no start waits on anybody.
The node offers **break down** next.

The plan's prose stands except where this document replaces it, each
replacement named where made; its nineteen criteria are superseded by
the node's six below. Five things it left open are settled here: how
77 nodes get the field when no pull request may touch the state file,
and where the parsing rule then lives (*The note migration*); what a
`closed` verify close owes a node with criteria, which its criterion
8 left silent (*The verdict*); which live nodes D623's backfill
covers and who does it, its "58 live nodes" being a measurement and
not a set (*The backfill*); and how a browser check sees the field
before the migration runs (*The status column*).

## What the live state holds, measured at `5d78fb9`

A script written for this step, importing the service's own
`criteriaOf` rather than restating the rule; quoted in the pull request.

| What | Count |
|---|---|
| Work nodes, and those answering a list from the note | 309, of which 77 (67 form A, 10 form B) |
| Criteria items in those lists | 468 |
| Longest criterion, list, number; lists repeating a number | 560 chars, 15 items, 2 chars; 0 |
| Work nodes neither `done` nor `parked`, and of those, answering a list | 61, of which 1 (P2-N252) |
| Of the 60 answering none, those naming a document | 51, of which 17 `broken-down` and 5 `identified` |
| Document references, and those to a shared document | 328, of 270 |

T985's numbers hold. Three have moved with the plan, and the children
are sized against these: 61 live work nodes, not 59; 51 naming a
document, not 58; 46 of those past `identified`.

## The field

`criteria`, new on a node, as the plan states it: absent, or 0 to 20
entries, each an `id` — the number as written, 1 to 8 characters
(longest today 2), unique within the node — and a `text` of 1 to 2000
characters (longest today 560, P2-N218). `.optional()` with no
default in `nodeSchema`, so no existing record migrates and a file
without the key validates, as `fence`, `acceptanceCheck`, `budget`
and `mergeRule` are. Written by `task_close` on a `plan` or `specify`
step, beside `docs`, `title`, `outcome`, `fence` and `next`, and by
`node_add` and `node_update` under an open task, and it joins
`scopeOf` (`src/model/loop.ts`).

Uniqueness is **invariant 19**, not a schema refinement: a schema
failure answers `subject: null` and a path (`zodFindings`), so it
cannot name the node, and criterion 5 asks that it does. The bound of
20 stays in the schema, whose path names the record. The service runs
the same check before every write, so a duplicate id is refused at
the tool. No status lives in the field.

## The note migration

One tool, under an open task, writing in **one commit** every node
the rule answers a list for. A pull request cannot do it:
`checks.yml`'s *Service-owned files untouched* step fails any that
changes `orchestration/state.json`. `criteria_from_notes`, a
maintenance tool beside `project_reset`, takes `task`, `session`,
`reason` and an optional `idempotencyKey`, and no criteria data: it
reads the notes itself. It writes `criteria` on each work node that
answers a list, has no `criteria` already and has no open task but
the caller's own; it edits no note and touches no other field. It
answers, and journals, the count written, the count already carrying
a field, and every skipped node with its reason; run twice, the
second writes nothing and says so.

It is general, not a one-off: any enlisted project runs it once. The
alternative, 77 `node_update` calls, is 77 commits and 77 renderings
of the plan for one mechanical act, and is not taken.
`src/view/criteria.ts` moves to `src/model/criteriaFromNote.ts` with
`test/criteria.test.ts`, rule and assertions unchanged.

## The verdict

`verdicts` on a task, beside `findings` and `acceptance`: 0 to 20
entries, each an `id` that is an id of the verified node's `criteria`,
a `verdict` of `met`, `not-met` or `not-assessed`, and an optional
`text` of at most 200 characters, the bound `findings` uses. Written
only by `task_close` on a `verify` step, as `findings` and
`acceptance` are, and refused on any other step naming the step. An
unknown or repeated id is refused, naming the id and the node.

On a node whose `criteria` is present and non-empty: `closed` carries
a verdict for every criterion, every one `met` — a close omitting one
is refused naming the missing ids, one carrying another verdict is
refused naming those criteria. `blocked` carrying no `not-met`
verdict is refused, naming the node; `blocked` or `needs-judgment`
carrying no verdicts at all sets `verdictsAbsent: true` and is
accepted, as `acceptanceAbsent` is (P6-N006, child A2, criterion 11):
the absence is noted, not missed. A node whose `criteria` is absent
or empty takes a verify close exactly as today. The whole-node
judgement (`verifyJudgementOf`) and the summary are unchanged.

## The status column

`criteriaTable` and `criterionRow` (`src/view/nodePanel.ts`) gain a
third column, from the verdicts of the **last** verify task on the
node's check child (`latestVerifyTask`, already read for the
judgement), matched to rows by `id`. A row with a verdict shows the
verdict's word, its `text` where it has one, and a link to the verify
task (`judgementTaskLink`), and carries
`data-criterion-verdict`; a row with none shows an empty cell; a
verdict whose id is no longer a criterion is not shown. The header
reads `#`, `Criterion`, `Status`.

`criteriaPart` keeps P5-N091's four branches with one added above
them: a node whose `criteria` is present and non-empty shows the
table from the field, `data-criteria-source="field"`, the document's
link line after it where it names one. A node with no field shows
what it shows today, and `data-criteria-source` gains exactly one
value, so today's assertions stand. The number column does not wrap;
the text and status columns do, with `overflow-wrap:anywhere`. A
browser check under `src/view/preview/` serves a state derived from
the preview fixture at `f2c9d46` by applying the migration's rule to
that fixture's own notes — what the migration will have written — so
it waits on no new fixture.

## The backfill from documents

**D623**, answered 2026-12-07: backfill the live nodes from their own
documents, skipping any node with an open task and naming those
skipped. The set is a rule, not the plan's count: *every work node
that is neither `done` nor `parked`, answers no list from its note,
names a plan or specification document, and is past `identified`.*

46 nodes at `5d78fb9`: 17 `broken-down`, 4 `planned`, 16 `specified`,
6 `executing`, 3 `verifying`. The 5 at `identified` are left out,
their criteria not being written yet. 270 of 328 document references
are to a document serving more than one node, so which list belongs
to which node is a judgement, 46 times — which is why this is a
planner's child and not a script. A node is skipped, not guessed at,
when its document carries no criteria list of its own — an interior
node whose document carries only its children's lists, most of the 17
— or when another session holds an open task on it. Child D names
every skipped node and why in one record under `docs/`: 46
identifiers do not fit in a close's sixty words.

## The four children

Entered by this node's break down step, T998, 2026-12-07; the `Node`
column carries the identifier each took. A, B and C take this node's
repository; D names the coordinating repository in its own `node_add`
call. Child C is entered `identified`: where a per-test result comes
from is **D624**, open and parked on this node, its default the
service reading a per-test report from the node's tool run at
P6-N007's `atVerify` point; nothing here pre-empts it. **The checks**
every child's pull request passes: `npm test`, the typecheck, `npm run
lint`, `npm run format`, and `npm run view:browser-checks` for A, B
and C; `npm run check` for D.

| Child | Node | Title | Outcome | Stage | `after` |
|---|---|---|---|---|---|
| A | P5-N126 | Criteria as a field of the node record | A node carries its criteria as data, the 77 lists now in notes are in the field, and the panel reads the field instead of parsing a note. | `specified` | — |
| B | P5-N127 | The reviewer's verdict on each criterion | A verify close records met, not met or not assessed on each criterion, and the table shows the last verification's verdict on each row. | `specified` | A |
| C | P5-N128 | A test's result on each criterion | A criterion may name the automated test that implements it, and the table shows that test's last result and when it ran. | `identified` | A, P6-N007 |
| D | P5-N129 | The live nodes' criteria read from their documents | Every live node past `identified` whose criteria sit in a document carries them in the field, or is named as skipped with the reason. | `specified` | A |

### Child A's criteria

1. `criteria` is a field of the node record as *The field* states it,
   `.optional()` with no default, so a file without the key validates
   and no existing record migrates.
2. A `plan` or `specify` close delivers it, and `node_add` and
   `node_update` write it; a write naming no open task is refused,
   and it is in `scopeOf`, so a change during another session's open
   task closes that task as a changed scope.
3. `plan-state check` gains invariant 19: a node whose criteria
   repeat an id is a violation naming the node; over 20 entries the
   schema refuses.
4. `criteria_from_notes` writes the field as *The note migration*
   states it: one commit, no note edited, a node under another
   session's task skipped and named, a second run writing none.
5. After it, 77 work nodes carry the field, holding 468 items, each
   id and text as the rule read them; recorded whichever way the
   numbers fall (RU-019).
6. Nothing in the view parses a criterion: the rule is
   `src/model/criteriaFromNote.ts`, called only by the migration, and
   the panel shows the field as the table,
   `data-criteria-source="field"`, the document line after it where
   the node names one; a node with no field shows what it shows
   today, with today's `data-criteria-reason`.
7. Tests cover the bounds (0, 20 and 21 entries, an 8-character id, a
   2000-character text, a repeated id), the planning close, the scope
   change, the migration's two runs, and the panel with a field, a
   document, a note and neither, no assertion removed or weakened
   (D451, RU-014).
8. The pull request records, with the script that counted them, the
   nodes carrying a field, the items and the nodes answering none;
   *The checks* pass; the three rendered documents are unchanged in
   form (invariant 9).

### Child B's criteria

1. `verdicts` is a field of a task as *The verdict* states it,
   written only by a verify close and refused on any other step,
   naming the step.
2. An id that is not a criterion of the verified node, or a repeated
   id, is refused naming the id and the node.
3. On a node with criteria, a `closed` close omitting a criterion, or
   carrying a verdict other than met, is refused naming the criteria;
   so is a `blocked` close carrying no not-met verdict.
4. A `blocked` or `needs-judgment` close carrying no verdicts sets
   `verdictsAbsent: true` and is accepted, and a node whose criteria
   are absent or empty takes every verify close exactly as today.
5. The table shows the status column as *The status column* states
   it, from the last verify task on the check child only; the
   whole-node judgement, the verify summary and
   `data-criteria-source`'s values are otherwise unchanged.
6. The panel of a node with twenty criteria, a 560-character
   criterion and a status on each reads at a phone's width with no
   horizontal scrolling of the page.
7. Tests cover each refusal, the accepted absence, a verdict for a
   removed criterion, and the column with met, not met, not assessed
   and nothing; a browser check under `src/view/preview/` picked up
   by `npm run view:browser-checks` shows the column (D131, P5-N031).
8. No assertion in an existing test is removed or weakened (D451),
   and *The checks* pass.

### Child D's criteria

1. Every node in the set *The backfill from documents* defines — 46
   at `5d78fb9`, recomputed by the session at its own base — either
   gains `criteria` by `node_update` under the task, or is named as
   skipped with its reason.
2. A node's entries are the criteria its own document states for it,
   the ids as that document numbers them, and no text is invented.
3. No node with another session's open task is written, each is named,
   and no node's note or document is edited.
4. One record under `docs/` names every node written, the document
   each list came from, and every skipped node with its reason, with
   the counts; *The checks* pass; the three rendered documents are
   untouched by the pull request.

## The fence and the acceptance check

This node carries **no fence** and **no acceptance check**, for the
reasons P5-N091's specification gives in full: `orchestrator-repo`,
this project's one root fence (D429), reaches no path in
`majodali/project-orchestrator-service`, a derived fence admits only
a subset of its parent's paths, a root fence is the owner's to
approve, and `fenceRequired` is false here; D532 settles the
acceptance check. Child D is the exception: its work is one record
under `docs/` of the coordinating repository, which
`orchestrator-repo` includes, so the break down step set
`fence: "orchestrator-repo"` on it — already in the registry, so not
the owner's.

## What this node does not build

No status in the three rendered documents: their form is unchanged,
so invariant 9 holds. No test runner and no checkout: the service
runs no project command (P6-N006, P6-N007), and child C reads a
report rather than making one. No change to the acceptance check or
the tool points, both node-level. No rewrite of any node's note, and
no criteria on the 5 live nodes at `identified`, whose own planning
close writes the field.

## Criteria

The node's own, superseding the plan's nineteen; the children's lists
above carry the detail.

1. A node carries its criteria as data, bounded and scoped as *The
   field* states, and nothing in the view parses a criterion.
2. The 77 note lists, 468 items, are in the field, written in one
   commit by a tool with no note edited; and every live work node
   past `identified` whose criteria sit in a document carries them in
   the field or is named as skipped, with the reason, under `docs/`.
3. A verify close records met, not met or not assessed on each
   criterion; one that owes a verdict and gives none, or contradicts
   its own status, is refused naming the criteria; a node with no
   field closes and shows exactly as today.
4. The criteria table shows a status column: the last verification's
   verdict on that row, linked to the verify task, and nothing where
   there is none. Where an entry names the automated test that
   implements it, the column shows that test's last result and the
   time of its run, from the source D624 names and no other.
5. `plan-state check` reports a node whose criteria repeat an id,
   naming the node.
6. The three rendered documents are unchanged in form, invariant 9
   holds over every child's pull request, each records the numbers it
   moved — nodes carrying a field, items, nodes answering none — with
   the script that counted them (RU-019), *The checks* pass, and no
   existing assertion is removed or weakened (D451, RU-014).
