# Bounded size of the service's answers — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N081's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N081**, child of
[the orchestration service](../plans/orchestration-service.md),
specifying the design its [plan](../plans/p2-n081-bounded-answers.md)
fixed (T331). The plan decided *what* and *why* — the four answer
shapes measured over the live state file, the node index as bare
`plan_read`'s default, the claim's envelope leaned and then reduced in
a stated order that never cuts the claimed node's record, the write
answers bounded to the node written, every budget in one module, four
children — and that is cited here, not retold. This is a separate
file because the plan stands at exactly 300 lines, its bound
([how we work](../process/how-we-work.md)). Depth is the C1 profile's:
a list a verifier can check, plus the shapes, the order and the
numbers the plan named without fixing. Written against
majodali/project-orchestrator-service at `989e9bf`, its `main` read
2026-12-01; the plan read `a28139c`, and this repository pins
`7022a99`. The owner's two answers changed nothing in the design.

## What the owner settled

**D236 took the plan's default**, option A: the graded reduction of
the plan's §3. A precedent's chosen text is shortened, or replaced by
a pointer to read it in full, only when the budget requires it, and no
precedent is ever dropped by identifier. F7 below says how, inside the
key set an existing test already fixes.

**D237 ratified** *answer budget*, *the claim's envelope* and *the
node index*. The plan's pull request never wrote their rows, so this
task adds all three to [the vocabulary](../vocabulary.md) as ratified,
not proposed. The plan document's "Asks for the owner" section, which
still asks both questions as open, is replaced in this task's pull
request by a record of the two answers.

## Six further findings, beside the plan's F1 to F5

**F6 — a claim answers through `writeResult`.** `task_open` and
`task_close` return through `afterWrite` and then `writeResult`
(`src/stateTools.ts:387`, `:294`), so `committed`, `branch`, `sha`,
`parentSha` and `warnings` sit in the same answer as the brief. The
plan's write budget of 4 KB therefore governs a write that is not a
claim; a claim's whole answer, those five fields included, is under
the claim's budget of 24 KB.

**F7 — the standing record's four keys are already fixed.**
`test/stateTools.test.ts:354` asserts the unreduced standing record's
keys are exactly `chosen`, `id`, `question` and `source`, and
criterion 18 forbids rewriting that test. So no stage of the
reduction adds a key. At stage 4 the `chosen` text is replaced by the
pointer `read in full: plan_read with node <id>`, which is what D236's
option A allows, and the key set is the same at every stage.

**F8 — `problems` drops the subject.** `plan_read` answers the whole
check as `problems`, mapped `severity invariant: message`
(`src/stateTools.ts:457`), while `writeResult` maps a warning
`subject: message` (`:294`). Both lists come from `checkState` over
the whole state (`src/model/store.ts:353`), so they hold the same
findings in two shapes. The plan's §4 sends a session to `problems`
for the warnings a write answer counted rather than carried, and that
pointer resolves only once `problems` names each warning's subject.
Criterion 20 says it must.

**F9 — "the five most recent" tasks has no order today.** `brief`
filters `state.tasks` in file order and answers every task on the
node (`src/stateTools.ts:837`); an open task carries `closed: null`,
so recency cannot be read off `closed`. Order by identifier,
descending: `task_open` assigns the next identifier, so the highest is
the newest and an open task sorts first.

**F10 — the repeated record is exactly a precedent on the chain.**
`decisionsForTask` returns the full closed decisions of the node and
its ancestors (`src/model/mutations.ts:237`); `standingDecisions`
returns every standing decision wherever it arose (`:265`). The
overlap the plan's §2 removes is a standing decision sitting on the
claimed node or one of its ancestors — on this node's own claim,
RU-006 and RU-007, answered twice.

**F11 — every answer is sent twice.** `ok` returns the pretty JSON as
`content[0].text` and the same object as `structuredContent`
(`src/stateTools.ts:153`). A budget measured on the text bounds both
halves, and a session pays for whichever half its client reads.

