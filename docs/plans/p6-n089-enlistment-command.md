# One command that writes a new project's enlistment files (P6-N089)

Status: broken down (T1339, 2026-12-29), planned by T1334 and
specified by T1336, whose
[specification](../specs/p6-n089-enlistment-command.md) fixes the two
children below; all three steps ran on 2026-12-29. Child of P6-N001,
added at the owner's instruction, 2026-12-29 ("If there are any
changes we could make simply, immediately then we can include them
now. Otherwise, any changes should be handled by their own nodes.").
Reader: the owner, and any session doing one of the two children
below; it assumes [how we work](../process/how-we-work.md) and
[onboarding a project](../process/onboarding.md), which pull request
majodali/project-orchestrator#351 brought to main on 2026-12-29,
after the plan step wrote this. Sources: the node's note, neither
restated nor reopened here; majodali/project-orchestrator-service at
`e9c51ed`, read from a read-only clone on 2026-12-29; and this
repository at `d7606d0`, with its service pin `5f32b40`.

## Outcome

`plan-state` gains a command that writes an incoming repository's
enlistment files and a starter Backlog in one pass, touching no file
already in the checkout and writing no secret value, so a session
there onboards the project in one pull request instead of writing
each file by hand from the guide.

## What exists today

`plan-state` is the state file's command line, `dist/model/cli.js` in
the `project-orchestrator-service` package, with three commands:
`import`, `check` and `render` (`src/model/cli.ts` at `e9c51ed`).
`import` reads `docs/plan-register.md`, or `docs/backlog.md` when
there is no register, and writes `orchestration/state.json` and
`orchestration/import-record.md` under `--write`. Nothing writes the
files that make a repository reachable.

Those files are written by hand today, from four steps of
[onboarding a project](../process/onboarding.md):

- Step 3, the Backlog in the K-004 shape the importer reads
  (`backlogShape` in `src/model/importState.ts`: a `##` heading, then
  rows `- [ ] **Title** — Outcome sentence.`).
- Step 4, `CLAUDE.md`'s orchestration block and the CI job running
  `check_service_owned_files.ts`.
- Step 8, `.mcp.json`, `.claude/settings.json`, and the private
  `package.json` with `.gitignore` for a project that is not a Node
  project (D787).
- Step 10, `orchestration/orchestrator.json` with the fire section
  and `mergeRule: "owner-approves"` (D788).

Two onboardings have written them: majodali/methodology-tools
(P2-N006) and majodali/vivace-logic (P6-N079, slots 4 and 5,
[its plan](p6-n079-vivace-logic.md)).

## What the command does not do

The boundary matters, because three nodes cut this page at once.

- It writes no copy of a vendored file. `session_start.ts`,
  `task_cost_hook.ts`, `check_service_owned_files.ts` and the three
  role pages arrive from the vendoring generator, step 5, which
  P6-N088 is widening. The command writes the configuration that
  names those paths, never the scripts themselves, so the two nodes
  do not collide and neither waits on the other.
- It does nothing the owner holds: not the grant, not the GitHub App,
  not `MCP_PROJECTS` (P6-N087), not the cloud environment, not a
  scheduled task or its token.
- It writes no `trig_` identifier and no token. The fire section
  carries each role's secret *name* and a placeholder for its
  identifier, which the owner replaces.

## The design

`plan-state enlist --repo <path> --project <owner>/<name> --url <base>`,
with `--write` as `import` and `render` use it: without it the
command prints what it would write and changes nothing.

**Nothing already there is touched.** For each target path the
command writes it when absent, and otherwise keeps it and says so.
`--overwrite <path>`, repeatable, names a path it may rewrite — the
note's "unless told". `CLAUDE.md` is the exception: an existing one
holds the project's own rules, so the orchestration block is appended
only under `--append-claude-md`, and otherwise printed for the
session to place. Running the command twice over the same checkout
changes nothing the second time.

**The report.** The command lists every path written, kept or
skipped, with the reason, the way `import` prints its record.

