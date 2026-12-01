# Determination on W-001 sequence mode (specification)

Reader: the session that executes P3-N016, the reviewer that verifies
it, and the owner, who carries anything it sends upstream. Node
P3-N016, child of P3-N005 (Sequence mode). Written by the `specify`
step, T373, 2026-12-01, from this repository at `1df19ff`. It assumes
[how we work](../process/how-we-work.md) and the node's
[plan](../plans/p3-n016-w-001-determination.md).

The plan carries the evidence base (E1 to E6), the seven candidate
specialisations, what the evidence does not show, and the delivery
form. This document carries the governing criteria list at the depth
the `execute` step needs, the four decisions answered on 2026-12-01,
and the two preconditions that list depends on. Nothing here changes
the node's title or outcome.

## The criteria that govern

D253 (2026-12-01) chose **A**: the criteria below govern P3-N016.
*Child D* of the
[specification of P3-N005](p3-n005-sequence-mode.md#child-d-the-determination-on-w-001-and-the-artifact-or-the-argument),
criteria D1 to D7, ratified at the gate of 2026-10-29, no longer
governs this node. Where each of its criteria went:

| Child D | Where it is now |
|---|---|
| D1, the determination cites its evidence | Criteria 2, 5 and 10, which name the evidence item by item instead of as three bodies. D1's third body, child C's run, is a removed node's record (P3-N015, D075 and D183), read as E3 |
| D2, every "no counterpart" row answered | Criterion 3, carried unchanged in substance |
| D3, the residue table | Criterion 7, carried unchanged in substance |
| D4, no residue means no W-008 proposal | Criterion 8. Its second half, "the *Asks* Backlog entry closes", is **not** carried: the Backlog it names is frozen at [docs/archive/backlog.md](../archive/backlog.md) and is not edited. Criterion 6 dispositions that entry in the determination instead |
| D5, how the asks clarification bears on W-001 | Criterion 9, carried unchanged in substance |
| D6, a proposal's quotes and provenance | Criterion 12, carried unchanged in substance |
| D7, RU-005 gates this child at `verifying` | Answered by D256: the reviewer verifies on the check node and the owner's gate is the carry, asked at close. Criterion 13 carries the carry |

## The decisions that bind this node

All four asks of the plan were answered on 2026-12-01. The `execute`
step reads them as settled, not as open questions; the plan's *Asks
for the owner* section is the record of how they were put.

| Decision | Answer | What it fixes in the work |
|---|---|---|
| D253 | A: the plan's criteria govern | The list below is the one the reviewer checks. *Child D* is history |
| D254 | A: the artifact is delivered ready to carry and queues behind P3-N012 | A proposal may be drafted now. It adds nothing in flight, because the node completes at the artifact (RU-003) and a draft may precede its carry (RU-001). Criterion 20 records the queue |
| D255 | A: the missing blind reading is a recorded limit | The determination argues from E1's agreement over past task results plus E4 to E6, and records the absence. Criterion 5 carries it. No reading of E3's three member results is added, and no node is added for one |
| D256 | A: the reviewer verifies, the owner's gate is the carry | The last task closes `closed`, not `needs-judgment`, and the carry is an ask at close |

## Verification criteria

Twenty items. Criteria 1 to 19 are the plan's list. Criterion 20 is
new, for D254. Criteria 6 and 11 are restated as noted below them.

1. The determination is one document at
   `docs/plans/p3-n016-determination-record.md`, at most 300 lines,
   whose first section answers in one sentence whether W-001's
   sequence mode needs specialising for orchestrated multi-agent
   projects.
2. Each of candidates 1 to 7 of the plan has a row giving the
   candidate, the evidence read and its disposition. No row is left
   open.
3. Every "no counterpart" row of child A's relation table is
   answered: row 3 (prose growth) and the restatement half of row 2,
   each with a proposed clarification or a stated reason none is
   needed (ratified criterion D2).
4. The determination states whether the present regime is W-001's
   sequence mode, its per-chunk-gate mode, or neither, and what
   follows for the answer (candidate 7).
5. The determination records what the evidence does not show, as the
   plan's section of that name lists it, and names the removal of
   P3-N015 (D075, D183) as the reason the ratified sequence was never
   blind-read (D255).
6. Each of the nine open entries of the archived Backlog that name
   this node is listed with its disposition: answered here, moot
   because `dispatch.md` is retired, or needing a node, which is an
   ask. The nine are named in *The nine archived entries* below.
7. A residue table checks the owner's 2026-09-17 asks clarification
   part by part against W-008 and the methodology's IR specification
   at the version read. The parts: only asks the reader can act on
   now; an open question answerable on the spot may be an ask; an
   open question waiting on other activity is not; an item the report
   says needs no answer yet is not; open questions go to *What
   changed*. Each row quotes the text that now carries the part, or
   states that none does. Only the residue is proposed (ratified
   criterion D3).
8. If no residue remains, no W-008 proposal is drafted and the
   determination says so, with the residue table as its evidence
   (ratified criterion D4).
9. The determination states how the asks clarification bears on
   W-001 — it removes a stop unless condition 3 catches it (T042) —
   and that a ratification ask stops every sequence whose chunk
   introduces a term (ratified criterion D5).
10. Measurement: the determination reports the agreement of E1 by its
    numbers — verdict rows agreed, rows where input existed, corpus
    size and cut-off commit — and names the method that produced
    them. It is met by those numbers whichever way they fall
    (RU-019).
11. If a proposal follows, it is written IR first, the IR is checked
    against the methodology's IR specification with no violation,
    both files sit in `docs/proposals/`, and the cover note lists the
    item (RU-022, W-009). *The IR check* below says what tool run
    satisfies this and what the session does when it cannot run.
12. Every methodology quotation carries a provenance line naming the
    version, the commit and the date it was taken, with the
    instruction to re-verify before carrying (RU-015, ratified
    criterion D6).
13. Nothing is written to majodali/methodology or
    majodali/methodology-tools; the carry is asked of the owner at
    close (RU-002), and the node completes at the artifact (RU-003).
14. If no proposal follows, the recorded argument stands alone: it
    names what a proposal would have said and why none is wanted. A
    restated likelihood does not meet this (parent criterion I8).
15. Every identifier the determination cites is named, not referred
    to by position.
16. Any term the determination or its proposal uses with a meaning
    neither the methodology vocabulary nor
    [docs/vocabulary.md](../vocabulary.md) defines is added there as a
    proposed row and asked at close (W-008).
17. No file the service owns is changed: `orchestration/state.json`,
    `orchestration/journal.jsonl`, `docs/plan-register.md`,
    `docs/plan.md`, `docs/backlog.md`.
18. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request.
19. No existing test is rewritten. A test changed beyond being added
    to is an ask (W-002).
20. If a proposal follows, the cover note records that it queues
    behind P3-N012's catalogue proposal and the 2026-11-17 batch, so
    one batch is in flight at a time (D254, D214).

## The nine archived entries

Criterion 6's nine entries, named by title rather than by line, so
criterion 15 holds of the determination that cites them. Every title
is quoted from [docs/archive/backlog.md](../archive/backlog.md) and
reproduces at `1df19ff` at the line given; the file is a frozen
record and is not edited.

| # | Entry title | Line | What it says it needs |
|---|---|---|---|
| A1 | "W-001's stop conditions do not name a `blocked` chunk" | 711 | Evidence for this determination (candidate 3) |
| A2 | "Meta-review signal 3, prose growth, has no counterpart" | 714 | Evidence for this node, criterion D2 (candidate 6, relation-table row 3) |
| A3 | "Meta-review signal 2's restatement half has no counterpart" | 719 | Evidence for this node, criterion D2 (candidate 6, relation-table row 2) |
| A4 | "No stop condition covers non-convergence across chunks" | 739 | Evidence for this node (candidate 6, the structural reading) |
| A5 | "Which text methodology commit `350f75f` holds" | 743 | For this node, which cites the later text — bears on the provenance of criterion 12 |
| A6 | "'All twelve staged decisions settled' against predicate 3's adoption wording" | 758 | Open as evidence for this node only; answered for new records by P3-N014 (T072) |
| A7 | "Predicate 3's failed-closed mark for an entry failing the record and the time" | 764 | Open as evidence for this node only; answered 2026-10-30 by P3-N014 (T072) with no text change |
| A8 | "Lift RU-023 from interim: let a task a gate-approved plan records as independent run alongside a ratified sequence once the predicates read the journal by member task" | 902 | Open, for this node. RU-023 is interim until the predicates read the journal by member task |
| A9 | "'Asks' in a report means only what the reader can act on now" | 1346 | The upstream half stays with this node; it is the residue table's subject (criterion 7) |

A6 and A7 are marked open as evidence for this node *only*: their
local halves are already answered, so a disposition of "answered
here" closes the upstream half and nothing more. A8 names a loop that
is retired, which makes "moot" the likely disposition; the
determination states which, and if it needs a node that is an ask
(criterion 6).

## The IR check

Criterion 11 asks that the proposal's IR pass a check. The tool that
performs it, `mtool ir check` (methodology-tools), is on no PATH in a
session of this repository: `command -v mtool` finds nothing at
`1df19ff`, and `npm view @majodali/methodology-tools` resolves no
package. Earlier tasks met the same condition — a role "ran it from a
sibling checkout" (archived Backlog, line 632) — and D069 on P4-N024
(2026-11-15) answered the general question by choosing "give the
session a way to install mtool". No page in this tree records that
way.

The criterion is therefore met in one of two ways, and the
determination says which it used:

- **Tool run.** `mtool ir check` over the two proposal files from a
  checkout of majodali/methodology-tools, with the tool's commit
  recorded beside the result. Nothing is written to that repository
  (criterion 13).
- **Checked by hand, recorded.** The IR is checked element by element
  against the methodology's IR specification at the pinned v1.6.0,
  with the result recorded as a table and the absence of the tool run
  named. The determination does not claim a clean tool run it did not
  make.

The choice between them is the owner's, and D069 is the reason it is
not settled here: the owner declined the two options that skipped the
tool and chose to give the session a way to install it. It is not put
as an ask of this step, because criterion 11 binds only if a proposal
follows, and criteria 8 and 14 let the determination conclude that
none does. The `execute` task therefore puts it in `asks` at its own
close, if and only if a proposal follows, naming which of the two
ways it used. Until then the default stands: the hand check with the
absence of the tool run recorded, because it is the one a session can
complete without a grant this tree does not record. No determination
claims a clean tool run it did not make (criterion 11).

## Preconditions for the execute step

1. The methodology is read at the pinned v1.6.0, tag commit
   `3e34829` (docs/classification.md), and every quotation re-verified
   against the commit it is taken from (criterion 12). The read is
   read-only; this session verified no write is needed.
2. The five vocabulary rows the plan relies on exist and are
   ratified — *stop predicate*, *fails closed*, *member of a
   sequence*, *relation table*, *residue table*, at
   [docs/vocabulary.md](../vocabulary.md) lines 50, 51, 53, 54 and
   55 — so criterion 16 bites only on a term beyond them.
3. The delivery-form precedent is `docs/proposals/`, which holds
   `README.md`, the three IR-paired proposals of the 2026-11-17 batch
   (`bounded-specification-depth`, `k-003-amendment-release`,
   `registers-as-data-files`) and `mtool-links-quoted-text.md`.
   Criterion 11's "the cover note" is that `README.md`.

## Leaf, and why this document exists

P3-N016 is a leaf: one deliverable, one evidence base, no
sub-behaviour that validates on its own. The plan says the `specify`
step should say the criteria are at depth and close. They are, and
this document adds no depth to the work. It exists because three
things in the list could not be left as they stood: the four asks are
answered and the plan still presents them as open; criterion 6 cited
nine entries by line while criterion 15 forbids citing by position;
and criterion 11 names a tool run no session of this repository can
make. No child node is added.

## Asks for the owner

No asks. The four this node had were answered on 2026-12-01 (D253 to
D256) and are recorded above. One question remains live but is not
asked yet: how criterion 11's IR check is satisfied, which *The IR
check* above defers to the `execute` task's close, where it bites
only if a proposal follows.

One finding for the owner's attention, not a question: D069 on
P4-N024 (2026-11-15) chose "give the session a way to install mtool",
and no page in this tree records that way. `mtool` is on no PATH at
`1df19ff`. The same condition met P4-N024 (T137) and is recorded in
the archived Backlog at line 632. It is not this node's to fix.

## Terms introduced

No terms introduced. A1 to A9 are this document's own enumeration of
nine archived Backlog entries, not terms; E1 to E6 and candidates 1
to 7 are the plan's.

## References

- [Plan of P3-N016](../plans/p3-n016-w-001-determination.md): the
  evidence, the candidates, the delivery form and the asks as put
- [Specification of P3-N005](p3-n005-sequence-mode.md): *Child D*,
  criteria D1 to D7, and parent criteria G6, I8 and P4
- [Archived Backlog](../archive/backlog.md): the nine entries A1 to A9
- [docs/vocabulary.md](../vocabulary.md); `docs/proposals/README.md`
- D253, D254, D255, D256 (this node, 2026-12-01); D069 (P4-N024),
  D075, D183, D213, D214; RU-002, RU-003, RU-005, RU-015, RU-016,
  RU-019, RU-022, RU-023; W-002, W-008, W-009
- Methodology at the pinned v1.6.0, commit `3e34829`
