# The tool points in the pages (P6-N007, child B and the node's own criteria)

Reader: the session that executes child B of P6-N007, and the reviewer
of its check node and of this node's own. Written by the specify step
T1021, 2026-12-07. The design is [the specification of
P6-N007](p6-n007-tool-points-on-a-node.md) — the three decisions, *The
four corrections the service's source forces*, the children as field
values and the known limits — which this document reopens nowhere, and
[the tool points in the
service](p6-n007-tool-points-in-the-service.md) carries children A1 to
A4's own lists. What is here is the two lists read in this repository:
child B's, and P6-N007's own at its check node.

Child B is P6-N060, claimed from and worked in
majodali/project-orchestrator, under the fence
`p6-n006-pages-and-copies`. Both lists are written for ask 1's
default, answered as D637; the specification's *Known limits* names
which of this node's criteria move under the other answer.

## What T1027 corrected

The break down step, T1027, 2026-12-07, entered the five children as
P6-N056 (A1), P6-N057 (A2), P6-N058 (A3), P6-N059 (A4) and P6-N060
(B), and corrected three things in the specification rather than
enter a child it knew the service would refuse or a session could not
finish. Nothing of the design moved.

- **Child B's fence is `p6-n006-pages-and-copies`, not the
  `p6-n007-pages` the specification named, and T1027 added no fence.**
  Criterion 12 below edits `.claude/agents/planner.md`,
  `implementer.md` and `reviewer.md`, and criterion 14 requires `node
  plugin/scripts/sync_agents.ts --check` to report the plugin's copies
  current, so the generated copies under `plugin/agents/` must be
  written in the same pull request. `p6-n007-pages` selects `docs/`,
  `.claude/`, `package.json` and `package-lock.json`, which admit none
  of them. That is exactly where P6-N045 stood mid-execute, and
  **D580** answered it: add a derived fence of `orchestrator-repo` that
  also selects `plugin/agents/`. That fence exists and is
  `p6-n006-pages-and-copies` — resolved `include` `docs/`, `.claude/`,
  `plugin/agents/`, `package.json`, `package-lock.json`, excluding the
  three renderings the service owns, which is exactly this child's
  work. A fence may serve several nodes ([the
  vocabulary](../vocabulary.md), *fence*), so T1027 set that name
  rather than add a fifth, as P5-N099's and P5-N093's specify steps did
  for the same reason. Nothing in this widens what a task may touch, so
  nothing in it is the owner's; a session that finds it too narrow asks
  rather than widens it.
- **Child B's `docs.spec` is this document.** The specification's table
  read "this document" in a table written in the node specification,
  which is where P6-N006's child B's criteria sat; this child's are
  here, as that document's own opening says.
- **A2's and A4's outcomes are one phrase shorter than the
  specification writes them.** Each ran to 41 words and the state's
  bound is 40, so `node_add` was refused naming the count: A2's "has
  not finished" became "is unfinished", and A4's lost "of the four",
  which its own criterion 1 names anyway.

## Criteria of child B

1. [The state model](../process/state-model.md)'s field rules list
   `tools`: the three keys, 0 to 5 names each, the name pattern and
   its bounds, that absent and an absent point read as unnamed and a
   point given empty takes no project default, which steps and tools
   write it, and that it counts as the node's scope.
2. The state model says `tools` adds no invariant and names why: that
   a workflow exists is a GitHub read, which `check` never makes.
3. The state model records the project's `tools` section of
   `orchestration/orchestrator.json` and the effective list, read as
   the effective merge rule is.
4. [The task loop](../process/task-loop.md) describes the execute
   close's **five** checks in their order, the fifth last, naming
   what each answer carries and that the fifth is the only one that
   starts work.
5. The task loop says a close at `blocked` or `needs-judgment` is
   never refused for a tool, and that a planning close is checked
   against none.
6. The task loop describes the verification point: the dispatch at the
   claim, the four fields the answer names, the verdict at the close,
   and that a failure refuses no close, the reviewer judging it
   (D610, RU-019).
7. The task loop describes the after-merge point at all four merges
   the service makes, that no tool refuses or undoes a merge, that the
   verdict is read only after a committing write and on a view page
   load under the merge watch's grace, verdict bound and read cap, and
   the one decision a failure opens with the node staying `done`.
8. The task loop replaces its sentence deferring the three points to
   P6-N007 with what they are, and still says the service holds no
   checkout and runs no project command itself.
9. The task loop or the state model carries the tool run: the line
   pair, its key, its identifier, that nothing of a run reaches the
   state file, and that a line is written even on a refused close
   (D612).
