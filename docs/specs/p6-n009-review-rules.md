# Specification of P6-N009, The review rules

Reader: the break down step of this node, the session that executes
child B, and the reviewer of its check node and of this node's own.
Node P6-N009, slot C5 of
[P6-N001](../plans/p6-n001-adoption-by-allegro.md). Written by the
specify step T981, 2026-12-07, from [the
plan](../plans/p6-n009-review-rules.md) (T971), the node's note,
P6-N001's note and [specification](p6-n001-adoption-by-allegro.md),
[the acceptance check on a node](p6-n006-acceptance-check-on-a-node.md)
and [its service document](p6-n006-acceptance-check-in-the-service.md),
and this repository's process pages at `1a08c15`.

The owner settled the six review rules on 2026-12-03, in their own
paragraph of P6-N001's note ("4 all agreed"), which is the record.
Neither the plan nor this document reopens one. The plan fixed the
mechanism for the four rules needing one; this document carries the
children as field values, the criteria of child B, the questions this
node's own check node reads, and the limits the four open asks leave.

**The plan's prose stands** except where this document replaces it,
each replacement named where made: *The setting and the withholding
claim*, *The refusal of a second verify by one session*, *The higher
review* and *The review round as a file* are unreopened. One sentence
of *The children* is replaced, in *The children as field values*
below: the three service children take a second specification
document, not this one. The plan's eighteen criteria for P6-N009 are
not restated and are unchanged; *What the open asks leave* names the
two places a parked answer would reach them.

## Outcome

A verify claim can withhold the worker's account, a verify is refused
to the session that closed the previous one, a parent is verified
against its specification's questions, and every round is kept as a
file.

## The children as field values

Four, as the plan cut them: three in the service, one for the pages.
The break down step enters each with `node_add` under its own task,
in the order below, each `specified`, `nextStep` `execute`, `start`
`auto`, and `docs.plan` `docs/plans/p6-n009-review-rules.md`. None
needs a plan step of its own. The `Node` column was filled in by the
break down step, T983, with the identifier each took.

| Slot | Node | Title | `after` | `repository` | `fence` | `docs.spec` |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | P6-N050 | The withholding verify claim | — | majodali/project-orchestrator-service | none | `p6-n009-review-rules-in-the-service.md` |
| A2 | P6-N051 | The verify refusal and the higher review | A1 | majodali/project-orchestrator-service | none | `p6-n009-review-rules-in-the-service.md` |
| A3 | P6-N052 | The review round as a file | — | majodali/project-orchestrator-service | none | `p6-n009-review-rules-in-the-service.md` |
| B | P6-N053 | The review rules in the process pages | A1, A2, A3 | majodali/project-orchestrator | `p6-n009-pages` | this document |

Outcomes, one sentence each:

- **A1**: A project setting gives a verify claim the diff, the changed
  files and the node's documents under their own caps, and marks the
  pull request's description and the worker's close summaries
  withheld.
- **A2**: A verify is refused to the session that closed the node's
  previous one, a node carries the questions its specification fixes,
  and a parent's check node is fired as a higher review.
- **A3**: Every review round is carried in full at the verify close
  and written as a file in the state repository, linked from the
  node's page in the view.
- **B**: This repository's process pages, role pages and vocabulary
  carry the withholding claim, the verify refusal, the higher review
  and the review report, and the service pin is bumped.

Notes on the fields:

- **Why the service children take a second document.** The plan said
  each child takes this node's specification as its `docs.spec`.
  Four criteria lists and this node's own would pass the 300-line
  bound ([how we work](../process/how-we-work.md), Documents), so
  A1's, A2's and A3's are in [the review rules in the
  service](p6-n009-review-rules-in-the-service.md), as P6-N006's two
  service children's were. The cut of the children, one repository
  each, is unchanged.
- **The order.** A2 waits for A1, whose claim its higher review
  extends. A3 waits for nothing: it changes the close, not the claim
  (RU-018). B waits for all three, describing what they build.
- Both repositories are in this project's permanently approved scope
  (RU-016), so no child waits for the owner (D204).
