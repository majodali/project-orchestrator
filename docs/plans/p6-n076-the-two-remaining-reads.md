# Blind review: no worker-raised decision in plan_read or run_read (P6-N076)

Status: planned (T1217, 2026-12-14). Child C of
[P6-N068](p6-n068-no-route-to-the-worker.md), which the owner added on
2026-12-14 answering D709 with its default ("All asks agreed as
recommended."). Reader: the session that specifies this node, the
session that executes it, and the reviewer of P6-N068's check node.
Written from the node's note, D709, T1179's verification round,
[the parent's plan](p6-n068-no-route-to-the-worker.md) and
[specification](../specs/p6-n068-no-route-to-the-worker.md), and the
deployed service's own code at `ed9fbcf` (`src/model/workerAccount.ts`,
`src/stateTools.ts`, `test/blindRead.test.ts`), read in a read-only
clone. The title is the owner's own and this step keeps it (rule 9,
docs/process/node-titles.md).

## Outcome

While `review.withholdWorkerAccount` is on, a blind reviewer reading
`plan_read` with no node or `run_read` with a node gets no
worker-raised decision's text and no open `execute` task's account,
both withheld by the same helper as the claim.

## Why this node exists

P6-N068's outcome says "no service read gives a reviewer the worker's
account". Its plan surveyed three reads — the claim's own decisions
block, `plan_read` of the verified node and `open_decisions` — and
child A (P6-N069) closed all three through one helper. T1179, the
first verification round, probed the deployed service at pin `aca439e`
and found two reads the plan never surveyed, both answering a
worker-raised decision's text in full with the setting on. D626 on
P6-N050 was exactly this shape — parked, unanswered, worker-raised —
while T995 verified it.

## What exists today, read in the code at `ed9fbcf`

The helper child A built, `src/model/workerAccount.ts`, already
exports everything this node needs: `blindRead` (is a read of a node,
naming this session, blind), `classifyDecisions` and
`classifyDecisionsOfNode` (is a decision worker-raised, fail closed on
an unreadable origin), `withholdDecisionRecord` and
`withholdExecuteTaskAccount` (A1's own mark). Nothing in it changes.
Three call sites already use it: the claim, `plan_read` with `node`
and `open_decisions`. Two more answer raw records.

1. **`plan_read` with no `node` and no `fence`.** Its last branch
   answers `openDecisions: state.decisions.filter((d) => d.chosen ===
   null)` and `openTasks: state.tasks.filter((t) => t.status ===
   "open")` (`src/stateTools.ts:1618`), whole records, reaching no
   helper. So a parked worker-raised decision's `question` is answered
   in full, and an open `execute` task's `summary`, `notes` and
   `showcase` with it — a descendant in rework has one. The tool
   already takes `session`, the caller's own (`sessionField`,
   `src/stateTools.ts:522`), so nothing new is needed to know the
   caller.
2. **`run_read` with `node`.** It answers `parkedDecisions` as `id`,
   `question` and `chosen` for every parked decision on the named node
   (`src/stateTools.ts:6332`), with no session test and no
   withholding. A budgeted run has such decisions, and Allegro's first
   budgeted run (P6-N012) is where the setting goes on. `run_read`'s
   own `session` input means "whose runs to answer" in its
   `session`-alone form and is unused in the `node` form.

`open_decisions` (`src/stateTools.ts:1628`) is the template for both:
it builds the set of nodes some open decision sits on that fall in a
verification window, reads the settings file only when that set is not
empty, classifies every decision once from one journal read, and then
asks `blindRead` per decision node. The two reads here follow it.

## The rule

No new rule. The two reads join the three the parent's plan fixed,
under the same two tests and the same mark:

- **Which read is blind** is per node, not per call: a record is
  reduced when `blindRead(state, <that record's node>, session,
  settingOn)` says blind — the caller's session holds the open
  `verify` task on that node's own check node or on an ancestor's
  under verification, or no session is named at all, which withholds
  fail closed (D691, the parent's criterion 8). A node neither under
  verification nor below one answers in full, whatever the setting.
- **Which decision is withheld** is `classifyDecisions`'
  worker-raised: its origin task is an `execute` task on the node it
  sits on, with an unreadable origin withheld fail closed and the
  answer naming why.
- **How** is `withholdDecisionRecord` and
  `withholdExecuteTaskAccount`: the fields are marked withheld, never
  dropped, so an answer's shape does not move with the setting.

`run_read`'s `session`, in the `node` form, is read as the caller's
own (ask 1). That is the one input-shaped change, and it adds no key:
the field exists and is unused in that form today.

## What this node does not close

- **The pages in this repository.** `docs/process/task-loop.md`, The
  blind review claim, says "Two more reads, besides the claim" and
  lists three surfaces; `docs/process/how-we-work.md`'s blind review
  sentence names the two. Both are a count this node falsifies, and
  both are in majodali/project-orchestrator, which a child writing to
  the service repository may not touch (the planner's page, and the
  implementer's One repository). Ask 2.
- **The renderings.** T1179 also found that `docs/plan.md` and
  `docs/plan-register.md` render every decision's `question` and
  `chosen` (`src/model/render.ts:113`, `:299`), and that the boundary
  paragraph D692 settled names `orchestration/state.json` and the
  journal but not those two files. That is a further boundary to
  record, not a service read to close, and it is the same pages child.
  Ask 2.
- **The pin.** `package.json`'s `project-orchestrator-service` pin in
  this repository is bumped by a pages child, as it was for A and B
  (P6-N070's criterion 11). No service-repository pull request can
  bump it. Ask 2.
- **The two routes outside the service**, D692's: the pull request's
  body on GitHub and the state file and journal in git. Unchanged.

## Criteria

Checked at P6-N068's check node; a measurement is met by its record
(RU-019).

1. Bare `plan_read`'s `openDecisions` withholds a worker-raised
   decision's text through `withholdDecisionRecord`, under the
   per-node `blindRead` test `open_decisions` uses, keeping every
   other key of the record; a test shows one withheld beside a
   decision on a node outside every verification answered in full.
2. Bare `plan_read`'s `openTasks` marks an open `execute` task's
   `summary`, `notes` and `showcase` withheld through
   `withholdExecuteTaskAccount` when that task's own node is blind to
   the caller, and leaves every other step's task untouched; a test
   shows an `execute` task in rework reduced and a `verify` task
   whole.
3. `run_read` with `node` withholds each parked worker-raised
   decision's `question` and `chosen`, marked withheld rather than
   dropped, under the same two tests; a test shows a parked
   worker-raised decision's shape as `run_read` answers it.
4. `run_read`'s `session` is read as the caller's own in the `node`
   form, its description saying both readings, and a `run_read` with
   `node` and no `session` while the setting is on withholds fail
   closed, as the parent's criterion 8 has `plan_read` do; tests show
   both.
5. Both reads reach the withholding only through
   `src/model/workerAccount.ts`, marking no field withheld their own
   way; a test reduces one decision record through the claim,
   `plan_read` with a node, `plan_read` with none and `run_read`, and
   asserts the four mark the same fields the same way.
6. With `review.withholdWorkerAccount` off, bare `plan_read` and
   `run_read` with `node` answer exactly what they answer today, key
   for key; tests show both.
7. The settings file and the journal are read only when some node the
   answer touches falls in a verification window, as `open_decisions`
   reads them; a test shows a bare `plan_read` answering unchanged
   with no node under verification.
8. A failed journal read never fails either read: the answer names
   what could not be read and why, still answers, and every decision
   classifies as unreadable and is withheld fail closed; tests show
   both reads.
9. The pull request names, for each of the two reads, the line it
   changed at `ed9fbcf` and the test that covers it, so P6-N068's next
   verification round can find them without probing a deployment.
10. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each one named
    in the pull request. `npm run build`, `npm test`, `npm run lint`
    and `npm run format` pass.

## Asks

1. **`run_read`'s `session` in the `node` form.** The field exists and
   means "whose runs to answer" in the `session`-alone form, where it
   is matched by session body; in the `node` form it is unused.
   Options: read it as the caller's own in the `node` form, its
   description saying both readings (criterion 4); withhold
   `parkedDecisions` whenever the setting is on and the named node
   falls in a verification window, reading no session at all; add a
   second input key for the caller's session. Default: the first — it
   is D691's own shape, and the second would withhold from the
   attached assistant and the orchestrator too. Another answer
   rewrites criterion 4 at the specify step.
2. **A fourth child for the pages, the renderings and the pin.** This
   node writes to the service repository only, so the task loop page's
   count, how-we-work's sentence, the boundary paragraph's two further
   files and the pin bump have nowhere to go. Options: add a fourth
   child under P6-N068 in majodali/project-orchestrator, `after` this
   node, with the fence `p6-n006-pages-and-copies` B used; record the
   pages gap as the boundary and leave the count as it stands; close
   P6-N068 with the pages stale and open a node on P6-N001's line.
   Default: the first — P6-N068's own criterion 16 is a pages
   criterion, and its verification reads those pages. Adding the child
   is a `break down` step on P6-N068, not this task's to make.
3. **Whether P6-N068's criteria gain the two reads.** The parent's
   eighteen criteria name three surfaces; the two reads here are
   covered by this node's own criteria, read at the same check node.
   Options: leave the parent's eighteen unchanged, this node's ten
   standing beside them; amend criteria 9 and 12 to name five reads.
   Default: leave them unchanged — a session may not change another
   node's criteria without a task on it, and the check node reads
   both lists. Parked: it stops no step here.

## Terms introduced

No terms introduced. **blind read** and **worker-raised decision** are
P6-N068's, ratified by D693; **the claim's envelope** is P2-N081's;
**higher review** is P6-N009's.

## References

[The parent's plan](p6-n068-no-route-to-the-worker.md) and
[specification](../specs/p6-n068-no-route-to-the-worker.md). [The task
loop](../process/task-loop.md), The blind review claim. [How we
work](../process/how-we-work.md). [Node
titles](../process/node-titles.md). D204, D532, D580, D609, D626,
D691, D692, D693, D709, P2-N087, P6-N009, P6-N012, P6-N050, P6-N069,
P6-N070, RU-016, RU-018, RU-019, T995, T1179.
