# Specification of P6-N079, vivace-logic worked through the orchestrator

Reader: the session that breaks P6-N079 down, the session that plans
or executes one of its children, and the reviewer of P6-N079's own
check node. Written by the specify step, T1318, 2026-12-23, from
[the plan](../plans/p6-n079-vivace-logic.md) (T1300, 2026-12-22), the
node's note, the three answers D786, D787 and D788 (2026-12-23), and
this repository's own scripts and workflow at `83c1a32`.

The note is the record of the owner's words and the plan fixes the
outcome, the six children and the fifteen criteria. This document
reopens none of them. It adds the four things the break down step and
the children have nowhere else: the children as field values, what the
three answers change, the evidence each criterion is met by, and the
questions P6-N079's own check node reads. Where it departs from the
plan, *Departures from the plan* names the departure and why.

## The criteria

The plan's fifteen criteria stand unchanged as P6-N079's acceptance
criteria, and are its `criteria` field. This document does not restate
them; it gives each one its evidence below.

## The children as field values

Six children, in the plan's order. The break down step enters them
with `node_add` under its own task, in this order, so the service's
identifiers follow it. `repository` is the repository the child's work
is claimed from; `null` is this repository. `start` is `approve` only
where D204 names a cause. `mergeRule` is the node's own rule, which a
task may raise to `owner-approves` and may not lower.

| Slot | Title | `after` | `repository` | `start` | `stage` | `mergeRule` |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | vivace-logic's plan as a state file | — | majodali/vivace-logic | approve | identified | owner-approves |
| 2 | vivace-logic's own session instructions | 1, 3, 4 | majodali/vivace-logic | auto | identified | — |
| 3 | vivace-logic's copies of this project's session files | — | null | auto | specified | — |
| 4 | A session in vivace-logic that reaches the service | 1, 3 | majodali/vivace-logic | approve | identified | owner-approves |
| 5 | vivace-logic's sessions started by its own scheduled tasks | 4 | majodali/vivace-logic | approve | identified | owner-approves |
| 6 | The first node of vivace-logic done through the orchestrator | 5 | null | auto | identified | — |

The outcomes are the plan's, one sentence each; the break down step
enters them verbatim from the plan's six headed paragraphs.

Notes on the fields:

- **Slot 3 enters `specified`.** Its work is settled by this
  repository's own code, which this document read: the file set, the
  closure test and the drift run are fixed below, and nothing about
  them waits on vivace-logic or on an owner action. Its criteria and
  its fence are entered with it, and it offers `execute` at once
  (RU-020). The other five enter `identified`: each needs a plan step
  that reads majodali/vivace-logic as it then stands, and four of them
  wait on an owner action that is not yet done.
- **`mergeRule: owner-approves` on slots 1, 4 and 5.** Criterion 2
  requires the owner to have reviewed the import record before the
  merge, and D788's `owner-approves` is vivace-logic's own project
  default, written by slot 5 — too late for slots 1 and 4. The rule on
  the node carries it until then. Slot 5 keeps it because its pull
  request names the scheduled task identifiers and secret names the
  owner must confirm. Slots 2, 3 and 6 take the project default: each
  is undone by a later merge.
- **No child waits on a sibling it needs nothing from** (RU-018).
  Slots 1 and 3 wait on nothing and may run alongside.
- **`start: approve` under D204**: slot 1 is the first write to a
  repository new to the project (D786, recorded at its start); slots 4
  and 5 need settings and secrets only the owner holds (O3, O4, O5).
- **A child writes to one repository.** Slots 1, 2, 4 and 5 carry
  `repository: majodali/vivace-logic`; slots 3 and 6 are this
  repository's. No child reaches across.

## What D786, D787 and D788 settle

The plan's three asks are answered, and the answers are the defaults
the plan recommended. What each fixes:

- **D786**, the grant of majodali/vivace-logic for P6-N079 and its
  children, recorded at slot 1's start. No child asks again. The
  grant covers the read-only checkout slot 3's drift run needs.
- **D787**, a private `package.json` in vivace-logic pinning
  `project-orchestrator-service`, with `check` and `render` scripts,
  declared as the orchestration toolchain and untouched by dune. It
  lands in slot 4, and slot 4 drops no criterion for it. Two vendored
  scripts need it: `lib/service-owned-paths.ts` and
  `lib/session-brief.ts` import `project-orchestrator-service/dist/`,
  so the guard slot 2 puts in CI and the session start hook slot 4
  registers cannot run without the package.
- **D788**, `owner-approves` as vivace-logic's own project default,
  written into its `orchestration/orchestrator.json` by slot 5. It
  governs slot 6's merges. It does not reach slots 1 to 4, whose nodes
  live in this project's plan; the table above carries those.