**The address is not a literal.** `--url` gives the service's base
URL. With no `--url` the command reads the url already in the target
checkout's `.mcp.json`, which makes a re-run idempotent; with neither
it exits 2 naming `--url`. No host name is baked into the package:
P2-N290's criterion 2 records `grep -rn "collab-build\|execute-api"
src/` as naming nothing, and that recorded grep stays true. Which
address a new project should be given once the owner's domain is live
is ask 1 below.

**The files written.**

| Path | Contents |
| ---- | -------- |
| `.mcp.json` | one server `project-orchestrator`: type `http`, url `<base>/mcp/<owner>/<name>`, header `Authorization: Bearer ${MCP_AUTH_TOKEN}`, timeout 30000 |
| `.claude/settings.json` | `enableAllProjectMcpServers` true, the SessionStart hook on `plugin/scripts/session_start.ts`, the PostToolUse hook on `mcp__project-orchestrator__task_close` running `plugin/scripts/task_cost_hook.ts`, and the service tools' permission allow-list |
| `package.json`, `.gitignore` | only when the project has no Node manifest: private, pinning `project-orchestrator-service`, with `check` and `render` scripts, and `node_modules/` ignored (D787) |
| `.github/workflows/orchestration-checks.yml` | the service-owned-file guard over a pull request's own diff, and `plan-state check` |
| `CLAUDE.md` | the orchestration block: the task loop, a pointer to how we work, and the files only the service writes |
| `docs/backlog.md` | a starter Backlog in the shape the importer reads, for the session to fill in |
| `orchestration/orchestrator.json` | top-level `mergeRule: "owner-approves"` (D788); `fire.repositories."<owner>/<name>"` with each role's secret name `agent/project-orchestrator/<name>/<role>` and a placeholder `trig`; `fire.enabled` false while a placeholder stands; the deadline and liveness settings |

`fire.enabled` false is deliberate: the service already reads an
absent or malformed section as disabled (`src/fire/settings.ts`), so
the file states what is true rather than relying on that fallback,
and the owner's own pull request turns it on with the real
identifiers.

**The guard as its own workflow.** Step 4 of the onboarding page says
the project's CI "gains a job". A command that edits a project's
existing workflow would break the first rule above, and YAML it did
not write is not safely amended, so the guard arrives as a new
workflow file. That departs from the page as written; ask 2 settles
whether the page changes or the command does.

## The children

Two, because a child writes to one repository and this node's work is
in the service repository. T1339 entered both on 2026-12-29, under
this node's `break down` step, from the field values
[the specification](../specs/p6-n089-enlistment-command.md) fixes;
their identifiers and titles are below. Each child carries this plan
and that specification as its own documents.

### P6-N090 — The enlistment command in `plan-state`

Repository: majodali/project-orchestrator-service. The command, its
templates, its report and its tests, as above. Criteria 1 to 10, 12
to 14, 16 and 17 of this node's list, entered verbatim with their own
identifiers. Entered `specified`, so it offers `execute` next: the
specification is its criteria list and no further planning is wanted.
Fence `p6-n089-enlist`, derived from `service-repo` and narrowed to
`src/`, `test/`, `docs/` and `README.md`. Estimate 180 minutes. It
waits on nothing.

### P6-N091 — Onboarding a project names the enlistment command

Repository: majodali/project-orchestrator, this one.
`docs/process/onboarding.md` names the command at steps 3, 4, 8 and
10, says which files it writes and which stay a session's or the
owner's, carries the address a session passes as `--url`, and moves
P6-N089 out of "Simplifications planned". Criterion 11, entered
verbatim. Entered `specified`, offering `execute`. Fence
`p6-n089-onboarding-page`, that one file. Estimate 30 minutes. It
waits on P6-N090, so the page describes a command that exists.

Criterion 15 is on neither child. Each child's pull request runs its
own repository's commands, and the rest of it — no assertion in an
existing test removed or weakened — is question 6 of this node's own
check node.

P6-N091 waits on P6-N090; nothing else here waits on anything. Both
repositories are in this project's permanently approved scope
(RU-016), so neither child asks the owner for a grant, and neither
starts by approval (D204: no credential, no setting of the owner's,
no spending).

## Criteria

The node's `criteria` field carries seventeen: the fifteen below with
1, 3 and 14 refined, and 16 and 17 added, by the specification
(T1336), which records each of the five under its *Departures from
the plan*. The children carry the seventeen between them, as *The
children* above says.

1. `plan-state enlist --repo <path> --project <owner>/<name> --url <base>`
   exists; with `--write` it writes the seven entries of the table in
   "The files written" under the target checkout, and without it
   prints what it would write and changes no file.
2. Every path already in the checkout is kept unchanged and reported
   as kept; it is rewritten only when named in `--overwrite <path>`,
   and an existing `CLAUDE.md` is appended to only under
   `--append-claude-md`. A test runs the command twice over a fixture
   and shows the second run writes nothing.
3. The command's report lists every path written, kept or skipped,
   each with its reason, and the command exits non-zero when a path
   it was told to write could not be written.
4. The `.mcp.json` written matches how we work's "Enlisting a
   repository": one server `project-orchestrator`, type `http`, url
   `<base>/mcp/<owner>/<name>`, header
   `Authorization: Bearer ${MCP_AUTH_TOKEN}`, timeout 30000. A test
   compares the written file field by field against that text.
5. The `.claude/settings.json` written sets
   `enableAllProjectMcpServers` true, the SessionStart hook on
   `plugin/scripts/session_start.ts` and the PostToolUse hook on
   `mcp__project-orchestrator__task_close` running
   `plugin/scripts/task_cost_hook.ts`, with the timeouts
   majodali/project-orchestrator's own `.claude/settings.json`
   carries. A test compares them field by field.
6. No host name is a literal under the service repository's `src/`:
   `--url` supplies it, absent `--url` the url in the target
   checkout's `.mcp.json` does, and with neither the command exits 2
   naming `--url`. `grep -rn "collab-build\|execute-api" src/` names
   nothing new, recorded in the pull request (P2-N290's criterion 2
   recorded that grep).
7. No token or secret value is written. The fire section names each
   role's secret as `agent/project-orchestrator/<name>/<role>` and
   its `trig` as a placeholder, and `fire.enabled` is false while a
   placeholder stands. A test asserts the written tree holds no
   `trig_`-prefixed identifier and no value for `MCP_AUTH_TOKEN`
   beyond the `${MCP_AUTH_TOKEN}` reference.
8. `orchestration/orchestrator.json` as written carries top-level
   `mergeRule: "owner-approves"` (D788), the fire section for
   planner, implementer and reviewer, and the deadline and liveness
   settings. A test runs the service's own readers — the fire
   settings reader and the merge-rule reader — over it and gets the
   owner-approves default and a disabled, well-formed fire section.
9. `docs/backlog.md` as written is read by the importer: at least one
   `##` heading and rows in the `- [ ] **Title** — Outcome sentence.`
   shape, and `plan-state import` over the fixture maps every row,
   with no row in the import record as not mapped.
