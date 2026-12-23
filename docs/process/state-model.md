# The state file: data model and invariants

Reader: a session or a person who needs to know what
`orchestration/state.json` may hold. The schema is code,
`src/model/schema.ts` in majodali/project-orchestrator-service, and
`plan-state check` enforces the invariants below on every write and
in CI. Moved here from the rebuild plan on 2026-11-14 (P4-N024,
Pruned document set). A decision or a milestone cited by number is the
rebuild plan's, recorded in
[the rebuild record](../archive/plans/rebuild-record.md).

## The data model

Version 0. One file, `orchestration/state.json`, in the managed
repository. The schema is code in the service repository and is the
type's definition for Classification purposes.

The service also writes the journal (`orchestration/journal.jsonl`,
or, once the monthly bound ships, the files under
`orchestration/journal/`), the renderings `docs/plan.md`,
`docs/plan-register.md` and `docs/backlog.md`, and, under
`orchestration/reviews/`, one file per review round ([the review
report](task-loop.md#the-review-report)); a pull request touching any
of them fails this repository's checks.

```jsonc
{
  "schema": 0,
  "project": "majodali/project-orchestrator",
  "nodes": [
    {
      "id": "P2-N021",
      "title": "The web view's first version",
      "outcome": "A signed-in owner sees the plan tree and drills to node and task, read at one commit.",
      "stage": "done",
      "parent": "P2-N003",
      "repository": null,
      "after": [],
      "hold": null,
      "docs": { "plan": null, "spec": "docs/archive/specs/p2-n003-owner-questions-and-plan-view.md" },
      "done": "2026-11-03",
      "note": null
    }
  ],
  "tasks": [
    {
      "id": "T094",
      "node": "P2-N021",
      "step": "execute",
      "status": "closed",
      "role": "implementer",
      "model": "claude-sonnet-5",
      "tokens": { "in": null, "out": null },
      "opened": "2026-10-30T22:00:00Z",
      "closed": "2026-11-01T00:12:46Z",
      "ref": null,
      "pr": "majodali/project-orchestrator-service#18",
      "summary": "The tree page behind sign-in, read at one SHA.",
      "notes": null
    }
  ],
  "decisions": [
    {
      "id": "D001",
      "node": "P3-N008",
      "question": "Does docs/plan.md stay the hand rendering until the Backlog becomes a rendering?",
      "options": ["yes", "retire it now"],
      "default": "yes",
      "chosen": null,
      "decided": null,
      "rationale": "The renderings omit outcomes, which are most of the document.",
      "standing": false,
      "source": null
    }
  ],
  "lines": {
    "P5": { "name": "User experience", "purpose": "The continuing thread on what the project's owner sees and does." }
  }
}
```

Field rules:

- `stage` is one of `identified`, `planned`, `specified`,
  `broken-down`, `executing`, `verifying`, `done`, `parked`. `parked`
  is new: the node is kept and not planned.
- `hold` is null or `{ "kind": "gated" | "blocked", "reason": "..." }`.
- `repository` is `owner/name`, the repository the node's work is
  claimed from and its pull request opened in, or `null` for the
  project's coordinating repository (P2-N055). A repository need not
  itself hold a state file. It governs `execute` and `verify`, the
  pull request and the merge; a `plan`, `specify` or `break down`
  step is always claimed from and worked in the coordinating
  repository, whatever the node carries — *the step's repository*
  (P2-N071).
- `fence` is `null`, or the name of a fence in [the registry](#fences):
  the one list of paths the node's `execute` task may touch. Absent
  reads as `null`. Written at the `specify` close, and by `node_add`
  and `node_update`; it counts as the node's scope, like `repository`.
  A node may name only a fence whose resolved `roles` include
  `implementer`, the `execute` close being the only close checked
  against a fence today. `node_update` of `fence` naming an open
  `execute` task on that same node is refused outright, naming the
  task: the fence is not the worker's to widen.
- `acceptanceCheck` is `null`, or an object of three keys: `paths`, 1
  to 100 patterns in the fence's syntax (below, Fences), matched by
  the same `picomatch` configuration (D413), with a leading `!`
  refused, naming the pattern; `command`, 1 to 500 characters, one
  command line; and an optional `note`, at most 500 characters.
  Absent reads as `null`, and no state file is migrated. Written at
  the `specify` close, by `node_add`, and corrected by `node_update`;
  it counts as the node's scope, like `fence`. `node_update` of it
  naming an open `execute` or `verify` task on that same node is
  refused outright, naming the task: the acceptance check is neither
  the worker's nor the reviewer's to change.
- `criteria` is absent, or 0 to 20 objects of `id` (at most 8
  characters) and `text` (at most 2000 characters): what a leaf
  node's `execute` task is checked against, where an interior node
  with work children is checked against `questions` instead (below).
  Absent reads as absent, and no state file is migrated. Written at
  the `plan` or `specify` close, and by `node_add` and `node_update`;
  it counts as the node's scope, like `title` and `outcome`.
- A criterion's `test` is absent, or 1 to 200 characters: the name of
  the automated test that implements the criterion, as that test's own
  framework names it. Absent reads as absent, and no state file is
  migrated. Written at the `plan` and `specify` closes, and by
  `node_add` and `node_update`, bounded and scoped as `criteria` is:
  answered within the node's own record by `plan_read`, `task_open`
  and `task_next`, and counting as the node's scope as `criteria`
  does. `check` gains no invariant for it.
- `questions` is absent, or 1 to 10 strings of at most 200 characters
  each: what a higher review reads against a parent with work
  children, in place of criteria ([the higher review](task-loop.md#the-higher-review)).
  Absent reads as absent, and no state file is migrated. Written at
  the `specify` close, and by `node_add` and `node_update`; it counts
  as the node's scope, like `fence`. A `specify` close at `closed`
  with `next: "break down"` is refused without it, naming the node:
  an interior node's check node has criteria to read nowhere else.
  `node_update` of it naming an open `execute` or `verify` task on
  that same node is refused outright, naming the task: the questions
  are no more the worker's or the reviewer's to edit than the oracle
  is.
- `tools` is absent, or an object of three points — `beforeClose`,
  `atVerify`, `afterMerge` — each absent or a list of 0 to 5 workflow
  file names, 1 to 100 characters matching `^[A-Za-z0-9._-]+\.ya?ml$`,
  carrying no path separator (below, Tools). Absent, and an absent
  point, read as unnamed; a point given empty takes no project
  default. Written at the `specify` close, by `node_add` and
  `node_update`; it counts as the node's scope, like `fence` and
  `acceptanceCheck`. `node_update` of it naming an open `execute` or
  `verify` task on that same node is refused outright, naming the
  task, as `fence`'s is. **No invariant**: whether a named workflow
  exists in the repository, declares `workflow_dispatch`, or runs on
  a fork's head branch is a GitHub read, which `check` never makes —
  a node naming a workflow that does not exist passes `check`, and a
  missing workflow instead refuses whichever close or claim needed to
  start it (RU-013).
- `nextStep` is `execute` (the default) or `break down`: which step a
  node at `specified` offers, to the implementer or to the planner.
  `task_close` on a `plan` or `specify` step sets it with `next`; a
  `specify` close without it is refused. `node_update` corrects it
  with the field's own name (P2-N071).
- `after` lists node identifiers this node waits for. Sibling order
  no longer implies dependency.
- `budget` is absent, or `{ "pullRequests": positive integer or
  null, "until": date or null }`, at least one of the two set
  ([the run](runs.md)). Set and cleared by `node_add` and
  `node_update`, refusing, at write time only, a budgeted ancestor or
  descendant — no invariant enforces the refusal. Not part of a
  node's scope: raising or clearing it alone closes no open task.
- `start` is `auto` (the default: the loop takes the node when its
  dependencies are done) or `approve` (a ready node waits for the
  owner's go-ahead and counts as waiting on the owner). Decision 11.
- `mergeRule` is absent (most nodes), `"on-green"` or
  `"owner-approves"`, past a project's own setting of the same two
  values in `orchestration/orchestrator.json` (absent meaning
  `on-green`). **The effective rule** — the node's value, else the
  project's setting, else `on-green` — is read at write time, for who
  may set it, and at the verification's close, for whether the pass
  merges ([merging](merging.md)); it is not an invariant, and the
  invariants below gain none. A session under an open task may only
  raise it, to `owner-approves`; setting `on-green`, and clearing the
  field, are the owner's alone, by `ownerInstruction` or the view, a
  session's write refused naming the effective rule that stands. Not
  part of a node's scope: changing it alone closes no open task.
- `added` is the timestamp `node_add` sets when the node is created,
  absent for a node added before the field existed and migrating no
  state file. Lead time, the value measure that reads it against
  `done`, answers null with its reason when a window's done nodes
  carry none of it (RU-019, [the measures](#complexity-and-delivered-value)).
  Not part of the node's scope.
- `outcome` is one sentence, at most 40 words. Required from `planned`
  on.
- `step` is `plan`, `specify`, `break down`, `execute` or `verify`.
- `kind` is `work` (the default) or `check`: a check node is the
  verification of its parent, hidden unless it fails or is selected.
- A task's `base` is the commit it was opened on; `task_close` reads
  the node there to tell a changed scope.
- A task's `ref` is the commit its result landed at. For an `execute`
  task closed since 2026-11-17 the service sets it to the pull
  request's head at the close, and a merge refuses a head that has
  moved since.
- A task's `tokens` may carry `cacheRead` and `cacheWrite`, and the
  task a `costSource`: `transcript`, `headless` or `reported`.
- `highWater` maps an identifier prefix (`P2`, `T`, `D`) to the
  highest number removed under it. Absent until something is removed.
- A decision's `opened` is absent, or the timestamp `decision_open`
  sets when it opens, migrating no state file. Decision wait, the
  value measure that reads how long an open decision sits, reads it
  against `decided`.
- A decision with `standing: true` is a precedent (today's ruling). A
  closed decision is never edited; closing one with `replaces` sets
  the named decision's `replacedBy` to it, and drops it from standing.
- A decision's `parked` is absent, false, or true: true means it
  stops no step and blocks only its node's merge ([the
  run](runs.md)). Written only when true, by `decision_open` or an
  ask of `task_close`; never set on a decision already closed. No
  invariant reads it. A parked decision is closable under `approvedBy`
  on the same terms as any other (D751).
- A decision's `approvedBy`, absent or a closed decision's identifier,
  is the decision record's own field: the cited decision, written only
  by `decision_close` and never after, recorded beside `answeredBy`
  (the session that recorded the answer) with the decision's
  `ownerWords` (the owner's own words, where the close carried them)
  left null. It is a write's whole authority, the fourth beside
  `task`, `ownerInstruction` and the triager's `mayClose` verification
  ([the task loop](task-loop.md#a-sessions-write-needs-a-task)) —
  distinct from the fence record's own `approvedBy` below (Fences),
  which approves only a root fence's content for a write that still
  needs its own authority.
- Resources, verification evidence and multi-project state are later
  schema versions, added when the view or the loop needs them.

## Complexity and delivered value

A node may carry two further optional ratings, each an estimate on a
fixed five-level scale: `complexity`, entered by its planner before
the work, and `value`, the owner's rating of what the work delivered.
Lead time (the measures page's seventh value measure) is read against
both. Neither counts as the node's scope (`scopeOf`), as `budget` and
`mergeRule` do not: a verify task stands open exactly while the owner
may rate `value`, and a changed scope at that task's close would gate
the node and send the reviewer away over a figure the reviewer does
not judge.

Each is `{ "level": 1 to 5, "basis": "estimate" | "model", "at": ...,
"by": ... }`, absent until first written, as `added`, `highlights` and
`improvements` are: a state file without either validates. `basis` is
`estimate` today; `model` is written by nothing in this project's own
work and exists so that a project with a target domain model fills
the same field without a schema change.

- `complexity` is written at a `plan` or `specify` close and by
  `node_update` under a task, and only while the node's stage is
  `identified`, `planned` or `specified`: a write under a task at
  `executing`, `verifying` or `done` is refused, naming the node's
  stage, so a session cannot raise the complexity its own lead time is
  read against after the fact. The owner's own write, by
  `ownerInstruction`, is never refused. The service derives no level:
  a node whose planner entered none is unrated, counted as such and
  read against nothing.
- `value` is written only by the owner — the view's control, or
  `node_update` with `ownerInstruction` — and only while the node's
  stage is `verifying` or `done`, a value before then not being one
  delivered; a session's write under a task is refused, naming who may
  write it, and no code path infers a level. A node with no `value` of
  its own reads the nearest ancestor that has one; the answer marks
  that figure `inherited` and names the ancestor, and a node with no
  rated ancestor is counted unrated.

The two scales, fixed so that two sessions and two projects agree. The
service and the view cite these tables rather than restate them; a
level outside 1 to 5 is refused, naming the scale.

**Complexity** — estimated by the planner, before the work:

| Level | What it means |
|---|---|
| 1 | One file or one setting, no design left to make. |
| 2 | One component, a design already settled, tests already shaped. |
| 3 | A design decision of its own, or two components changed together. |
| 4 | A design decision with alternatives to weigh, or a change across repositories. |
| 5 | A new mechanism, or a change whose shape is not known until work starts. |

**Delivered value** — the owner's, by what the outcome was worth:

| Level | What it means |
|---|---|
| 1 | Nothing would be missed if it had not been done. |
| 2 | A small convenience, or a tidying the owner noticed. |
| 3 | Work the owner asked for, worth what it cost. |
| 4 | Work that removed a recurring cost or a standing risk. |
| 5 | Work that changed what the project can do. |

## Changing and moving a node's documents

A node's `docs.plan` and `docs.spec` are changed with `node_update`
(P4-N031, 2026-11-17), under an open task or the owner's words.

- `docs` sets a path now, or null. The service refuses a path that
  is not a file on the default branch.
- `docsOnMerge` is for moving a linked document, and needs an open
  execute task. The order:
  1. The session calls `node_update` on the node that links the
     document, with `docsOnMerge` naming the new path. The service
     clears the node's path at once and records the new one on the
     task, as the task's `docsOnMerge`.
  2. The task's pull request moves the file. Its check passes,
     because the state file names neither path.
  3. When the task's node is done, the service checks that a pull
     request of the node brings a file to the new path, merges, and
     sets the path in the commit that follows.
- A done decision whose pull requests bring no file to a recorded
  path is refused: nothing is merged and nothing is committed.
- Invariant 8 holds on the default branch and on the pull request at
  every commit of that order. Moving a linked file any other way
  breaks it.
- `docsOnMerge` is not for the task's own node: a change to its
  documents is a changed scope.

## Fences

`fences`, a top-level object of the state file, beside `nodes`,
`tasks`, `decisions` and `highWater` (D421). A key is a name matching
`^[a-z0-9][a-z0-9-]{1,47}$`. A record is one of two kinds, never both
and never neither:

- a **root fence**: `patterns`, 1 to 100, `derivesFrom: null`. Adding
  one needs approval: the write carries `ownerInstruction`, or the
  fence record's own `approvedBy`, a closed decision's identifier
  approving only this content; an open or unknown identifier is
  refused, naming it. The decision record's own `approvedBy`, a
  write's whole authority, is a different field on a different record
  ([the task loop](task-loop.md#a-sessions-write-needs-a-task)).
- a **derived fence**: `derivesFrom`, another fence's name, and
  optionally `select` and `exclude`, 0 to 100 each, narrower than its
  parent by construction. Needs no approval.

Either may carry `roles` — `null` (every role) or a non-empty subset
of `planner`, `implementer`, `reviewer`, inherited by a derived fence
that gives none — and a `note`. A fence is never redefined: a write to
a name already in the registry is refused, naming it, so a name means
one thing for as long as the file lives; nothing removes a key.

**Resolving** a derived fence D with parent P: `include(D)` is
`D.select` when given, else `include(P)`; `exclude(D)` is `exclude(P)`
followed by `D.exclude`, recursing to a root. Include only shrinks and
exclude only grows, so a derived fence admits a subset of its
parent's paths.

**The admission rule.** Each entry of a derived fence's `select` is
admitted only when it is character-identical to an entry of the
parent's `include`, or it carries no `*` and no `?` and some entry of
the parent's `include` carries no `*` and no `?`, ends in `/`, and is
a prefix of it. Any other entry is refused, naming it and both cases
it failed. An `exclude` entry is always admitted.

**Pattern syntax.** A path is repository-relative, forward slashes, no
leading `/`. `*` matches within one segment, `?` one character other
than `/`, `**` across segments, and a pattern ending in `/` expands to
match that directory and everything under it. A leading `!` excludes.
Matching is case-sensitive, and a segment beginning with `.` is an
ordinary segment, matched like any other — the dotted-segment rule, so
a wildcard never lets `.claude/` or `.mcp.json` through unseen. A
pattern carrying `{`, `}`, `(`, `)`, `[`, `]`, or a `!` anywhere but
the first character, is refused by the schema; so is one with a
leading `/`, a `\`, a `..` segment, or no characters at all. The
matcher is `picomatch` (D413). **Inside the fence** means at least one
entry of `include` matches and no entry of `exclude` does; order does
not matter, and a fence of only excluding patterns includes nothing
and is refused.

`fenceRequired`, a key of a project's `orchestration/orchestrator.json`
beside `maxReworkRounds` and `checkAfterMinutes`, false by default,
refuses — at the write, not as an invariant of the file — a `specify`
close at status `closed`, and a `node_add` at stage `specified`, that
leaves the node without a fence.

## Tools

A node's `tools` names, at each of the three tool points in its life —
before an execute close, at verification, after the merge — the
custom tools the service starts there and whose pass or fail it reads
([the vocabulary](../vocabulary.md), *custom tool*, *tool point*).
[The task loop](task-loop.md#the-tool-points) has the three points and
what each does with a failure.

**The project default** is a `tools` section of
`orchestration/orchestrator.json`, the same three keys, read as the
`fire`, `watch`, `triager` and `measure` sections are: absent,
malformed or wrongly typed reads as no default for any point, and
throws nothing.

**The effective list** at a point is the node's own list for that
point when the node gives it, else the project's section for it, else
empty, point by point — one function, `effectiveTools`, every seam
that starts a tool calling it rather than reading either field
itself, as the effective merge rule's function is called for
`mergeRule`.

## Lines

`lines`, a top-level record of the state file, beside `nodes`, `tasks`,
`decisions`, `fences`, `highWater` and `highlights` (P5-N099). A key is
a plan line, matching `LINE_ID` (`^P\d+$`) — the `P<n>` namespace a
node's identifier begins with, which `node_add`'s `line` argument names
and `highWater` counts. A value carries two fields and no more: `name`,
the owner's own words, at least two words, at most 80 characters; and
`purpose`, one sentence, 1 to 240 characters. Shown above that line's
roots by `docs/plan.md`'s rendering and the view's node tree. The
section is optional, absent until the first `line_set`, as `highlights`
is: a state file without it validates. Written only by `line_set`;
nothing removes a key, so a line that loses its last node to
`node_remove` leaves a warning, not an error (invariant 17, below).

`line_set(line, name, purpose, reason, session, task |
ownerInstruction, idempotencyKey)` sets a line's entry, or replaces
it, one commit a call: unlike a fence's name, a line's words are not
fixed for the file's life, since the owner may amend one. Two
refusals: naming the line, when no node's identifier is in it — a key
is never made for a line that does not exist; and, as every other
write, without the open task it names, unless it carries
`ownerInstruction`.

`lineOrder`, an optional top-level array of plan-line identifiers with
no duplicate, absent until the first write, as `lines` is (P5-N099's
rework). Every rendering that lists lines — `docs/plan.md`, the view's
node tree and the view's progress strip — orders through
`sortLineIds`, which reads only this field, never `state.nodes`; a
line the order omits sorts after every line it names, ascending among
the omitted. `line_order_set(order, reason, session, task |
ownerInstruction, idempotencyKey)` replaces the whole order, one
commit a call, refused without the open task it names unless it
carries `ownerInstruction`, as `line_set` is, and refused, naming it,
when an entry of `order` is not a plan line or repeats one already in
it.

## Improvements

`improvements`, a top-level array of the state file, beside `nodes`,
`tasks`, `decisions`, `fences`, `lines` and `highlights` (P5-N101).
Absent until the first write, as `highlights` and `lines` are: a state
file without it validates. An entry carries `id` (`IE-<n>`, minted by
the service), `at`, `source` (`owner`, `session` or `service`), `by`,
`place` (exactly one of a node, decision, task, view page or tool) and
`text` (1 to 240 characters), and nothing else.

`improvement_add(place, text, source, session, idempotencyKey)` writes
one entry and commits, one call one commit, needing **no open task**
and no `ownerInstruction` — the precedent `highlights_set` set, not
`line_set`'s: friction is met by a session holding no open task, and
the write adds and changes no node, task or decision.

`task_close`'s `faults`, at most five entries of a kind and a line of
up to 200 characters, each becomes an entry with `source: "session"`
and the task's node as its `place`. This is where a session's fault at
close is recorded (D607, narrowing D529): a mitigation of a known risk
is also an improvement entry; an unmitigated open risk is not, and
stays in [the risk register](../open-risks.md).

The list holds open entries only. An entry is closed when a review has
read it and either a node carries it or the review records that none
will; it is dropped from the state file in that commit, its record
standing in the journal (`improvement-recorded`, `improvement-closed`)
and in git. Past 200 open entries the check warns, naming the count
(invariant 18, below); nothing is refused for want of room, a refused
notice being a lost notice.

## Flows

`flows`, a top-level record of the state file, beside `improvements`.
A record, set by `flow_set`, carries a name, its ordered steps, and
its bounds — `maxSteps`, `maxMinutes` and `needsAtHand`, what the
actor must have at hand without searching for it. The service counts
only the steps it can see, its own calls and the view's actions; a
departure it cannot see is recorded as an improvement entry attached
to the flow and counted against its adherence.

## The disjointness rule

Where a node carries both a fence and an acceptance check, every
`acceptanceCheck.paths` entry must be **provably disjoint** from the
fence resolved (above, *Resolving*), each pattern's trailing `/`
expanded to `/**`, the expansion the matcher already makes. A segment
is *literal* when it carries no `*` and no `?`. A path A of
`acceptanceCheck.paths` is provably disjoint from the fence when
either holds.

1. **Covered by an exclusion.** Some entry E of the fence's resolved
   `exclude` is character-identical to A, or E is literal in every
   segment, ends in `/**`, and its directory part is a prefix of A.
2. **Divergent from every inclusion.** For every entry I of the
   fence's resolved `include`, A and I diverge: at some segment
   position both have a literal segment, the two literals differ, and
   neither pattern has a `**` segment before it.

The refusal is structural and conservative: a write is admitted only
when the service can **prove** every acceptance-check path disjoint
from the fence, so a pair that is in truth disjoint but not provably
so is refused too; the remedy is a derived fence narrowed off those
paths, or an earlier node moving the files. A node with no fence
takes any acceptance check. The rule runs, refusing with nothing
committed and naming the path, the fence entry and which case failed,
at four writes: the `specify` close, `node_add`, `node_update` of
`acceptanceCheck`, and `node_update` of `fence` — pointing a node at a
wider fence is checked against the acceptance check it already
carries. It is also a write-time refusal, run before anything is
committed, not only read back as invariant 16 below: a fence is never
redefined, so the pair drifts only by a write to the node.

## The invariants

Checked by `check`, in the service and in CI. Each names the rule it
serves when one exists.

1. The file validates against the schema. Identifiers are unique and
   never reused.
2. Every `parent` and every `after` entry names an existing node.
   Dependencies form no cycle.
3. A node with children is `broken-down`, `verifying`, `done` or
   `parked`. A child is never past its parent's reach: no `executing`
   child under an `identified` parent.
4. A node from `planned` on has a title and an outcome within the
   length bound. A title is at least two words and is not an
   identifier, a child letter or a chunk number; a title in the
   "<noun phrase>, <verb>" idiom is a warning. Whether it names the
   thing is judged at review and at the orientation test.
5. A node not `done` and not `parked` is exactly one of: paused (a
   node above it is held or parked), gated, blocked, in flight (an
   open task), in progress (its children or its check node carry the
   work), waiting (some dependency not done), actionable
   (dependencies done, no hold, no open task).
6. A task names an existing node. A node has at most one open task. A
   closed task has a closing time and a pull request or a stated
   reason for none.
7. An open decision has a default. A closed decision has a choice and
   a date. A decision names an existing node or `null` for a project
   decision.
8. Every path under `docs` in the file exists in the repository.
9. The rendered Markdown files equal `render`'s output.
10. Siblings stand after the siblings they depend on, a dependency
    counting at the sibling level when any node in one subtree waits
    for any node in another's. `render --write` puts the file in this
    order; the order itself carries no meaning (decision 12).
11. A check node has a parent, and a node at `verifying` has exactly
    one check node not done.
12. Every node's `fence` names a key of `fences`.
13. Every `derivesFrom` names a key of `fences`.
14. Every chain of `derivesFrom` reaches a root fence, with no cycle.
15. Every derived fence's `select` is admitted by its parent under
    *the admission rule*, and its `roles` is a subset of its parent's
    when the parent has roles. `fenceRequired` adds none of these: it
    is a write-time refusal, so turning it on cannot wedge a file
    whose nodes were specified before.
16. Where a node has both a fence and an acceptance check, every
    acceptance-check path is provably disjoint from the fence (*the
    disjointness rule*, above). The same rule already refuses the
    write before it commits, so this invariant is also enforced at
    write time, not only read back by `check`.
17. A line with at least one node and no entry in `lines`, and an
    entry in `lines` whose line has no node, are each a warning, never
    an error (above, *Lines*): a left-over or a not-yet-named line
    never wedges the file.
18. `improvements` past 200 open entries is a warning, never an error,
    naming the count (above, *Improvements*): a full list never
    wedges the file, and no entry is refused for want of room.
19. A criterion's `id` is unique within its node's `criteria`. A
    repeated id is a violation naming the node. The check, not the
    schema, enforces it, so the finding can name the node.