The pin is read from this repository's `package-lock.json` at the
commit slot 4 branches from, not from the plan's `b90ee16`, which has
since moved.

## Slot 3's criteria, entered with it

| id | Criterion |
| --- | --- |
| c1 | `VENDORED_FILES` carries `majodali/vivace-logic` with fourteen files: the eleven methodology-tools carries, plus `plugin/scripts/lib/pin-drift.ts`, `plugin/scripts/lib/service-health.ts` and `plugin/scripts/lib/service-pin.ts`. |
| c2 | A test proves each consumer's set closed: every relative import of a vendored file is itself vendored for that consumer. |
| c3 | What that test reports for `majodali/methodology-tools` is recorded whichever way it falls (RU-019) and raised at the close as a question or an improvement entry of its own; this node changes no methodology-tools entry and weakens no test to pass. |
| c4 | `vendor_cost_hook.ts --check` over a read-only checkout of majodali/vivace-logic names every one of the fourteen as absent or drifted, its output recorded in the task; this node lands no copy there. |
| c5 | `npm run check`, `npm test`, `npm run lint` and `npm run format` pass, and the pull request changes no file the service owns. |

The fourteen are closed as a set: `pin-drift.ts` imports
`service-health.ts` and `service-pin.ts`, and neither imports a
further relative file; `check_service_owned_files.ts` imports
`lib/node-preflight.ts` and `lib/service-owned-paths.ts`;
`session_start.ts` imports `lib/cloud-install.ts`,
`lib/session-brief.ts` and `lib/pin-drift.ts`; `task_cost_hook.ts`
imports `lib/task-cost.ts`. Read at `83c1a32`.

## The evidence each criterion is met by

Read at P6-N079's own verification. The slot in brackets is the child
that produces the evidence; a criterion that measures is met by the
record, whichever way the number falls (RU-019).

1. [1] `plan-state check` over majodali/vivace-logic's
   `orchestration/state.json` at the commit the run ends at, and the
   import record naming the run of `plan-state import` the file came
   from.
2. [1] The import record's unmapped rows with their reasons, and the
   owner's accept of slot 1's pull request under its merge rule.
3. [1] The archived Backlog under `docs/archive/` with its status
   line and freeze date, and `docs/backlog.md`, `docs/plan.md` and
   `docs/plan-register.md` there compared with `plan-state render`'s
   output at that commit.
4. [1] `docs/classification.md` in vivace-logic, read against the
   pinned methodology text for the tier it declares and for K-003 as
   RU-021 amends it, and its `CLAUDE.md` Classification and
   Deviations lines read beside it.
5. [2] vivace-logic's `CLAUDE.md` at the verification's commit, read
   for the loop, the pointer to how we work, the five files the
   service alone writes, and `docs/decisions.md` named as the
   maintainer's rulings log.
6. [2] A run of vivace-logic's checks on a pull request there that
   changes one of the five, or the test that stands in for it, with
   the failing output.
7. [4] The recorded answer of `service_identity` on
   `/mcp/majodali/vivace-logic`, naming that project and the deployed
   service commit.
8. [4] The recorded answer of `task_next` in that session, naming a
   node of vivace-logic's own plan, and vivace-logic's `.mcp.json` at
   that commit.
9. [3, 4] `vendor_cost_hook.ts --check` over majodali/vivace-logic at
   the verification's commit, reporting no drift, and the closure test
   of slot 3; each copy's generated header read in place.
10. [5] vivace-logic's `orchestration/orchestrator.json` at that
    commit, read for the three roles' `trig_` identifiers and secret
    names, the merge rule D788 sets, and for the absence of any token
    value.
11. [5] vivace-logic's journal, for a fired event and the `task_open`
    the fired session made, with no person's answer between them.
12. [6] The node of vivace-logic's plan that ran, its three closed
    tasks and its merged pull requests, read from vivace-logic's state
    file and journal.
13. [6] Each of those tasks' cost records, read for the hook as their
    writer, and the review round under `orchestration/reviews/` in
    vivace-logic.
14. [6] `docs/plans/p6-n079-vivace-logic-record.md` here, read for
    each task's identifier, date, role, model and cost, and for what
    the environment, the role pages or how we work lacked.
15. [4, 5, 6] A search of the service's source at the deployed commit
    for the project name, and a search of majodali/vivace-logic for
    every model identifier; both expected to find none.

## The questions P6-N079's check node reads

The higher-level review of review rule 5, read against this project's
goals — one process for every portfolio project, the owner's attention
spent only where it is the owner's, and the model and context cost
kept down.

1. Did a session in vivace-logic need a capability the service lacks
   for a project that is not a Node project? Name each gap and where
   it showed.
2. Did any session work around the loop there: a hand merge, an edit
   to a service-owned file, a hand-written state file, or a pull
   request made outside an open task?
