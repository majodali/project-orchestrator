# Bounded size of the service's answers (P2-N081)

Reader: the session that specifies or executes this node, and the
owner at its gate. Node P2-N081, child of P2-N001 (Orchestration
service), added at the owner's instruction, 2026-11-27, under D148
(standing). Written by the plan step, T331, 2026-12-01, from the
service's source at `a28139c` of majodali/project-orchestrator-service
(its `main` that day; this repository pins `7022a99`) and from
`orchestration/state.json` at `3e2586e` of this repository.

## Outcome

No answer of the service grows with the whole plan unless the caller
asked for the whole plan, and a session's ordinary calls stay small as
the plan grows.

## What it costs today, measured

Method: a script rebuilt each answer shape from the state file at
`3e2586e` — 785.9 KB, 193 nodes, 314 tasks, 218 decisions — and
measured `JSON.stringify(answer, null, 2)`, the text `ok()` sends
(`src/stateTools.ts:153`). Criterion 15 puts the same measurement in
a test.

| Answer | Today | Driven by |
|---|---|---|
| `plan_read`, bare | 83.4 KB | `nodes`, 75.4 KB, 400 B per node |
| `plan_read`, one node | 2.5 KB median, 42.5 KB max (P2-N073) | the node's note, then its decisions |
| `task_next` / `task_open` | 18.2 KB median, 67.7 KB max (P2-N073) | the ancestors' decisions, then the standing block |
| a write tool | ~0.4 KB (3 warnings) | the whole state's check warnings |

Inside the claim: the claimed node's own record is 0.6 KB median and
17.3 KB at most (31 notes run over 2,000 characters, the longest
17,035). Everything else — the chain of the ancestors' closed
decisions, the ancestors, the tasks, the standing block — is 14.7 KB
median and 43.6 KB at most. The ancestors' decisions reach 29.9 KB
(27 full records, 899 B median each, carrying `options`, `default`,
`rationale` and `decided`). The standing block is 8.5 KB on **every**
claim (27 precedents, 324 B each) and grows by about 320 B with each
new precedent.

## What exists today

Read in the service's source at `a28139c`, not taken from the note.

- **Three shapes build every answer.** `nodeSummary`
  (`src/stateTools.ts:269`) is the per-node line of the bare
  `plan_read`, and nothing else uses it. `brief`
  (`src/stateTools.ts:788`) is what `task_next` and `task_open`
  answer. `writeResult` (`src/stateTools.ts:294`) is what every write
  tool answers.
- **`nodeSummary` already carries no note.** It answers ten fields:
  `id`, `title`, `stage`, `class`, `outcome`, `parent`, `after`,
  `hold`, `start`, `done`. The note's premise, "`plan_read` with no
  arguments answers every node with its note", does not hold at
  `a28139c`; the 400 B per node is `outcome` and `title`.
- **The bare answer also carries** `openDecisions` and `openTasks` as
  full records (4.4 KB for 7 open decisions; no open task that day).
- **The claim carries full decision records.** `decisionsForTask`
  (`src/model/mutations.ts:238`) returns every closed `Decision` on
  the node and its ancestors, whole. `standingDecisions`
  (`src/model/mutations.ts:265`) returns `id`, `question`, `chosen`,
  `source` for every standing decision, and the two lists overlap: a
  standing decision on an ancestor is answered twice.
- **A write answers every check warning.** `writeResult` maps
  `result.warnings` from the check over the whole state, so an answer
  about one node carries warnings about any node.
- **The view is not a caller.** It reads the store itself
  (`src/view/routes.ts:853`, `src/model/store.ts:122`) and no view
  code names `plan_read`. Nothing in the view changes for this node.
- **The state file above 1 MB is already handled**, at the cost of one
  more round trip (`src/planRegister/registerFetcher.ts:95`, `:260`).
  It is at 786 KB.

## Findings the specify step should not re-derive

- **F1. This node cannot carry the repository.** `scopeOf`
  (`src/model/loop.ts:558`) includes `repository`, and `task_close`
  refuses a scope that changed since the task's base commit
  (`src/model/loop.ts:736`). Setting `repository` on this node under a
  task on it forces `needs-judgment`. The children carry it, as the
  note allows and as P2-N080's plan settled for the same reason.
- **F2. The session start hook is not a caller.** It reads
  `origin/main:orchestration/state.json` with git and the service's
  own model code (`plugin/scripts/session_start.ts:163`), never a tool
  answer. The note lists it among the callers to move; it is not one.
