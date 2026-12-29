# Onboarding a project

How a repository becomes a project of the orchestration service: its
plan in its own state file, its sessions taking tasks from the
service, and the service firing sessions for its offered steps.
Reader: the owner, and a session in the incoming repository. It
assumes [how we work](how-we-work.md). The steps follow the two
onboardings so far, majodali/methodology-tools (P2-N006) and
majodali/vivace-logic (P6-N079,
[its plan](../plans/p6-n079-vivace-logic.md)). Where those two
records and this page differ, the records hold until this page is
amended.

## Who does what

The incoming project cannot onboard itself entirely. Three parties
act:

- **The owner** holds every grant, credential and deployment setting.
  Nothing a session can do replaces these.
- **This repository** (majodali/project-orchestrator) changes in one
  place per project: the vendoring generator's entry for it.
- **The incoming project** does the rest, through its own pull
  requests.

| Step | Who | Where |
| ---- | --- | ----- |
| 1. Grant the repository to the project | Owner | Decision in the view (RU-016) |
| 2. GitHub App installed on the repository | Owner | GitHub settings |
| 3. Backlog written and imported to a state file | Incoming project | Its pull request |
| 4. Session instructions and the service-owned-file guard | Incoming project | Its pull request |
| 5. The generator's entry for the repository | This repository | `plugin/scripts/lib/vendor-cost-hook.ts` |
| 6. The repository added to `MCP_PROJECTS` | Owner | Service repository variable, then Deploy |
| 7. A cloud environment for its sessions | Owner, proposed by the attached assistant | Claude Code environment settings |
| 8. Enlistment: `.mcp.json`, settings, hooks, Node manifest | Incoming project | Its pull request |
| 9. Scheduled tasks and their tokens | Owner | Claude Code app, then AWS Secrets Manager |
| 10. Fire settings and merge rule | Incoming project, values from the owner | Its `orchestration/orchestrator.json` |
| 11. One node done through the loop | Incoming project's fired sessions | Its plan |

The order is forced at four points. The state file comes before any
session can claim (3 before 8). The copied session files come before
the session that runs them (5 before 8). `MCP_PROJECTS` comes before
the first call (6 before 8). Reach comes before firing (8 before 10).

## The coordinating plan's node