10. Over a fixture checkout, `enlist --write`, then `import --write`,
    then `check` reports no violation. One test runs the three in
    order.
11. `docs/process/onboarding.md` in majodali/project-orchestrator
    names the command at steps 3, 4, 8 and 10, says which files it
    writes and which stay a session's or the owner's, names the
    address passed as `--url`, and no longer lists P6-N089 under
    "Simplifications planned".
12. The command writes no vendored file: no path under `plugin/` and
    no role page under `.claude/agents/`. A test asserts the written
    set holds none.
13. `.github/workflows/orchestration-checks.yml` as written parses as
    YAML, runs `check_service_owned_files.ts` over a pull request's
    own diff and `plan-state check`, and is a new file: no workflow
    already in the fixture is changed.
14. `plan-state` with no command lists `enlist` and its options in
    its usage text, and the service repository's own documentation
    describes it where `import`, `check` and `render` are described.
15. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each named in
    the pull request. `npm run build`, `npm test`, `npm run lint` and
    `npm run format` pass in the service repository, and
    `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass here for child 2.

## Asks

1. **Which address a newly enlisted project is given.** The plan
   keeps the service's base URL out of the package, so `--url`
   carries it and the onboarding page names the current one. Once the
   owner's domain is live (P2-N290), a new project could be enlisted
   at `orchestrator.collab-build.net` instead of the execute-api
   host. Options: (a) `--url` required, no default in the package,
   the onboarding page naming the current address; (b) a default
   constant in the package, changed when the domain lands; (c) the
   domain always, once it is live. Default: (a) — it keeps P2-N290's
   recorded grep true and leaves the moving value in one document.
   Parked: the command works either way, and the page is a one-line
   change.
2. **Where the service-owned-file guard lands in a project's CI.**
   The command writes a new workflow file rather than adding a job to
   a workflow it did not write, which departs from step 4 of
   [onboarding a project](../process/onboarding.md). Options: (a) the
   page changes to say a new workflow, in child 2; (b) the command
   edits the project's existing workflow instead; (c) both, with a
   `--ci-workflow <path>` option. Default: (a) — editing a project's
   own YAML is the one thing the first rule of the design forbids.
   Parked: it changes a sentence of the page, not whether the command
   works.

## Terms introduced

No terms introduced. "Enlistment" and "enlisting a repository" are
how we work's own words; "starter Backlog" is the owner's, from the
node's note.

## References

- The node's note (P6-N089), the owner's instruction of 2026-12-29.
- [Onboarding a project](../process/onboarding.md), steps 3, 4, 8 and
  10, and "Simplifications planned" — pull request
  majodali/project-orchestrator#351, open at this writing.
- [How we work](../process/how-we-work.md), "Enlisting a repository".
- D787 (a private Node manifest for a project that is not a Node
  project), D788 (`owner-approves` as a new project's default merge
  rule), D204 (which nodes wait for the owner to start), RU-016 (who
  decides a node's repository access), RU-019 (a measurement is met
  by its record).
- P6-N087 (the deployment reads the projects it serves from a checked
  file), P6-N088 (the generator's standard set of copied files),
  P2-N290 (the UI under the owner's domain).
- majodali/project-orchestrator-service at `e9c51ed`:
  `src/model/cli.ts`, `src/model/importState.ts`, `src/fire/settings.ts`,
  `src/model/loop.ts`.
