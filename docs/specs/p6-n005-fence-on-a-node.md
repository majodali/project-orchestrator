# Specification of P6-N005, The fence on a node

Reader: the session that breaks this node down, the session that
executes child A2 or child B, and the reviewer of their check nodes
and of this node's own. Node P6-N005, slot C2 of
[P6-N001](../plans/p6-n001-adoption-by-allegro.md). Written by the
specify step T566 and revised by T579, both 2026-12-03, from
[the plan](../plans/p6-n005-fence-on-a-node.md) (T561), the node's
note, P6-N001's [specification](p6-n001-adoption-by-allegro.md),
D413, D414, D421 and this repository's process pages at `6a88fe7`.

It carries the three decisions the owner took after the plan closed,
the node's field, the order of the checks at an execute close, the
GitHub reads, the children, and the criteria of this node and of
child B. What a fence *is*, and both service children's criteria, are
in [the fence in the service](p6-n005-fence-in-the-service.md), a
second document, because one carrying both would pass the 300-line
bound ([how we work](../process/how-we-work.md), Documents). The
plan's three criteria lists are superseded: child A's eighteen are
re-cut into A1's thirteen and A2's seventeen, both in that document;
child B's ten become the thirteen below; P6-N005's eight become ten.
The plan's prose stands except where this document or that one
replaces it, each replacement named where made — its *Known limits*
among the parts that stand.

## The three decisions this document carries

- **D413, the matcher: add `picomatch`.** The plan's default was a
  matcher written in the service, so its syntax is now a
  configuration of someone else's matcher, fixed in [the service's
  specification](p6-n005-fence-in-the-service.md), *The matcher*.
- **D414, `fenceRequired`: ratified**, with the plan's wording and a
  vocabulary row; the struck branch of child B's criterion 9 is gone.
- **D421, widening and named fences.** Widening is ratified and stays
  the owner's to approve. A fence has a name, so several nodes use
  one; it may carry role names and is then usable only in nodes with
  those roles; a planner constructs and uses a narrower fence without
  approval, a wider one only with it. The node's note holds the
  owner's words and the five points it changes. The plan was not
  reopened: its outcome, its two refusals and its
  one-repository-per-child cut all survive D421. What D421 changed is
  the field's shape and the size of the work.

## The node's field

`fence` on a node is `null` or the name of a fence in the registry;
an unknown name is refused at the write, naming it. The plan's inline
list of patterns is gone: a fence has a name, by D421, and an unnamed
list could not serve a second node. Otherwise the plan's *The field*
stands.

- Absent reads as `null`, and nothing migrates the file.
- Written at the specify close and by `node_add` and `node_update`,
  and it counts as the node's scope.
