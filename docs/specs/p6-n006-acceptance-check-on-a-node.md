# Specification of P6-N006, The acceptance check on a node

Reader: the session that executes child B, P6-N045, and the reviewer
of its check node and of this node's own. The break down step, T902,
2026-12-06, entered the three children this document cuts and added
the fence it names. Node P6-N006, slot C3 of
[P6-N001](../plans/p6-n001-adoption-by-allegro.md). Written by the
specify step T840, 2026-12-05, from [the
plan](../plans/p6-n006-acceptance-check-on-a-node.md) (T820), the
node's note, P6-N001's note and
[specification](p6-n001-adoption-by-allegro.md), [the fence on a
node](p6-n005-fence-on-a-node.md) and [the fence in the
service](p6-n005-fence-in-the-service.md), D531, D532, and this
repository's process pages, re-read at `be308e2` by T890.

**Two tasks wrote this.** T840's close was refused, not its work:
`npm run check` was red on every commit of `main`, the service pin
lagging the deployed build, which is R21 and D546. The owner bumped
the pin in majodali/project-orchestrator#214 and lifted the node's
hold on 2026-12-06, and the specify step was offered again. T890
re-read the process pages against `be308e2` and re-delivers T840's
two documents. One criterion changed, child A2's ninth, for the merge
rule P6-N008 landed in between ([the merge
rule](../process/merging.md)); nothing else of the design is reopened.
T840's pull request, #213, is superseded by T890's.

It carries the two decisions the owner took after the plan closed, the
re-cut of the plan's service child, the children as field values, and
the criteria of child B and of this node. The criteria of the two
service children are in [the acceptance check in the
service](p6-n006-acceptance-check-in-the-service.md), a second
document, because one carrying all four lists would pass the 300-line
bound ([how we work](../process/how-we-work.md), Documents).

The plan's prose stands except where this document or that one
replaces it, each replacement named where made: *The field*, *The
disjointness rule*, *The refusals at two closes* and *What this node
does not build, and what it cannot* are unreopened, and the owner's
settlement of 2026-12-02 and 2026-12-03, in P6-N001's note, is the
record of the design. The plan's four criteria lists are superseded:
its child A's become A1's thirteen and A2's fourteen, both in that
document; its child B's become the fifteen below; P6-N006's ten are
restated here to read D531 and D532.

## The two decisions this document carries

- **D531, the terms: ratify both**, with the plan's wording and a
  vocabulary row each. **disjointness rule** and **acceptance record**
  are this line's terms, as D411, D414 and D430 ratified its others.
  Child B's criterion 11 adds the two rows; no branch of a criterion
  is left for a striking.
- **D532, an acceptance check for a node of this project: none yet.**
  This project's nodes carry none, criterion 9 of P6-N006 is met by
  child A1's tests, and Allegro is the first user. The reason is the
  plan's: D429's root fence `orchestrator-repo` includes `docs/`,
  `.claude/`, `plugin/`, `test/` and `package.json`, so under the
  disjointness rule a node fenced by it can name almost no path here.
  Child B carries the record, not an adoption (its criterion 14).

## The re-cut of the plan's service child

The plan cut two children, one per repository, and said the specify
step re-cuts the service child if it will not fit one pull request. It
will not, and the reason is in [the service
document](p6-n006-acceptance-check-in-the-service.md), *Why there are
two service children*. A1 is what a node carries and what a write
refuses; A2 is what a close refuses. The cut keeps one repository per
child, which is P6-N001's requirement (its specification, *Notes on
the fields*), and keeps the plan's order. Nothing else of the plan
changes.

## The children as field values

Three. The break down step, T902, entered all three with `node_add`
under its own task, in the order below, each `specified`, `nextStep`
`execute`, `start` `auto`, and `docs.plan`
`docs/plans/p6-n006-acceptance-check-on-a-node.md`. The `Node` column
holds the identifier each took.

| Slot | Node | Title | `after` | `repository` | `fence` | `docs.spec` |
| --- | --- | --- | --- | --- | --- | --- |
| A1 | P6-N043 | A node's acceptance check and the disjointness rule | — | majodali/project-orchestrator-service | none | `p6-n006-acceptance-check-in-the-service.md` |
| A2 | P6-N044 | The acceptance check's refusals at the two closes | P6-N043 | majodali/project-orchestrator-service | none | `p6-n006-acceptance-check-in-the-service.md` |
| B | P6-N045 | The acceptance check in the process pages | P6-N044 | this repository | `p6-n006-pages` | this document |

