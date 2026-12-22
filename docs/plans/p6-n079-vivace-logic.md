# vivace-logic worked through the orchestrator (P6-N079)

Status: planned (T1300, 2026-12-22). Child of P6-N001, added at the
owner's instruction, 2026-12-22 ("All approved."). Reader: the owner,
and any session doing one of the six children below; it assumes
[how we work](../process/how-we-work.md). Sources: the node's note,
the record of the owner's words, neither restated nor reopened here;
majodali/vivace-logic at `de5789d`, read from a read-only clone on
2026-12-22; and this repository with its pinned service (`b90ee16`) at
`8c59b35`.

## Outcome

majodali/vivace-logic, an OCaml prototype outside the methodology, is
a project of this deployment: its plan in its own state file, its
sessions fired by scheduled tasks, and one of its nodes done through
the loop.

Why before Allegro's core: the owner's purpose, from the note, is to
test real multi-project work before P6-N004 and P6-N012, and
vivace-logic is the cheapest project that tests what Allegro needs and
methodology-tools did not — another language, no Node toolchain, no
methodology, no Backlog.

## What exists today

In majodali/vivace-logic at `de5789d`:

- A logic metamodel in OCaml 5.3 with dune: `lib/` (7 modules),
  `test/` with its output pinned, 1,978 lines of `.ml`. No dependency
  beyond OCaml and dune, and no `package.json`, `node_modules` or
  TypeScript anywhere.
- `.github/workflows/ci.yml` is one job: `ocaml/setup-ocaml@v3`,
  `opam install . --deps-only --with-test`, `dune build`, `dune test`.
  Nothing else checks a pull request there.
- `CLAUDE.md` names the commands and the maintainer's rules of thumb,
  and names no service, no task loop and no service-owned file.
- `docs/status.md` is what a session reads first: §3 what is built, §4
  four choices awaiting the maintainer, §5 five numbered next steps.
  `docs/decisions.md` holds the rulings L1 to L10 as
  `## L<n>. <title> (<date>)` and prose; `docs/requirements.md` the
  requirements. There is no `docs/backlog.md`,
  `docs/plan-register.md`, `orchestration/`, `.mcp.json` or
  `.claude/`.

In this repository and the pinned service:

- The view serves several projects — P2-N057 is done (2026-12-03) — so
  vivace-logic gets its own page for its plan, decisions and accepts
  once it is in `MCP_PROJECTS`. P6-N001's "What exists today" says
  otherwise, having been written before that node closed.
