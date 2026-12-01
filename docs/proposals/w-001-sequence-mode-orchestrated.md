# Asks are only what the reader can act on now

Status: draft (written on 2026-12-01 under task T378 of node P3-N016, Determination on W-001 sequence mode; not yet approved for carrying; no stranger rounds run; no unratified terms)

<!-- K-007 contract: Status transitions draft → approved for carrying
     (the project-orchestrator owner, at this node's close) → delivered
     (hand-carried into an upstream pull request, text unchanged) →
     accepted / amended / rejected, a disposition the methodology
     records, not this file. Written IR first; its IR,
     w-001-sequence-mode-orchestrated.ir.md, sits beside it. -->

Reader: RD-4 (a fresh agent session) in the methodology's [reader
catalog](https://github.com/majodali/methodology/blob/v1.6.0/docs/style.md#readers),
and the maintainers who adjudicate the amendment. The reader knows the
methodology at version 1.6.0, in particular
[W-008](https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables).
The proposal was rendered from its intermediate representation (IR),
[w-001-sequence-mode-orchestrated.ir.md](w-001-sequence-mode-orchestrated.ir.md).

**To:** the maintainers of majodali/methodology.

**Amends:** one sentence of W-008 (reports map their deliverables). No
new rule, no new vocabulary row.

**Asked of the reader:** accept the amendment, accept it with
amendments, or reject it.

**Provenance**: every quote of majodali/methodology below was taken on
2026-12-01 from tag `v1.6.0`, commit
`3e3482921e7e23bb4ad690b40394bf00b7feb37f`, the version
project-orchestrator is pinned to. The owner, who carries the proposal
under RU-002 (upstream output is hand-carried), re-verifies each quote
against upstream `main` before carrying it. The quote may have moved.

## The problem

W-008's Statement defines the asks part of a report as:

```markdown
the **asks** (the decisions and actions requested of the reader)
```

Nothing in that definition, or in the IR specification's parallel
`Ask` field ("a decision or action requested of the reader"), says
the asks part carries only what the reader can act on *now*, or says
what becomes of an open question that is not yet actionable.

On project-orchestrator, this surfaced on 2026-09-17 against a report
of the owner's own that listed the comprehension plan's remaining
open question as an ask, while stating in the same breath that no
answer was wanted. That makes the Asks section unreadable as a to-do
list — the one thing W-008's rationale says it exists to be. The
owner's clarification, recorded on the project's archived Backlog,
reads:

> An Asks section carries only direct asks of the reader that they can
> act on immediately. It may include an open question they can answer
> on the spot; it must not include an open question waiting on some
> other activity, and it must not include an item the report itself
> says the reader need not answer yet. New, resolved or changed open
> questions belong in *What changed*.

Node P3-N016 (the determination on W-001's sequence mode) checked this
clarification part by part against W-008 and the IR specification at
v1.6.0. Every part is residue — none of the five distinctions above is
carried by the released text (the determination's residue table,
[docs/plans/p3-n016-determination-record.md](../plans/p3-n016-determination-record.md)).

The same determination found that the gap is not cosmetic for a
project running W-001's pre-ratified sequence mode: the clarification,
read on its own, removes a sequence stop for a chunk whose only open
matter is a non-actionable question, unless W-001's own condition 3 (a
chunk needing the human's decision) independently catches it. Tightening
W-008's text directly, rather than leaving the distinction to be
rediscovered project by project, closes that gap at its source.

## The change

This proposal amends one sentence of W-008's Statement. It introduces
no term and changes no other rule or vocabulary row.

Current text, quoted verbatim from `docs/rules/working-agreement.md`,
W-008, Statement:

```markdown
**Statement**: A report's duties scope by its report audience. A
report addressed to the human owner (the principal audience) MUST lead
with the outcome or the decision needed, never with the process that
produced it, and MUST carry four parts in this order: the **asks**
(the decisions and actions requested of the reader), **what is already
covered** (the parts of the deliverable encoding decisions the
conversation already settled), **what changed** (the parts that
are new, each with a named pointer into the deliverable and what to
review there), and **terms introduced** (each term the report or its
deliverable uses with a meaning that neither the
[methodology vocabulary](../vocabulary.md) nor the project's own
vocabulary defines, each with one sentence giving its meaning).
```

New text, final normative text, replacing the clause that defines the
asks part (the rest of the sentence is unchanged):

```markdown
**Statement**: A report's duties scope by its report audience. A
report addressed to the human owner (the principal audience) MUST lead
with the outcome or the decision needed, never with the process that
produced it, and MUST carry four parts in this order: the **asks**
(the decisions and actions requested of the reader that the reader can
act on now; an open question the reader can answer on the spot may be
an ask, but an open question waiting on other activity, or one the
report itself says needs no answer yet, is not — such a question
belongs in *what changed* instead), **what is already covered** (the
parts of the deliverable encoding decisions the conversation already
settled), **what changed** (the parts that are new, each with a named
pointer into the deliverable and what to review there), and **terms
introduced** (each term the report or its deliverable uses with a
meaning that neither the
[methodology vocabulary](../vocabulary.md) nor the project's own
vocabulary defines, each with one sentence giving its meaning).
```

The IR specification's parallel `Ask` field is not amended by this
proposal: it is one step removed from the report-level rule amended
here, and left for the maintainers to align in a later pass if they
judge it should follow.

A second project-orchestrator proposal, [let a report drop a part its
reader's own surface already shows](w008-surface-exemption.md) (node
P5-N011), also amends W-008's Statement, adding a sentence after the
terms-introduced clause. The two touch different clauses of the same
sentence and can both be accepted; whichever is carried second must
re-quote its "current text" against the version the first leaves,
under RU-015's existing re-verification duty.

## The evidence from project-orchestrator

- The clarification's trigger (2026-09-17): a report of the owner's
  own listed an open question as an ask while saying no answer was
  wanted, which the owner found unreadable as a to-do list.
- node P3-N016's residue table checked the clarification's five parts
  against W-008 and the IR specification at v1.6.0 and found all five
  uncarried (the determination, above).
- The same node found the clarification bears on W-001's own condition
  4 (a landing summary carrying asks): it removes that stop for a
  chunk whose only open matter is non-actionable, unless condition 3
  catches it separately — which this project's own stop predicates
  already score together, so no further local change follows from
  carrying this amendment upstream.

One limit of this evidence: it is one project's one trigger and one
later check, not a survey of how other projects under W-008 write
their Asks sections. The amendment narrows what the asks part may
contain; it does not require any report that already restricts itself
to actionable asks to change.

## Release-register entry

```markdown
### Asks are only what the reader can act on now

- **PR**: `<PR URL>`. The owner fills this placeholder when the pull
  request is opened.
- **Suggested by**: project-orchestrator, 2026-12-01. The evidencing
  instance is the owner's clarification of 2026-09-17 (archived
  Backlog) and node P3-N016's determination,
  [docs/plans/p3-n016-determination-record.md](https://github.com/majodali/project-orchestrator/blob/main/docs/plans/p3-n016-determination-record.md).
- **Impact assessment**: every row of the Portfolio register.
  - methodology, methodology-tools, project-orchestrator: *accommodated*.
    The amendment only narrows what the asks part may contain; an
    existing report that lists only actionable asks needs no change.
  - The other projects with a Classification: not measured by this
    assessment; the same narrowing argument accommodates them, because
    W-008 applies from C0 and nothing it already permitted is removed.
  - No vocabulary row is added, changed or removed.
- **Migration note**: a project changes no past report. The amendment
  binds reports written from the methodology's next release onward.
```

## The ask

project-orchestrator asks the maintainers of majodali/methodology to
accept the amendment, accept it with amendments, or reject it, under
Article 8 (amendments, versions, and migration).

Before the proposal is carried, the project-orchestrator owner reviews
it at this node's close. The owner is also asked there whether to
carry it now, queued behind P3-N012's catalogue proposal and the
2026-11-17 batch so that one batch is in flight at a time (D254,
D214), or to hold it.

<!-- render map: C1→¶7 C2→¶7 C3→¶7 C4→¶8 C5→¶8 C6→¶9 C7→¶10 C8→¶12 C9→¶12 C10→¶16 C11→¶18 C12→¶18 C13→¶18 C14→¶18 C15→¶18 -->
