# Blind review with no route to the worker's account (P6-N068)

Status: specified (T1140, 2026-12-08): the two children, their
criteria and this node's questions are in
[the specification](../specs/p6-n068-no-route-to-the-worker.md),
and this node now offers `break down`. Planned by T1135,
2026-12-08. A child of
[P6-N001](p6-n001-adoption-by-allegro.md), added by the owner on
2026-12-08 out of D677, which the reviewer of P6-N009 raised at T1099's
close. Reader: the session that specifies this node, the sessions that
execute its work, and the reviewer of its check node. Written from the
node's note, D677, [the review rules](p6-n009-review-rules.md),
[the task loop](../process/task-loop.md), and the deployed service's
own code at `9e99030` (`src/stateTools.ts`,
`src/model/claimEnvelope.ts`, `src/model/decisionOrigins.ts`), read in
a read-only clone. P6-N009 stays done; this node reopens none of the
owner's six review rules.

## Outcome

With the blind review setting on, no service read gives a reviewer the
worker's account: the claim, `plan_read` of the verified node and
`open_decisions` withhold the worker-raised decisions, the execute
summaries and the showcase titles, which the owner's view shows.

## What exists today, read in the code

`review.withholdWorkerAccount` off is this project's own setting
(P2-N087, so P2-N051 can compare the two regimes) and the shipped
default. On, `applyWithholding` (`src/stateTools.ts`) marks each pull
request's `description` withheld and, through `extraTasks`, the
`summary` of every `execute` task of the verified node (D626, the
union). It returns `undefined` unless `node.kind === "check"`, so it
runs for a `verify` step's claim and for `plan_read` of a check node,
and for nothing else.

Three reads still answer the worker's account. All three are the
service's own answers, not GitHub and not git.

1. **The claim's own decisions block.** `leanDecisions`
   (`src/model/claimEnvelope.ts`) answers every answered decision on
   the node and its ancestors, `question` cut at 120 characters and
   `chosen` at 300. A check node's parent is the verified node, so a
   decision the worker opened at close sits in the chain. D626 on
   P6-N050 is the live case: its `question` is the worker's own
   first-person account of the implementation, its `options` and
   `chosen` name the mechanism chosen.
2. **`plan_read` of the verified node.** With `node` it answers
   `tasks: state.tasks.filter(...)` and
   `decisions: state.decisions.filter(...)` — the whole records, under
   no budget and with no cut: every `summary`, `showcase` title and
   path, and every decision's `question`, `options`, `default`,
   `chosen`, `rationale` and `ownerWords`. T995's finding named the
   summary; the showcase titles and the decision text ride the same
   answer. The verified node is a work node, so `applyWithholding`
   returns `undefined` for it.
3. **`open_decisions`.** Bare or with `node`, it answers each open
   decision's `question`, `options` and `default`, with the task and
   session that raised it. A worker-raised decision that is still open
   — D626 was open and parked while T995 reviewed it — is answered in
   full.

The view and the hourly triager read the store directly
(`src/view/routes.ts`, `src/triager/`), never these tools, so
withholding inside the tools costs the owner and the triager nothing.

## The rule

One rule, one helper, three surfaces. The worker's account is **marked
withheld, not dropped**, as A1 marks a description, so an answer's
shape does not move with the setting.

**A worker-raised decision** of a node is one whose origin task is an
`execute` task on that node. The origin is read from the decision's
`rationale` — `Asked by <taskId> at close.` — against `state.tasks`,
and otherwise from the journal's `state-written` line, as
`originsOfDecisions` already reads it for `open_decisions`. Withheld
are `question`, `options`, `default`, `chosen`, `rationale` and
`ownerWords`; kept are `id`, `node`, `decided`, `source` and `parked`,
so the reviewer knows the decision exists, can see that it gates the
merge, and can ask the owner about it without reading the worker's
words. A decision on the verified node or below it whose origin
cannot be read is treated as worker-raised and withheld — fail
closed, the answer naming it.

**A blind read** is a read, while the setting is on, made for the
blind reviewer of a node under verification. The claim already knows
itself by its step. The two other tools do not, so they take the
caller's `session`, as every write tool does, and a read is blind when
that session holds the open `verify` task on the node's own check
node or on the check node of an ancestor under verification — the
higher review's case, where the workers are the children's
implementers and the children are already `done`. A read of such a
node naming no `session` is blind too (ask 1).

Withheld in a blind read, past the decisions above: each `execute`
task's `summary`, its `showcase` titles and paths, and its `notes`.
Kept: the `plan`, `specify` and `break down` summaries, which rule 1
gives the reviewer on purpose; every `verify` task's own summary and
`findings`, which are the previous reviewer's account; and each task's
`id`, `step`, `status`, `pr`, `ref`, `session` and `model`. "Account"
here is the worker's telling of the work, not the identity of the
session that did it: rule 3's refusal already reads a previous
reviewer's `session`, and hiding identifiers is no part of this node.

