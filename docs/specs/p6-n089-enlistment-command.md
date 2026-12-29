# Specification of P6-N089, one command that writes a new project's enlistment files

Reader: the session that breaks P6-N089 down, the session that
executes either child, and the reviewer of P6-N089's own check node.
Written by the specify step, T1336, 2026-12-29, from
[the plan](../plans/p6-n089-enlistment-command.md) (T1334, 2026-12-29),
the node's note, and two repositories read at this writing:
majodali/project-orchestrator-service at `e9c51ed`, from a read-only
clone, and this repository at `85de369`.

The note is the record of the owner's words and the plan fixes the
outcome, the two children and the fifteen criteria. This document
reopens none of them. It adds the four things the break down step and
the children have nowhere else: the children as field values, the
fences, the evidence each criterion is met by, and the questions
P6-N089's own check node reads. It also carries two criteria the plan
does not have and three refinements to criteria it does; *Departures
from the plan* names each and why.

Both parked decisions on this node, **D808** (which address a newly
enlisted project is given) and **D809** (where the service-owned-file
guard lands in a project's CI), stand open and parked. Nothing here
answers either, and neither stops a step: D808's default keeps `--url`
required, which every criterion below assumes, and D809's default
changes a sentence of the onboarding page, which is child 2's work.

## The criteria

The plan's fifteen criteria stand as P6-N089's acceptance criteria,
with criteria 1, 3 and 14 refined and criteria 16 and 17 added, all
five recorded under *Departures from the plan*. The node's `criteria`
field carries the seventeen. This document does not restate them; it
gives each one its evidence below.

## The children as field values

Two children, in the plan's order. The break down step enters them
with `node_add` under its own task, in this order, so the service's
identifiers follow it. `repository` is the repository the child's work
is claimed from; `null` is this repository.

### Child 1

- **title**: `The enlistment command in plan-state`
- **outcome**: `plan-state writes an incoming repository's enlistment
  files and a starter Backlog in one pass, touching no path already in
  the checkout and writing no secret value.`
- **repository**: `majodali/project-orchestrator-service`
- **fence**: `p6-n089-enlist`
- **stage**: `specified`, `nextStep` `execute`
- **criteria**: 1 to 10, 12 to 14, 16 and 17 of this node's list,
  entered verbatim with their own identifiers
- **after**: none
- **start**: `auto` — no grant, no credential, no setting of the
  owner's, no spending (D204); the service repository is in this
  project's permanently approved scope (RU-016)
- **estimateMinutes**: 180

### Child 2

- **title**: `Onboarding a project names the enlistment command`
- **outcome**: `Onboarding a project describes the command at steps 3,
  4, 8 and 10, says which files it writes and which stay a session's
  or the owner's, and no longer lists P6-N089 as planned.`
- **repository**: `null`
- **fence**: `p6-n089-onboarding-page`
- **stage**: `specified`, `nextStep` `execute`
- **criteria**: 11 of this node's list, entered verbatim
- **after**: child 1 — the page describes a command that exists
- **start**: `auto`
- **estimateMinutes**: 30

Criterion 15 belongs to neither child alone: each child's own pull
request carries the half of it that its repository's commands cover.

## The fences

Both are derived, both added by this task, and neither widens what a
task may touch, so neither needs the owner (the planner's page,
*Fences*).

- **`p6-n089-enlist`**, derived from `service-repo`, narrowed to
  `src/`, `test/`, `docs/` and `README.md`. It drops `scripts/`,
  `template.yaml`, `package.json` and `package-lock.json`. That is
  deliberate: the command adds no dependency, no infrastructure and no
  deploy script, and a dependency is the owner's decision, so the
  fence makes the attempt visible instead of silent.
- **`p6-n089-onboarding-page`**, derived from `orchestrator-repo`,
  narrowed to the single file `docs/process/onboarding.md`.

P6-N089 itself carries no fence, as P6-N001 and P6-N079 carry none:
it breaks down and has no execute step of its own.

## The tool points and the acceptance check

P6-N089 carries no `tools`: no node of this project carries any, and
this project's `orchestration/orchestrator.json` has no `tools`
section, so every point is empty for both children unless a child
names one at its own specify step.

P6-N089 carries no `acceptanceCheck`, and neither child can take one
over the work this node does. Everything that could serve as the
oracle — the command, its templates, its fixture and its tests — is
inside `p6-n089-enlist`, and the disjointness rule refuses a path that
is ([the state model](../process/state-model.md), *The disjointness
rule*). Narrowing the fence off `test/` to admit one would put the
tests criteria 2, 4, 5, 7, 8, 9, 10, 12, 16 and 17 each ask for
outside the implementer's reach. The criteria name their own tests
instead.

## The evidence each criterion is met by

1. **The command exists, with `--write`.** The reviewer runs
   `plan-state enlist --repo <fixture> --project majodali/example
   --url https://example.invalid` with and without `--write`, and
   compares the written set against the plan's "The files written"
   table. Without `--write`, `git status` in the fixture is clean.
2. **Nothing already there is touched.** The test the criterion names
   runs the command twice over one fixture; the second run's report
   lists every path as kept and writes nothing. A separate case seeds
   a path, passes `--overwrite <path>`, and shows that path rewritten
   and the others still kept.
3. **The report and the exit codes.** The report names every path with
   its disposition and reason. The exit codes are `src/model/cli.ts`'s
   own, from its header: 0 clean, 1 a failure, 2 usage. A case makes a
   target directory unwritable and expects 1.
4. **`.mcp.json` field by field.** The test compares the written file
   against [how we work](../process/how-we-work.md), *Enlisting a
   repository*, field by field: the one server `project-orchestrator`,
   `type` `http`, `url` `<base>/mcp/<owner>/<name>`, the
   `Authorization` header with the literal `${MCP_AUTH_TOKEN}`, and
   `timeout` 30000.
5. **`.claude/settings.json` field by field.** The timeouts are this
   repository's own, read from `.claude/settings.json` at `85de369`:
   the SessionStart hook on `plugin/scripts/session_start.ts` at 300,
   and the PostToolUse hook matching
   `mcp__project-orchestrator__task_close` and running
   `plugin/scripts/task_cost_hook.ts` at 40. `enableAllProjectMcpServers`
   is true.
6. **No host name in the package.** `grep -rn
   "collab-build\|execute-api" src/` in the service repository, run in
   the pull request and its output pasted there, names nothing the
   recorded grep of P2-N290's criterion 2 did not. A case with neither
   `--url` nor a `.mcp.json` in the target expects exit 2 and the word
   `--url` in the message.
7. **No secret written.** The test walks the written tree and asserts
   no `trig_`-prefixed identifier and no value for `MCP_AUTH_TOKEN`
   beyond the literal `${MCP_AUTH_TOKEN}` reference.
8. **`orchestration/orchestrator.json` read by the service's own
   readers.** The test imports the fire settings reader
   (`src/fire/settings.ts`) and the merge-rule reader, runs each over
   the written file, and asserts the owner-approves default and a
   well-formed section with `enabled` false.
9. **The starter Backlog is read by the importer.** The test runs
   `plan-state import` over the fixture and asserts the import record
   lists no row as not mapped.
10. **The three commands in order.** One test runs `enlist --write`,
    `import --write`, then `check`, and asserts no violation. This is
    the node's end-to-end slice.
11. **The onboarding page.** The reviewer reads
    `docs/process/onboarding.md` and checks each of steps 3, 4, 8 and
    10 names the command, that the page still says which files stay a
    session's or the owner's, that it names the address passed as
    `--url`, and that P6-N089 is gone from *Simplifications planned*.
12. **No vendored file.** The test asserts the written set holds no
    path under `plugin/` and no role page under `.claude/agents/`.
13. **The guard workflow.** The test parses the written
    `.github/workflows/orchestration-checks.yml` as YAML, asserts it
    runs `check_service_owned_files.ts` and `plan-state check`, and
    asserts no workflow already in the fixture changed.
14. **Usage text and documentation.** `plan-state` with no command
    prints `enlist` in its `commands:` list and its options in
    `options:`, in `usage()`'s existing shape. The service
    repository's `README.md`, section *The state file and
    `plan-state`*, describes `enlist` beside `import`, `check` and
    `render`.
15. **No assertion weakened; the commands pass.** The pull request
    names each updated expectation. Child 1 runs `npm run build`,
    `npm test`, `npm run lint` and `npm run format` in the service
    repository; child 2 runs `npm run check`, `npm test`, `npm run
    lint` and `npm run format` here.
16. **One copy of the `.mcp.json` shape.** The service repository
    already carries that shape, at
    `docs/mcp-enlistment.template.json`, with the endpoint and the
    project path as placeholders. A test asserts the file the command
    writes equals that template with `url` substituted, so the two
    cannot drift (RU-012, one canonical copy).
17. **The Backlog only before the state file.** The test runs the
    command over a fixture that already holds
    `orchestration/state.json` and asserts `docs/backlog.md` is kept,
    with the state file named as the reason.

## The questions P6-N089's check node reads

1. Does `plan-state enlist` write every file steps 3, 4, 8 and 10 of
   onboarding a project ask a session to write by hand, and no file
   beyond the seven the plan's table names?
2. Over a checkout that already holds some of those paths, is each one
   kept unchanged and reported as kept, and does a second run write
   nothing at all?
3. Does the written tree carry no token and no `trig_` identifier, and
   does the service package still name no host under `src/`?
4. Do `enlist --write`, `import --write` and `check` run in that order
   over a fixture checkout with no violation reported?
5. Does `docs/process/onboarding.md` name the command at steps 3, 4, 8
   and 10 and still say which files stay a session's or the owner's?
6. Did either child write a vendored file, edit a workflow it did not
   write, or weaken an assertion in an existing test?
7. Is the `.mcp.json` the command writes the same shape as
   `docs/mcp-enlistment.template.json`, with no second copy of that
   shape left to drift?

## Departures from the plan

Five, none of which touches the outcome, the two children or any
criterion's subject.

- **Criterion 1 gains a default for `--project`.** `import` already
  resolves the project from the target checkout's GitHub remote when
  `--project` is absent (`projectFromRemote` in `src/model/cli.ts`).
  `enlist` resolves it the same way, so the two commands behave alike
  in the step that runs both. With neither the option nor a remote the
  command exits 2 naming `--project`, the exit `src/model/cli.ts`'s
  header assigns to usage and the one criterion 6 already gives
  `--url`. `import`'s own exit 1 for that condition is not changed:
  criterion 15 forbids it.
- **Criterion 3 pins the exit codes.** The plan says "non-zero". The
  command's own header already defines 0, 1 and 2; naming them makes
  the criterion checkable and keeps `enlist` consistent with the three
  commands beside it.
- **Criterion 14 names where the documentation goes.** The service
  repository documents `import`, `check` and `render` in `README.md`,
  section *The state file and `plan-state`*. The criterion names that
  section rather than leaving the place to the implementer.
- **Criterion 16 is new.** The service repository already holds the
  `.mcp.json` shape at `docs/mcp-enlistment.template.json`, written by
  P2-N008 and still the document how we work's wording came from. A
  command that generated a second copy of that shape would leave two
  to drift, which RU-012 forbids within a repository as between them.
  Either the command reads that file or a test ties them together;
  the criterion requires the tie, not the mechanism.
- **Criterion 17 is new.** `docs/backlog.md` is a hand-written source
  before `import` and a service rendering after it, and
  `check_service_owned_files.ts` — the guard this same command
  installs — fails a pull request that changes it afterwards. Writing
  a starter Backlog over a rendering would make the command the thing
  the guard catches. The criterion confines the starter Backlog to a
  checkout with no state file.

## What stays a session's work, and what stays the owner's

The command does not finish step 3. It writes the Backlog's shape, not
its content: the rows come from the project's own status page, issues
and to-do list, and the archiving of the hand-written Backlog and the
tier in `docs/classification.md` stay the session's (onboarding a
project, step 3). It writes no vendored file (step 5, P6-N088), and
nothing the owner holds: not the grant, not the GitHub App, not
`MCP_PROJECTS` (step 6, P6-N087), not the cloud environment, not a
scheduled task or its token (steps 1, 2, 7 and 9).