## The shapes and the numbers the plan left open

**How a budget is measured.** A budget is a count of UTF-8 bytes of
`JSON.stringify(answer, null, 2)`, the text `ok` sends (F11). The same
count measures the four shapes of the plan's table, so the test of
criterion 15 and the budgets of criterion 11 are one number, not two.

**`shortened`.** A field of the answer, `string[]`, absent when
nothing was reduced. One entry per stage applied, naming the part
reduced and how to read it in full, for instance `the standing
decisions: chosen text replaced by a pointer; read one in full with
plan_read on its node`.

**The tasks block.** `tasks` carries the five highest task identifiers
on the node, in descending order (F9), and `tasksOmitted`, the count
of the rest.

**When the reduction runs out.** With all four stages of the plan's §3
applied and the answer still over budget, the service answers anyway.
It drops no precedent by identifier, does not touch the claimed node's
own record, and cuts nothing the order does not name. The last
`shortened` entry then says the budget was still exceeded and by how
many bytes, so the overage reaches the owner through a session's own
answer rather than silently.

**The budgets, and what each governs.**

| Budget | Value | Governs |
|---|---|---|
| the claim's envelope | 24 KB | `task_next` and `task_open`, the whole answer less the claimed node's record |
| the node index | 200 B per node | bare `plan_read`'s `nodes` |
| a write answer | 4 KB | every write tool that is not a claim (F6) |
| none | — | `plan_read` with `node`, and with `detail: true` |

## The four children

Titles, outcomes and the repository each is claimed from, for the
`break down` step. C1, C2 and C3 carry
`majodali/project-orchestrator-service` (RU-016, whose approved scope
permanently includes it); C4 carries none, so the coordinating
repository. All four start automatically: D204 holds that writing to
the service repository is no longer a reason to wait, and nothing here
needs a credential, a grant or spending. Each child's criteria are the
criteria below that name it.

- **C1, the node index and the answer budgets** (service). Outcome:
  bare `plan_read` answers one compact line per node, `detail: true`
  answers today's ten fields, one module names every budget, and a
  harness measures the four answer shapes. Criteria 1, 2, 3, 4, 11,
  13, 14, 15, 16, 18, 19. `after`: none.
- **C2, the claim's envelope** (service). Outcome: a claim answers the
  claimed node whole and everything else lean, reduced in the plan's
  §3 order when over budget, never dropping a precedent by identifier.
  Criteria 5, 6, 7, 8, 9, 12, 13, 16, 18, 19. `after`: C1.
- **C3, the bounded write answer** (service). Outcome: a write tool
  answers the warnings about the node written and its descendants in
  full and counts the rest by subject, and `plan_read`'s `problems`
  names each warning's subject. Criteria 10, 13, 16, 18, 19, 20.
  `after`: C1; independent of C2 (RU-018).
- **C4, what the task loop page says about a claim** (coordinating
  repository). Outcome: `docs/process/task-loop.md` says what a claim
  carries, what is shortened and how a shortened part is read in full.
  Criteria 17, 19. `after`: C2.

## Verification criteria

The plan's nineteen, refined where a finding above requires it, and a
twentieth for the pointer F8 found missing. Each names the child that
meets it.

1. (C1) Bare `plan_read` answers each node as exactly `id`, `title`,
   `stage` and `class`, and leaves `ref`, `sha`, `fetchedAt`,
   `project`, `counts`, `problems`, `openDecisions` and `openTasks` as
   they are.
2. (C1) `plan_read` with `detail: true` answers the ten fields
   `nodeSummary` answers today, and the tool's description says so.
3. (C1) `plan_read` with `node` is unchanged: the node whole with its
   note, its tasks, its decisions, its children and `neededBy`.
4. (C1) Check 3 of `scripts/smoke-test.sh` passes against the new
   default, and the script is not changed for it (F3).