- **F3. The smoke test needs only two things.** Check 3 of
  `scripts/smoke-test.sh` passes when the answer carries a
  40-character `sha` and a non-empty `nodes` array. A compact index
  keeps both, so the script is unchanged. Its 128 KB note is about a
  shell environment value and was already fixed by passing the answer
  on standard input.
- **F4. No existing test is rewritten.** `test/stateTools.test.ts:108`
  asserts on the bare answer's `sha`, one `id:class` pair,
  `openDecisions.length` and `counts` — all kept. Its line 354 asserts
  the standing record's keys are exactly `chosen`, `id`, `question`,
  `source`, so the design keeps those four keys and shortens their
  text. `test/loop.test.ts:289` and `test/stateTools.test.ts:344`
  assert decision identifiers only. Tests are added to, not changed.
- **F5. Truncation alone does not bound the standing block.** Cutting
  each precedent's question to 100 characters and its chosen text to
  250 takes the block from 8.5 KB to 8.4 KB: the texts are already
  short. The cost is the count, which only a budget bounds. At 60
  precedents the block would be 18.7 KB on every claim.

## The design

A named budget per answer, enforced in the service, with a stated
order of reduction and a line in the answer saying what was shortened.

### 1. The node index, what bare `plan_read` answers

Four fields per node: `id`, `title`, `stage`, `class`. Measured at
139 B per node, 26.2 KB for 193 nodes, down from 400 B and 75.4 KB.
`openDecisions` and `openTasks` stay as they are: both are bounded by
the process, not by the plan's size. A new optional `detail: true`
answers today's ten fields. `plan_read` with `node` is untouched:
that caller asked for one node, so it gets it whole.

### 2. The claim's envelope

The claimed node's own record is never reduced: its criteria live in
its note (D137). Everything else is bounded.

- **The ancestors' decisions**: `id`, `node`, `question` (cut to 120
  characters), `chosen` (cut to 300), `decided`, `source`. Dropped:
  `options`, `default`, `rationale`, `standing`. A decision already in
  the standing block is not repeated.
- **The standing block**: the four keys it has today, with `question`
  cut to 100 characters and `chosen` to 250. Every precedent is
  named; none is ever dropped, because a precedent binds every task.
- **The tasks**: the five most recent on the node, and a count of the
  rest.
- **`ancestors`, `documents`, `candidates`, `rework`**: unchanged.

Measured over the same state file, the envelope then runs 11.8 KB
median and 21.1 KB at most (P2-N073), down from 14.7 KB and 43.6 KB.

### 3. Graded reduction, when a budget is still exceeded

In this order, each step taken only if the answer is still over
budget, and each named in the answer's `shortened` line:

1. the tasks, to the most recent one;
2. the ancestors' decisions, to `id`, `node`, `question` and `source`;
3. the standing block's `chosen`, to 120 characters;
4. the standing block, to `id`, `node`, `question` and `source`, with
   the line saying each is read in full with `plan_read` on the node
   named.

Never reduced: the claimed node's own record, and the presence of
every standing precedent by identifier.

### 4. A write tool's answer

`warnings` carries, in full, the warnings whose subject is the node
written or one of its descendants, and then a count of the rest with
their subjects' identifiers. The check still runs over the whole
state; only the answer is bounded. The full list stays readable as
`problems` in `plan_read`'s answer.

### 5. The budgets

One module names them, and one test measures every shape against
them:

- the claim's envelope: 24 KB;
- the node index: 200 B per node, and no note or outcome in it;
- a write answer: 4 KB;
- `plan_read` with `node`, and `plan_read` with `detail`: no budget.
  The caller asked for that.

## What this node does not cover

- The size of `orchestration/state.json` itself, and the round trips
  that read and write it: P2-N025.
- The journal's growth: P2-N025.
- Where a node's criteria live: in its note (D137). This node bounds
  what is answered about other nodes, never about the one claimed.
- Paging. The index answers every node, so the orchestrator's
  `plan_read` on a named node (`.claude/agents/orchestrator.md:93`)
  and the smoke test keep working.

## Repository access

P2-N081 claims no repository: F1 shows it cannot take one under its
own task, and a plan step is written in majodali/project-orchestrator
where plans live. The children carry it, set in the `node_add` call
that creates each (RU-016, whose approved scope permanently includes
the service repository):

- C1, C2 and C3: `majodali/project-orchestrator-service`.
- C4: none, so the project's coordinating repository.

All four start automatically: D204 (standing) holds that writing to
the service repository is no longer a reason to wait, and nothing here
needs a credential, a grant or spending.

## Leaf or interior

Interior, four children, cut by feature, the first end to end.