A node that is neither under verification nor below one answers in
full, whatever the setting, so a `done` node's record stays whole for
every later reader.

A failed journal read never fails a read: the answer names what could
not be read and why and still answers, as A1's reads do.

## What this node does not close

The rule covers the service's answers. Two routes lie outside it, and
are written here so no reader takes "no route" wider than it is.

- **The pull request on GitHub.** When a session closes with `branch`
  rather than `pr`, the service opens the pull request with the
  close summary as its body (`src/stateTools.ts`). The claim withholds
  `description`; GitHub serves it to any session that can read the
  repository, as it serves the commit messages.
- **The state file and the journal in git.** `orchestration/state.json`
  carries every summary and every decision in full, on `main` of the
  state repository. In Allegro the state repository
  (majodali/allegro-plan, D402) is not the work repository
  (majodali/allegro), so a blind reviewer fired in the work repository
  reaches it only if its own repository scope reaches it. In this
  project the two are one repository, and the setting is off here.

Ask 2 is whether to record that as the boundary or add a node that
narrows a fired reviewer's scope.

## The shape of the work

Two repositories, so one child each, as P6-N009 cut its own: the rule
and its three surfaces in majodali/project-orchestrator-service, and
the pages in majodali/project-orchestrator, `after` the service child
it describes. Both are in this project's approved scope (RU-016), so
neither child waits for the owner (D204). The specify step T1140
delivered `next: "break down"` and the six questions this node's
higher review reads, and neither it nor the break down waited on ask
4: each child names its own repository in the `node_add` that enters
it. T1179's round found two more reads; a third child closes them (D709).

## The children

A and B from the break down step T1143, entered `specified` and needing
no plan step of their own, with this document as their `docs.plan`,
[the specification](../specs/p6-n068-no-route-to-the-worker.md) their
`docs.spec` and their criteria on the node as well; and C, P6-N076,
which the owner added on 2026-12-14 out of D709 and whose own plan is
[p6-n076-the-two-remaining-reads.md](p6-n076-the-two-remaining-reads.md).
None of the three carries an acceptance check (D532).

| | A, P6-N069 | B, P6-N070 |
|---|---|---|
| Title | The withheld worker account in the service's three reads | The blind read in the process pages |
| Repository | majodali/project-orchestrator-service | majodali/project-orchestrator |
| `after` | none | A, whose commit B's service pin carries (RU-018) |
| Fence | none: the registry holds none for the service repository and a root fence there is the owner's (D609, open on P5-N096), which this node does not ask again | `p6-n006-pages-and-copies`, the existing derived fence reaching `plugin/agents/`, so the reviewer page's generated copy is synced in the same pull request (D580, D665) |
| Criteria | the specification's sixteen of *Criteria of child A* | its ten of *Criteria of child B* |

## Criteria

Checked at this node's check node; a measurement is met by its record
(RU-019).

1. The `review` section gains no new key: the rule rests on
   `withholdWorkerAccount` alone, read as A1 reads it. With it off, a
   verify claim, a `plan_read` and an `open_decisions` answer exactly
   what they answer today, down to the last key; tests show all three.
