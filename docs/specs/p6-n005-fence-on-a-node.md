# Specification of P6-N005, The fence on a node

Reader: the session that breaks this node down, the session that
executes either child, and the reviewer of their check nodes and of
this node's own. Node P6-N005, slot C2 of
[P6-N001](../plans/p6-n001-adoption-by-allegro.md). Written by the
specify step, T566, 2026-12-03, from
[the plan](../plans/p6-n005-fence-on-a-node.md) (T561), the node's
note, P6-N001's [specification](p6-n001-adoption-by-allegro.md) (The
children as field values, What each child's plan step reads), D413 and
D414, and this repository's process pages at `a0a9a0e`.

The owner settled the fence itself, and the plan fixed the field, the
two refusals and the two children. This document reopens none of
them. It carries the two decisions the owner took after the plan
closed, fixes what the plan left to the matcher, and gives the break
down step the children as field values.

## The two decisions this document carries

- **D413, the matcher: add `picomatch`.** The plan's default was a
  matcher written in the service. The owner chose the dependency, so
  the plan's pattern syntax is now a configuration of someone else's
  matcher, not a specification of our own. *The matcher* below fixes
  that configuration, and amendment A2 replaces child A's criterion 2.
- **D414, `fenceRequired`: ratified, with the plan's wording and a
  vocabulary row.** Child A's criterion 14 and child B's criterion 9
  stand; the "struck" branch of child B's criterion 9 is gone
  (amendment B9).

## The matcher

**The dependency.** `picomatch`, a direct dependency of the service,
pinned to an exact version on the 4.x line (4.0.7 on 2026-12-03),
MIT, no dependencies of its own. TypeScript types ship separately;
see *Readings*.

**The options**, passed on every match, so the plan's syntax holds:

| Option | Value | Why |
| --- | --- | --- |
| `dot` | `true` | A path segment beginning with `.` is an ordinary segment. `.github/`, `.claude/` and `.mcp.json` are real paths in these repositories, and a fence must not let one through a wildcard unseen. |
| `nocase` | `false` | Matching is case-sensitive, as the plan says. |
| `nobrace` | `true` | `{a,b}` is not in the plan's syntax. |
| `noextglob` | `true` | `+(a)`, `@(a)`, `!(a)` are not in the plan's syntax. |
| `noglobstar` | `false` | `**` crosses segments, as the plan says. |
| `nonegate` | `true` | The service, not the matcher, reads a leading `!`. |

**What the service does before it calls the matcher.**

1. **Splits by `!`.** A pattern beginning with `!` is an excluding
   pattern; the service strips the `!` and keeps the remainder as the
   pattern to match. Every other pattern is an including pattern.
   Negation never reaches `picomatch`.
2. **Expands a trailing `/`.** `docs/` becomes `docs/**`. `picomatch`
   matches no file path against a pattern ending in `/`, so without
   this the plan's directory form would match nothing.
3. **Matches nothing else.** No other rewriting. A pattern is used as
   written, against a repository-relative path with forward slashes
   and no leading `/`.