P6-N045's `repository` reads `majodali/project-orchestrator`, this
repository, where the table said `null`: the two are the same node's
repository, `null` taking the project's, and D567 had meanwhile set
P6-N006's own field to it, from which a child takes its default.

Outcomes:

- **A1**: A node carries an acceptance check of paths and a command,
  written at its specify close, and every write of it or of the node's
  fence is refused unless each path is provably disjoint from that
  fence.
- **A2**: An execute close whose pull request touches a file inside
  the node's acceptance check is refused, and a `closed` verify close
  on such a node carries the command, its exit code and its bounded
  output or is refused.
- **B**: This repository's process pages, role pages and vocabulary
  carry the acceptance check — the field, the disjointness rule, the
  refusals at both closes, and the reviewer's duty to run the command
  and report what it printed — and the service pin is bumped.

Both repositories are in this project's permanently approved scope
(RU-016), so no child waits for the owner (D204). A2 waits for A1,
there being no field to check a close against before A1; B waits for
A2, describing what A1 and A2 enforce. Nothing else of P6-N001 waits
on them: P6-N009 (C5) and P6-N012 (C8) are `after` this node.

**The fences.** `p6-n006-pages` is derived from `orchestrator-repo`,
`select` `docs/`, `.claude/`, `package.json`, `package-lock.json` —
each character-identical to an entry of the parent's `include`, so the
admission rule takes it, and `roles` is inherited as `null`, every
role. T902 added it with `fence_add` under its own task, needing no
approval, before the `node_add` that names it. A1 and A2
carry none: the registry holds no fence for
majodali/project-orchestrator-service, and a root fence for it is a
widening and so the owner's, which this node does not ask for.
P6-N006 itself carries none, having no execute step of its own.

## Criteria of child B (P6-N045)

1. [The state model](../process/state-model.md)'s field rules list
   `acceptanceCheck`: the three keys and their bounds, the refused
   leading `!`, that absent reads as `null`, which steps and tools
   write it, and that it counts as the node's scope.
2. The state model carries the disjointness rule: the fence read
   resolved, the trailing-slash expansion, the two cases, that the
   refusal is structural and conservative, the four writes it runs
   at, and the two remedies.
3. The state model's invariants list invariant 16, and record that the
   rule is a write-time refusal as well.
4. [The task loop](../process/task-loop.md) describes the execute
   close's four checks in their order, each naming what the answer
   carries, and the three cases not refused.
5. The task loop describes the acceptance record: the three keys, the
   two refusals, the bound at 8,000 characters and the cap at
   200,000, and that a non-zero exit refuses no close and changes no
   stage, the reviewer judging it against the node's criteria
   (RU-019).
6. The task loop says the service runs no acceptance check and holds
   no checkout, and that the three tool points are P6-N007's.
7. [How we work](../process/how-we-work.md) names the acceptance check
   where it lists what a node carries, in at most three sentences.
8. `.claude/agents/reviewer.md` says a `closed` verify close on a node
   with an acceptance check carries the command, its exit code and
   what it printed; that the command is run as written, with no
   argument added and no substitution; and that a non-zero exit is a
   result to judge, not a failed close.
9. `.claude/agents/implementer.md` says the acceptance check is not
   the executing session's to change and its files are not its to
   touch, and that a close touching one is refused and the session
   reverts the change or another node moves the file.
10. `.claude/agents/planner.md` says the specify close delivers the
    node's acceptance check, that every path of it must be provably
    disjoint from the node's fence, and that a derived fence is the
    remedy for a refused pair.
11. [The vocabulary](../vocabulary.md)'s **acceptance check** row
    matches what A1 and A2 built, and **disjointness rule** and
    **acceptance record** each have a row with this document's
    wording, citing D531.
12. `package.json`'s `project-orchestrator-service` pin is bumped to a
    commit carrying A1 and A2, and `npm run check` passes.
13. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copies current, and `npm run check`, `npm test`, `npm run lint`
    and `npm run format` pass.
14. Under D532 this project's state file gains no acceptance check:
    the task records that, and that criterion 9 of P6-N006 is met by
    A1's tests.