Onboard a project as a node in this repository's plan, under the line
it serves (P6 for Allegro's projects). The owner's words that add the
node also grant the repository (step 1), so the grant is not a
separate decision later. The node has four children:

1. The state file (step 3), in the incoming repository.
2. The generator's entry (step 5), in this repository.
3. The session instructions, the guard and the enlistment (steps 4
   and 8) in one pull request in the incoming repository, after 1 and
   2.
4. The fire settings and one node through the loop (steps 10 and 11),
   in the incoming repository, after 3.

P6-N079, the first such node, has six children; steps 4 and 8, and
10 and 11, were separate there. Steps that touch
the incoming repository carry `repository: <owner>/<repo>`. A fired
session never adds a second repository: a change in the incoming
repository is its own child there. Children that need an owner action
first carry `start: approve` (D204).

## The steps

### 1. Grant the repository (owner)

A repository new to the project is the owner's to grant (RU-016). The
plan step raises it as a decision. The usual answer grants it for the
onboarding node and its children.

### 2. Install the GitHub App (owner)

The service commits as its GitHub App. One account-level installation
serves every repository in the account. If the installation is set to
"All repositories", this step needs nothing; if it is set to selected
repositories, add the repository. The service's runbook covers this as
O3.

### 3. The state file (incoming project)

The service reads `orchestration/state.json` and never creates it.

- Write a Backlog, `docs/backlog.md` in the K-004 shape, from what
  the project already has: its status page, its issues, its to-do
  list. Open work becomes open rows. Built work becomes done rows.
  Choices that are the maintainer's are not rows; a row that waits on
  one says so.
- Run `plan-state import` from the pinned `project-orchestrator-service`
  package. Never write or hand-edit the state file. Hand corrections go
  in the overrides file, each listed in the import record.
- Every row is a node, or is in the import record as not mapped, with
  the reason. The owner reviews that before the merge.
- Archive the hand-written Backlog under `docs/archive/` with a status
  line saying the service now renders `docs/backlog.md`.
- Declare the project's tier in `docs/classification.md` at the
  lightest one that fits, read from the pinned methodology text.
  Record the K-003 deviation: the state file is the progress truth.
- `plan-state check` reports no violations.

A project with an existing rulings log keeps it outside the state
file. The importer reads only `docs/rulings.md` entries in this
project's shape.

### 4. Session instructions and the guard (incoming project)

- `CLAUDE.md` tells a session to work through the task loop, points at
  [how we work](how-we-work.md), and names the files only the service
  writes: `orchestration/state.json`, the journal,
  `docs/plan-register.md`, `docs/plan.md` and `docs/backlog.md`. It
  keeps the project's own commands and rules.
- Its CI gains a job running `check_service_owned_files.ts`, so a pull
  request changing one of those files fails. The project's own CI jobs
  are unchanged.

### 5. The generator's entry (this repository)

`plugin/scripts/lib/vendor-cost-hook.ts`'s `VENDORED_FILES` gains the
repository, with the same files majodali/vivace-logic carries: the
cost hook, the session start hook and the files it imports, the
service-owned-file guard, and the three role pages. Its test checks
the set is closed, so every relative import of a copied file is
copied too. Run the generator against the incoming repository to
write the copies; `--check` there reports no drift. No copy is edited
in the incoming repository.

### 6. `MCP_PROJECTS` (owner)

Add `<owner>/<repo>` to the service repository's `MCP_PROJECTS`
variable, comma-separated, and run Deploy. Until then every call on
`/mcp/<owner>/<repo>` is refused. The project then has its own page in
the view.

### 7. A cloud environment (owner)

Sessions need the project's own toolchain, Node 22 or later for the
hooks, and `MCP_AUTH_TOKEN`. The attached assistant proposes the
environment with its setup script. The owner approves it and saves
the token through the environment's secret form, never in chat.

### 8. Enlistment (incoming project)

As [how we work](how-we-work.md), "Enlisting a repository", says:

- `.mcp.json` at the root names `/mcp/<owner>/<repo>`, type `http`,
  header `"Authorization": "Bearer ${MCP_AUTH_TOKEN}"`, timeout 30000.
- `.claude/settings.json` sets `enableAllProjectMcpServers` true and
  registers the session start hook and the cost hook after
  `task_close`.
- A project that is not a Node project gains a private `package.json`
  pinning `project-orchestrator-service`, with `check` and `render`
  scripts, and `.gitignore` covers `node_modules/` (D787). Its own
  build ignores it.
- Confirm by calling `service_identity`: it names the repository and
  the deployed commit. Then `task_next` answers a node of its plan,
  and one write commits there as the App with its journal line.

A session started before `.mcp.json` changed cannot reload it.
Restart it.

### 9. Scheduled tasks (owner)

One scheduled task per role the project uses, usually planner,
implementer and reviewer, as the service runbook's "Adding a
scheduled task" says:

- Repository: the incoming repository only. Model: the role's model.
  Prompt: the role's standard prompt. Attach no connector the role
  does not need.
- Generate each task's token once and store it in Secrets Manager as
  `agent/project-orchestrator/<repo>/<role>`. **The name must begin
  with `agent/project-orchestrator`**: the service can read no other
  secret. The runbook's example `agent/<repository name>/<role>` is
  wrong for any other repository.
- Send the attached assistant each task's `trig_` identifier. It is
  not a secret. The token never leaves the app and Secrets Manager.

### 10. Fire settings and merge rule (incoming project)

The incoming repository's own `orchestration/orchestrator.json`
carries `fire.repositories."<owner>/<repo>"`, with each role's `trig`
and `secret`, the deadline's settings and the `mergeRule` default.
Start with `owner-approves` (D788): each merge waits for the owner's
accept in the project's view page. Move to `on-green` after a clean
run. Firing starts with the next write or heartbeat tick after the
merge.

A node of this repository's plan whose work is in another repository
fires through this repository's own settings file instead. That is how
majodali/methodology-tools' implementer is configured.

### 11. One node through the loop

One node of the project's plan goes from `identified` to `done`, each
step a closed task worked by a session the service fired. Record what
the environment, the role pages or this page lacked. A fix is a node
of its own.

## Pitfalls met so far

- A secret outside `agent/project-orchestrator*` is unreadable, and
  the step is reported as having no task to fire it.
- A node whose role has no scheduled task stays offered and is never
  fired (P2-N182, 2026-12-06 to 2026-12-23).
- A step can be fired twice when two fire checks run together
  (P2-N316). The second session finds the task taken and stops.
- The heartbeat can be stopped as a recursive loop until a write
  starts it again (P2-N318).
- The `/mcp` address with no project is retired. Every call names
  `/mcp/<owner>/<repo>`.

## Simplifications planned

Three nodes remove steps from this page. Until each is done, the step
stands as written above.

- P6-N087: the deployment reads the projects it serves from a checked
  file here, so step 6 is a merged pull request with no Deploy.
- P6-N088: the generator gives any project the standard set of copied
  files, so step 5 needs no change in this repository.
- P6-N089: one `plan-state` command writes the incoming project's
  enlistment files and a starter Backlog, for steps 3, 4, 8 and 10.

The owner's own steps stay: the grant, the GitHub App if it is not
set to all repositories, the cloud environment, and the scheduled
tasks' tokens.