- **The fences.** `p6-n009-pages` is derived from `orchestrator-repo`,
  `select` `docs/`, `.claude/`, `package.json`, `package-lock.json` —
  each character-identical to an entry of the parent's `include`, so
  the admission rule takes it, and `roles` is inherited as `null`.
  The break down step adds it with `fence_add` under its own task,
  needing no approval, before the `node_add` that names it. A1, A2
  and A3 carry none: the registry holds no fence for
  majodali/project-orchestrator-service, and a root fence there is a
  widening and so the owner's — D609, open on P5-N096, asks it, and
  this node does not ask it again. P6-N009 itself carries none,
  having no execute step of its own.
- **No acceptance check.** Under D532 this project's nodes carry
  none, and `orchestrator-repo` leaves a node fenced by it almost no
  disjoint path ([the state model](../process/state-model.md), The
  disjointness rule). Child B carries none, and P6-N009 none.
  Criterion 18's build, tests, lint and format are the children's
  own checks, not an acceptance check.

## Criteria of child B

The pages, read at B's check node.

1. [The task loop](../process/task-loop.md) carries the withholding
   claim: the `review` section and its three settings with their
   defaults, the three blocks a claim gains, what it marks withheld,
   and that a failed read never fails a claim.
2. The task loop carries the verify refusal: what it reads, the four
   cases, that no setting turns it off and no project is exempt, and
   that a refused session stops while a new fire starts another.
3. The task loop carries the higher review: that a check node of a
   parent with work children is one, derived and carrying no new
   field; that its claim answers the parent's `questions`, or names
   its `docs.spec` where it has none; and the `reviewer-higher` fire
   target with its fallback.
4. The task loop carries the review report: `report`'s bounds, the
   three statuses that require it, the file's path and its opening
   block, and that no rendering shows it.
5. [The state model](../process/state-model.md)'s field rules list
   `questions`: the bounds, that absent reads as absent and no state
   file is migrated, which steps and tools write it, that it counts
   as the node's scope, and the refusal while an open `execute` or
   `verify` task stands on the node.
6. The state model names `orchestration/reviews/` where it names the
   files the service owns and writes.
7. [How we work](../process/how-we-work.md) names the withholding
   claim, the verify refusal, the higher review and the report file
   in at most four sentences, each pointing at the task loop.
8. `.claude/agents/reviewer.md` says what a withholding claim gives
   and what it marks withheld, that a `report` is carried at
   `closed`, `blocked` and `needs-judgment`, and that a refused
   verify is not retried: the session stops and reports.
9. `.claude/agents/planner.md` says the specify close delivers the
   node's `questions`, and that a close with `next: "break down"` is
   refused without them.
10. [The vocabulary](../vocabulary.md) carries a row for each term
    D616 ratifies, with this document's wording and the ratifying
    decision and date; a term D616 strikes gains no row, and the
    pages B changes name it in plain words instead.
11. `package.json`'s `project-orchestrator-service` pin is bumped to
    a commit carrying A1, A2 and A3, and `npm run check` passes.
12. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copies current, and `npm run check`, `npm test`, `npm run lint`
    and `npm run format` pass.
13. No page says a reviewer may retry a refused verify, that the
    service judges a report, or that a withholding claim gives the
    worker's account; each sentence B adds names the setting, field,
    refusal or file it describes.
14. B's pull request changes no file the service owns, and this
    project's own `orchestration/orchestrator.json` keeps
    `withholdWorkerAccount` off, the record saying why (P2-N087,
    P2-N051).

## The questions P6-N009's check node reads

P6-N009 has work children, so its own check node is a higher review
(the plan, criterion 11). It carries no `questions` field — A2 builds
that field, and a node broken down before A2 ships carries none — so
its claim names this document, and these are the questions. Read
against this project's goals: one process for every portfolio
project, the owner's attention spent only where it is the owner's,
and the model and context cost kept down.

1. Can a reviewer judge every criterion from a withholding claim
   alone? Name each round that needed something the claim marked
   withheld, and what it was.
2. Did the verify refusal ever stop work rather than route it? Name
   each refused claim, its node, and what the next fire did.
3. Did a higher review read the questions its specification fixes,
   and did it find anything the children's own verifications could
   not reach?
4. Is a round recoverable from its file alone — the node, the task,
   the verdict and the reasoning — with no session transcript?
5. Does this project's own review regime stay as P2-N087 left it, so
   P2-N051 can still compare the two?

