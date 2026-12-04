# This project promoted to C2: the record (P6-N003)

Reader: the owner at the ratification, and the reviewer of this
node's check node. Written by the `execute` step, T759, 2026-12-04.
Assumes [the plan](p6-n003-promotion-to-c2.md) and
[the specification](../specs/p6-n003-promotion-to-c2.md) of P6-N003,
which carry the obligation inventory and the twenty governing
criteria. This record answers them; it restates nothing it does not
need to.

## 1. What was read

The methodology tag `v1.6.0` resolves to commit
`3e3482921e7e23bb4ad690b40394bf00b7feb37f` (`3e34829`, as the plan and
the pinned version already name it) — confirmed by cloning the tag and
reading `git rev-parse HEAD`. This repository's commit is `bc903c0`,
the branch's base. Nothing is assumed: every demand below is quoted or
paraphrased from the clone at that commit, and every observation is
from this repository at `bc903c0` or from a command run against it.

## 2. The sweep

`grep -nE "^(### |Applies:)" docs/rules/*.md` over the pinned tree
returns every rule header and its `Applies:` tag. Six rules carry
`[C2+]`, a range that includes C2 but not C1: K-004, K-005, K-006,
K-007, K-008, W-004. The plan found the same six; no difference to
resolve.

Returned by the sweep and not in play, each with the excluding field:
K-009 `[C3]`; Q-001 `[C1+] [type: template]` (already in play at C1,
and excluded by type in any case); M-001, M-002, M-003, M-004 and
W-009 `[type: methodology-corpus]`. The `Q-004` header in
`docs/rules/README.md`, under *Rule ID and header format*, is read in
place: it illustrates the header form for the rule corpus's own
documentation and is not a rule — `docs/rules/quality.md` holds only
Q-001.

## 3. The obligations

| Obligation | Demands | Observed | Where | Disposition |
| --- | --- | --- | --- | --- |
| K-004 | MUST: a Decision register, numbered entries, one line each, a status and a link to the design note | 415 decisions (D001–D416+, RU-001–RU-024) in `orchestration/state.json`, rendered under "Decisions taken" in `docs/plan.md`; no `docs/decisions.md`, no status word, no design-note link | `orchestration/state.json`; `docs/plan.md` | declared as a deviation (edit 3, D415) |
| K-005 | SHOULD, MUST NOT: Risk/Radar/Hypothesis registers when pressure appears; no empty ceremony first | `docs/open-risks.md` (251 lines) is the Risk register. No Radar or Hypothesis register; see §8 | `docs/open-risks.md` | met — no pressure found for the other two |
| K-006 | MUST: one design note per designed area | Eight areas mapped to notes; see §7 | `docs/process/*.md`, `docs/outcome-and-edge-form.md` | met |
| K-007 | MUST: plan documents statused and current | 37 of 43 files carry a Status line in this project's own stage vocabulary, not K-007's four-word one; see §6 | `docs/plans/*.md` | met with a stated reading |
| K-008 | SHOULD: non-developer documentation | The service's view is a hosted view of the plan, decisions and Backlog | majodali/project-orchestrator-service's view | met, no deviation needed (SHOULD) |
| W-004 | SHOULD: provisional until reviewed against reality | Pilot nodes exist to review against real use (P2-N058, P4-N047); measurement criteria throughout the plan | plan nodes generally | met, no deviation needed (SHOULD) |
| Article 9, semantic-audit trigger | additionally auto-triggered past 50% cumulative change since the last audit | `docs/audits.md` does not exist; the audit process creates it on the first delivered audit, so its absence is not a gap | — | met (no audit yet due) |
| Article 9, human PR review | MUST include following traceability links against the branch's rendered tree | This loop's reviewer is an agent; the owner reviews in the view, not the pull request | `docs/process/how-we-work.md`, The task loop | met with a stated reading (edit 4, D416) |
| Article 4, declaration accuracy | duty runs over every declared field, omitted defaults included | Re-read in §5; one field changed (C-tier), the rest confirmed | `docs/classification.md` | met |

