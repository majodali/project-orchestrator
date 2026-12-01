# Determination on W-001 sequence mode: the record (P3-N016)

Reader: RD-2 (the owner, at the carry decision) and RD-4 (a fresh
agent session) in the methodology's [reader
catalog](https://github.com/majodali/methodology/blob/v1.6.0/docs/style.md#readers).
Written by the `execute` step, T378, 2026-12-01. Assumes the
[plan](p3-n016-w-001-determination.md) and
[specification](../specs/p3-n016-w-001-determination.md) of P3-N016,
which carry E1 to E6, candidates 1 to 7 and the twenty governing
criteria. This record answers them; it restates nothing it does not
need to.

## The answer

W-001, as released at v1.6.0, needs no new rule and no change to its
own text for this project's orchestrated regime to run its continuous
mode the same way twice. One residue remains, in W-008's definition of
the Asks part, not in W-001 itself, and a proposal for it is drafted
below, ready to carry, queued behind P3-N012 and the 2026-11-17 batch
(D254, D214).

## The candidates

| # | Candidate | Evidence read | Disposition |
|---|---|---|---|
| 1 | Asks-driven stop reads a named section | E1, predicate 4; W-008's Statement, which names the Asks part as one of four required parts of a principal report | No change needed. W-001's condition 4 ("a chunk's landing summary carries asks") cross-refers to W-008, and W-008 already names the Asks part as a delimited, required section. Predicate 4 reads that section. The text already carries this. |
| 2 | "A chunk needing a decision" is a lookup | E1, predicate 3; archived Backlog, "Sequence mode: run it... The load-bearing find" (line 1216) | No change needed. W-001's own words already make this "a stop, not a judgment call" — the normative requirement is met by the text as released. *How* a project decides a chunk needs the human (a status token, an unadopted gate-decision entry) is project-local machinery that a cross-project rule properly leaves unspecified, the same way candidate 5 leaves "landing summary" unmapped. |
| 3 | No condition names a `blocked` chunk | E1, predicate 3, test 1 | No change needed, with reason. Condition 3's text ("a chunk turns out to need a decision that is the human's to make") is broad enough to cover a chunk blocked by something outside the session: predicate 3 reads any status token other than exactly `done` as a stop, `needs-judgment` and `blocked` alike. The word `blocked` need not appear in W-001's text for its condition to catch it. |
| 4 | Conditions 3 and 4 cannot be specified apart | T042's finding, archived Backlog (line 1216, "load-bearing find"); E1 scored 3 and 4 together | No additional change needed beyond the W-008 residue below. T042 found that the owner's 2026-09-17 asks clarification removes a condition-4 stop for a chunk whose only open matter is a non-actionable question, *unless* condition 3's test 4 (an open question, from the result's *What changed* or its IR) catches it. This project already specifies and scores the two conditions together for exactly that reason (criterion I5, parent specification). Carrying the asks clarification upstream (criterion 9, below) does not require touching condition 3's or condition 4's own text. |
| 5 | "Landing summary" has no referent outside a human-read report | The parent plan, *The four stop conditions*; E1, *How a reading applies the predicates* | No change needed. W-001 speaks generically of "a chunk's landing summary", applicable to any project's own reporting form. This project supplies the local mapping itself — the committed result record inside a sequence, or the journal and Cost-log stand-ins for the corpus (E1, *The result record*) — which is exactly the kind of operationalization a portfolio-wide rule should leave to the project, not specify for it. |
| 6 | Non-convergence across chunks has no stop condition | E2, *the rows* and *the structural reading* | No change to W-001, with reason. W-001's four conditions are evaluated per chunk, at landing, from that chunk's own result (E2, *How the two sides are evaluated*). The meta-review signals are evaluated at the end of a count of stranger rounds, from a text's review record, and answer a different question — does one text's review converge — not whether one chunk's landing must stop the loop. Row 3 (prose growth) and row 2's restatement half are confirmed to have no counterpart in W-001 or in any `dispatch.md` containment rule (E2). That is a real, recorded gap in cross-chunk drift detection, held as a Backlog finding (A2 to A4 below) for whichever future mechanism addresses it; it is not W-001's job, and no amendment to W-001 is proposed for it. |
| 7 | The present regime is neither of W-001's two named modes | E4, E5, E6 | No change to W-001's text needed, with reason. See *The present regime*, below. |