10. [How we work](../process/how-we-work.md) names the tool points
    where it lists what a node carries, in at most three sentences.
11. [The vocabulary](../vocabulary.md) carries a **tool run** row with
    this document's wording, citing D611; the **custom tool** and
    **tool point** rows are unchanged and still match what A1 to A4
    built.
12. `.claude/agents/planner.md` says the specify close delivers the
    node's `tools`; `.claude/agents/implementer.md` says a before-close
    tool may refuse the close and the session calls it again, and that
    the field is not the worker's to change;
    `.claude/agents/reviewer.md` says a verification tool's verdict is
    a result to judge against the criteria, not a failed close.
13. `package.json`'s `project-orchestrator-service` pin is bumped to a
    commit carrying A1 to A4, and `npm run check` passes.
14. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copies current, and `npm run check`, `npm test`, `npm run lint`
    and `npm run format` pass.
15. The task records that this project adopts no custom tool and why:
    its checks already run on every pull request and on `main`, and
    Allegro is the first user. No page says the service runs a project
    command, judges a tool's output, or reruns a run; each sentence the
    child adds names the field, refusal, point or test it describes.

## Criteria of P6-N007

Read at this node's own check node, after all five children.

1. All five children are done, and the pull request of each merged.
2. The service's test output at the verification's commit carries a
   node write accepted with `tools` set at each of the three points,
   one refused for a name failing the pattern or a sixth name, and the
   effective list resolving from the node, from the project's section
   and to empty.
3. The same output carries a `node_update` of `tools` refused while an
   open `execute` or `verify` task stands on that node, naming the
   task, and a close whose node's `tools` differs from the task's
   `base` closing `needs-judgment`.
4. The same output carries one dispatch of
   `.github/workflows/<name>` with exactly one input, `tool`, whose
   value is JSON text carrying the attributes the specification's
   *The one input* lists,
   the fence's resolved paths among them, and one truncated to 8,000
   characters with `truncated` true and no identifying field dropped.
5. The same output carries a verdict read by one listing with no
   poll: `success` passing, another completed conclusion failing, and
   `queued` deciding nothing; and a run created before the dispatch
   not taken.
6. The same output carries an execute close refused for a failed
   before-close tool, naming the workflow, the run's URL and the
   conclusion; one refused for a tool with no verdict yet, naming
   what is running and to call again; one passing all five checks;
   and a second attempt on the same subject commit that starts
   nothing twice (D612).
7. The same output carries a `blocked` or `needs-judgment` execute
   close that no tool refuses, each verdict or its absence named in
   the answer.
8. The same output carries a verify claim answering each started tool
   with its workflow, ref, that it was dispatched and its runs URL,
   and a `closed` verify close recording a failed verdict and
   refusing nothing for it (D610).
9. The same output carries an after-merge dispatch at each of the four
   merges the service makes, after the merge committed; a failing one
   opening exactly one decision on the node naming the repository,
   the workflow, the run's URL and the conclusion, with the node
   `done` and no hold set; and a verdict read only after a committing
   write or a view page load.
10. The same output carries each refusal of RU-013: the workflow
    missing from the dispatched ref, no `workflow_dispatch`, a refused
    dispatch and a refused read, each naming what was required and
    what was found, none passing for want of an answer.
11. A node naming a workflow that does not exist passes
    `plan-state check`, and no invariant mentions `tools`.
12. Nothing of a tool run is in `orchestration/state.json` at the
    verification's commit; the journal carries the line pair.
13. The process pages, role pages and vocabulary describe the field,
    the three points, the five checks and the tool run, contradict no
    test, and the **tool run** row cites D611.
14. This project's nodes name no custom tool, and the record says so
    and why; the App needs no permission beyond D152's `Actions: Read
    and write`.

## References

[The specification of P6-N007](p6-n007-tool-points-on-a-node.md), for
the design, the decisions, the children as field values and the known
limits; [the tool points in the
service](p6-n007-tool-points-in-the-service.md), for children A1 to
A4's criteria; [the plan of
P6-N007](../plans/p6-n007-tool-points-on-a-node.md). [The acceptance
check on a node](p6-n006-acceptance-check-on-a-node.md), *Criteria of
child B*, for the pattern this list follows. [The task
loop](../process/task-loop.md), [the state
model](../process/state-model.md), [how we
work](../process/how-we-work.md), [the
vocabulary](../vocabulary.md), [the merge rule](../process/merging.md),
[the run](../process/runs.md). D152, D204, D218, D429, D532, D580,
D609, D610, D611, D612, D637, D638, P2-N074, P2-N080, P5-N093,
P5-N099, P6-N045, RU-013, RU-016, RU-018, RU-019.
