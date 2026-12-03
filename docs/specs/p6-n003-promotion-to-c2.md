# Specification of P6-N003, This project promoted to C2

Status: specified (T568, 2026-12-03). Child of
[Adoption by Allegro](../plans/p6-n001-adoption-by-allegro.md),
P6-N001, slot G2, by D403. Reader: the session that executes this
node, the reviewer of its check node, and the owner at the
ratification. Written by the specify step, T568, from
[the plan](../plans/p6-n003-promotion-to-c2.md) (T560), the owner's
answers to its two asks (D415, D416), and this repository at
`a0a9a0e`.

The plan fixes the outcome, the obligation inventory and the twenty
criteria, and this document reopens none of them. It adds the five
things the execute step needs and nowhere has: the literal text the
settled asks put in `docs/classification.md`, the shape of the
record, the K-007 remediation list, the re-read of the declared
fields, and the order of work — two execute tasks, because criterion
19 cannot be met before the owner answers. *Record* is used in the
ordinary sense the plan gives it.

## The criteria

The plan's twenty criteria stand unchanged as this node's acceptance
criteria, and this document does not restate them. Each section below
names the criteria it carries: criteria 1, 2, 8 and 13 in *The
amended declaration*, the rest in the thirteen sections of *The
record*, with *K-005*, *K-006*, *K-007* and *K-008 and W-004* fixing
the method four of those sections follow.

## What the owner's answers fix

Both asks are answered and both took the plan's default: D415 settles
K-004 as a declared deviation, the state file being the register and
the node's plan document the design note; D416 settles Article 9's
human PR review as a declared reading, the reviewer's verify
following the traceability links of each changed document against the
branch's rendered tree. Edits 3 and 4 below are their text.

## The amended declaration

Four edits to `docs/classification.md`, and no others. The execute
step writes them as given, filling `<date>` with the date the
promotion lands and `<D-id>` with the identifier of the decision
carrying the owner's ratification (criterion 19).

1. **The C-tier line.** `- **C-tier**: C1` becomes
   `- **C-tier**: C2`. The pinned version line is not touched: it
   reads 1.6.0 (criterion 2).
2. **The promotion's record** replaces the three-line sentence
   beginning "The owner intends Promotion to C2+" (criterion 1):

   > Promoted to C2 on `<date>` by node P6-N003, the moment this
   > project began orchestrating C2+ work (RU-007); the owner
   > ratified this declaration in decision `<D-id>`. The obligations
   > methodology v1.6.0 attaches to C2 were read in
   > majodali/methodology at tag `v1.6.0`, commit `3e34829`, and
   > their disposition is in [the promotion
   > record](plans/p6-n003-promotion-to-c2-record.md). The owner's
   > intent to promote was recorded 2026-08-24 (see the [founding
   > plan](plans/orchestrator-v1.md)).

   Should tag `v1.6.0` not resolve to `3e34829`, the execute step
   writes the commit it found and the record says so.
3. **The deviation register** gains a second entry, after K-003's
   (criterion 8):

   > - **K-004 (a Decision register of numbered entries, each with a
   >   status and a link to its design note)** — recorded `<date>` at
   >   the promotion to C2 (node P6-N003, decision D415). This
   >   project's decisions are the numbered entries of
   >   `orchestration/state.json`, D001 onward and RU-001 onward;
   >   [docs/plan.md](plan.md)'s "Decisions taken" is their reading,
   >   one line each with the node, the date and the choice; a
   >   decision's status is its own fields in the state file rather
   >   than a status word; and the design note holding the reasoning
   >   is the plan document of the node it sits on. Rationale: this is
   >   the shape the K-003 deviation above and RU-021 already take —
   >   the state file is the progress truth, the rendered documents
   >   its readings — and a third, hand-written register would
   >   duplicate it and drift. Ends if the service renders a register
   >   in K-004's form.
