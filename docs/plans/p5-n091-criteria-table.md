# A node's criteria shown as a table (P5-N091)

Status: planned (T922, 2026-12-06). Child of P5-N001, the view and
the owner's experience. Reader: the session that executes this node,
and the reviewer of its check node. Work in
`majodali/project-orchestrator-service`, which this project's approved
scope already holds (RU-016, D204), so the start waits on nobody.

The owner added the node on 2026-12-06, in these words: "Node criteria
should be written in a table for legibility. Ideally if they should
have a status which is displayed. This is most useful criteria that
are implemented as automated tests (and they are updated dynamically
with every test execution), or for nodes with a review cycle. Some of
this would be significant extra development, so should be prioritized
in separate chunks."

This node is the first chunk: the table, with no status. The status on
each criterion is the next node, and the question it needs answered is
the last section here.

## Outcome

The node panel shows a node's criteria as a table, one row per
criterion read from the node's note by one stated rule, and says where
the criteria are when the rule answers none.

## What the panel does today

`src/view/nodePanel.ts`, section 2 "Outcome and criteria", shows the
`outcome` field, then one of three things: a link to the node's plan
or specification document when it names one; the node's whole note as
free text, marked "From the note, read as free text and never ticked",
when it does not; or "No criteria recorded." No criterion is ever a
row of its own. P5-N003's specification
([the node panel](../specs/p5-n003-view-target-form.md), "Which
criteria are met, today and later") fixed that as the deliberate
interim, and said section 2 is the only part that changes when a
criterion becomes data.

The view reads one file, `orchestration/state.json`, at the page's
commit (`src/view/stateRead.ts`). The commit reader can read any file
at that SHA and caches by SHA and path (`src/view/commitRead.ts`), so
a document read is possible; it is not done today.

## Where criteria are written today

Measured over `orchestration/state.json` at `e97e852` with a script
that applies the rule below. Of 281 work nodes, 76 answer a criteria
list from the note — 66 in form A and 10 in form B — and 205 answer
none. Of the 46 work nodes that are neither `done` nor `parked`, 6
answer a list; of the 14 at `specified`, `executing` or `verifying`, 5
do. 158 work nodes name a plan or specification document, and 134 of
those share it with another node.

Those two numbers decide the chunk. A table read from the note covers
about a quarter of the plan's work nodes today and a third of the ones
being worked. A table read from the documents would cover more, but
134 of 158 document references are to a document that serves several
nodes, and such a document does not say which of its lists belongs to
this node: P5-N069's criteria are "the two items under C7" of
[the view redesign's specification](../specs/p5-n050-view-redesign.md),
which only its note says. A wrong row in a table that looks
authoritative is worse than no row, and comprehension faults are what
P5-N003 exists to remove. So this chunk reads the note and nothing
else, and says plainly where the criteria are when it reads nothing.

## The rule

One module, `src/view/criteria.ts`, holds the whole rule. It takes a
node and answers either a list — each entry the number as written and
the criterion's text — or no list with one of four reasons: no
criteria line; the criteria line points elsewhere; the numbering does
not run 1 to n; more than 20 items.

**Form A.** A line whose whole content is `Criteria`, optionally
wrapped in `**`, with an optional trailing `.` or `:`. The items
follow: each begins a line with `N.` or `N)`. A line that is neither
blank nor a new item joins the item above it with one space. The list
ends at the first blank line that no further item follows. This is the
form 66 nodes use, P5-N089 and P5-N090 among them.

**Form B.** A paragraph that begins `Criteria.` or `Criteria:` and
continues `(1)` on the same line. The items are the `(N)` markers in
that paragraph, each running to the next marker or the paragraph's
end. Ten nodes use it.

A list is answered only when its numbers run 1 to n with no gap and no
repeat, and n is at most 20 — the ceiling the planner's page already
puts on a criteria list. A heading line that carries text after it,
such as "Criteria: the specification's Criteria of child A", is a
pointer, not a list, and answers none.

Notes are not rewritten to fit the rule. The rule fits the notes.

## The table

Two columns: the number as written, and the criterion's text. No
status column, no tick, no evidence column — those are the next
chunk, and the module is the only place that changes when they come.

- The table carries `data-criteria-table`; each row carries
  `data-criterion` with its number. `data-criteria-source` keeps its
  present values, `note`, `document` and `none`, so today's
  assertions stand (`test/viewNodePanel.test.ts`).
- Where a list is answered, section 2 stops repeating the whole note
  as free text. The note stays in the panel's own note section, folded
  (P5-N069).
- Where none is answered, section 2 says in one line where the
  criteria are: the plan or specification document as a link, as
  today, or that the node records none. The reason is in the markup,
  not asserted as prose at the owner.
- The text is one cell and wraps. The longest criterion in the plan
  today is 560 characters, on P2-N218.

## Criteria

1. `src/view/criteria.ts` holds the whole rule and answers either a
   list — each entry the number as written and the text — or no list
   with one of the four reasons named above. Nothing else in the view
   parses a criterion.
2. Form A is read as this document states it, including the
   continuation line and the end of the list.
3. Form B is read as this document states it.
4. A list is answered only when the numbers run 1 to n with no gap or
   repeat and n is at most 20; otherwise no list, with the reason.
5. A criteria line that carries text after it answers no list.
6. No node's note is edited by this pull request.
7. The node panel's section 2 shows an answered list as a table, one
   row per criterion, the number as written and the text. No status,
   tick or evidence column.
8. The table carries `data-criteria-table` and each row
   `data-criterion` with its number; `data-criteria-source` keeps the
   values `note`, `document` and `none`.
9. Where a list is answered, section 2 no longer repeats the note as
   free text, and the note section still shows the note.
10. Where no list is answered, section 2 says in one line where the
    criteria are — the document as a link, or that none is recorded —
    and the markup names which reason applied.
11. The table reads nothing but `orchestration/state.json` at the
    page's commit: no second file is read and no GitHub call is added.
12. No field is added to the state file and its schema does not
    change.
13. The table reads on a phone's width with no horizontal scrolling of
    the page.
14. `src/view/nodePage.ts` gains no criteria section; it carries none
    today.
15. Tests cover form A, form B, a pointer line, a gap in the
    numbering, a list of more than 20 items, a continuation line, an
    item over 500 characters, a note with no criteria line, and a node
    with a document and no list.
16. A browser check under `src/view/preview/`, picked up by
    `runBrowserChecks.ts` with no change to
    `.github/workflows/checks.yml` (D131, P5-N031), shows the rows for
    a node whose note carries a list and the where-to-look line for a
    node whose criteria are in a document.
17. The pull request records, with the script that counted them, how
    many work nodes in the live state answer a list, under each form,
    and how many answer none under each reason. Met by the numbers
    whichever way they fall (RU-019).
18. The pull request records the panel's bytes for one node that
    answers a list, before and after. Met by the record whichever way
    it falls (RU-019).
19. No assertion in an existing test is removed or weakened; an
    expectation this change forces may be updated, each one named in
    the pull request (D451, RU-014 by analogy).
20. Tests, typecheck, lint, format and the browser checks pass on the
    pull request.

## What the next chunk needs from the owner

A status per criterion needs a criterion to be data, which it is not
today. The question, for the node that follows this one:

**Do criteria become a field of the node record?**

- **A. Yes, a `criteria` list on the node, written by the planner at
  `task_close`, with the 76 lists now in notes migrated.** The
  recommended default. It ends the parsing, covers every node, and is
  the only form a status, an evidence kind (P3-N027) or a test result
  can attach to. It changes the planner's contract and the state
  schema, so it is the owner's to approve.
- **B. No. The view parses the documents as well.** Cheaper now,
  wrong on the 134 shared document references, and gives a status
  nowhere to live.
- **C. Leave criteria as text and show no status.** The table stands
  and the owner's second sentence goes unbuilt.

The question is asked at this close as a parked decision
(docs/process/runs.md): it stops no step, so the table's execute and
verify go ahead unanswered, and it holds only this node's own done
move until the owner answers in the view. The status node is added
once it is answered.
