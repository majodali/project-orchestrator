# No route to the worker's account (P6-N068, children A and B)

Reader: the session that breaks this node down, the sessions that
execute child A or child B, and the reviewer of each one's check node
and of this node's own higher review. The companion of
[the plan of P6-N068](../plans/p6-n068-no-route-to-the-worker.md)
(T1135), whose design — *The rule*, *What this node does not close*
and *The shape of the work* — neither document reopens. Written by
the specify step T1140, 2026-12-08, from that plan, P6-N009's
[plan](../plans/p6-n009-review-rules.md) and
[specification](p6-n009-review-rules.md),
[the task loop](../process/task-loop.md) and
[the state model](../process/state-model.md).

This document holds three things: the two children as field values
with their criteria, the questions this node's own check node reads,
and what the four parked asks leave open.

## Why there are two children

The plan cut them (*The shape of the work*): the rule and its three
surfaces in majodali/project-orchestrator-service, and the pages here.
A session writes to one repository (.claude/agents/implementer.md,
One repository), so a repository boundary is a child boundary. Both
repositories are in this project's approved scope (RU-016), so
neither child waits for the owner (D204). No third child: the rule is
one helper read by three call sites, and cutting it further would
split a helper from the surfaces that prove it.

Child B waits for child A (RU-018, a real dependency): it describes
what A enforces, and its service pin must carry A's commit.

The break down step enters both, with `node_add` naming its task.
RU-020 would have the specification gate enter the children in one
act; the service offers no such act — a `specify` close delivers
`next: "break down"` and the children are added under the break down
task, as T983 added P6-N009's. The substance RU-020 asks for is here:
the children are at the depth a break down task would produce, so
they are entered `specified`, not `identified`
(.claude/agents/planner.md, The break down step).

## The children as field values

| | Child A | Child B |
|---|---|---|
| Title | The withheld worker account in the service's three reads | The blind read in the process pages |
| Outcome | While the blind review setting is on, the claim's decisions block, `plan_read` and `open_decisions` each withhold the worker-raised decisions and the execute account, marked rather than dropped, and answer unchanged with the setting off. | This repository's task loop, how-we-work page, vocabulary and reviewer page carry the blind read, the worker-raised decision, the window and the two routes the service does not close, and the service pin carries child A. |
| Repository | majodali/project-orchestrator-service | majodali/project-orchestrator |
| Stage entered | `specified` | `specified` |
| `nextStep` | `execute` | `execute` |
| `after` | — | child A |
| Fence | none | `p6-n006-pages-and-copies` |
| Acceptance check | none (D532) | none (D532) |
| Criteria | the sixteen below | the ten below |

Notes on the fields:

- **No fence for child A.** The registry holds no fence reaching
  majodali/project-orchestrator-service, and one that did would be a
  root fence, the owner's (D429, D609); the plan declines to ask it
  again.
- **Child B's fence is the one that already exists.**
  `p6-n006-pages-and-copies` derives from `orchestrator-repo` and
  selects `docs/`, `.claude/`, `plugin/agents/`, `package.json` and
  `package-lock.json`. `plugin/agents/` is why: child B edits
  `.claude/agents/reviewer.md` and must sync the generated copy in
  the same pull request (D580), which `p6-n009-pages` forbade and
  which cost P6-N053 a rework round (T1080, D665). No new fence is
  added.
- **This node itself carries no fence** and no acceptance check: its
  work is its children's, as P6-N009 carries neither.
- **Neither child's criteria are measurements**, so RU-019 bites
  nowhere here; each criterion is a thing a reviewer can read off the
  diff, the tests or the file.

## Criteria of child A, the service's three reads

The withheld shape is A1's, unchanged: a field is marked withheld in
the shape `applyWithholding` already marks a pull request's
`description` and an `execute` task's `summary` with
(`src/stateTools.ts`). This child invents no second marker.

1. The `review` section gains no new key: the rule rests on
   `withholdWorkerAccount` alone, read as A1 reads it — absent,
   malformed or wrongly typed reads as the defaults and throws
   nothing. With it off, a verify claim, a `plan_read` and an
   `open_decisions` answer exactly what they answer today, down to
   the last key; tests show all three.