## Asks

No asks. D808 and D809 stand parked and unanswered, and this step
needed neither.

## Terms introduced

No terms introduced. "Enlistment" and "enlisting a repository" are how
we work's own words, and "starter Backlog" is the owner's, from the
node's note.

## References

- [The plan](../plans/p6-n089-enlistment-command.md) (T1334), and the
  node's note.
- [Onboarding a project](../process/onboarding.md), steps 3, 4, 8 and
  10, and *Simplifications planned*.
- [How we work](../process/how-we-work.md), *Enlisting a repository*.
- [The state model](../process/state-model.md), *Fences*, *Tools* and
  *The disjointness rule*.
- D204 (which nodes wait for the owner to start), D787 (a private Node
  manifest), D788 (`owner-approves` as a new project's default),
  D808 and D809 (this node's parked questions), RU-012 (one canonical
  copy, vendored outward), RU-016 (who decides a node's repository
  access), RU-019 (a measurement is met by its record).
- majodali/project-orchestrator-service at `e9c51ed`:
  `src/model/cli.ts`, `src/model/importState.ts`, `src/fire/settings.ts`,
  `docs/mcp-enlistment.md`, `docs/mcp-enlistment.template.json`,
  `README.md`, `package.json`.
- This repository at `85de369`: `.claude/settings.json`,
  `orchestration/orchestrator.json`.