## The present regime

E4 to E6 show a regime with no ratified sequence at all (E6: 202
nodes, 335 tasks, 233 decisions, 15 open, run "under a regime with no
ratified sequence"): the service offers each unblocked node and fires
a session for it (E5); the four stop conditions are encoded as code,
each returning the session to the owner by making the next step
unavailable (E4, *Stop conditions as code*); and a node starts by
itself unless it does something a merge cannot undo (D204), in place
of a one-time ratification naming a bounded chunk list.

This is neither of W-001's two named modes by its letter: it is not
the per-chunk default (no human review gates each task before it
starts), and it is not the pre-ratified sequence as written (there is
no explicit, one-time approval of a bounded member list; D204 is a
standing default, continuously in force, over an unbounded stream of
nodes).

It is, however, exactly what W-001's own rationale anticipates and
invites revisiting for:

```markdown
A formal project model carrying questions and their dependencies as
first-class elements could bound that risk and make rolling up worth
revisiting; prose cannot (owner ruling, 2026-09-01).
```

(methodology v1.6.0, commit `3e34829`, `docs/rules/working-agreement.md`,
W-001, *Rationale*.)

This project's `orchestration/state.json` is such a formal project
model: nodes, dependencies and decisions are first-class, committed
elements, and D204 is itself an explicit, dated, revisable standing
decision the owner set and can lift, not a silent default adopted by
inaction (RU-024 is the adjacent rule for a sequence's own
ratification, and is not relied on here: D204 is not a sequence
ratification, and this reading does not claim it is one). The same
four-type check W-001 requires of a ratified sequence — a failed
check, a scope change, a chunk needing the owner's decision, an ask —
runs on every node, continuously, as code (E4), which is a stronger
and more auditable form of "approval before the fact" than a one-time
sequence ratification, not a weaker one.

**What follows for the answer.** No new rule and no amendment to
W-001's stated text is needed. The reading above is a finding this
determination records, not a term this project coins (criterion 16
is met by there being none to ratify), and it is not carried upstream:
W-001's rationale already states the condition under which the
pre-ratified-sequence mode's reach extends past a bounded list, and
this project's own record is the evidencing instance of that condition
being met. A future reader of this node, or of W-001 itself, needs
nothing further to draw the same conclusion from the same text.

## What the evidence does not show

Named, per the plan's section of the same name, so each absence reads
as a limit, not a result:

- No blind reading was applied to the run E3 describes. P3-N015's
  criteria C7 and A5 planned two independent readings over the three
  members' results; P3-N015 was removed before they ran (D075, D183).
  E1's 100% agreement (below) is over past task results, not over the
  sequence E3 ran.
- One run is not a sample (E3). Whether a ratified sequence saves the
  owner's attention is measured nowhere.
- The run E3 describes met no additional repository, no
  immediate-class flag, and no build, test or lint command inside the
  sequence itself (predicates 1 and 2 were not exercised by it; E3,
  *What the run does not show*).
- Nothing before E4 to E6 applied W-001's two named modes to the
  present regime. Candidate 7, above, closes that gap for this
  determination; it does not evidence a second sequence to compare
  against.

## The nine archived Backlog entries (criterion 6)

Named by title, per criterion 15, from
[docs/archive/backlog.md](../archive/backlog.md) at the commit this
task started from; the file is a frozen record and is not edited.

| # | Entry | Disposition |
|---|---|---|
| A1 | "W-001's stop conditions do not name a `blocked` chunk" | Answered here, candidate 3: no counterpart needed; condition 3's text already catches it. |
| A2 | "Meta-review signal 3, prose growth, has no counterpart" | Answered here, candidate 6: confirmed no counterpart; no W-001 amendment proposed, for the reason given there. |
| A3 | "Meta-review signal 2's restatement half has no counterpart" | Answered here, candidate 6: as A2. |
| A4 | "No stop condition covers non-convergence across chunks" | Answered here, candidate 6, *the structural reading*: a real, recorded gap outside W-001's per-chunk scope; no amendment proposed. |
| A5 | "Which text methodology commit `350f75f` holds" | Answered here: this determination's quotations are taken at the pinned v1.6.0 tag, commit `3e34829`, verified directly against that tag by this task (below); none of this document's claims rest on commit `350f75f` or on the unreleased rewording quoted at `195eba9`, so the open question does not bind this document's provenance (criterion 12). It stays open for whichever node next reads the signal text at a later pin. |
| A6 | "'All twelve staged decisions settled' against predicate 3's adoption wording" | Answered here: it was open as evidence for this node only, and is read as E1 and E2 record it — the normative text (`dispatch.md`, *Gates*) already states a gate record adopts by naming "all" or "every" default; no further action follows for this node. |
| A7 | "Predicate 3's failed-closed mark for an entry failing the record and the time" | Answered here, as A6: it was open as evidence for this node only, already answered with no text change, and no further action follows for this node. |
| A8 | "Lift RU-023 from interim" | Moot. RU-023 restricts dispatching a task outside a ratified sequence while one runs, under the retired dispatch loop (`docs/archive/process/dispatch.md`). The present regime runs no ratified sequence at all (E6) and fires every offered node by the same standing rule (D204), so RU-023's interim condition has no live sequence to bind. This needs no node: there is nothing for one to resume. |
| A9 | "'Asks' in a report means only what the reader can act on now" | Carried forward as the proposal below (the residue table, criterion 7). |

## The residue table (criterion 7)

The owner's 2026-09-17 clarification, quoted in full from
[the archived Backlog entry](../archive/backlog.md) (A9, above), checked
part by part against W-008 and the IR specification's `Ask` field, both
at the pinned v1.6.0, commit `3e34829`.

| Part of the clarification | Text that now carries it | Residue |
|---|---|---|
| An Asks section carries only what the reader can act on now | W-008's Statement: "the **asks** (the decisions and actions requested of the reader)". No text restricts this to what is actionable *now*. | Yes |
| An open question answerable on the spot may be an ask | Neither W-008 nor the IR's `Ask` field ("a decision or action requested of the reader") mentions an open question at all. | Yes |
| An open question waiting on other activity is not an ask | As above: no text excludes it. | Yes |
| An item the report itself says needs no answer yet is not an ask | As above: no text excludes it. | Yes |
| New, resolved or changed open questions belong in *What changed* | W-008's *what changed* part is "the parts that are new, each with a named pointer into the deliverable and what to review there"; it does not name open questions as the thing that moves there. | Yes |

Every part of the clarification is residue: W-008's released text, and
the IR specification's parallel field, define the asks part only as
"the decisions and actions requested of the reader" and do not carry
any of the five distinctions the owner's clarification draws. Criterion
8 (no residue, no proposal) does not hold. A proposal is drafted.

## How the asks clarification bears on W-001 (criterion 9)

T042's finding (archived Backlog, A9 and the "load-bearing find" entry)
stands: the clarification **removes** a condition-4 stop for a chunk
whose only open matter is a non-actionable question, unless condition
3's test for an open question catches it (parent specification,
criterion I5; this project's own predicate text already scores the two
together, candidate 4 above). Separately, under the parent's ratified
criterion D5, a ratification ask — an ask to ratify or strike a term a
chunk's result introduces, under W-008's asks part — stops **every**
sequence whose chunk introduces a term, whatever addressee the ask
names, because ratification is the owner's alone (parent specification,
I5; predicate 4, *Yields stop*, "an ask to ratify or strike a term
introduced stops, whatever addressee it names"). Neither of these
needs W-001's own text to change: both are already carried, locally,
in this project's predicate text (E1) and parent specification.