**The syntax the schema admits.** `*`, `?`, `**`, a trailing `/`, a
leading `!`, and literal characters. A pattern carrying `{`, `}`,
`(`, `)`, `[`, `]`, or a `!` anywhere but the first character, is
refused by the schema, so the accepted syntax is exactly the
documented one and no pattern silently means something else
(amendment A1). The plan's other refusals stand: no leading `/`, no
`\`, no `..` segment, no empty pattern.

**Inside the fence**, unchanged from the plan: at least one including
pattern matches and no excluding pattern does. Order does not matter.
A fence of only excluding patterns includes nothing and is refused.

## The field in the state file

- `fence` is absent or `null` on every node written before child A
  ships, and absent reads as `null`. Nothing migrates the file and no
  invariant is added (the plan, *The field*).
- The renderings do not show a node's fence: `docs/plan.md`,
  `docs/plan-register.md` and `docs/backlog.md` are unchanged, so
  invariant 9 holds over a state file that carries one. The view's
  node page is P5 line work and is not this node's (amendment A18).
- `task_open`, `task_next` and `plan_read` answer the fence as part of
  the node's own record, which P2-N081 answers whole and never
  reduces. Child A's criterion 15 is met by that, not by a change to
  the envelope's budget.
- `fenceRequired` is a key of the project's
  `orchestration/orchestrator.json`, beside `maxReworkRounds` and
  `checkAfterMinutes`, read at the write and not stored in the state
  file. It stays absent, which reads as `false`, in this project.

## The order of the checks at an execute close

`task_close` on an `execute` step applies, in this order, and stops at
the first that fires:

1. **Scope changed** (today's rule, now counting `fence`): the task
   closes `needs-judgment` and the node is gated. Not a refusal:
   something is committed.
2. **The base** is not the default branch of the pull request's
   repository: refused, naming both, nothing committed. It fires
   whether or not the node has a fence.
3. **A file outside the fence**: refused, naming up to ten files and
   counting the rest, nothing committed.

The base before the fence, because a wrong base makes the changed
files the wrong set to judge. A close at status `blocked` or
`needs-judgment` is recorded and names the files outside the fence in
its answer, as the plan says (amendment A17).

## The GitHub reads

Both reads use the App's existing `Pull requests: Read` and
`Metadata: Read`; no new permission.

- **Changed files**: `GET /repos/{owner}/{repo}/pulls/{number}/files`,
  paged at 100, every page read. A renamed file contributes both
  `filename` and `previous_filename`. A removed file counts like any
  other. Over 3000 files, the endpoint's cap, the close is refused
  naming the cap (the plan).
- **The default branch**: `GET /repos/{owner}/{repo}`,
  `default_branch`, compared with the pull request's `base.ref`. Read
  at the close, not cached.
- Either read failing refuses the close, naming the reason. No close
  passes for want of an answer (RU-013).

## Readings

- **Widening is the owner's.** A `node_update` of `fence` naming an
  open `execute` task on that same node is refused (the plan), and
  every write to a node needs an open task. So a session whose close
  was refused for a stray file closes `needs-judgment` with the ask,
  and the fence is corrected only by the owner's own words as
  `ownerInstruction`. This is the plan's "not the worker's to widen"
  read all the way through. Ask 1 asks whether to keep it.
- **`@types/picomatch`** (4.0.3, MIT, no dependencies) is the
  TypeScript form of D413's grant, not a second dependency; a local
  `declare module 'picomatch'` of about ten lines serves if the owner
  reads the grant more narrowly.
- **The first fence in this project's file** is written by child B's
  execute task, not by the break down step: the schema does not
  admit the field until child A has shipped and deployed. Amendment
  B10 carries it, and P6-N005's criterion 2 is met there.

## The children as field values

Two, as the plan cut them. The break down step enters both with
`node_add` under its own task, A first, each `specified` with
`nextStep` `execute`, `start` `auto`, and
`docs: { plan: "docs/plans/p6-n005-fence-on-a-node.md", spec:
"docs/specs/p6-n005-fence-on-a-node.md" }`. Neither carries `fence`:
the field does not exist yet.

| Slot | Title | `after` | `repository` |
| --- | --- | --- | --- |
| A | The fence field and the execute close's refusals | — | majodali/project-orchestrator-service |
| B | The fence in the process pages | A | null |

Outcomes, as the plan wrote them:

- **A**: The state file carries a node's fence, written at its
  specify close, and an execute close reads its pull request's
  changed files and its base and refuses what the fence or the
  default branch forbids, naming it.
- **B**: This repository's process pages and role pages carry the
  fence: the field and its syntax, which step writes it, and the two
  refusals at an execute close.

Neither repository is new to the project, so neither child waits for
the owner (D204, RU-016). B waits for A because it describes what A
enforces; nothing else of P6-N001 waits on either, beyond C3.

## Amendments to the plan's criteria

The plan's three lists stand, with these amendments. Child A then has
eighteen criteria, child B ten, and P6-N005's eight are unchanged.

- **A1, extended.** The schema also refuses a pattern carrying `{`,
  `}`, `(`, `)`, `[`, `]`, or a `!` after the first character. A test
  covers each refusal.
- **A2, replaced.** `picomatch` is a direct dependency at an exact
  4.x version, the lockfile shows it brings no transitive dependency,
  and it is called with the six options of *The matcher* and with the
  `!` split and the trailing-slash expansion done before the call. A
  table-driven test covers `*`, `?`, `**`, a trailing `/`, a plain
  path, an excluding pattern and a path whose segment begins with
  `.`, each with a path inside and a path outside.
- **A17, new.** The three checks fire in the order of *The order of
  the checks*, and a close whose pull request has both a wrong base
  and a file outside the fence is refused naming the base. A test
  shows it.
- **A18, new.** `plan_read` and `task_open` answer a node's fence,
  `render`'s output over a state file carrying one is unchanged, and
  `plan-state check` passes over it, so invariant 9 holds.
- **B1, extended.** The state model's syntax section also records the
  dotted-segment rule, the trailing-slash expansion, the refused
  characters, and that the matcher is `picomatch` configured so the
  documented syntax holds (D413).
- **B6, extended.** `.claude/agents/planner.md` also says that
  widening a fence is the owner's, by whichever path ask 1 settles;
  `.claude/agents/implementer.md` says a refused close names the
  files outside the fence.
- **B9, settled.** D414 ratified `fenceRequired` with the plan's
  wording, so the vocabulary gains its row; the struck branch is
  gone.
- **B10, new.** Under its own execute task, `node_update` sets a
  fence on one node of this project's state file other than child B
  — child A, whose touched paths are then known — and `plan-state
  check` passes over the file. Where the service refuses a write to a
  `done` node, the fence goes on P6-N005 instead and the task says
  which.

## The evidence each of P6-N005's criteria is met by

| # | Read at the check node |
| --- | --- |
| 1 | Both children `done` in the state file; each child's pull request merged. |
| 2 | The state file at the verification's commit, the node amendment B10 named, and `npm run check`. |
| 3 | The service's test output at that commit: the two refusal tests of criteria 7 and 10. |
| 4 | The same output: the passing close of criterion 11 and of A17. |
| 5 | `docs/process/state-model.md` and `docs/process/task-loop.md` read against that output. |
| 6 | The vocabulary's **fence** row read against the schema and the matcher. |
| 7 | D413 and D414, closed, read against A2 and child A's criterion 14. |
| 8 | `orchestration/orchestrator.json` has no `fenceRequired` key, and no node of this project is held for want of a fence. |

## The questions this node's check node reads

- Does a session reading only the process pages know which paths it
  may touch, which step wrote them, and what happens at its close?
- Can the reviewer tell, from the service's test output alone, that
  each refusal fires and that neither is unconditional?
- Does any sentence of the process pages describe behaviour the
  service does not have?

## Asks

1. **Who widens a fence, and the word for it.** *Readings* makes
   widening the owner's, by `ownerInstruction`, because a node with
   an open execute task refuses a `node_update` of `fence` and a
   write needs an open task. Also ratify or strike the term
   **widening**. Options: keep it the owner's, by `ownerInstruction`,
   and ratify the term; have the service offer the `specify` step
   again when a fence refusal gates the node, so the planner widens
   it under that task, and add one criterion to child A; keep it the
   owner's but strike the term and say "a change that adds a path".
   Default: keep it the owner's, by `ownerInstruction`, and ratify
   the term, which adds nothing to build.

## Terms introduced

- **widening**: a change to a node's fence that adds a path the fence
  did not include, as against narrowing, which removes one. Ask 1
  asks for its ratification or its striking.

No other term is new. **fence** and **acceptance check** have their
vocabulary rows; `fenceRequired` is ratified by D414.

## References

[The plan of P6-N005](../plans/p6-n005-fence-on-a-node.md), for the
field, the refusals, the children and the three criteria lists. The
node's note, for slot C2 and the owner's words. P6-N001's
[plan](../plans/p6-n001-adoption-by-allegro.md) and
[specification](p6-n001-adoption-by-allegro.md). [The state
model](../process/state-model.md), field rules and invariants 6 and 9.
[The task loop](../process/task-loop.md), `task_close` and Pull
requests and done. [The vocabulary](../vocabulary.md). D204, D413,
D414, P2-N071, P2-N081, RU-013, RU-016, RU-018, RU-019.