- A node may name only a fence whose resolved `roles` include
  `implementer`, the execute close being the only close checked
  against a fence today ([the service's specification](p6-n005-fence-in-the-service.md),
  *Role names*, and ask 1).
- **A stray file parks, it never widens.** A session whose close was
  refused for a file outside the fence closes `needs-judgment` with
  the ask and carries on with the rest (the node's note, point 5,
  and P6-N010). `node_update` of `fence` naming an open `execute`
  task on that node is refused, so it cannot widen its own fence.
- The renderings do not show it, so `docs/plan.md`,
  `docs/plan-register.md` and `docs/backlog.md` are unchanged and
  invariant 9 holds over a file carrying a registry and a fence. The
  view's node page is P5 line work.
- `task_open`, `task_next` and `plan_read` answer the name and the
  resolved `include` and `exclude` within the node's own record,
  which P2-N081 answers whole and never reduces.
- `fenceRequired` is a key of `orchestration/orchestrator.json`,
  beside `maxReworkRounds` and `checkAfterMinutes`, read at the write
  and not stored. It stays absent, reading as `false`, here.

## The order of the checks at an execute close

`task_close` on an `execute` step applies, in this order, stopping at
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
files the wrong set to judge. A close at `blocked` or
`needs-judgment` is recorded and names the files outside the fence.

## The GitHub reads

Both use the App's existing `Pull requests: Read` and
`Metadata: Read`; no new permission. **Changed files**:
`GET /repos/{owner}/{repo}/pulls/{number}/files`, paged at 100, every
page read; a rename contributes both `filename` and
`previous_filename`, a removed file counts like any other, and over
3000 files, the endpoint's cap, the close is refused naming the cap.
**The default branch**: `GET /repos/{owner}/{repo}`,
`default_branch`, compared with the pull request's `base.ref`, read
at the close and not cached. Either read failing refuses the close,
naming the reason; no close passes for want of an answer (RU-013).

## The children as field values

Three, re-cut from the plan's two: D421 added the registry, the
narrowing rule, the roles rule, the approval refusal and a tool, and
one service child carrying all of that with the node's field and both
close refusals would be too large for one pull request. Each child
still has one repository, as the plan requires. The break down step
enters all three with `node_add` under its own task, in the order
below, each `specified`, `nextStep` `execute`, `start` `auto`, and
`docs.plan` `docs/plans/p6-n005-fence-on-a-node.md`. None carries
`fence`: the field does not exist yet.

| Slot | Title | `after` | `repository` | `docs.spec` |
| --- | --- | --- | --- | --- |
| A1, P6-N019 | The fence registry and its narrowing rule | — | majodali/project-orchestrator-service | `p6-n005-fence-in-the-service.md` |
| A2, P6-N020 | A node's fence and the execute close's refusals | A1 | majodali/project-orchestrator-service | `p6-n005-fence-in-the-service.md` |
| B, P6-N021 | The fence in the process pages | A2 | null | this document |

- **A1**: The state file carries named fences, each a root fence the
  owner approved or one derived from another and narrower by
  construction, added by `fence_add` and held by four invariants.
- **A2**: A node names its fence, written at its specify close, and
  an execute close reads its pull request's changed files and its
  base and refuses what the fence or the default branch forbids,
  naming it. (The plan's child A outcome, narrowed to the node.)
- **B**: This repository's process pages and role pages carry the
  fence: the registry, the field and its syntax, which step writes
  it, who approves a widening, and the refusals at an execute close.

No repository is new to the project, so no child waits for the owner
(D204, RU-016). A2 waits for A1, a node being unable to name a fence
before fences exist; B waits for A2, describing what A1 and A2
enforce. Nothing else of P6-N001 waits on them, beyond C3, which is
`after` this node.


## Criteria of child B

1. [The state model](../process/state-model.md) lists `fences` and a
   node's `fence`: the two record kinds, the resolution, the
   admission rule, the roles rule, the pattern syntax with the
   dotted-segment rule, the trailing-slash expansion and the refused
   characters, that the matcher is `picomatch` configured so the
   documented syntax holds (D413), which step writes the field, and
   that it counts as the node's scope.
2. The state model lists the four invariants child A1 added, and
   records that `fenceRequired` is a write-time refusal, not an
   invariant.
3. The state model records that approval is needed exactly to add a
   root fence, by `ownerInstruction` or a closed decision, and that a
   fence is never redefined.
4. [The task loop](../process/task-loop.md) describes the three
   checks in their order, each naming what the answer carries, and
   the three cases not refused: a `blocked` or `needs-judgment`
   close, a planning close, and a node with no fence.
5. The task loop names `fence_add` where it lists the service's
   tools, and *A session's write needs a task* covers it.
6. [How we work](../process/how-we-work.md) names the fence where it
   lists what a node carries, in at most three sentences, saying a
   fence has a name and may serve several nodes.
7. `.claude/agents/planner.md` says the specify step delivers the
   node's fence, that a planner adds a derived fence under its own
   task without approval, and that a root fence — any widening — is
   the owner's.
8. `.claude/agents/implementer.md` says the fence is not the
   executing session's to change, that the close reads the pull
   request's changed files and its base, and that a refused close
   names the files outside the fence.
9. [The vocabulary](../vocabulary.md)'s **fence** row says a fence
   has a name and may serve several nodes (D421); `fenceRequired` has
   its row (D414); each term ask 4 ratifies has one, and a struck
   term none.
10. `package.json`'s `project-orchestrator-service` pin is bumped to
    a commit carrying children A1 and A2, and `npm run check` passes.
11. Under its own execute task the child adds the root fence ask 3
    settles, citing that ask's decision as `approvedBy`, adds the
    derived fence `p6-n005-pages` under it, and sets that fence on
    one node of this project other than itself — P6-N005, unless the
    task finds a live node whose paths are known, and it says which.
    Where ask 3 is unanswered, this project's file gains no fence,
    the criterion is met by child A1's tests, and the task says so.
12. `node plugin/scripts/sync_agents.ts --check` reports the
    plugin's copies current, and `npm run check`, `npm test`,
    `npm run lint` and `npm run format` pass.
13. No page claims a behaviour A1 or A2 did not build: each sentence
    this child adds names the refusal, field, invariant or test it
    describes, and no page says a session may widen its own fence.

## Criteria of P6-N005

Read at this node's own check node, after all three children.

1. All three children are done, and the pull request of each merged.
2. One node of this project's state file carries a fence, or child
   B's criterion 11 records why none does, and `plan-state check`
   passes at the verification's commit.
3. The service's test output at that commit carries a refused execute
   close naming a file outside the fence, and one naming a base that
   is not the default branch.
4. The same output carries an execute close that passed both checks,
   so neither refusal is unconditional.
5. The same output carries a derived fence accepted without approval
   and a root fence refused for want of it.
6. The process pages describe the registry, the field and both
   refusals, and no sentence of them contradicts the tests.
7. The vocabulary's **fence** row matches what the service built: a
   named list of paths, exclusion patterns allowed, everything
   unlisted forbidden, checked at the execute close, usable by
   several nodes.
8. D413, D414, D421 and this document's four asks are read against
   what the children built, and what they built matches the answers.
9. `fenceRequired` is absent from this project's
   `orchestration/orchestrator.json`, and no node here is held for
   want of a fence.
10. No page of this repository says a session may widen its own
    fence.

## Asks, answered

All four were answered on 2026-12-03, after this document closed:
D427, D428, D429 and D430, each taking the ask's default. The
children's notes carry what each answer binds.

1. **What a fence's role names do.** Answered: D427, the first
   option. D421 says a fence "may be given role names, and can only
   be used in nodes with those roles". A node has no role; a task
   does. Options: a fence binds the close of
   a task whose role is in its roles, and a node may not name a fence
   whose roles omit `implementer`, only the execute close being
   checked today (criterion 6 of child A2); the roles name instead
   which role's session may set a fence on a node; carry `roles` and
   enforce nothing until a second role's close is checked, dropping
   that criterion. Default: the first, the reading the node's note
   records for confirmation.
2. **How an approved widening reaches a fired session.** Answered:
   D428, `approvedBy`. Options:
   `approvedBy`, a closed decision's identifier, beside
   `ownerInstruction` ([the service's specification](p6-n005-fence-in-the-service.md),
   *Approval*); `ownerInstruction` only, so only a session the owner
   is attached to adds a root fence; a list of approved root fences
   in `orchestration/orchestrator.json`, which only the owner edits.
   Default: the first, because most of this project's work is done by
   sessions a schedule fired, which never hold the owner's words.
3. **This project's first root fence.** Answered: D429, these
   patterns, so child B's criterion 11 adds the fence rather than
   resting on child A1's tests. Name `orchestrator-repo`,
   patterns `docs/`, `.claude/`, `plugin/`, `test/`, `package.json`,
   `package-lock.json`, `README.md`, `CLAUDE.md`, `!docs/plan.md`,
   `!docs/plan-register.md`, `!docs/backlog.md` — the rendered files
   excluded because no session writes them, `orchestration/` and
   `.github/` left out because the service and the owner own them.
   The answer is the approval child B cites. Options: these patterns;
   these without `CLAUDE.md`; a list the owner gives; none yet, this
   project adopting no fence until P6-N010. Default: these patterns.
4. **The terms.** Answered: D430, ratify all four. Ratify **root
   fence**, **derived fence**, **narrowing** and **registry** with
   this document's wording and a vocabulary row each, or strike any.
   Options: ratify all four; ratify some and strike the rest, the
   pages then saying what a struck term said; strike all four and let
   the pages describe the two record kinds without naming them.
   Default: ratify all four, as D411 and D414 ratified this line's
   other terms.

## Terms introduced

- **root fence**: a fence written as its own list of patterns, which
  only the owner's approval adds.
- **derived fence**: a fence written as another fence's name plus a
  selection of its entries and further exclusions, narrower than its
  parent by construction, added by a planner under its own task.
- **narrowing**: a change that removes a path a fence included, as
  against widening, which adds one.
- **registry**: `fences`, the project's named fences, in the state
  file.

Ask 4 asks for the ratification or the striking of all four.
**widening** is ratified by D421; **fence** and **acceptance check**
have their rows, the **fence** row amended by child B's criterion 9;
`fenceRequired` is ratified by D414.

## References

[The fence in the service](p6-n005-fence-in-the-service.md), for what
a fence is and the service children's criteria. [The plan of
P6-N005](../plans/p6-n005-fence-on-a-node.md). The node's note, for
slot C2, the owner's words and the five points D421 changes.
P6-N001's [plan](../plans/p6-n001-adoption-by-allegro.md) and
[specification](p6-n001-adoption-by-allegro.md). [The state
model](../process/state-model.md), field rules and invariants 6 and
9. [The task loop](../process/task-loop.md), `task_close` and Pull
requests and done. [How we work](../process/how-we-work.md),
Documents. [The vocabulary](../vocabulary.md). D204, D411, D413,
D414, D421, P2-N071, P2-N081, P6-N010, RU-013, RU-016, RU-019.