- `plan-state import` reads `docs/plan-register.md`, or
  `docs/backlog.md` in the K-004 shape when the register is absent,
  and refuses with neither ("neither the register nor a Backlog was
  given", `dist/model/importState.js`). Its rulings reader parses only
  `docs/rulings.md` entries shaped `- RU-<n> [status] … — …`.
- A project's settings are its own repository's
  `orchestration/orchestrator.json` (`SETTINGS_PATH`,
  `dist/model/store.js`): the fire's scheduled tasks and secrets, the
  `mergeRule` default and the deadline's settings. vivace-logic needs
  its own.
- The service may read fire tokens named under
  `agent/project-orchestrator*` (P2-N049). The note's names,
  `agent/project-orchestrator/vivace-logic/<role>`, fall inside it, so
  no IAM change is needed.
- `plugin/scripts/lib/vendor-cost-hook.ts` keys `VENDORED_FILES` by
  consumer repository, writes each copy with a generated header and has
  a `--check` drift mode (RU-012). methodology-tools' entry carries
  eleven files: two cost-hook, four session start, two
  service-owned-path, three role pages.
- Both hooks run as `node "${CLAUDE_PROJECT_DIR}/plugin/scripts/…"`
  from `.claude/settings.json`, so a consumer needs Node >= 22 on the
  session's PATH. `task_cost_hook.ts` imports only `./lib/task-cost.ts`
  and `node:` builtins and reads the service address from the
  repository's own `.mcp.json`; `session_start.ts` and
  `check_service_owned_files.ts` import from
  `project-orchestrator-service/dist/` and so need that package
  installed in the consumer.

## What forces the order

Each dependency is real (RU-018); sibling order means nothing.

1. **The state file first.** Every claim, and the smoke test's check
   3, read the project's `orchestration/state.json`, so child 1
   precedes children 4 and 5.
2. **The importer needs a Backlog.** vivace-logic has neither file it
   reads, so child 1 writes a K-004 Backlog from `docs/status.md` and
   imports that: hand-writing the state file is forbidden (it is the
   importer's output, P4-N045), and a third reader in the service
   would serve a shape no other project has.
3. **The copies before the session that uses them.** Child 3 adds
   vivace-logic's key to the generator here; child 4 lands the copies.
   Child 3 waits for nothing.
4. **The fire after the reach.** Child 5 follows child 4: a fired
   session that cannot reach the service proves nothing.

## What the owner does, and when

Children 1, 4 and 5 carry `start: approve` (D204); each session
confirms the actions it needs before it works.

- **O1. The grant of majodali/vivace-logic** (ask 1). Before child 1.
- **O2. The GitHub App on majodali/vivace-logic** confirmed in the
  account-level installation. Before child 1's merge onward.
- **O3. majodali/vivace-logic in the deployment's `MCP_PROJECTS`**, a
  repository variable only the owner holds. Before child 4.
- **O4. A cloud environment for majodali/vivace-logic** with OCaml
  5.3, opam, Node >= 22 and `MCP_AUTH_TOKEN`, proposed by the attached
  assistant and created by the owner. Before child 4's trial.
- **O5. Three scheduled tasks on majodali/vivace-logic** — planner,
  implementer, reviewer — each fire token stored as
  `agent/project-orchestrator/vivace-logic/<role>`. Before child 5.
  Child 5's pull request records the identifiers and secret names,
  never a token value.

## The children

Six. This plan fixes their titles, outcomes, order and criteria; the
break down step enters them. Children 1, 2, 4 and 5 carry
`repository: majodali/vivace-logic`; 3 and 6 are this repository's.
P6-N079's own fifteen criteria are its `criteria` field, delivered at
this close and checked at its verification against child 6's record
unless one names another child.

### 1. vivace-logic's plan as a state file

Outcome: majodali/vivace-logic carries `orchestration/state.json`,
imported from a Backlog written from `docs/status.md`, passing
`plan-state check`, with that Backlog archived and its classification
declared. After: nothing. `start: approve`.

- One pull request brings the Backlog, the state file, the import
  record, any overrides file and the renderings: the first and only
  arrival of the state file by a session's hand.
- The state file is `plan-state import`'s output, never hand-written
  or hand-edited; hand corrections are only in the overrides file,
  applied last, each listed in the record.
- The Backlog's rows come from `docs/status.md`: §5's five next steps
  as open rows, §3's built modules as done rows. §4's four choices are
  not rows — they are the maintainer's to answer — and a row needing
  one says so.
- Every row is a node or is in the import record as not mapped with
  the reason, which the owner reviews before the merge.
- The hand-written Backlog is archived under `docs/archive/`, opening
  with a status line saying the service now renders `docs/backlog.md`,
  and the date it was frozen.
- `docs/classification.md` declares vivace-logic's tier under
  methodology v1.6.0 — the lightest that fits, read from the pinned
  methodology text, not guessed — and records K-003 as amended for an
  orchestrated project (RU-021), with `CLAUDE.md`'s lines matching.
- `docs/decisions.md` stays the maintainer's rulings log, outside the
  state file: the importer's rulings reader does not parse its shape
  and nothing in the loop needs it to. The declaration says so.
- `plan-state check` over vivace-logic reports no violations, and
  nothing else changes there: no `.mcp.json`, no `.claude/`, no hook,
  no OCaml file.

### 2. vivace-logic's own session instructions

Outcome: vivace-logic's `CLAUDE.md` tells a session there to work
through the task loop, names the files the service alone writes, and a
check in its CI fails a pull request that changes one. After: 1.

- `CLAUDE.md` names the loop, points at how we work, names the five
  files the service alone writes, and says the state file is the
  progress truth and `docs/backlog.md` a rendering of it (RU-021). It
  keeps the maintainer's commands and rules of thumb and still points
  at `docs/status.md` and `docs/decisions.md`.
- `.github/workflows/ci.yml` gains a job running
  `check_service_owned_files.ts`; a pull request changing one of those
  five files fails it. The OCaml job is unchanged. No role page, hook
  or `.mcp.json` lands here: children 3 and 4.

### 3. vivace-logic's copies of this project's session files

Outcome: the vendoring generator writes majodali/vivace-logic's copies
of the hooks, the guard and the three role pages, with every file each
one imports in the same set. After: nothing.

- `VENDORED_FILES` gains `majodali/vivace-logic` with the eleven files
  methodology-tools carries, plus the three `session_start.ts` reaches
  through `lib/pin-drift.ts` (`pin-drift.ts`, `service-health.ts`,
  `service-pin.ts`).
- A test proves the set closed: every relative import of a vendored
  file is itself vendored, per consumer. This plan's reading found
  methodology-tools' entry is not closed — its vendored
  `session_start.ts` cannot resolve `./lib/pin-drift.ts` — so what the
  test says there is recorded whichever way it falls (RU-019) and
  raised at the close for a node of its own, not fixed here.
- `--check` over a read-only checkout of vivace-logic reports drift
  before child 4 lands the copies and none after. No copy is edited
  there; each carries the generated header naming its source.
- `npm run check`, `npm test`, `npm run lint` and `npm run format`
  pass, and no pull request changes one of the five owned files.

### 4. A session in vivace-logic that reaches the service

Outcome: a session started in majodali/vivace-logic reaches this
deployment on its own project path, `task_next` answers a node of its
plan, and one write commits there as the GitHub App with its journal
line. After: 1 and 3. `start: approve`.

- `.mcp.json` at the root names `/mcp/majodali/vivace-logic`, type
  `http`, header `"Authorization": "Bearer ${MCP_AUTH_TOKEN}"`,
  `timeout` 30000. No token is committed, pasted or logged.
- `.claude/settings.json` sets `enableAllProjectMcpServers` true and
  registers both hooks by this repository's commands.
- A private `package.json` pins `project-orchestrator-service` at this
  repository's pinned commit with `check` and `render` scripts, and
  `.gitignore` covers `node_modules/`. This is ask 2; answered
  otherwise, the child lands the cost hook alone and says which
  criteria it drops.
- The session confirms O2, O3 and O4 before the trial, naming in its
  close any that is not done.
- `service_identity` through that endpoint answers
  majodali/vivace-logic and the deployed service commit, recorded.
- `task_next` answers a node of vivace-logic's plan, and one write
  commits there as the App with its journal line, both recorded.
- The trial advances no node's stage and leaves the plan in a state
  the owner clears in one action, as P4-N047's trial did.

### 5. vivace-logic's sessions started by its own scheduled tasks

Outcome: vivace-logic's `orchestration/orchestrator.json` names its
three scheduled tasks and their secrets, and the service has fired a
session for an offered step of its plan. After: 4. `start: approve`.

- That file carries `fire.repositories."majodali/vivace-logic"` with
  the `trig_` identifier and secret name for planner, implementer and
  reviewer, the deadline's settings, and the `mergeRule` default ask 3
  settles. No token value is in it.
- O5's identifiers and secret names are in the pull request, confirmed
  by the owner at the merge, and the journal there records at least
  one session the service fired for an offered step, with its node,
  step and role.
- That fired session claimed its task with `task_open` unasked — what
  P2-N046 found a service-fired session does and a session started by
  another session does not.

### 6. The first node of vivace-logic done through the orchestrator

Outcome: one node of vivace-logic's plan has gone from `identified` to
`done` through the loop, worked by sessions started there, and what
the run found is recorded in this repository. After: 5.

- One node went `identified` → `planned` → `specified` → `verifying`
  → `done`, each step a closed task, its pull request merged under
  vivace-logic's merge rule. Which node is `task_next`'s answer there.
- Each task carries a cost record written by the hook, not estimated
  by the session, and the verification's round is a file under
  `orchestration/reviews/`.
- The record, `docs/plans/p6-n079-vivace-logic-record.md` here, names
  each task by identifier, date, role, model and cost; what the
  environment, the role pages or how we work lacked for a project that
  is not a Node project; and every departure from "Enlisting a
  repository" the run met, with what was wrong and what now stands.
- It states the figures whichever way they fall (RU-019); any fix it
  implies is a node of its own, not a change made here.

## Asks

1. **The grant of majodali/vivace-logic.** A repository new to the
   project, which RU-016 reserves to the owner. Options: grant it for
   this node and its children, recorded at child 1's start; grant it
   for child 1 only and ask again; do not grant, and the owner carries
   each change by hand (RU-002). Default: grant it for this node and
   its children.
2. **A Node manifest in an OCaml repository.** Two of the vendored
   scripts import `project-orchestrator-service`, so they need
   `node_modules` there, and `plan-state check` in its CI needs the
   same package. Options: a private `package.json` pinning it, with
   `check` and `render` scripts, declared as the orchestration
   toolchain and untouched by dune; the cost hook alone, with no
   manifest, no session start hook, no guard and no `plan-state check`
   in CI; or the manifest deferred past the first run. Default: the
   private `package.json` — one mechanism (RU-012) rather than a
   second for a non-Node consumer, and the answer Allegro needs too.
3. **vivace-logic's merge rule.** The service merges a node's pull
   requests at its verification unless the project's default says
   otherwise. Options: `owner-approves`, each merge waiting for the
   owner's accept in vivace-logic's view page or their hand merge;
   `on-green`, a passing verification merging. Default:
   `owner-approves` — it is the owner's own prototype, and P6-N001's
   gate 3 asks for that mode before a second project's work is
   merged; P2-N057 being done, there is a view page to accept in.

## Terms introduced

No terms introduced; "state repository" is not used, vivace-logic
holding its own state as methodology-tools does.

## References

[How we work](../process/how-we-work.md), "Enlisting a repository".
[The pilot's plan](pilot-enlistment-methodology-tools.md), children 1
to 4, and [its adoption](p2-n006-pilot-adoption.md): the precedent
this plan follows. [P6-N001](p6-n001-adoption-by-allegro.md), the
line. D067, D204, RU-002, RU-012, RU-016, RU-018, RU-019, RU-021.
