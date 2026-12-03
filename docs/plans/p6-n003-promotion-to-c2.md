# This project promoted to C2 (P6-N003)

Status: planned (T560, 2026-12-03). Child of
[Adoption by Allegro](p6-n001-adoption-by-allegro.md), P6-N001, slot
G2, placed here by D403. Reader: the session that executes this node,
the reviewer of its check node, and the owner at the ratification.
It assumes [the Classification](../classification.md) and
[how we work](../process/how-we-work.md).

Every obligation below was read in majodali/methodology at tag
`v1.6.0`, commit `3e34829` — the version
[the Classification](../classification.md) pins — and every
observation of this repository at commit `0d3c241`. Neither was
assumed. RU-007 ties the promotion to the moment this project begins
orchestrating C2+ work; P6-N001 is that moment, and gate 2 of the
owner's three is this node.

This plan uses *record* in its ordinary sense, as the `-record.md`
documents of `docs/plans/` already do. It is not the defined term
*the record* (the five owned files in git,
[P2-N025](p2-n025-service-state-store.md), Terms introduced).

## Outcome

`docs/classification.md` declares C-tier C2, every obligation
methodology v1.6.0 attaches to C2 is met or its omission declared,
and the owner's ratification of the declaration is recorded.

## Why a document of its own

P6-N001's plan and its specification are each exactly 300 lines, the
bound a hand-written document holds to. Neither can take this
node's obligation inventory, and both already say each child's
criteria are written at its own planning step. The naming follows
the line's existing documents, `p<line>-n<number>-<outcome>.md`.

## What v1.6.0 attaches to C2

### The method

A rule is in play for this project iff its declared fields satisfy
the rule's `Applies:` tag (Constitution Article 4, stage 1). The
fields after the promotion are C2 / S0 / component-library /
none-local, with no Workflow declared (so `deployed` is false) and
Family `methodology` (member), which the vocabulary places outside
the Article 4 basis. The sweep is one command over the pinned tree
and is re-runnable:

```
grep -nE "^(### |Applies:)" docs/rules/*.md
```