## 4. Not a source of obligations, and the two SHOULDs

`docs/practices.md` line 8: "Where a practice here and an extracted
rule differ, the rule corpus is the norm; this document is its
evidenced source material." Its C2+ entries bind this project only
through the six rules of §2 and §3, not on their own.

K-008 and W-004 are SHOULDs. This project follows both (§3); where a
future SHOULD is not followed, the record of that gate states why,
with no deviation entry — a deviation overrides a rule, and declining
a SHOULD is within it. Article 4's bar on silent divergence is met by
this statement.

## 5. The declared fields re-read

| Field | Declared | Read from | Disposition |
| --- | --- | --- | --- |
| C-tier | C2 | This node's own outcome; RU-007 (promotion at the moment this project begins orchestrating C2+ work, P6-N001) | changed — evidence: this record and decision `D511` |
| Pinned methodology version | 1.6.0 | `docs/classification.md`, unchanged since 2026-10-28 | confirmed |
| S-level | S0 | `docs/classification.md`; no secret or credential this project itself holds beyond what RU-016's grants already cover | confirmed |
| Type | component/library | `docs/classification.md`; this project ships no deployed service of its own (the service is a separate repository) | confirmed |
| Target | none/local | `docs/classification.md`; no deployment target | confirmed |
| Workflow | none declared (deployed: false, the omission default) | `docs/classification.md`; still no Workflow declared | confirmed |
| Family | methodology (member), lead majodali/methodology | `docs/classification.md`; composition ratified 2026-08-24, reciprocated in the lead's Portfolio Families section | confirmed |

## 6. Plan documents and their Status lines

Before this node's pull request: of 43 files in `docs/plans/`, 24
carried a Status line (`grep -ilE "^[*_ ]*status[*_ ]*:" docs/plans/*.md
| wc -l` against `ls docs/plans/*.md | wc -l`). The specification,
read at `a0a9a0e`, found 23 of 38 and named nine plan documents without
one; at this node's own base (`bc903c0`) the corpus has grown by five
files since, and the count without one is thirteen, not nine — the
difference named and resolved here, as the specification itself
resolved a six-versus-nine difference against the plan.

The thirteen plan documents, each given a Status line in this pull
request: `p2-n071-break-down-and-repository.md`,
`p2-n080-deploy-report.md`, `p2-n081-bounded-answers.md`,
`p2-n113-fired-session-node.md`, `p2-n116-preview-read-by-service.md`,
`p2-n121-preview-reservation.md`, `p3-n016-w-001-determination.md`,
`p5-n050-view-redesign.md`, `p6-n001-adoption-by-allegro.md`,
`p6-n005-fence-on-a-node.md`, `p6-n008-merge-rule-on-a-node.md`,
`p6-n010-parked-decisions-and-runs.md` and
`p6-n011-what-a-run-measures.md`. The first four of these were already
fixed by the specification's own list (there read as nine); the other
nine are files added to `docs/plans/` after `a0a9a0e`.

The six records gain nothing, each already saying in its own title or
opening lines that it is a record rather than a plan document:
`orchestrator-session-record.md`, `p2-n029-rework-cost-record.md`,
`p2-n033-trial-record.md`, `p2-n046-service-fired-sessions-record.md`,
`p2-n063-verify-before-deploy-record.md`,
`p3-n016-determination-record.md` (and this document, added by this
pull request, follows the same convention). After this pull request:
37 of 44 files carry a Status line; the remaining seven are these six
records plus this one.