2. A **worker-raised decision** of a node is one whose origin task is
   an `execute` task on that node. The origin is read from the
   decision's `rationale` — `Asked by <taskId> at close.` — against
   `state.tasks`, and otherwise from the journal's `state-written`
   line, as `originsOfDecisions` already reads it for
   `open_decisions`. Tests show a decision of each origin and one
   that is not worker-raised.
3. A decision on the verified node or below it whose origin cannot be
   read is withheld — fail closed — and the answer names it and why;
   a test shows one with neither a matching `rationale` nor a journal
   line.
4. In a blind review claim, each worker-raised decision of the
   verified node keeps `id`, `node`, `decided`, `source` and `parked`,
   and has `question`, `options`, `default`, `chosen`, `rationale` and
   `ownerWords` marked withheld rather than dropped, in A1's shape; a
   test shows D626's shape as the claim answers it.
5. The claim keeps whole every decision that is not worker-raised —
   the owner's, the planner's asks at close, the ancestors' and the
   standing ones — so rule 1 still gives the reviewer the plan; a
   test shows a planner's ask kept beside a worker's withheld.
6. `plan_read` and `open_decisions` take an optional `session`, the
   caller's own, its description the one the write tools give it.
7. A read is blind when the setting is on and the caller's `session`
   holds the open `verify` task on the read node's own check node, or
   on the check node of an ancestor under verification; tests show
   both, including a higher review reading a `done` child.