- **C1, the node index and the budgets** (service). §1 and §5: the
  budget module, the index, `detail`, and the test harness that
  measures every shape. A session's bare read drops from 83.4 KB to
  about 26 KB, and the smoke test stays green.
- **C2, the claim's envelope** (service). §2 and §3. `after`: C1.
- **C3, the write answers** (service). §4. `after`: C1; independent of
  C2 (RU-018).
- **C4, what the process page says** (coordinating repository).
  `docs/process/task-loop.md`, `task_next` item 3, which says the
  claim answers "the closed decisions on it and above it, and every
  standing decision, compact". `after`: C2.

## Verification criteria

1. Bare `plan_read` answers each node as exactly `id`, `title`,
   `stage` and `class`, and `openDecisions` and `openTasks`
   unchanged.
2. `plan_read` with `detail: true` answers the ten fields
   `nodeSummary` answers today, and the tool's description says so.
3. `plan_read` with `node` is unchanged: the node whole, its note,
   its tasks, its decisions, its children and `neededBy`.
4. Check 3 of `scripts/smoke-test.sh` passes against the new default,
   and the script is not changed for it (F3).
5. The claim's envelope carries the ancestors' decisions in the lean
   form of §2, and a decision in the standing block is not repeated
   there.
6. The standing block carries every standing decision, by identifier,
   in every claim, at every stage of reduction.
7. The claim's tasks block carries the five most recent and a count of
   the rest.
8. The claimed node's own record is answered whole, with its note, at
   every stage of reduction. A test asserts it for a node whose note
   is over 15,000 characters.
9. Over budget, the answer is reduced in the order of §3 and no other,
   and carries a `shortened` line naming each part reduced and how to
   read it in full.
10. A write tool's answer carries the warnings about the node written
    and its descendants in full, then a count of the rest with their
    subjects' identifiers.
11. One module names every budget of §5, and no budget is written
    anywhere else.
12. With a synthetic state of 200 nodes and 100 standing precedents,
    every claim's envelope is under 24 KB and no precedent is missing
    by identifier. A test shows it.
13. No answer that a caller did not ask for the whole plan in grows
    with the number of nodes: a test builds the claim and a write
    answer over a 193-node state and a 400-node state and asserts the
    envelope and the write answer do not grow with it.
14. `plan_read` with `node` and with `detail: true` are under no
    budget, and a test shows a long note answered in full through
    both.
15. A test records, in its output, the measured bytes of each of the
    four answer shapes over the fixture, and is met by the numbers
    whichever way they fall (RU-019).
16. Each tool's description says what its answer carries and what it
    leaves out, so a session knows before it calls.
17. `docs/process/task-loop.md`, `task_next` item 3, says what the
    claim carries, what is shortened and how a shortened part is read
    in full. The file is at its 300-line bound, so nothing is added
    without a line removed.
18. No existing test is rewritten (F4). A test changed beyond being
    added to is an ask.
19. Build, tests, lint and format pass on each pull request, and no
    pull request changes one of the five files the service owns.

## Asks for the owner

1. **A shortened precedent.** [How we work](../process/how-we-work.md)
   says every task receives all the standing decisions at `task_open`,
   and they bind it. F5 shows the block is 8.4 KB on every claim and
   grows about 320 B per precedent, so a bound must eventually
   shorten it. Options: **A**, the graded reduction of §3 — every
   precedent always named by identifier and question, its chosen text
   shortened or replaced by a pointer only when the budget requires;
   **B**, the standing block is never shortened, and the budget
   applies to the ancestors' decisions and the tasks alone, so a claim
   grows with each new precedent. Default: **A**.
2. **The three terms.** Ratify or strike *answer budget*, *the claim's
   envelope* and *the node index*, added as proposed rows to
   `docs/vocabulary.md`. Default: ratify all three.

## Terms introduced

- **answer budget**: the named maximum size of the bounded part of one
  tool answer, enforced by the service and measured by a test.
- **the claim's envelope**: everything `task_next` and `task_open`
  answer except the claimed node's own record.
- **the node index**: what bare `plan_read` answers — one compact line
  per node, with no note and no outcome.

## References

The node's note, for the owner's instructions of 2026-11-27 and
2026-11-30. P2-N025 (the state file's own size, its round trips and
the journal), P2-N071 (which repository a planning step resolves to,
planned at T330), P2-N080 (`docs/plans/p2-n080-deploy-report.md`,
whose criterion 12 cites this node and whose repository reading F1
follows). D123, D137, D148, D204, RU-016, RU-018, RU-019.
