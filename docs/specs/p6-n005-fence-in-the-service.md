# Specification of the fence in the service (P6-N005, A1 and A2)

Reader: the session that executes child A1 or child A2 of
[P6-N005](p6-n005-fence-on-a-node.md) and the reviewer of their check
nodes. Written by the specify step T579, 2026-12-03, from D421, the
node's note, [the plan](../plans/p6-n005-fence-on-a-node.md) and
[the node's specification](p6-n005-fence-on-a-node.md), whose *The
three decisions* carries D413, D414 and D421 and whose *Terms
introduced* names the terms this document uses.

It holds what a fence is — the registry, the narrowing rule, the
roles, the approval and the matcher — and both service children's
criteria. A node's own field, the order of the checks at an execute
close and the GitHub reads are in the node's specification. It is a
second document because one carrying both would pass the 300-line
bound ([how we work](../process/how-we-work.md), Documents); the
break down step gives this path as A1's and A2's `docs.spec`.

## Named fences: the registry

`fences`, a new top-level object of `orchestration/state.json`,
beside `nodes`, `tasks`, `decisions` and `highWater`. A key is a name
matching `^[a-z0-9][a-z0-9-]{1,47}$`. A record is one of two kinds,
never both and never neither:

- a **root fence**, carrying `patterns`, 1 to 100, and
  `derivesFrom: null`. Adding one needs approval (*Approval*);
- a **derived fence**, carrying `derivesFrom`, another fence's name,
  and optionally `select` and `exclude`, 0 to 100 each. It is
  narrower than its parent by construction, so a planner adds one
  under its own task with no approval.

Either may carry `roles` and a `note`. A fence is never redefined: a
write to a name already in the registry is refused, naming it, so a
name means one thing for as long as the file lives and a fence
several nodes use cannot change under them. Nothing removes a fence;
an unused one costs nothing and git holds its history.

**Resolving** a derived fence D with parent P: `include(D)` is
`D.select` when given, else `include(P)`; `exclude(D)` is
`exclude(P)` followed by `D.exclude`. Resolution recurses to a root,
whose `include` is its including patterns and `exclude` its excluding
ones (*The matcher*, step 1). Include only shrinks and exclude only
grows, so a derived fence admits a subset of its parent's paths. That
is the whole of "narrower", and it is decided from the records alone.

## The admission rule

Each entry S of a derived fence's `select` is admitted when one of:

1. **Identical.** S is character-identical to an entry of
   `include(P)`.
2. **Beneath a literal directory.** S carries no `*` and no `?`, and
   some entry I of `include(P)` carries no `*` and no `?`, ends in
   `/`, and is a prefix of S.

Any other entry is refused, naming it and both cases it failed. An
`exclude` entry is always admitted: an exclusion only narrows. So the
service never judges two glob patterns against each other, which is
what the node's note required. The rule is conservative — it refuses
entries that are in truth narrower, a literal path under `docs/**`
among them — and the remedy is the remedy for any widening: an
approved root fence.

## Role names

`roles` is `null`, meaning every role, or a non-empty subset of
`planner`, `implementer`, `reviewer`, the three the fire settings
name. A derived fence under a parent with roles gives a non-empty
subset of them, and inherits them when it gives none; under a parent
with `null` it may give any.

What roles do was ask 1 of the node's specification, answered by D427,
which took its default — the reading the node's note records for
confirmation: **a fence binds the close of a task whose role is in its
roles.** Today the only close checked against a fence is the `execute`
close, whose role is `implementer`, so setting on a node a fence whose
resolved roles omit `implementer` is refused (that refusal is child
A2's). A fence whose
roles bind no checked close would bind nothing, and a node whose
fence is unenforced is worse than a node with none. When a later node
checks a planning close, a fence with `roles: ["planner"]` begins to
bind it with no change here.

## Approval

Approval is needed for exactly one write: **adding a root fence.**
Every other fence derives from an approved one and is narrower, so no
other write widens what a session may touch. A widening is therefore
always written as a new root fence, never as a derived fence with a
wide `select` — which keeps the admission rule an invariant of the
whole file rather than a rule of one write. A write adding a root
fence is refused unless it carries one of:

- `ownerInstruction`, the owner's words in the session's own
  conversation, as every other owner-dictated write does; or
- `approvedBy`, the identifier of a **closed** decision; an open or
  unknown identifier is refused, naming it.

`approvedBy` exists because a session a schedule fired never holds
the owner's words, and most of this project's work is fired; without
it, an approved widening could not be written by the session that
asked for it. Ask 2 of the node's specification offered to drop it;
D428 kept it. The service checks that the decision is closed, not that
its text approves these patterns: the decision, the journal and the
commit are the record a reviewer reads.

**The tool.** `fence_add(name, …)` adds a fence and commits, like
`node_add`. It names its open task as `task` and is refused without
one, unless it carries `ownerInstruction`. It is the only writer of
`fences`. The journal records the write, naming the fence, the task,
and whether approval was given and by which path.

**Using a fence needs no approval.** Every fence in the registry is
approved or derives from an approved one, so naming one as a node's
fence needs only an open task — and the role rule.

## The matcher

**The dependency.** `picomatch`, a direct dependency of the service,
pinned to an exact version on the 4.x line (4.0.7 on 2026-12-03),
MIT, no dependencies of its own. `@types/picomatch` (4.0.3, MIT, no
dependencies) is the TypeScript form of D413's grant, not a second
dependency; a local `declare module 'picomatch'` of about ten lines
serves if the owner reads the grant more narrowly.

**The options**, passed on every match, so the plan's syntax holds:
`dot: true`, so a segment beginning with `.` is an ordinary segment —
`.github/`, `.claude/` and `.mcp.json` are real paths in these
repositories and a fence must not let one through a wildcard unseen;
`nocase: false`, so matching is case-sensitive, as the plan says;
`nobrace: true` and `noextglob: true`, because `{a,b}`, `+(a)`,
`@(a)` and `!(a)` are not in the plan's syntax; `noglobstar: false`,
so `**` crosses segments; `nonegate: true`, because the service, not
the matcher, reads a leading `!`.

**What the service does before it calls the matcher.**

1. **Splits by `!`.** A pattern beginning with `!` is an excluding
   pattern; the service strips the `!` and keeps the remainder. Every
   other pattern is an including pattern. Negation never reaches
   `picomatch`.
2. **Expands a trailing `/`.** `docs/` becomes `docs/**`; `picomatch`
   matches no file path against a pattern ending in `/`, so without
   this the plan's directory form would match nothing. The admission
   rule reads an entry as written, before this expansion.
3. **Matches nothing else.** A pattern is used as written, against a
   repository-relative path with forward slashes and no leading `/`.

**The syntax the schema admits.** `*`, `?`, `**`, a trailing `/`, a
leading `!`, and literal characters. A pattern carrying `{`, `}`,
`(`, `)`, `[`, `]`, or a `!` anywhere but the first character, is
refused by the schema, so the accepted syntax is exactly the
documented one and no pattern silently means something else. The
plan's other refusals stand: no leading `/`, no `\`, no `..` segment,
no empty pattern.

**Inside the fence**, unchanged from the plan, now read over a
resolved fence: at least one entry of `include` matches and no entry
of `exclude` does. Order does not matter. A root fence whose patterns
are all excluding includes nothing and is refused.

## The invariants this adds

Four, checked by `plan-state check` over the whole file, each named
in its report:

1. Every node's `fence` names a key of `fences`.
2. Every `derivesFrom` names a key of `fences`.
3. Every chain of `derivesFrom` reaches a root fence, with no cycle.
4. Every derived fence's `select` is admitted by its parent under
   *The admission rule*, and its `roles` is a subset of its parent's
   when the parent has roles.

Invariant 4 holds because an approved widening is a new root fence,
never a derived fence with a wide `select` (*Approval*).
`fenceRequired` adds no invariant: it is a write-time refusal, so
turning it on cannot wedge a file whose nodes were specified before.

## Criteria of child A1

1. The schema takes `fences` as *The registry* fixes it: the name
   pattern, the two record kinds, and a record that is both kinds or
   neither refused. A test covers each refusal.
2. A pattern has no leading `/`, no `\` and no `..` segment, is
   non-empty, and carries none of `{ } ( ) [ ]` nor a `!` after the
   first character; a root fence of only excluding patterns is
   refused. A test covers each refusal.
3. `picomatch` is a direct dependency at an exact 4.x version, the
   lockfile shows it brings no transitive dependency, and it is
   called with the six options of *The matcher* and with the `!`
   split and the trailing-slash expansion done before the call. A
   table-driven test covers `*`, `?`, `**`, a trailing `/`, a plain
   path, an excluding pattern and a path whose segment begins with
   `.`, each with a path inside and a path outside.
4. Resolving a derived fence yields `include` and `exclude` as
   *Resolving* fixes them. A test shows a two-step chain.
5. A `select` entry is admitted only by the two cases of *The
   admission rule*, and any other is refused naming the entry and
   both cases. Tests cover an identical entry, a literal path beneath
   a literal directory, a glob not identical to a parent entry, and a
   literal path beneath a glob entry.
6. `roles` is null or a non-empty subset of `planner`, `implementer`,
   `reviewer`; under a parent with roles it is a non-empty subset of
   them and is inherited when absent. Tests cover a role outside the
   three, a subset accepted, a non-subset refused, and an inherited
   list.
7. `fence_add` adds a fence under an open task and is refused without
   one, naming what is missing; a derived fence that passes admission
   needs nothing more.
8. `fence_add` of a root fence is refused unless the write carries
   `ownerInstruction` or `approvedBy` naming a closed decision. Tests
   cover: refused with neither; accepted with each; refused with an
   open decision and with an unknown identifier, each naming it.
9. `fence_add` on a name already in the registry is refused, naming
   it, with nothing committed, and no call removes a key. Tests show
   both.
10. The four invariants of *The invariants this adds* are checked,
    `plan-state check` reports each by name over a file that breaks
    it, and tests cover each.
11. `plan_read` answers the registry: bare, each name with its kind;
    with a fence named, that record and its resolved `include` and
    `exclude`.
12. The journal records a `fence_add` write, naming the fence, the
    task, and whether approval was given and by which path.
13. `render`'s output over a state file carrying a registry is
    unchanged, so invariant 9 holds; and the service's own checks,
    tests, lint and format pass.

## Criteria of child A2

What these test is in [the node's
specification](p6-n005-fence-on-a-node.md): *The node's field*, *The
order of the checks at an execute close*, *The GitHub reads*.


1. A node's `fence` is null or a name in the registry; an unknown
   name is refused at the write, naming it, and absent reads as null.
2. `task_close` on a `specify` step takes `fence` and applies it at
   status `closed`, as it applies `docs` and `next`. A test shows the
   record carrying the name.
3. `node_add` takes `fence`, and `node_update` sets or clears it.
   Tests show both.
4. The fence counts as the node's scope: one that differs from an
   execute task's `base` at its close closes that task
   `needs-judgment` and gates the node. A test shows it.
5. `node_update` of `fence` naming an open `execute` task on that
   same node is refused, naming the task, nothing committed.
6. Setting on a node a fence whose resolved `roles` omit
   `implementer` is refused, naming the roles, by the path D427
   settles. A test shows it.
7. At an execute close at `closed` on a node with a fence, the
   service reads the pull request's changed files and refuses the
   close when any lies outside, naming up to ten and counting the
   rest, nothing committed.
8. A rename is refused on either of its two paths, and a deletion
   outside the fence is refused. Tests show both.
9. At `blocked` or `needs-judgment` the close is recorded and the
   files outside the fence are named in the answer. A test shows it.
10. An execute close at `closed` is refused when the pull request's
    base is not the default branch of its repository, naming both,
    nothing committed, whether or not the node has a fence.
11. The three checks fire in the order of *The order of the checks*,
    stopping at the first; a pull request with both a wrong base and
    a stray file is refused naming the base. A test shows it.
12. A node with no fence takes an execute close as before: a test
    shows one closing with files no fence covers.
13. A `plan`, `specify` or `break down` close is checked against no
    fence. A test shows one closing with files outside its node's
    fence.
14. When GitHub cannot be read, or reports more than 3000 changed
    files, the close is refused naming the reason, and none passes
    for want of an answer (RU-013). Tests show both.
15. `fenceRequired` true in a project's
    `orchestration/orchestrator.json` refuses a `specify` close at
    `closed` and a `node_add` at stage `specified` that leave the
    node without a fence; false, the default, refuses neither. Tests
    show all four.
16. `task_open` and `task_next` answer the node's fence name and its
    resolved lists within P2-N081's budget. A test shows it.
17. The service's own checks, tests, lint and format pass, and
    `plan-state check` passes over a state file whose node carries a
    fence.

## References

[The node's specification](p6-n005-fence-on-a-node.md), for the three
decisions, the node's field, the children, the asks and the terms.
[The plan of P6-N005](../plans/p6-n005-fence-on-a-node.md), for the
field, the refusals and the plan's criteria lists. The node's note,
for the owner's words and the five points D421 changes. [The state
model](../process/state-model.md), the data model and the invariants.
[How we work](../process/how-we-work.md), Documents. D413, D414,
D421, P2-N081, RU-013.