8. A `plan_read` of such a node naming no `session`, while the
   setting is on, withholds the same, and the answer says the read
   was withheld for want of a session (D691's default); a test shows
   it.
9. Withheld in a blind `plan_read`: every `execute` task's `summary`,
   `showcase` and `notes`, each marked withheld rather than dropped,
   and every worker-raised decision's text as criterion 4 marks it; a
   test shows T987's and D626's records reduced.
10. A blind `plan_read` keeps the `plan`, `specify` and `break down`
    summaries, every `verify` task's `summary` and `findings`, and
    each task's `id`, `step`, `status`, `pr`, `ref`, `session` and
    `model`; a test shows it.
11. `plan_read` of a node that is neither under verification nor
    below one answers in full with the setting on; a test shows one
    node before its verification and once `done`.
12. `open_decisions`, bare and with `node`, withholds a worker-raised
    decision's text under the same rule, keeping `id`, `node`, the
    node's title and the raising `task` and `session`; tests show
    both calls.
13. One helper decides what is withheld for all three surfaces, so
    they cannot drift: the claim, `plan_read` and `open_decisions`
    each reach it, and a test asserts one decision record is reduced
    the same way in all three answers.
14. The view and the hourly triager answer every word: the pull
    request names the read path of each (`src/view/routes.ts`,
    `src/triager/`), showing neither reaches these tools, and a test
    reads a withheld decision's text back through the store.
15. A failed journal read never fails a read: the answer names what
    could not be read and why, and the read still answers; a test
    shows it.
16. No assertion in an existing test is removed or weakened; an
    expectation this behaviour forces is updated and named in the
    pull request (the node's note). The service's build, tests, lint
    and format pass, and the pull request changes no file of a
    project's state.

## Criteria of child B, the pages

1. `docs/process/task-loop.md`, The blind review claim, carries the
   worker-raised decision and how its origin is read; the two reads
   that take a `session`; what each of the three surfaces withholds
   and what it keeps; and the window — a node under verification or
   below one, and no other node, whatever the setting.
2. The same section carries the two routes this node does not close,
   the pull request's body on GitHub and the state file and journal in
   git, in the words D692's answer settles.
3. `docs/process/how-we-work.md`'s blind review claim sentence names
   the two reads, in at most two sentences, each pointing at the task
   loop.
4. `docs/vocabulary.md` carries a row for each term D693 ratifies,
   with the plan's wording and the ratifying decision and date, in
   that file's row shape; a term D693 strikes gains no row, and the
   pages name it in plain words instead.
5. `.claude/agents/reviewer.md` says a blind reviewer passes its own
   `session` on `plan_read` and `open_decisions`, and that a withheld
   field is not to be read another way — not from git, not from the
   pull request's body, not through another session.
6. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
   copies current, the synced copies landing in this same pull
   request.
7. `package.json`'s `project-orchestrator-service` pin is bumped to a
   commit carrying child A, and `npm run check` passes.
8. This project's own `orchestration/orchestrator.json` keeps
   `review.withholdWorkerAccount` false, the record saying why
   (P2-N087, so P2-N051 can compare the two regimes).
9. No page says that a reviewer may read a withheld field another
   way, that `plan_read` or `open_decisions` withhold while the
   setting is off, or that this node closes the two outside routes;
   each sentence B adds names the setting, the field, the tool or the
   route it describes.
10. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass; no assertion in an existing test is removed or weakened;
    and B's pull request changes no file the service owns.

## The questions this node's check node reads

This node's own verification is a higher review (P6-N009's rule 5):
it reads these, not a criteria list.

1. With the setting on, does any service read still answer a reviewer the worker's account — the claim's decisions, `plan_read` of the verified node or one below it, or `open_decisions`?
2. With the setting off, does each of the three reads answer exactly what it answered before this node, key for key?
3. Is every withheld field marked rather than dropped, so an answer's shape does not move with the setting?
4. Does an unreadable decision origin fail closed, and does a failed journal read still answer?
5. Do the pages and the reviewer's page describe the rule the service enforces, with its window and the two routes this node does not close?
6. Can the owner and the triager still read every withheld word?

## What the four parked asks leave

All four are parked: each is the owner's, none stops a step, and none
may leave this node finished unanswered. None is answered here.

- **D691, a blind read naming no session.** Child A's criterion 8
  follows the default: withhold, the answer saying it was withheld
  for want of a session. An answer naming option B (answer in full)
  or C (refuse the read) changes that criterion and no other; after
  A's execute it is a rework of A, not a new child.
- **D692, the two routes outside the service.** Child B's criterion 2
  follows the default: record them as the boundary. Option B (narrow
  a fired blind reviewer's repository scope) and option C (stop the
  service writing a close summary into a pull request body it opens)
  each want work neither child carries — a node on P6-N001's line, or
  a third child here.
- **D693, the two terms.** Child B's criterion 4 follows whichever
  way it falls; nothing else moves with it. *blind read* and
  *worker-raised decision* are used throughout this document on the
  plan's wording, pending the answer.
- **D694, this node's own repository.** It touches no criterion. It
  settles which repository this node's own break down and higher
  review are claimed from; both children name their own repository in
  the `node_add` that enters them, so the break down waits for no
  answer. A session may not change its own node's scope, which is why
  it is an ask.

D677, which this node answers in the owner's option A, stays open and
parked on P6-N009 and gates P6-N067's verification. Closing it is the
owner's or the attached assistant's, not a planner's.

## Terms introduced

None. *blind read* and *worker-raised decision* are the plan's, with
D693 open on them; *blind review claim*, *higher review* and *review
report* are P6-N009's, ratified by D616; *the claim's envelope* is
P2-N081's.

## References

[The plan of P6-N068](../plans/p6-n068-no-route-to-the-worker.md), for
the three reads read in the service's code, the rule and the boundary.
[The specification of P6-N009](p6-n009-review-rules.md) and
[its service children](p6-n009-review-rules-in-the-service.md), for the
setting, child A1's withholding and the pattern these criteria follow.
[The task loop](../process/task-loop.md), The blind review claim, The
higher review and The review report.
[How we work](../process/how-we-work.md).
[The state model](../process/state-model.md).
[Node titles](../process/node-titles.md). D204, D429, D532, D567,
D580, D609, D613, D614, D616, D626, D665, D677, D691, D692, D693,
D694, P2-N051, P2-N081, P2-N087, P6-N001, P6-N009, P6-N053, RU-016,
RU-018, RU-019, RU-020, T987, T995, T1080, T1135.