Each tag is then resolved against those fields. Nothing in the
Classification's mandatory fields changes at C2: C-tier and, at C1+,
the pinned version are the only mandatory ones
([vocabulary](https://github.com/majodali/methodology/blob/v1.6.0/docs/vocabulary.md),
Classification).

### The six rules newly in play

The sweep returns six rules tagged for a C-tier range that includes
C2 but not C1. "Here today" is what was observed at `0d3c241`, not a
judgment of compliance.

| Rule | Keyword | What it demands | Here today |
| --- | --- | --- | --- |
| K-004 | MUST | A Decision register: numbered entries, one line each, a status (`accepted` · `superseded by D<n>, because …` · `deprecated`) and a link to the design note holding the reasoning | 394 decisions, D001 to D411 plus RU-001 to RU-024, in `orchestration/state.json`, rendered one line each under "Decisions taken" in [docs/plan.md](../plan.md) with the node, the date and the choice. No `docs/decisions.md`. The rendering carries no K-004 status value and no design-note link |
| K-005 | SHOULD, MUST NOT | Risk, Radar and Hypothesis registers when the matching pressure appears; no empty ceremony before need | [docs/open-risks.md](../open-risks.md), 251 lines, is the Risk register. No Radar and no Hypothesis register |
| K-006 | MUST | One design note per designed area, in `docs/`, holding the reasoning register entries point to | Four pages under `docs/process/` and the plan documents of `docs/plans/`, with specifications in `docs/specs/`. No map from area to note exists |
| K-007 | MUST | Plan documents in `docs/plans/`, outcome-named, each with a Status line of the given transitions, kept current, closed out explicitly | 22 of the 35 files in `docs/plans/` carry a Status line. Of the 13 without one, six are `-record.md` records, one is a deploy report, and six are plan documents |
| K-008 | SHOULD | Non-developer documentation: literate specification-by-example, or hosted views of the registers with explanation | The service serves the view over the plan, the decisions and the Backlog, which is a hosted view of this project's registers |
| W-004 | SHOULD | Features and designs treated as provisional until reviewed against real use | The plan's nodes carry measurement criteria and the pilot nodes exist to review against real use (P2-N058, P4-N047) |

### What the same sweep returns and is not in play

Named so a reviewer can see the sweep was complete, each with the
field that excludes it: K-009 `[C3]`; Q-001 `[type: template]`;
M-001, M-002, M-003, M-004 and W-009 `[type: methodology-corpus]`.
The `Q-004` header in
[docs/rules/README.md](https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/README.md),
under *Rule ID and header format*, is an illustration of the header
form and not a rule of the corpus — `docs/rules/quality.md` holds
only Q-001 — and its tag `[type: web-app, backend-service]` would
exclude this project in any case.

### What the Constitution attaches at C2 and no rule tags

Three obligations, none of which has an `Applies:` tag to sweep:

1. **The semantic-audit trigger** (Article 9). At C2 a semantic
   audit is additionally auto-triggered when cumulative change since
   the last semantic audit exceeds 50% of total project size, the
   initial calibration. The machine-readable source for the time of
   the last one is the project's Audit log, `docs/audits.md`, which
   the [audit process](https://github.com/majodali/methodology/blob/v1.6.0/docs/audit-process.md)
   creates on the first delivered audit ("none is created ahead of
   need"), so its absence here is not a gap.
2. **Human PR review** (Article 9): "Human PR review at C2+ MUST
   include following traceability links from changed content
   (performed against the branch's rendered tree; source diffs do
   not resolve links). The agent review pass is expected to resolve
   and verify links mechanically." In this project's loop the
   reviewer is an agent and the service merges a node's pull request
   when its verification closes `closed`; the owner reviews in the
   view, not on the pull request. Ask 2 settles the reading.
3. **Declaration accuracy** (Article 4). The promotion is the
   C-tier-raising case of Re-classification, and the duty runs over
   every declared field, including each omitted field's default. The
   promotion is the occasion to re-read all of them.

### What is not a source of obligations

`docs/practices.md` is the evidenced source material for the rule
corpus, not a norm: "Where a practice here and an extracted rule
differ, the rule corpus is the norm; this document is its evidenced
source material." Its C2+ entries (A3 to A8, C2 to C8, D1 to D5, F1
to F3) therefore bind this project only through the six rules above.

## What the execute step delivers

Three things, in one pull request:

- **The amended declaration**, `docs/classification.md`: the C-tier
  line reads C2; the sentence recording the owner's intent to
  promote is replaced by the promotion's own record — the date, this
  node, and the decision carrying the owner's ratification; and the
  deviation register carries whatever ask 1 and ask 2 settle.
- **The record**, `docs/plans/p6-n003-promotion-to-c2-record.md`:
  one row per obligation named above, each with what it demands,
  what was observed, where it was observed as a path or a command,
  and its disposition — met, met with a stated reading, or declared
  as a deviation.
- **The ratification ask**, at its `task_close`: "Ratify the amended
  declaration of `docs/classification.md` as it stands in this pull
  request?", with its options and a default. The ratification is the
  owner's and cannot be taken by a session; it is why this node
  closes with an ask rather than silently.

## The readings this plan recommends

The execute step writes what the owner's answers settle. Where no
answer arrives, it writes the default of each ask. Two further
readings are this plan's to fix, and the execute step carries them:

- **K-007 and the record documents.** The six `-record.md` files and
  the deploy report in `docs/plans/` are records of what a gate or a
  run produced, not plan documents, and K-007's Status transitions
  do not fit them. Each says so in its own first lines, and the
  record names them; the six plan documents without a Status line
  gain one. No deviation is needed, because K-007's subject is plan
  documents.
- **K-008 and W-004 are SHOULDs.** A SHOULD this project does not
  follow is recorded as a stated judgment with its reason, not as a
  deviation entry: a deviation overrides a rule, and declining a
  SHOULD is within it. Article 4's bar on silent divergence is met
  by the statement being written.

## Criteria

Twenty, each checkable at this node's verification against the pull
request. A criterion that measures is met by the recorded number,
whichever way it falls (RU-019).

1. `docs/classification.md`'s C-tier line reads C2, and the sentence
   recording the owner's intent to promote is replaced by the
   promotion's record: the date, this node's identifier, and the
   identifier of the decision carrying the owner's ratification.
2. The pinned methodology version line still reads 1.6.0, and the
   declaration names the commit of majodali/methodology the
   obligations were read at.
3. `docs/plans/p6-n003-promotion-to-c2-record.md` exists and gives
   one row per obligation of *What v1.6.0 attaches to C2* above,
   each with what it demands, what was observed, where it was
   observed as a path or a command, and its disposition.
4. The record states the sweep it ran, its result, and the count of
   rules it found tagged for a C-tier range including C2 but not C1.
   This plan found six; the record names any difference and resolves
   it.
5. The record names each rule the sweep returned that is not in
   play, with the field that excludes it, and states that the Q-004
   header in `docs/rules/README.md` is not a rule of the corpus.
6. The record carries the three obligations of *What the
   Constitution attaches at C2 and no rule tags*, each with its
   disposition.
7. The record states that `docs/practices.md` is not a source of
   obligations, quoting the line of that document which says so.
8. K-004's disposition is the one ask 1 settles, and
   `docs/classification.md` carries it: a deviation entry citing
   K-004 with its rationale, or the record's evidence that a
   register in K-004's form exists.
9. The record names every companion register this project keeps and
   states, for each of Radar and Hypothesis, whether the matching
   pressure is recorded anywhere in this repository and therefore
   whether K-005 asks for one.
10. The record maps each designed area of this project to its design
    note, with a link each, and names any area that has none
    together with what is to be written for it (K-006).
11. Every file in `docs/plans/` either carries a Status line with
    one of K-007's statuses, or says in its own first lines that it
    is a record or a report rather than a plan document. The record
    gives the counts before and after, from
    `grep -ilE "^[*_ ]*status[*_ ]*:" docs/plans/*.md | wc -l`
    against `ls docs/plans/*.md | wc -l`; 22 of 35 carried one at
    `0d3c241`.
12. For K-008 and W-004 the record states whether this project
    follows the SHOULD, and where it does not, the reason, with no
    deviation entry.
13. The reading ask 2 settles is written into both
    `docs/classification.md` and the record, with what it means for
    this project's loop: who follows the traceability links of a
    changed document, against which tree, and at which step.
14. Every other declared field is re-read at the promotion, each
    with what it was read from: S-level, type, target, the absent
    Workflow with its `deployed` default, and Family. Each is
    confirmed or changed, and a change names its evidence.
15. The record states that K-003 is tagged `[C1+]`, so the
    promotion neither creates nor retires the K-003 deviation, and
    that entry stands unchanged in substance.
16. The record names this project's row in majodali/methodology's
    Portfolio register as stale after the promotion, quoting it, and
    names the route by which it is corrected: the owner hand-carries
    it (RU-002) or the census pass refreshes it (M-001, M-002). No
    commit of this node's pull request touches majodali/methodology.
17. `npm run check` passes at the pull request's head, and the pull
    request changes none of the files the service owns:
    `orchestration/state.json`, the journal, `docs/plan-register.md`,
    `docs/plan.md`, `docs/backlog.md`.
18. A form audit is run over the tree at the pull request's head
    with the C2 declaration in place, and its result is in the
    record whichever way it falls; a finding is either fixed in the
    same pull request or named with where it is to be fixed. If the
    tool cannot be obtained, the record names what was tried and
    what failed, and that stands as the result.
19. A closed decision on P6-N003 records the owner's ratification of
    the amended declaration, in the owner's words, and the record
    cites that decision's identifier.
20. `docs/vocabulary.md` carries a row for each term this node
    introduces that is in use when it closes, or the record states
    that there is none.

## Asks

1. **How K-004 is met.** K-004 asks at C2+ for a Decision register
   of numbered entries with a status (`accepted` · `superseded by
   D<n>, because …` · `deprecated`) and a link to the design note
   holding the reasoning. This project's decisions are D001 to D411
   and RU-001 to RU-024 in `orchestration/state.json`, rendered one
   line each under "Decisions taken" in `docs/plan.md`, carrying the
   node, the date and the choice but no K-004 status value and no
   design-note link. Options: (a) declare a deviation citing K-004 —
   the state file is the register, the rendering is its reading, the
   status is the decision's own fields, and the node's plan document
   is the design note, which is the shape K-003 and RU-021 already
   take; (b) hold this node until the service renders a register in
   K-004's form, as a new node of the P2 line; (c) hand-write
   `docs/decisions.md` as a third register. Default: (a).
2. **Article 9's human PR review at C2+.** The clause is quoted
   above. In this loop the reviewer is an agent, the service merges
   on the verification's close, and the owner reviews in the view.
   The Constitution is not a rule of the corpus, so a deviation
   entry citing it is not available under Article 4's precedence
   order. Options: (a) declare the reading that the clause governs
   the content of a human PR review where one happens, and that
   Article 9's own next sentence puts the mechanical link resolution
   on the agent review pass, with the reviewer's verify following
   the traceability links of each changed document against the
   branch's rendered tree; (b) adopt the owner-approves merge rule
   for this repository too, once C4 ships, so every pull request
   has the owner's review before merge; (c) carry the question
   upstream as an Article 8 matter, batched behind P3-N012 (D214,
   one batch in flight), and hold this node until it is answered.
   Default: (a).

## Terms introduced

No terms introduced.

## References

[The Classification](../classification.md) and its K-003 deviation.
[P6-N001's plan](p6-n001-adoption-by-allegro.md), The three gates and
The children, slot G2; [its specification](../specs/p6-n001-adoption-by-allegro.md),
The children as field values. In majodali/methodology at `v1.6.0`:
the Constitution, Articles 4, 9 and 10; `docs/rules/knowledge.md`
(K-003 to K-009), `docs/rules/working-agreement.md` (W-004),
`docs/rules/mirrors.md` (M-001, M-002), `docs/rules/quality.md`,
`docs/rules/README.md`, `docs/vocabulary.md` (Classification,
Promotion, Re-classification), `docs/audit-process.md`,
`docs/practices.md`, `docs/registers/portfolio.md`. Decisions: D403
(this node is where the promotion happens), D204, D214, RU-002,
RU-007, RU-019, RU-021.
