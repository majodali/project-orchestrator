# Determination on W-001 sequence mode (P3-N016)

Reader: the session that specifies or executes this node, and the
owner, who carries anything it sends upstream. Node P3-N016, child of
P3-N005 (Sequence mode), planned 2026-09-17 as that node's child D.
Written by the plan step, T349, 2026-12-01, from this repository at
`e300fbe`. It assumes [how we work](../process/how-we-work.md).

A new document, not a revision of the parent's plan: that plan
([p3-n005-sequence-mode.md](p3-n005-sequence-mode.md)) is 652 lines,
over the 300-line bound, and describes a retired loop. Ask 1 asks
whether the criteria here replace its ratified *Child D*.

## Outcome

A written determination says whether W-001's sequence mode needs
specialising for orchestrated multi-agent projects, either as an
Article 8 proposal in RU-015's delivery form or as a recorded argument
that it needs none.

Unchanged: the sentence D213 chose on 2026-11-30, from §1 of
[the re-plan of line P3](p3-n025-outcomes-and-dependencies.md). The
title is kept for the same reason.

## Why the node is answerable now

- Its three sibling children ran. Child A (P3-N013) made the four
  conditions decidable; child B (P3-N014) wrote them into the loop and
  the role contracts; child C (P3-N015) ran one ratified sequence.
- The loop they changed is retired
  ([dispatch.md](../archive/process/dispatch.md)). P3-N015 and its
  parked child P3-N020 were removed on 2026-11-28 (D075, D183).
- P2-N050 (the old orchestrator parts retired) is done, 2026-12-01, so
  the process pages the determination quotes have stopped changing.
  That is why D213 made the node wait on it.
- The determination therefore describes a working instance, as the
  parent's decision 3 required — but not the one the 2026-09-17 plan
  expected. It is the service's task loop, where the stops are code
  ([task-loop.md](../process/task-loop.md), *Stop conditions as code*)
  and the service fires a session for an offered step (P2-N046).

## The evidence that exists

