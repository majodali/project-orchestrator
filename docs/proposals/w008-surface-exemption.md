# Let a report drop a part its reader's own surface already shows

Status: draft (written on 2026-12-01 under task T347 of node P5-N011; not yet approved for carrying; no stranger rounds run)

<!-- K-007 contract: Status transitions draft → approved for carrying
     (the project-orchestrator owner, at the hold this node offers at
     verifying, RU-005) → delivered (hand-carried into an upstream
     issue or pull request, text unchanged) → accepted / amended /
     rejected, a maintainer disposition this document does not itself
     record. Written IR first; its IR,
     w008-surface-exemption.ir.md, sits beside it. Joins the next
     upstream batch, after the batch of 2026-11-17 and alongside
     whatever P3-N012 produces (D230, D214). -->

Reader: RD-4 (a fresh agent session) in the methodology's [reader
catalog](https://github.com/majodali/methodology/blob/v1.6.0/docs/style.md#readers),
and the maintainers who adjudicate the amendment. The reader knows
[W-008](https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables)
(reports map their deliverables) as published at v1.6.0. The proposal
was rendered from its intermediate representation (IR),
[w008-surface-exemption.ir.md](w008-surface-exemption.ir.md).

**To:** the maintainers of majodali/methodology.

**Amends:** [W-008 (reports map their
deliverables)](https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables)
only. **Change:** one clause added to the Statement, letting a report
to the principal audience omit three of its four parts when the
project's own web view already shows them for the same deliverable;
one word added to Keywords; one clause each added to Motivated-by,
Cites and the Rationale. Applies, Protects and the Required bootstrap
text block are unchanged.

**Asked of the reader:** accept the clause, accept it with amendments,
or reject it and leave the rule as it stands.

**Provenance**: every quote of majodali/methodology below was taken on
2026-12-01 from `main` at commit
`4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57` (committed 2026-11-02), the
head of `main` on that day. The released version is v1.6.0, tag commit
`3e3482921e7e23bb4ad690b40394bf00b7feb37f`. This line also covers the
IR beside this file. The owner, who carries the proposal under RU-002
(upstream output is hand-carried), re-verifies each quote against
upstream `main` before carrying it. The quotes may have moved.

## The problem

W-008 requires a report addressed to the principal audience — the
human owner, reading in conversation — to carry four parts in a fixed
order: asks, what is already covered, what changed, and terms
introduced. The requirement holds regardless of whether the project
also shows those parts somewhere else.

project-orchestrator now runs part of its task loop through an
[attached
assistant](https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-attached-assistant):
a session the owner works in alongside the project, which answers the
project's own decisions on the owner's words. That project keeps a
[web
view](https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/vocabulary.md#def-web-view)
where the owner reads the plan. The view already renders, for a node,
the asks and the summary its task carries at `task_close`. Today the
attached assistant's chat report restates the same asks and summary in
the conversation, under CLAUDE.md's cached copy of W-008's four parts,
because the rule gives it no other option. The owner ruled, 2026-12-01,
that the four-part report stays until this amendment is accepted,
released, the project's pin is migrated, and its cache is replaced
from the released text: "No need to drop the four-part report yet,
but we should be thinking about the amendment."

## The change

This proposal changes five elements of W-008 — Keywords, Motivated-by,
Cites, the Statement, and the closing sentence of the Rationale — and
leaves the rest (Applies, Protects, and the Required bootstrap text
block every Agent bootstrap caches) unchanged, verbatim. Each changing
element is quoted below as it stands, beside its replacement.

Current Keywords, Motivated-by and Cites lines, byte-exact at the
commit named above:

```markdown
Keywords: MUST, SHOULD
Motivated-by: owner-raised 2026-08-30 — delivery summaries citing the delivered document by naked section number, and asks buried in prose so the owner parses both summary and document to learn what is requested; extended by project-orchestrator, 2026-09-01 — a delegated loop's reports are mostly agent-addressed and mostly attach no artifact, both outside the rule's original scoping; extended by communication-pipeline (the pipeline pilot registered in the Portfolio), 2026-10-24 — the owner's ruling at that project's second chunk gate that term ratification is a fourth part of principal reports, after the unratified-vocabulary indicator of "Convergence and Divergence" (2026-10-22) and the pilot's first evaluation case
Cites: [style guide](../style.md) (Reports and summaries); [P-004](prose.md#p-004--citations-carry-names); [Delegation and Report audience](../vocabulary.md#defined-terms) (the audience the Statement below scopes by); [Constitution Article 7](../constitution.md#article-7--the-c0-baseline-custom-definitions-and-the-sandbox) (custom definitions, which the terms-introduced part surfaces for ratification)
```

Replacement:

```markdown
Keywords: MUST, SHOULD, MAY
Motivated-by: owner-raised 2026-08-30 — delivery summaries citing the delivered document by naked section number, and asks buried in prose so the owner parses both summary and document to learn what is requested; extended by project-orchestrator, 2026-09-01 — a delegated loop's reports are mostly agent-addressed and mostly attach no artifact, both outside the rule's original scoping; extended by communication-pipeline (the pipeline pilot registered in the Portfolio), 2026-10-24 — the owner's ruling at that project's second chunk gate that term ratification is a fourth part of principal reports, after the unratified-vocabulary indicator of "Convergence and Divergence" (2026-10-22) and the pilot's first evaluation case; extended by project-orchestrator, 2026-12-01 — a session attached to a project with a web view repeats, in its own chat reply, three parts that view already renders for the same deliverable
Cites: [style guide](../style.md) (Reports and summaries); [P-004](prose.md#p-004--citations-carry-names); [Delegation and Report audience](../vocabulary.md#defined-terms) (the audience the Statement below scopes by); [Constitution Article 7](../constitution.md#article-7--the-c0-baseline-custom-definitions-and-the-sandbox) (custom definitions, which the terms-introduced part surfaces for ratification); [Web view](../vocabulary.md#def-web-view) (the surface the new clause below conditions its exemption on)
```

Current Statement, byte-exact at the commit named above:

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
vocabulary defines, each with one sentence giving its meaning). The
asks part MUST request the ratification or striking of each term
introduced. A ratified term gains a row in the project's vocabulary.
A struck term is removed from the deliverable. An empty part MUST be
stated, never omitted, in the part's own words: "No asks" for the
asks, "We already covered everything in the document" for what is
already covered, "The content is all new" for what changed, "No
terms introduced" for terms introduced. A report addressed to a
delegating agent (the agent audience) MUST state its status, map its
deliverable, and carry the asks part. It MUST list its terms
introduced when it has any. It MAY omit what is already covered and
what changed. Any substantive report SHOULD
follow the audience-appropriate structure where it fits, without
padding a stated-empty part into a section. The P- rules bind reports
as their purpose admits.
```

Replacement. The only change is one sentence, inserted between the
sentence on a struck term and the sentence on a stated-empty part:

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
vocabulary defines, each with one sentence giving its meaning). The
asks part MUST request the ratification or striking of each term
introduced. A ratified term gains a row in the project's vocabulary.
A struck term is removed from the deliverable. Where a project's [web
view](../vocabulary.md#def-web-view) renders, for the same deliverable
and kept current with it, the asks, what is already covered and what
changed, a report to the principal audience MAY omit those three parts
and MUST instead name the view and point to where it shows them; the
terms-introduced part, and whatever only the reporting session can say
— what it did and what shows it, what it could not do, and what it
recommends — still carry in the report regardless. An empty part MUST
be stated, never omitted, in the part's own words: "No asks" for the
asks, "We already covered everything in the document" for what is
already covered, "The content is all new" for what changed, "No
terms introduced" for terms introduced. A report addressed to a
delegating agent (the agent audience) MUST state its status, map its
deliverable, and carry the asks part. It MUST list its terms
introduced when it has any. It MAY omit what is already covered and
what changed. Any substantive report SHOULD
follow the audience-appropriate structure where it fits, without
padding a stated-empty part into a section. The P- rules bind reports
as their purpose admits.
```

Current Rationale, closing sentences, byte-exact at the commit named
above:

```markdown
...Ratification gives the term a row in the project's vocabulary, a
custom definition under Article 7. A struck term leaves the
deliverable.
```

Replacement. One sentence is appended:

```markdown
...Ratification gives the term a row in the project's vocabulary, a
custom definition under Article 7. A struck term leaves the
deliverable. The web-view exemption follows the same economy as the
agent-audience accommodation: a part another surface already shows,
kept current, earns the reader nothing by repetition in chat, so the
rule stops requiring the repetition and keeps requiring what the view
cannot show — the session's own account of what it did, what it could
not do, and what it recommends, and any term it coined.
```

## The evidencing instance

project-orchestrator's [view](https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-view)
already renders, for a node, its asks and the summary its task carries
at `task_close`. An [attached
assistant](https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-attached-assistant)
session reports to the owner in conversation and, today, restates
those same parts there because W-008 gives it no other option.

This proposal drafts now and completes, as a node, at the artifact:
RU-001 lets a proposal draft before the practice it evidences is
retired, and RU-003 completes a node that targets an external party at
the artifact, not at the party's disposition of it. The node that
carries this proposal, P5-N011, gates at verifying under RU-005
(proposal-class nodes are owner-gated at verifying), so the owner
reviews it there before any copy is carried.

D230 joins this proposal to the next upstream batch: after the batch
of 2026-11-17 (this directory's current cover note) is carried, and
alongside whatever P3-N012's Article 8 amendment proposal (the common
risk catalogue) produces. P3-N012 is held, gated, for the same reason
— D214 keeps one batch in flight at a time — and is not yet drafted.
This proposal's acceptance does not depend on P3-N012's.

## Release-register entry

The entry below is written for the [Release
register](https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/vocabulary.md#def-release-register).
The impact assessment covers every row of the [Portfolio
register](https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/registers/portfolio.md)
at commit `4c7b1dd`: 23 rows, 13 marked implicit C0. No row names a web
view other than project-orchestrator-service's.

```markdown
### Let a report drop a part its reader's own surface already shows

- **PR**: `<PR URL>`. The owner fills this placeholder when the pull
  request is opened.
- **Suggested by**: project-orchestrator, 2026-12-01. The evidencing
  instance is its view and its task-loop documents
  ([plan](https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/plans/p5-n005-attached-assistant.md),
  [vocabulary](https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-view)).
  Its view renders a node's asks and its task's summary at
  `task_close`; an attached assistant's chat report restates both
  today, with no option to point at the view instead.
- **Impact assessment**: every row of the [Portfolio
  register](registers/portfolio.md).
  - project-orchestrator: *accommodated* as the evidencing instance.
    The clause lets its attached-assistant reports point at the view
    instead of restating three of the four parts; nothing it does
    today stops complying if it keeps restating them.
  - Every other row: *accommodated*, because the clause is an
    exemption, marked MAY, conditioned on a project's web view; a
    project with no such view changes nothing, and none but
    project-orchestrator has one on this register today.
  - The vocabulary gains no row; web view and report audience are
    cited as defined.
- **Migration note**: a project with no web view changes nothing. A
  project with one may, per deliverable, let its principal-audience
  report point at the view instead of restating the asks, what is
  already covered and what changed, once it chooses to use the
  exemption; it still owes the terms-introduced part and whatever only
  the reporting session can say.
- **Independence**: this entry does not depend on P3-N012's
  forthcoming proposal, carried in the same batch only by D230 and
  D214's ordering, not by any shared normative text.
```

## What was not done

- The style guide's "Reports and summaries" section mirrors W-008 and
  is not amended here; this proposal confines itself to the rule the
  node asks for. The two will read inconsistently until the
  maintainers amend the mirror too, by this proposal's acceptance or a
  later one.
- No stranger rounds ran on this proposal; its IR's Status is draft.
- `mtool ir check` could not be run over this IR and proposal in this
  task's environment: methodology-tools is not installed here. The
  reviewer, or a session where `mtool` is available, runs the check
  before this proposal is carried.
- The impact assessment did not read the registers of any project
  except methodology and project-orchestrator; it relied on the
  Portfolio register's own rows to say which projects have a web view.

## The ask

project-orchestrator asks the maintainers of majodali/methodology to
accept the clause, accept it with amendments, or reject it, under
[Article 8](https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/constitution.md#article-8--amendments-versions-and-migration)
(amendments, versions, and migration).

Before the proposal is carried, the project-orchestrator owner reviews
it at the hold node P5-N011 offers at verifying, under RU-005. At that
hold the owner approves the proposal for carrying, amends it or
returns it.

- **If accepted, or accepted with amendments**: project-orchestrator
  adopts the accepted wording once released and pinned, migrates its
  pin, and replaces CLAUDE.md's cached four-part block with whatever
  the released text requires there.
- **If rejected**: project-orchestrator keeps the four-part report for
  every attached-assistant reply to the owner, as it does today, and
  does not re-raise the same clause without new evidence.