3. Was the owner asked anything the merge rule, D786, D787, D788 and
   the five owner actions did not require? List each ask and its node.
4. Does every task of the run reach a cost record the hook wrote, and
   does the record here name each task by identifier, date, role,
   model and cost?
5. Would a third project enlisted the same way need a further change
   to the orchestrator, and does the plan carry it as a node?

## The fences

Slot 3's fence is `p6-n079-vendor-generator`, derived from
`orchestrator-repo` and narrowed to `plugin/`, `test/` and `docs/`,
added by this task: slot 3 changes the generator, its test and this
line's documents, and no role page, manifest or lock file.

The four children in majodali/vivace-logic have no fence to name: the
registry holds a root fence over this repository and one over the
service repository, and a root fence over a third repository is the
owner's (ask 1). Until it is answered, each of those children carries
its path list in its note under the heading `Fence:`, as
[P6-N001's specification](p6-n001-adoption-by-allegro.md) does for its
own children, and the reviewer reads the pull request's changed files
against it.

Slot 1 is the one arrival of `orchestration/state.json`,
`docs/backlog.md`, `docs/plan.md` and `docs/plan-register.md` in
vivace-logic by a session's hand, so whatever fence it carries must
admit them and every later child's must not. Ask 1's default puts the
admission in the root fence and the exclusion in a derived one.

## The tool points and the acceptance check

P6-N079 carries no `tools` and no `acceptanceCheck`: it has no execute
step of its own, and each child names its own at its specify step. The
project's `tools` default fills every point for the children that name
none. Slot 3 carries no acceptance check either: everything its command
could read — the generator, its test, this document — is inside its
fence, and the disjointness rule refuses a path that is.

## Departures from the plan

- **Slot 2 waits on slots 3 and 4, not on slot 1 alone.** The plan
  puts `after: 1` on it. Its CI job runs
  `check_service_owned_files.ts`, which is itself one of the vendored
  files slot 3 lists and slot 4 lands, and which reaches
  `project-orchestrator-service/dist/model/store.js` through
  `lib/service-owned-paths.ts`, so it also needs the manifest D787
  puts in slot 4. The dependency is real; the plan's order would have
  slot 2 add a job that cannot run. Nothing else about slot 2 changes.
- **Slot 3 enters `specified`, not `identified`.** *Notes on the
  fields* gives the reason. The criteria entered are the plan's own
  bullets, read as checkable items; no criterion is added.

Neither departure touches P6-N079's outcome, its fifteen criteria or
any child's title or outcome.

## What slot 4 confirms about installing the package

This repository's own workflow installs
`project-orchestrator-service` with a bare `npm ci` and no secret
(`.github/workflows/checks.yml` at `83c1a32`), though
`package-lock.json` resolves it over `git+ssh`. Slot 4 records whether
a bare `npm ci` also succeeds in vivace-logic's environment and in its
CI, whichever way it falls (RU-019). If it does not, the credential
that makes it succeed is an owner action beside O3 to O5, and slot 4
closes `needs-judgment` with it as an ask rather than committing a
token or a workaround.

## Asks

1. **A root fence over majodali/vivace-logic.** Four children write
   there and the registry has no fence over that repository; a root
   fence is the owner's. Options: (a) one root fence
   `vivace-logic-repo` with the patterns `docs/`, `.claude/`,
   `plugin/`, `orchestration/`, `.github/workflows/ci.yml`,
   `.mcp.json`, `.gitignore`, `CLAUDE.md`, `package.json` and
   `package-lock.json`, which admits slot 1's one arrival of the
   service-owned files, plus a derived fence
   `vivace-logic-after-arrival` excluding `docs/plan.md`,
   `docs/plan-register.md`, `docs/backlog.md`,
   `orchestration/state.json` and `orchestration/journal/`, which this
   project adds without approval for slots 2, 4 and 5; (b) a root
   fence carrying those exclusions and a second root fence for slot 1
   alone; (c) no fence in vivace-logic yet, each child carrying its
   path list in its note as above. Default: (a).

## Terms introduced

- **slot**: the label 1 to 6 that the plan and this document give a
  child of P6-N079 before the service has assigned it an identifier,
  as P6-N001's specification uses it. Ratified for that document and
  not ratified since; the ask above does not reopen it.

## References

[The plan of P6-N079](../plans/p6-n079-vivace-logic.md) and the node's
note, for everything this document builds on.
[P6-N001's specification](p6-n001-adoption-by-allegro.md), the form
this document follows. [How we work](../process/how-we-work.md),
"Enlisting a repository"; [the state model](../process/state-model.md),
Fences and Tools; [the task loop](../process/task-loop.md), the check
node and the merge. D204, D786, D787, D788, RU-012, RU-016, RU-018,
RU-019, RU-020, RU-021.