| # | Source | What it shows |
|---|---|---|
| E1 | [Child A's record](../archive/findings/p3-n005-stop-predicates.md) | The four conditions as predicates, each naming the artifact and field it reads. Predicate text at draft 4, commit `fcf4894`; 53 corpus items at cut-off `d1c3659`; two blind readings agreed on all 212 verdict rows, 95 of 95 where input existed; predicates 1 and 4 closed after round 2, 2 and 3 after round 3; none escalated |
| E2 | The same record, *The relation table* | W-001's four conditions against the IR specification's four meta-review signals and its limit of ten rounds, at the pin and at `195eba9`. Rows 1, 4 and 5 confirmed; row 2's restatement half and row 3 have **no counterpart** |
| E3 | [Child C's plan and run record](p3-n015-sequence-demonstration.md), *Sequence ratified, 2026-11-04* and *Sequence stopped, 2026-11-08* | The owner alone ratified, once. M1, M2 and M3 (now P3-N022, P3-N023, P3-N024; tasks T105, T106, T107) landed consecutively with no gate between them. The sequence stopped at M3 on condition 4, on a genuine owner-addressed ask, and withheld M4's ratified dispatch |
| E4 | [task-loop.md](../process/task-loop.md), *Stop conditions as code* | Each of the four conditions now returns a session to the owner by making the next step unavailable: a refused write naming the violations, a changed-scope close, an open decision the claim refuses on, the decisions opened at close, a hold |
| E5 | [The fired-session trial record](p2-n033-trial-record.md) | Three nodes carried from an offered step to done by fired sessions. Criterion 14's "two at once" bar not met, recorded under RU-019. Firing costs no model tokens |
| E6 | `orchestration/state.json` at `e300fbe` | 202 nodes, 335 tasks and 233 decisions, 15 of them open, 27 standing, run under a regime with no ratified sequence at all |

## What the evidence does not show

Named so the determination reads each absence as a limit, not a
result.

- **No blind reading was applied to the run.** P3-N015's criteria C7
  and A5 planned two readings over the members' results, at two tiers,
  the second from a branch cut before the first's commit. P3-N015 was
  removed before they ran. E1's agreement figures are over past task
  results, not over the sequence.
- **One run is not a sample.** It landed three members and stopped on
  the first owner-addressed ask it met. Whether sequences save the
  owner's attention is measured nowhere
  (P3-N015's plan, *What the run does not show*).
- **The run met no check command, no additional repository and no
  immediate-class flag.** Predicates 1 and 2 were never exercised
  inside it.
- **Nothing has applied W-001's two modes to the present regime.** E4
  to E6 are not a sequence. Candidate 7 below is that gap.

## The question, stated so it can be answered

Does W-001, as released at v1.6.0, say enough for an orchestrated
multi-agent project to run its continuous mode the same way twice?

The determination answers it candidate by candidate, not in the
abstract. Each candidate below is a place where this project had to
decide something W-001 does not say, and recorded the decision. For
each, the determination says: the released text already carries it; or
it does not and a clarification is proposed; or it does not and none
is wanted, with the reason.

## The candidates, each already evidenced

| # | Candidate | Evidence |
|---|---|---|
| 1 | The asks-driven stop reads a named section rather than judging prose. W-008 gives the report a named *Asks* part, so a compliant implementation can look the stop up | E1, predicate 4; the parent plan's *Chunk 4* framing |
| 2 | "A chunk needing a maintainer decision" is a lookup, not a judgment: a result with status `needs-judgment`, or an unadopted entry in a gate's decision list | E1, predicate 3; the archived Backlog's P3-N005 entry, "the load-bearing find" |
| 3 | The four conditions name no `blocked` chunk. Work stopped by something outside the session is not any of the four | E1; archived Backlog, "W-001's stop conditions do not name a `blocked` chunk" |
| 4 | The owner's asks clarification of 2026-09-17 **removes** a stop unless condition 3 catches it, so conditions 3 and 4 cannot be specified apart | T042's finding, recorded in the archived Backlog's *Asks* entry; E1 scored 3 and 4 together |
| 5 | "Landing summary" has no referent outside a human-read report. This project had to define the mapping to a task result locally before the asks condition had an artifact at all | The parent plan, *The four stop conditions*; E1, *How a reading applies the predicates* |
| 6 | Nothing stops non-convergence. Signal 3 (prose growth) and signal 2's restatement half have no counterpart in W-001 or in any containment rule, and no condition fires on successive chunks reworking one passage | E2, rows 2 and 3 and *The structural reading* |
| 7 | The present regime is neither of W-001's two modes. There is no chunk list to ratify: the service offers each unblocked node, fires a session for it, and encodes the stops. Per-node start approval (D204) stands where a per-sequence ratification once did | E4, E5, E6 |

Candidates 1 to 6 were open before this plan. Candidate 7 is new, and
the owner's review should look at it first: it decides whether the
determination is about a mode this project runs or one it replaced.

## What the determination document contains

One document, `docs/plans/p3-n016-determination-record.md`, on the
record convention of
[p2-n033-trial-record.md](p2-n033-trial-record.md): the answer in one
sentence first; a row per candidate giving the evidence read and the
disposition (proposed, no change needed with the reason, or held by a
named node); the residue table of criterion 7; what the evidence does
not show; the disposition of each archived Backlog entry naming this
node; and provenance for every quotation.

## If a proposal follows: the delivery form

The precedent is the 2026-11-17 batch:
[docs/proposals/README.md](../proposals/README.md) and the three
proposals beside it. A proposal here follows it exactly — final
normative text, the upstream text quoted verbatim beside it, a
provenance line naming version, commit and date, an instruction to
re-verify before carrying (RU-015), and the IR written first (RU-022,
W-009) with Status `draft` and `mtool ir check` clean. Files:
`docs/proposals/w-001-sequence-mode-orchestrated.{ir.md,md}`, with the
cover note amended to list it.

The parent's adopted decision 5 adds the W-008 asks clarification to
the same carry, with a cover note on P1-N015's precedent. That stands,
subject to criterion 8.

Nothing is written upstream by any session (RU-002); the node
completes at the artifact (RU-003) and the carry is asked at close.
D214 holds P3-N012's catalogue proposal until the owner has carried
the 2026-11-17 batch, which is drafted and not carried; ask 2 asks how
a second queued proposal is handled.

## What this node does not cover

- Any change to the service, the state file's schema or a process
  page: the determination reads and quotes them.
- Any carry upstream, and any adoption by another project (RU-017).
- Re-running E1's readings, or reading E3's run. Ask 3 asks whether
  that absence is a recorded limit or becomes work.
- Whether the orchestrated regime is the *right* one. Candidate 7 asks
  only whether W-001's text describes it.

## Repository access (RU-016)

This repository alone for writes, and a read of majodali/methodology
at the pinned v1.6.0 (tag commit `3e34829`) plus whatever later commit
a quote is re-verified against. No repository is new to the project,
so RU-016 asks the owner nothing, and the node keeps `start: auto`
under D204: a merge here undoes anything it writes.

## Leaf or interior

**Leaf.** One deliverable, one evidence base, no sub-behaviour that
validates on its own. The criteria below are at the depth the work
needs, so the `specify` step should say so and close.

## Verification criteria

1. The determination is one document at
   `docs/plans/p3-n016-determination-record.md`, at most 300 lines,
   whose first section answers in one sentence whether W-001's
   sequence mode needs specialising for orchestrated multi-agent
   projects.
2. Each of candidates 1 to 7 has a row giving the candidate, the
   evidence read and its disposition. No row is left open.
3. Every "no counterpart" row of the relation table is answered: row 3
   (prose growth) and the restatement half of row 2, each with a
   proposed clarification or a stated reason none is needed (carries
   ratified criterion D2).
4. The determination states whether the present regime is W-001's
   sequence mode, its per-chunk-gate mode, or neither, and what
   follows for the answer (candidate 7).
5. The determination records what the evidence does not show, as this
   plan's section of that name lists it, and names the removal of
   P3-N015 (D075, D183) as the reason the run was never blind-read.
6. Each open entry of the archived Backlog that names this node as its
   evidence or owner is listed with its disposition: answered here,
   moot because `dispatch.md` is retired, or needing a node, which is
   an ask. The nine are at lines 711, 714, 719, 739, 743, 758, 764,
   902 and 1346 of [docs/archive/backlog.md](../archive/backlog.md), a
   frozen record that is not edited.
7. A residue table checks the owner's 2026-09-17 asks clarification
   part by part against W-008 and the methodology's IR specification
   at the version read. The parts: only asks the reader can act on
   now; an open question answerable on the spot may be an ask; an open
   question waiting on other activity is not; an item the report says
   needs no answer yet is not; open questions go to *What changed*.
   Each row quotes the text that now carries the part, or states that
   none does. Only the residue is proposed (ratified criterion D3).
8. If no residue remains, no W-008 proposal is drafted and the
   determination says so, with the residue table as its evidence
   (ratified criterion D4).
9. The determination states how the asks clarification bears on
   W-001 — it removes a stop unless condition 3 catches it (T042) —
   and that a ratification ask stops every sequence whose chunk
   introduces a term (ratified criterion D5).
10. Measurement: the determination reports the agreement of E1 by its
    numbers — verdict rows agreed, rows where input existed, corpus
    size and cut-off commit — and names the method that produced them.
    It is met by those numbers whichever way they fall (RU-019).
11. If a proposal follows, it is written IR first, the IR passes
    `mtool ir check` with no violation, both files sit in
    `docs/proposals/`, and the cover note lists the item (RU-022,
    W-009).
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
15. Every identifier the determination cites is named, not referred to
    by position.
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

## Asks for the owner

1. **Do these criteria replace the ratified *Child D*?** The
   specification of P3-N005, *Child D*, criteria D1 to D7, was
   ratified at the gate of 2026-10-29. D1 cites child C's run, which
   is now a removed node's record; D5 and D7 assume the retired loop
   and a `verifying` gate the owner no longer crosses on every node.
   Options: **A**, the criteria above govern P3-N016, carrying D2, D3,
   D4 and D6 forward as criteria 3, 7, 8 and 12 and restating the
   rest; **B**, *Child D* governs unchanged and this plan is struck.
   Default: **A**.
2. **A second queued proposal.** D214 holds P3-N012 until the owner
   has carried the 2026-11-17 batch, so one batch is in flight at a
   time. Options: **A**, this node delivers its artifact ready to
   carry and it queues behind P3-N012, adding nothing in flight,
   because the node completes at the artifact (RU-003) and a draft may
   precede its carry (RU-001); **B**, the node delivers the recorded
   argument only, and any proposal becomes a node of its own; **C**,
   the node is held until the batch is carried. Default: **A**.
3. **The missing blind reading of the run.** E3's run was never read
   by the two independent sessions P3-N015 planned, and P3-N015 is
   removed. Options: **A**, the determination records the absence as a
   limit and argues from E1's agreement over past results plus E4 to
   E6, which is what this plan assumes; **B**, a reading of E3's three
   member results is added to this node's work; **C**, a node of its
   own is added for it. Default: **A**.
4. **Where RU-005's gate falls now.** RU-005 gates a proposal-class
   node at `verifying`. Under the task loop the reviewer's `closed`
   close marks a node done and the service merges; the owner's own
   actions are accept-review in the view and the carry. Options:
   **A**, the reviewer verifies, and the owner's gate is the carry,
   asked at close; **B**, the node's last task closes
   `needs-judgment` so the owner gates the artifact before it is
   final. Default: **A**.

## Terms introduced

No terms introduced. *Stop predicate*, *fails closed*, *member of a
sequence*, *relation table* and *residue table* are ratified rows of
[docs/vocabulary.md](../vocabulary.md). E1 to E6 and candidates 1 to 7
are this document's own enumeration, not terms.

## References

- [Plan](p3-n005-sequence-mode.md) and
  [specification](../specs/p3-n005-sequence-mode.md) of P3-N005:
  criteria G6, I8 and P4, and *Child D*'s D1 to D7
- [Child A's record](../archive/findings/p3-n005-stop-predicates.md):
  the predicates, the corpus statement, the revision log, the relation
  table and the agreement result
- [Child C's plan](p3-n015-sequence-demonstration.md): *What child D
  receives*, *What the run does not show*, and the two run records
- [The re-plan of line P3](p3-n025-outcomes-and-dependencies.md), §1,
  the source of this node's outcome (D213);
  [the plan of P2-N027](orchestrator-session.md), *What is left of
  P3-N005 and P3-N016*
- [The fired-session trial record](p2-n033-trial-record.md);
  [P2-N046's plan](p2-n046-service-fired-sessions.md);
  [task-loop.md](../process/task-loop.md);
  [how-we-work.md](../process/how-we-work.md)
- [docs/proposals/README.md](../proposals/README.md) and the three
  proposals of the 2026-11-17 batch, the delivery-form precedent
- [Archived Backlog](../archive/backlog.md), the nine open entries
  criterion 6 names; [archived dispatch.md](../archive/process/dispatch.md)
- RU-001, RU-002, RU-003, RU-005, RU-015, RU-016, RU-017, RU-019,
  RU-022, RU-023, RU-024; D075, D137, D183, D204, D213, D214
- Methodology at the pinned v1.6.0, commit `3e34829`:
  [W-001](https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-001--two-delivery-modes-human-gated),
  [W-008](https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables),
  W-002, W-003, W-009, Article 8, and
  [the IR specification](https://github.com/majodali/methodology/blob/v1.6.0/docs/intermediate-representation.md)