4. **A new section, `## Declared readings`**, after the deviation
   register and before `## Custom definitions` (criterion 13). A
   reading is not a deviation: the Constitution is not a rule of the
   corpus, so Article 4's precedence order offers no deviation entry
   against it, and what it bars is silent divergence.

   > - **Constitution Article 9, human PR review at C2+** — declared
   >   `<date>` at the promotion to C2 (node P6-N003, decision D416).
   >   The clause: "Human PR review at C2+ MUST include following
   >   traceability links from changed content (performed against the
   >   branch's rendered tree; source diffs do not resolve links).
   >   The agent review pass is expected to resolve and verify links
   >   mechanically." The reading: the clause governs the content of
   >   a human pull-request review where one happens, and the
   >   clause's own second sentence puts the mechanical resolution on
   >   the agent review pass. In this project's loop the reviewer
   >   follows the traceability links of each changed document
   >   against the branch's rendered tree, at the `verify` step on
   >   the node's check node; the service merges when that
   >   verification closes `closed`, and the owner reviews in the
   >   view rather than on the pull request
   >   ([how we work](process/how-we-work.md), The task loop).

## The record

`docs/plans/p6-n003-promotion-to-c2-record.md`, at most 300 lines,
opening with a Status line saying it is the record of a gate rather
than a plan document. Thirteen sections, in this order.

1. **What was read.** The methodology tag, the commit it resolved to,
   the date and this repository's commit; nothing assumed.
2. **The sweep** (criteria 4, 5). The command
   `grep -nE "^(### |Applies:)" docs/rules/*.md` over the pinned
   tree, its result, and the count of rules tagged for a C-tier range
   including C2 but not C1; the plan found six, and a different count
   is named and resolved. Then each rule the sweep returns that is
   not in play, with the excluding field — K-009 `[C3]`; Q-001
   `[type: template]`; M-001 to M-004 and W-009
   `[type: methodology-corpus]` — and that the `Q-004` header in
   `docs/rules/README.md` illustrates the header form and is not a
   rule of the corpus.
3. **The obligations** (criteria 3, 6). One row per obligation of the
   plan's *What v1.6.0 attaches to C2*: K-004, K-005, K-006, K-007,
   K-008 and W-004, then Article 9's semantic-audit trigger, Article
   9's human PR review and Article 4's declaration accuracy. Columns:
   obligation; what it demands; what was observed; where, as a path
   or a command; and its disposition — *met*, *met with a stated
   reading* or *declared as a deviation*. K-004's disposition is edit
   3's deviation; human PR review's is edit 4's reading.
4. **Not a source of obligations** (criterion 7), and the two
   SHOULDs (criterion 12). That `docs/practices.md` binds this
   project only through the rules, quoting its own line that says so:
   "Where a practice here and an extracted rule differ, the rule
   corpus is the norm; this document is its evidenced source
   material."
5. **The declared fields re-read** (criterion 14). One row per field,
   each omitted field's default included: C-tier, pinned version,
   S-level, type, target, the absent Workflow with its `deployed`
   false default, and Family. Columns: field; declared value; read
   from; confirmed or changed, a change naming its evidence.
6. **Plan documents and their Status lines** (criterion 11). The
   counts before and after, from
   `grep -ilE "^[*_ ]*status[*_ ]*:" docs/plans/*.md | wc -l` against
   `ls docs/plans/*.md | wc -l`, with the list below.
7. **The design-note map** (criterion 10). One row per designed area
   with a link to its note, and any area with none, with what is to
   be written for it.
8. **The companion registers** (criterion 9), as *K-005* fixes.
9. **K-003 unchanged** (criterion 15). That K-003 is tagged `[C1+]`,
   so the promotion neither creates nor retires its deviation, and
   that entry stands unchanged in substance.
10. **The Portfolio register row** (criterion 16). This project's row
    in majodali/methodology's `docs/registers/portfolio.md`, quoted
    at the pinned commit, named stale once the promotion lands, with
    the route that corrects it: the owner hand-carries it (RU-002) or
    a census pass refreshes it (M-001, M-002). No commit of this
    node's pull request touches majodali/methodology.
11. **The checks** (criterion 17). That `npm run check` passes at the
    pull request's head, with its output, and that the pull request
    changes none of `orchestration/state.json`, the journal,
    `docs/plan-register.md`, `docs/plan.md`, `docs/backlog.md`.
12. **The form audit** (criterion 18). What was run, over which
    commit, and its result whichever way it falls. `mtool` is not on
    this environment's path: `command -v mtool` answered nothing at
    `a0a9a0e`. The execute step tries `mtool`, then the install route
    majodali/methodology-tools documents, recording each command and
    what it returned; the attempts and their failures stand as the
    result (RU-019). A finding is fixed in the same pull request or
    named with where it is to be fixed.
13. **The ratification and the terms** (criteria 19, 20). The
    decision carrying the owner's ratification, by identifier, and
    either the row each term this node introduces gains in
    `docs/vocabulary.md` or the statement that there is none — this
    node introduces none.

## K-007: the files that gain a Status line

At `a0a9a0e`, 23 of the 38 files in `docs/plans/` carry a Status
line; of the 15 without, six are records and nine are plan
documents. The plan read 22 of 35 at `0d3c241` and called one of them
a deploy report: `docs/plans/p2-n080-deploy-report.md` is the plan
document of node P2-N080, so the count of plan documents without a
Status line is nine, not six, and the record states this correction
under criterion 4.

**The nine plan documents, with their nodes.** Each gains a Status
line: `p2-n071-break-down-and-repository.md` (P2-N071),
`p2-n080-deploy-report.md` (P2-N080), `p2-n081-bounded-answers.md`
(P2-N081), `p2-n113-fired-session-node.md` (P2-N113),
`p2-n116-preview-read-by-service.md` (P2-N116),
`p3-n016-w-001-determination.md` (P3-N016),
`p6-n001-adoption-by-allegro.md` (P6-N001),
`p6-n005-fence-on-a-node.md` (P6-N005),
`p6-n010-parked-decisions-and-runs.md` (P6-N010).

**The form.** The line leads the opening paragraph, as
`docs/plans/p6-n003-promotion-to-c2.md` already has it:
`Status: <status> (T<n>, <date>).` then the node's placement, then
the existing `Reader:` sentence. The status facts replace the same
facts where the paragraph already states them — the node's
identifier, its parent, and the task and date of its last planning
step — so the paragraph states them once. Six of the nine stand at
exactly 300 lines, the bound a hand-written document holds to
([how we work](../process/how-we-work.md), Documents); where the edit
would take a file past 300 lines, prose comes out of that opening
paragraph, never substance, and the record names the file with its
count before and after.

**The status value** is the node's stage as the state file gives it
when the execute step reads it, rendered in K-007's own status
vocabulary, read at `v1.6.0` in `docs/rules/knowledge.md`. Where a
stage has no counterpart, the record names it, the status written
and why.

**The six records** gain nothing: each already says in its own first
lines that it is the record of a gate or a run, K-007's transitions
do not fit them, and K-007's subject is plan documents. They are
`orchestrator-session-record.md`, `p2-n029-rework-cost-record.md`,
`p2-n033-trial-record.md`,
`p2-n046-service-fired-sessions-record.md`,
`p2-n063-verify-before-deploy-record.md` and
`p3-n016-determination-record.md`; the record lists them with the
line of each that says so.

**A file another task holds.** `p6-n005-fence-on-a-node.md` and
`p6-n010-parked-decisions-and-runs.md` were under open specify tasks
(T566, T567) when this was written, and a specify step writes a
Status line itself. The execute step re-reads all nine when it
starts: one that already carries a line needs nothing, and the record
names it with the task that added it.

## K-005, K-006 and the two SHOULDs

- **K-005** (criterion 9). The record names every companion register
  this project keeps — `docs/open-risks.md` is the Risk register —
  and states, for each of Radar and Hypothesis, whether the matching
  pressure is recorded anywhere outside `docs/archive/`, from a named
  search, and so whether K-005 asks for one. At `a0a9a0e` the only
  matches for either word outside the archive are
  `docs/proposals/registers-as-data-files.md` line 131, listing the
  methodology's register names, and
  `docs/specs/p3-n005-sequence-mode.md` lines 391 and 402, calling a
  table a starting hypothesis. This node creates neither register:
  where the record finds the pressure, the execute step puts the
  finding in its close as a second ask, default "record the finding
  and create no register now", naming the node that would create one.
- **K-006** (criterion 10). The areas to map are at least the plan
  and its one writer, the task loop, the state model, the plan
  register's rendering, the roles, enlistment, watches and the
  triager, and the outcome-and-edge form; the candidate notes are the
  four pages of `docs/process/` and `docs/outcome-and-edge-form.md`,
  with each node's plan document the design note of its own area
  under D415. The map is the deliverable, this list its starting
  point.
- **K-008 and W-004** (criterion 12). Both are SHOULDs. The record
  states whether this project follows each and, where it does not,
  the reason, with no deviation entry: a deviation overrides a rule
  and declining a SHOULD is within it, Article 4's bar on silent
  divergence being met by the statement.

## The order of work

Criterion 19 needs a closed decision carrying the owner's
ratification, so the node cannot close `closed` in one task.

1. **The first execute task** makes the four edits and writes the
   record, leaving `<date>` and `<D-id>` as the only gaps, opens the
   pull request, and closes `needs-judgment` with the ratification
   ask the plan names — "Ratify the amended declaration of
   `docs/classification.md` as it stands in this pull request?" —
   with its options and a default, plus the K-005 ask if the record
   found the pressure. The ratification is the owner's and no session
   may take it.
2. **The owner answers**, and the node offers `execute` again.
3. **The second execute task** commits to the same pull request: it
   fills the date and the decision's identifier in both documents,
   writes anything the owner's words changed, re-runs `npm run check`
   and the form audit, and closes `closed`. The service merges when
   the check node's verification closes `closed`.

## Asks

No asks. The plan's two are answered (D415, D416), and the
ratification is the execute step's ask at its close, by the plan's
design.

## Terms introduced

No terms introduced.

## References

[The plan](../plans/p6-n003-promotion-to-c2.md), whose References
list the methodology texts this document rests on too;
[the Classification](../classification.md);
[P6-N001's specification](p6-n001-adoption-by-allegro.md), The
children as field values, slot G2; and
[how we work](../process/how-we-work.md), The task loop and
Documents. Decisions: D403, D415, D416, RU-002, RU-007, RU-019, RU-021.