## The measurement (criterion 10)

E1's two blind readings, applying the four stop predicates to the
53-item corpus frozen at commit `d1c3659`, closed every predicate
within the plan's two-round revision bound:

| Predicate | Closed after | Rows | Same verdict | Rows whose input existed | Same verdict there |
|---|---|---|---|---|---|
| 1 | round 2 (draft 3, `027ca03`) | 53 | 53 | 13 | 13 |
| 2 | round 3 (draft 4, `fcf4894`) | 53 | 53 | 42 | 42 |
| 3 | round 3 (draft 4, `fcf4894`) | 53 | 53 | 40 | 40 |
| 4 | round 2 (draft 3, `027ca03`) | 53 | 53 | 0 | none |
| All | | 212 | 212 (100%) | 95 | 95 (100%) |

Method: two independent readings (one at the frugal tier, one at the
advanced tier), each applying the predicate text to the corpus
artifacts and recording a verdict file; a mechanical pre-pass decided
every field it could decide, as a check on both; up to two revision
rounds followed a disagreement, per the plan's bound. Predicate 4 has
no row whose input existed, because no committed artifact of the
corpus carries a task's Asks part verbatim (E1); that is itself a
recorded result (RU-019), not a failure, and condition 4's substantive
agreement rests on E3's demonstration instead, which met predicate 4
once, at M3 (T107), with a genuine owner-addressed ask. This is met by
the numbers as they fall (RU-019), not by a favourable reading of them.