15. No page says a session may change its node's acceptance check or
    touch its files, and none says the service runs it; each sentence
    the child adds names the field, refusal, invariant or test it
    describes.

## Criteria of P6-N006

Read at this node's own check node, after all three children.

1. All three children are done, and the pull request of each merged.
2. The service's test output at the verification's commit carries a
   refused node write naming a path not provably disjoint from the
   node's fence, and an accepted write whose paths are.
3. The same output carries a refused execute close naming a file
   inside the node's acceptance check, and an execute close that
   passed all four checks.
4. The same output carries a refused `closed` verify close on a node
   with an acceptance check and no record, and an accepted one
   carrying the command, the exit code and the bounded output.
5. The same output carries a verification closed `closed` whose check
   exited non-zero, the service judging the result nowhere, and a
   refused verify close whose `command` differs from the node's.
6. The process pages describe the field, the disjointness rule and
   each of the four refusals — the node write, the execute close, the
   missing record, the differing command — and contradict no test.
7. The vocabulary's **acceptance check** row matches what was built,
   and **disjointness rule** and **acceptance record** each have a row
   (D531).
8. `plan-state check` passes at the verification's commit, and
   invariant 16 is in the state model's invariants list.
9. This project's nodes carry no acceptance check, and the record says
   so and why (D532); criterion 2's evidence is A1's tests.
10. No page here says a session may change its node's acceptance check
    or touch its files, and none says the service runs it.

## Known limits

- **No fence for the service repository.** A1 and A2 carry none, as
  P6-N019 and P6-N020 did: the registry holds only `orchestrator-repo`
  and fences derived from it, all of them this repository's paths. A
  root fence for majodali/project-orchestrator-service is a widening,
  so the owner's, and no node of this line asks for one.
- **The rule refuses pairs that are disjoint.** Child A1's criterion 8
  fixes the case and its remedies. The plan's reason stands: the
  structural rule is the one the fence's admission rule was built to
  avoid deciding by judgement.
- **Nothing bounds the command's running.** The reviewer runs it in
  its own session, under that session's own limits; the service runs
  nothing and judges nothing. A tool point would bound it, which is
  P6-N007.
- **A baseline is still not an acceptance check.** The plan's section
  stands: the answer is custom tools, P6-N007.

## Asks, answered

Both of the plan's were answered on 2026-12-05, each taking the ask's
default: D531, ratify both terms; D532, no acceptance check for a node
of this project yet. D567, 2026-12-06, set P6-N006's `repository` to
majodali/project-orchestrator, the children naming
majodali/project-orchestrator-service themselves, which T902 did. This
document opens none. The re-cut is the
specify step's to make, the plan having asked for it where child A
will not fit one pull request; `p6-n006-pages` is a derived fence and
so needs no approval; and both repositories are already in scope.

## Terms introduced

No terms introduced. **disjointness rule** and **acceptance record**
are the plan's, ratified by D531, and child B's criterion 11 gives
each a vocabulary row. **acceptance check**, **oracle** and
**baseline** have rows ratified 2026-12-02; the fence's five are
P6-N005's.

## References

[The acceptance check in the
service](p6-n006-acceptance-check-in-the-service.md), for the two
service children's criteria and the reason there are two. [The plan of
P6-N006](../plans/p6-n006-acceptance-check-on-a-node.md), for the
field, the disjointness rule, the refusals and what this node cannot
build. The node's note, for slot C3. P6-N001's note, the
acceptance-check paragraph, which is the record; its
[plan](../plans/p6-n001-adoption-by-allegro.md), The children, C3, and
[specification](p6-n001-adoption-by-allegro.md), Notes on the fields
and the evidence table. [The fence on a
node](p6-n005-fence-on-a-node.md), for the registry and the admission
rule. [The state model](../process/state-model.md), Fences and The
invariants; [the task loop](../process/task-loop.md); [how we
work](../process/how-we-work.md), Documents; [the
vocabulary](../vocabulary.md); [the merge
rule](../process/merging.md), for what finishes a node. D204, D411,
D413, D414, D421, D429, D430, D531, D532, D546, P2-N081, P6-N007,
P6-N008, P6-N009, P6-N010, P6-N012, RU-013, RU-016, RU-019.