## What the open asks leave

The plan's four asks are open and parked (D613 to D616): each is the
owner's, none stops a step, and none may leave this node finished
unanswered ([parked decisions and the run](../process/runs.md)). This
document opens none and answers none. What each leaves:

- **D613, the scheduled task for the higher review.** Nothing waits:
  A2 builds the fallback to the `reviewer` target, and its criterion
  10 is met either way. Until the owner gives a `reviewer-higher`
  trigger, a higher review runs on the reviewer's model, so rule 5's
  stronger model is not yet in force. A known limit, below.
- **D614, where the higher review's questions live.** A2's criteria 4
  to 7 and 9 are written on the ask's default, the `questions` field.
  An answer naming the specification section or nothing in the state
  changes those five criteria and no other; the task that reads the
  answer revises them in this document's companion before A2 is
  executed.
- **D615, this node's own repository.** The four children name their
  own `repository` in the `node_add` call, so either answer changes
  nothing for them. It decides only where P6-N009's own `verify` step
  is claimed from, against pages that live here. A known limit,
  below; a session may not change its own node's scope, which is why
  the plan made it an ask.
- **D616, the three terms.** B's criterion 10 follows the answer, a
  row for each term ratified and none for one struck. The plan's
  criterion 17 asks a row per ratified term, which is the same rule.

## Known limits

- **No fence for the service repository.** A1, A2 and A3 carry none,
  as P6-N006's and P6-N005's service children did: the registry
  holds only `orchestrator-repo` and fences derived from it, all of
  them this repository's paths. A root fence there is the owner's
  (D609), and no node of this line asks for one.
- **The stronger model is not in force until the owner gives the
  trigger.** The fallback runs a higher review on the reviewer's
  model and says so in the fire report, which is honest but is not
  rule 5. D613 holds it.
- **This node's verify is claimed from the service repository** while
  D615 stands, though its evidence is this repository's pages and
  the service's test output. The reviewer checks out both, as
  P6-N006's did before D567.
- **This project exercises none of rule 1.** `withholdWorkerAccount`
  is off here on purpose (P2-N087), so A1's tests are the evidence
  for criteria 2 to 7 of P6-N009, as D532 made A1's tests the
  evidence for P6-N006's criterion 9. Allegro is the first user, and
  P2-N051 is where the two regimes are compared.
- **A round over 60 000 characters is refused.** The session cuts the
  report to the cap and says in it what it cut. No round is split
  across two files.
- **Rule 3 reads the session identifier.** A reviewer that passes a
  label, or another session's identifier, is not refused: the rule
  rests on the identifier being the session's own, as `firedFor`
  does (P2-N113). The role pages already require it.

## Terms introduced

No terms introduced. **withholding claim**, **higher review** and
**review report** are the plan's three, which D616 ratifies or
strikes; B's criterion 10 gives each ratified one a row. **mend**,
**state repository** and **acceptance check** have rows (2026-12-02),
and **the claim's envelope** is P2-N081's.

## References

[The review rules in the
service](p6-n009-review-rules-in-the-service.md), for A1's, A2's and
A3's criteria. [The plan of P6-N009](../plans/p6-n009-review-rules.md),
for the mechanism, each refusal and the children's cut. The node's
note, for slot C5 and the four mechanisms. P6-N001's note, the review
rules paragraph of 2026-12-03, which is the record; its
[plan](../plans/p6-n001-adoption-by-allegro.md), The children, C5, and
[specification](p6-n001-adoption-by-allegro.md), Notes on the fields
and The questions P6-N001's check node reads. [The acceptance check on
a node](p6-n006-acceptance-check-on-a-node.md), for the pattern this
document follows. [The task loop](../process/task-loop.md), The check
node and The verify close's acceptance record; [the state
model](../process/state-model.md), The data model and The disjointness
rule; [the merge rule](../process/merging.md); [parked decisions and
the run](../process/runs.md); [how we
work](../process/how-we-work.md), Documents; [the
vocabulary](../vocabulary.md). D204, D429, D532, D567, D609, D613,
D614, D615, D616, P2-N046, P2-N051, P2-N081, P2-N087, P2-N113,
P2-N141, P5-N096, P6-N005, P6-N006, P6-N007, RU-016, RU-018, RU-019.