## The IR check (criterion 11)

A proposal follows, so criterion 11 binds. The rework of this task
(T391) found that `mtool` does run here, from a read-only clone of
majodali/methodology-tools, as T352 found the same day for P5-N011:
`command -v mtool` finds nothing because the package is not installed
globally, but `tsx src/cli.ts ir check` runs directly from a checkout.
The specification's *The IR check* default (hand-checked, no tool run)
is superseded by this finding; the tool run below is the one that
satisfies criterion 11, and the earlier hand check — which, as the
rework found, tested no CK rule at all — is withdrawn.

`mtool ir check` ran from a read-only clone of
majodali/methodology-tools at commit `9b98c0aeb71b73a82116304ad2de5d1e0310f5b0`,
over `docs/proposals/w-001-sequence-mode-orchestrated.ir.md`:

```
1 file(s); 0 violation(s), 5 warning(s)
unratified terms: 0
```

The five warnings are CK-03 (compound-claim heuristic) on C3, C8, C10,
C13 and C15; CK-03 is a heuristic, reported as a warning, not a
violation (methodology-tools, `src/ir.ts`). No violation remains. The
rework also fixed five CK-01 violations (C2, C5, C7, C8, C13 used "the
same", "the latter" or "the other" with no named referent) and five
CK-02 violations (C4, C5, C7, C8, C14 exceeded the 40-word limit) that
the withdrawn hand check had not tested for. Nothing is written to
majodali/methodology-tools by this check (criterion 13).

| IR requirement | Checked |
|---|---|
| Five sections in order: Terms, Claims, Relations, Evidence, Asks | Met: the IR below holds all five, in that order. |
| Header fields: Reader, Purpose, Status, Source, Normative | Met: all five are present; Normative is `yes`. |
| Every claim traces to `evidence:`, `decided:`, `proposed:` or `inferred:` | Met: each claim below carries one. |
| A reference between claims is a Relation, never a pronoun inside a claim | Met: no claim below refers to another claim by pronoun. |
| `Ask` holds a decision or action requested of the reader, with `Depends:` | Met: both asks below name their depended-on claims. |
| CK-08 (an IR for RD-1 or RD-2 has an Asks section) | Met: the IR's reader is RD-2, and it has one. |
| CK-01 to CK-16, mechanically | Met: `mtool ir check` reports 0 violations, 5 CK-03 warnings, exit 0 (above). |

This record no longer rests on a hand check; the tool ran, and its
clean-of-violations result is reported above as the number fell
(RU-019).

## Repository and record (criteria 13, 17)

Nothing is written to majodali/methodology or
majodali/methodology-tools by this task. The proposal below is an
artifact, ready to carry; the carry is the owner's, asked at close
(RU-002, RU-003). No file the service owns —
`orchestration/state.json`, `orchestration/journal.jsonl`,
`docs/plan-register.md`, `docs/plan.md`, `docs/backlog.md` — is
touched by this task.

## Terms introduced

No terms introduced. This document coins none, and proposes none in
the carried proposal, which tightens W-008's existing Asks text in
place rather than defining a new one.