5. (C2) The claim's envelope carries each of the ancestors' decisions
   as `id`, `node`, `question` (cut to 120 characters), `chosen` (cut
   to 300), `decided` and `source`, and a decision also in the
   standing block is not repeated there (F10).
6. (C2) The standing block carries every standing decision by
   identifier, in every claim, at every stage of reduction, with the
   keys `chosen`, `id`, `question` and `source` and no others (F7).
7. (C2) `tasks` carries the five highest task identifiers on the node,
   in descending order, and `tasksOmitted`, the count of the rest.
8. (C2) The claimed node's own record is answered whole, with its
   note, at every stage of reduction. A test asserts it for a node
   whose note is over 15,000 characters.
9. (C2) Over budget, the answer is reduced in the order of the plan's
   §3 and no other, and carries `shortened`, a `string[]` naming each
   part reduced and how to read it in full; with every stage applied
   and the answer still over budget, the answer is sent whole and the
   last entry says by how many bytes the budget was exceeded.
10. (C3) A write tool's answer carries in full the warnings whose
    subject is the node written or one of its descendants, then a
    count of the rest with their subjects' identifiers.
11. (C1) One module names the four budgets of the table above,
    measured as UTF-8 bytes of `JSON.stringify(answer, null, 2)`, and
    no budget is written anywhere else.
12. (C2) With a synthetic state of 200 nodes and 100 standing
    precedents, every claim's envelope is under 24 KB and no precedent
    is missing by identifier. A test shows it.
13. (C1, C2, C3) A test builds a claim and a write answer over a
    193-node state and over a 400-node state and asserts that neither
    grows with the number of nodes.
14. (C1) `plan_read` with `node` and with `detail: true` are under no
    budget, and a test shows a long note answered in full through
    both.
15. (C1) A test records in its output the measured bytes of each of
    the four answer shapes over the fixture, by the rule of criterion
    11, and is met by the numbers whichever way they fall (RU-019).
16. (C1, C2, C3) Each changed tool's description says what its answer
    carries and what it leaves out, so a session knows before it
    calls.
17. (C4) `docs/process/task-loop.md`, `task_next` item 3, says what
    the claim carries, what is shortened and how a shortened part is
    read in full. The file is at its 300-line bound, so nothing is
    added without a line removed.
18. (C1, C2, C3) No existing test is rewritten (F4):
    `test/stateTools.test.ts:108` and `:344`, and `test/loop.test.ts:289`,
    pass unchanged. A test changed beyond being added to is an ask.
19. (all) Build, tests, lint and format pass on each pull request, and
    no pull request changes one of the five files the service owns.
20. (C3) `plan_read`'s `problems` names each warning's subject, so the
    count criterion 10 answers resolves to a readable list (F8).

## What this specification does not cover

What the plan's "What this node does not cover" already excludes: the
size of `orchestration/state.json` and its round trips, and the
journal's growth, both P2-N025; where a node's criteria live (D137);
and paging. Added here: the view, which reads the store directly and
names no tool (the plan's *What exists today*), and the session start
hook, which reads git (F2). Neither changes for this node.

## References

[The plan of P2-N081](../plans/p2-n081-bounded-answers.md), for the
measurements, F1 to F5 and the design its sections 1 to 5 fix.
D236 and D237, the owner's two answers of 2026-12-01. The node's note,
for the owner's instructions of 2026-11-27 and 2026-11-30. P2-N025
(the state file's own size and the journal), P2-N071 (which repository
a planning step resolves to), P2-N080
([its specification](p2-n080-deploy-report.md), whose separate-file
reason and repository reading this one follows). D123, D137, D148,
D204, RU-016, RU-018, RU-019. Service source at `989e9bf`:
`src/stateTools.ts`, `src/model/mutations.ts`, `src/model/store.ts`,
`test/stateTools.test.ts`.