2. A decision's origin is read from `rationale` (`Asked by <taskId> at
   close.`) against `state.tasks` and otherwise from the journal, as
   `originsOfDecisions` reads it; a decision is worker-raised when
   that task is an `execute` task on the node. Tests show both
   origins and one that is not worker-raised.
3. A decision on the verified node or below it whose origin cannot be
   read is withheld, the answer naming it and why; a test shows one
   with neither a matching `rationale` nor a journal line.
4. In a blind review claim, each worker-raised decision of the
   verified node has `question`, `options`, `default`, `chosen`,
   `rationale` and `ownerWords` marked withheld rather than dropped,
   keeping `id`, `node`, `decided`, `source` and `parked`; a test
   shows D626's shape as the claim answers it.
5. The claim keeps whole every decision that is not worker-raised —
   the owner's, the planner's asks at close, the ancestors' and the
   standing ones — so rule 1 still gives the reviewer the plan; a test
   shows a planner's ask kept beside a worker's withheld.
6. `plan_read` and `open_decisions` take an optional `session`, the
   caller's own, described as the write tools describe it.
7. `plan_read` of a node withholds when the setting is on and the
   caller's `session` holds the open `verify` task on that node's
   check node, or on the check node of an ancestor under verification;
   tests show both, including a higher review reading a `done` child.
8. A `plan_read` of such a node naming no `session`, while the setting
   is on, withholds the same, and the answer says the read was
   withheld for want of a session (ask 1); a test shows it.
9. Withheld in a blind `plan_read`: every `execute` task's `summary`,
   `showcase` and `notes`, each marked withheld rather than dropped,
   and every worker-raised decision's text as criterion 4 marks it; a
   test shows T987's and D626's records reduced.
10. A blind `plan_read` keeps the `plan`, `specify` and `break down`
    summaries, every `verify` task's `summary` and `findings`, and
    each task's `id`, `step`, `status`, `pr`, `ref`, `session` and
    `model`; a test shows it.
11. `plan_read` of a node that is neither under verification nor below
    one answers in full with the setting on; a test shows one node
    before its verification and once `done`.
12. `open_decisions`, bare and with `node`, withholds a worker-raised
    decision's text under the same rule, keeping `id`, `node`, the
    node's title and the raising `task` and `session`; tests show both
    calls.
13. The view and the triager answer every word: the pull request names
    the read path of each, showing neither reaches these tools, and a
    test reads the withheld decision's text back through the store.
14. A failed journal read never fails a read: the answer names what
    could not be read and why, and the read still answers; a test
    shows it.
15. `review.withholdWorkerAccount` stays `false` in this project's own
    `orchestration/orchestrator.json` (P2-N087).
16. `docs/process/task-loop.md`, The blind review claim, carries the
    worker-raised decision, the two reads, the window and the two
    routes this node does not close;
    `docs/process/how-we-work.md`'s blind review claim sentence names
    the two reads; `docs/vocabulary.md` carries a row for each term
    ask 3 ratifies.
17. `.claude/agents/reviewer.md` says a blind reviewer passes its own
    `session` on `plan_read` and `open_decisions`, and that a withheld
    field is not to be read another way, with `node
    plugin/scripts/sync_agents.ts --check` current.
18. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces is updated and named in the
    pull request (the node's note). Build, tests, lint and format pass
    on each pull request, and no pull request changes a file the
    service owns.

## Asks

All four are parked: each is the owner's, none stops this node's next
step, and none may leave the node finished unanswered.

1. **A blind read that names no session.** `plan_read` and
   `open_decisions` cannot see who calls them, so the withholding
   rests on the caller naming itself. Options: withhold, the answer
   saying it was withheld for want of a session; answer in full, only
   a read naming the blind reviewer's own session withheld; refuse
   such a read outright rather than reduce it. Default: withhold, the
   answer saying why. Criterion 8 follows the answer, and another
   answer changes it at the specify step.
2. **The two routes outside the service.** The pull request's body on
   GitHub and the state file in git both carry the worker's account.
   Options: record them as the boundary, in this plan and the task
   loop page; add a node that narrows a fired blind reviewer's
   repository scope so the state repository is unreachable; also stop
   the service writing a close summary into a pull request body it
   opens. Default: record them as the boundary.
3. **The two terms.** Ratify or strike **blind read** and
   **worker-raised decision**, each with this document's wording and a
   vocabulary row (criterion 16). Options: ratify both; ratify one and
   strike the other; strike both, the pages naming each in plain
   words. Default: ratify both.
4. **This node's own repository.** P6-N068 carries `repository:
   majodali/project-orchestrator-service`, while its plan, its pages
   child and its verification are in majodali/project-orchestrator.
   P6-N009's ask 3 and D567 settled the same case the other way.
   Options: set it to majodali/project-orchestrator, the service child
   naming the service itself; leave it. Default: the first — a session
   may not change its own node's scope, so this is an ask.

D677, which this node answers in the owner's option A, is still open
and parked on P6-N009 and gates P6-N067's verification. Closing it is
the owner's or the attached assistant's, not this task's: the planner
holds no `decision_close`.

## Terms introduced

- **blind read**: a read of the service made, while
  `review.withholdWorkerAccount` is on, for the blind reviewer of a
  node under verification — the claim, and `plan_read` or
  `open_decisions` named with that reviewer's session.
- **worker-raised decision**: a decision whose origin task is an
  `execute` task on the node it sits on.

Ask 3 ratifies or strikes both. No other term is new: **blind review
claim**, **higher review** and **review report** are P6-N009's, and
**the claim's envelope** is P2-N081's.

## References

[P6-N009's plan](p6-n009-review-rules.md) and
[specification](../specs/p6-n009-review-rules-in-the-service.md), for
the six rules, the setting and child A1. [The task
loop](../process/task-loop.md), The blind review claim. [How we
work](../process/how-we-work.md). [The state
model](../process/state-model.md). [P6-N001's
plan](p6-n001-adoption-by-allegro.md). D204, D402, D567, D609, D626,
D677, P2-N051, P2-N081, P2-N087, P6-N012, RU-016, RU-018, RU-019,
T987, T995, T1099.