**The status word.** The value written is each node's own stage from
`orchestration/state.json` at claim time (`done`, `broken-down`, …),
not K-007's own three-stage vocabulary (`draft → active →
(superseded by X, because Y | closed → Backlog entry)`). No stage of
this project's eight (`identified`, `planned`, `specified`,
`broken-down`, `executing`, `verifying`, `done`, `parked`) is K-007's
own word, and this is not new to this node: every one of the 24
pre-existing Status lines already used this project's own stage
vocabulary (`planned`, `specified`, `broken-down`, `active`, `draft`,
`verifying`), not K-007's. The reading, extended by this node to the
thirteen files it statuses: a plan document's Status line is itself a
rendering of the state file (RU-021, the same shape the K-003 and
K-004 entries above already take), and the state file's own stage
names carry strictly more of K-007's "ruthlessly current" distinction
than a four-word collapse would — the Backlog and `docs/plan.md`
already depend on the finer vocabulary. The rough correspondence,
named because K-007's words have no exact counterpart: `identified` /
`planned` ≈ draft; `specified` / `broken-down` / `executing` /
`verifying` ≈ active; `done` ≈ closed → Backlog entry (the Backlog
`docs/backlog.md` is where it then reads); `parked`, untested by any
file in this pull request, would cite the parking decision, akin to
superseded by X, because Y. This is recorded as a stated reading, not
a deviation: §12 names mtool's mechanical check against it, which this
reading, not a text change, answers; the specification's own
instruction anticipated exactly this ("where a stage has no
counterpart, the record names it... and why").

## 7. The design-note map

| Area | Note |
| --- | --- |
| The plan and its one writer | [how we work](../process/how-we-work.md), The plan and its one writer; [the state model](../process/state-model.md) |
| The task loop | [how we work](../process/how-we-work.md), The task loop; [the task loop](../process/task-loop.md) |
| The state model | [the state model](../process/state-model.md) |
| The plan register's rendering | [the plan register](../process/plan-register.md) |
| The roles | [how we work](../process/how-we-work.md), The roles; `.claude/agents/*.md` |
| Enlistment | [how we work](../process/how-we-work.md), Enlisting a repository |
| Watches and the triager | [how we work](../process/how-we-work.md), Watches and the triager; [runs](../process/runs.md) |
| The outcome-and-edge form | [the outcome-and-edge form](../outcome-and-edge-form.md) |

No area of this list has none: every one has at least one linked note.
This list is the specification's own starting point (§ K-005, K-006
and the two SHOULDs), not a claim that no other designed area exists;
a later node may map more as they are found.

## 8. The companion registers

This project keeps one companion register: the Risk register,
`docs/open-risks.md` (251 lines). Searched outside `docs/archive/` for
each of *Radar* and *Hypothesis* (case-insensitive, whole word): the
only matches are `docs/proposals/registers-as-data-files.md:131`,
naming the methodology's register names in a list, and
`docs/specs/p3-n005-sequence-mode.md:391` and `:402`, calling a table
"a starting hypothesis" in its ordinary sense, not an entry of a
Hypothesis register. Neither is the matching pressure K-005 asks
about: no tracked-but-undesigned workstream calls for a Radar entry,
and no embedded testable bet calls for a Hypothesis register. This
node creates neither register. No second ask is needed: the
specification's own default applied only if the pressure were found.

## 9. K-003 unchanged

K-003 is tagged `[C1+]` in `docs/rules/knowledge.md` — confirmed by
the sweep of §2, which returns it whichever way the C-tier reads. The
promotion neither creates nor retires the K-003 deviation; that entry
in `docs/classification.md`'s deviation register stands unchanged in
substance, only joined by the new K-004 entry (edit 3).

## 10. The Portfolio register row

`docs/registers/portfolio.md` of majodali/methodology, at the pinned
commit, row for this project:

> | project-orchestrator | github.com/majodali/project-orchestrator |
> C1 / S0 / component-library / none-local — pinned 1.5.0 | process
> spec + plugin coordinating role-based agent sessions on portfolio
> projects; `methodology` family member (declared 2026-08-25); owner
> intends C2 Promotion before it orchestrates C2+ projects |

Stale in two ways once this promotion lands: the tier (still C1) and
the pinned version (still 1.5.0, this project having since moved to
1.6.0 on 2026-10-28, itself unreflected there). The route that
corrects it: the owner hand-carries the correction (RU-002), or a
census pass refreshes it (M-001, M-002), neither of which this node
performs. No commit of this node's pull request touches
majodali/methodology.

## 11. The checks

`npm run check` at this pull request's head:

```
plan-state: 0 violation(s), 1 warning(s).
WARNING   invariant 5 P3-N008: is gated and also waits on a dependency not done
```

The one warning is pre-existing and unrelated to this node (P3-N008 is
untouched by this pull request). This pull request changes none of
`orchestration/state.json`, the journal, `docs/plan-register.md`,
`docs/plan.md` or `docs/backlog.md`.

## 12. The form audit

`command -v mtool` answers nothing in this environment. Tried next,
the install route majodali/methodology-tools documents: cloned
majodali/methodology-tools (`1157beb`) and majodali/methodology
(`3e34829`, the same pinned tag) and ran `npm ci`, then
`npm run mtool -- audit form --repo <this repository> --corpus
<the methodology clone>`, both commands succeeding. The attempt and
the tool both worked; the run is the result (RU-019).

At this pull request's head: "form audit (full) — C2 / S0 /
component/library / none/local; in play: 28 rules; version lag: none
(pinned 1.6.0 is latest); deviations: K-003, K-004" and 44 findings,
all violations. By kind:

- **32, K-007.** Seven are "plan has no Status line" against the six
  records of §6 plus this document itself — mtool does not read a
  record's own first lines (K-007's subject is plan documents; the
  plan's own reading, applied since before this node), and this
  document is the seventh record, named as such in §6. Twenty-five are
  "Status ... is outside
  draft → active → (superseded | closed)" against every Status line
  in `docs/plans/` with one, mine and pre-existing alike — §6's stated
  reading, not fixed here, because fixing it would mean rewriting
  every pre-existing plan document's Status line to a coarser word,
  which this node's three deliverables do not ask for and which the
  specification's own instruction anticipated answering by record, not
  by rewrite.
- **1, K-004.** "Decision register missing (docs/decisions.md)",
  although the same run's own deviation line names K-004 as declared.
  mtool's K-004 check looks only for that literal file; it does not
  consult the deviation register before firing. Per this corpus's own
  Article 3 ("where tool and document disagree, the document is right
  — the tool has a bug"), this is the tool's bug, not this project's
  gap, and it is not fixed in this pull request: the fix, if made, is
  majodali/methodology-tools's.
- **9, Article 10, pre-existing.** Broken relative links in
  `docs/archive/` (five files) — out of scope: nothing loads the
  archive (CLAUDE.md, Pointers), and this node's criteria do not touch
  it.
- **2, Article 10, in the specification's own quoted text.**
  `docs/specs/p6-n003-promotion-to-c2.md:72` and `:103` read `plan.md`
  and `process/how-we-work.md` as broken, because mtool resolves them
  relative to `docs/specs/`. Both links are copy-ready text for edits
  3 and 4 of `docs/classification.md` (one level up), where they
  resolve: `docs/plan.md` and `docs/process/how-we-work.md` — correct
  at their destination, carried into this pull request's edits to
  `docs/classification.md` unchanged. Not fixed in the specification,
  which this node's criteria do not authorize changing.

Before this pull request's two edits reached `docs/classification.md`
and `CLAUDE.md`, the same run (at the unpromoted tree) also found
"Article 4 (declaration accuracy); K-002 — Binding block Classification
line ... does not match the declared" against `CLAUDE.md`'s own
Classification line, which still read C1: fixed in this pull request
(`CLAUDE.md`'s line now reads C2, with K-004 added to its Deviations
line).

## 13. The ratification and the terms

Decision `D511` carries the owner's ratification of the amended
declaration, decided 2026-12-04, in the owner's own words: "D511
ratified as it stands." `docs/classification.md`'s promotion
sentence and this record's §5 now cite `D511`; its date, `2026-12-04`,
is the date the promotion lands, filled here by the second execute
task on this same pull request.

No terms are introduced by this node: the plan and the specification
both say so, and nothing in this record adds one.
