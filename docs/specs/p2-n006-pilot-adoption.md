# Methodology-tools' own sessions on the task loop — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N006's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N006**, child of
[the orchestration service](../plans/orchestration-service.md),
specifying what its [plan](../plans/p2-n006-pilot-adoption.md) fixed
(T643, pull request #184). The plan decided what adoption needs and
why; its eighteen criteria stand unchanged and are cited here, not
retold. This is a separate file because the depth the children need —
one criteria list each, the generator's file list, and the settings
lines verbatim — does not fit the plan's remaining twenty-three lines
under its 300-line bound.

Read in this repository on 2026-12-03 at `b6ba921`, task T666's base;
the branch is cut from `2cce6e5`, main minutes later.
methodology-tools is not re-read here: the plan read it at `3a6c276`
the same day, no session has git write access there yet (O1 below).

## What the owner settled since the plan

- **D463.** The grant extends to P2-N006 and its children, and
  `start` stays `auto`. No child waits for an approval to start, and
  the node's note — "so it starts on approval" — is spent.
- **D464.** One node of methodology-tools' plan, end to end: plan,
  specify, execute and verify. That is both the floor and the ceiling
  of criterion 13. The run takes one node, not the four open there.
- **D465.** The service does not fire sessions in methodology-tools
  under this node. Its first real tasks are taken by sessions the
  owner starts there or the assistant delegates, so criterion 13's
  four steps are four started sessions, and nothing here edits a
  stored prompt (D238).

## Why five children, not four

The plan proposed four, its first holding one pull request in
methodology-tools and one here. A node carries one `repository`, the
repository its work is claimed from and its pull request opened in
([the state model](../process/state-model.md)), so the generator here
and the copies there are two nodes, not one. The rest of the plan's
cut stands: by feature, thin slice first.

The slice that runs end to end is C1 → C3 → C2 → C5: the generator,
then methodology-tools' instructions and pin, then the installed
hooks and role pages, then one real node through the loop. C4 is the
guard and joins late because it ships vendored files too.

Dependencies are real, not sibling order (RU-018): C1 and C3 wait for
nothing; C2 and C4 wait for both; C5 waits for C2.

A measurement a child makes in methodology-tools goes in that child's
pull request body there, and C5 copies it into the adoption record
with the task identifier: the record is a file in this repository, and
a session claiming a methodology-tools node cannot write it.

## C1 (P2-N180) — The vendoring generator widened to both hooks

Repository: majodali/project-orchestrator. After: nothing.

Outcome: one generator writes both hooks' files and the role pages
outward to each consumer repository, and this repository's checks fail
when a copy drifts without a node named to refresh it.

Carries the plan's criteria 3, 4 and 18.

1. `plugin/scripts/lib/vendor-cost-hook.ts`'s `VENDORED_FILES`
   becomes a list per consumer repository. majodali/project-orchestrator-service
   keeps exactly the two it has today: `plugin/scripts/task_cost_hook.ts`
   and `plugin/scripts/lib/task-cost.ts`.
2. The list for majodali/methodology-tools is those two plus
   `plugin/scripts/session_start.ts`,
   `plugin/scripts/lib/cloud-install.ts`,
   `plugin/scripts/lib/session-brief.ts`,
   `plugin/scripts/lib/node-preflight.ts`,
   `plugin/scripts/check_service_owned_files.ts`,
   `plugin/scripts/lib/service-owned-paths.ts` and the three role
   pages `.claude/agents/planner.md`, `.claude/agents/implementer.md`
   and `.claude/agents/reviewer.md`. Nothing those files import is
   missing from the list: the check is a run of the generator
   followed by `node --experimental-strip-types` on each copied
   script in a checkout of the target, recorded with its output.
3. The header of a copied `.md` file is an HTML comment placed after
   the frontmatter block, as `plugin/scripts/sync_agents.ts` places
   it, so no rendered page shows the sentence as text. The `//`
   header stays for `.ts` files, inserted after a shebang as today.
4. The two cost-hook files' header text is unchanged, so
   majodali/project-orchestrator-service's vendored copy stays byte
   for byte what it is now: `--check` against a clone of that
   repository passes with no entry in
   `plugin/scripts/vendor-drift-exception.json`.
5. `--check` names every file that differs, for either consumer, and
   an exception naming a node in this project's plan turns a failure
   into a report, as `readDriftException` does today.
6. `.github/workflows/checks.yml` clones methodology-tools' default
   branch read-only and runs `--check` against it, in the step that
   already does this for the service repository. Whether an
   anonymous clone succeeds is recorded. If it refuses, the child
   closes `needs-judgment` with the refusal quoted and asks the
   owner for a read-only credential or for the repository to be
   public; it does not add a secret itself.
7. The pull request shows the drift check failing on a deliberate
   difference and passing when restored (the plan's criterion 4).
8. `npm run check`, `npm test`, `npm run typecheck`, `npm run lint`
   and `npm run format` pass, and the pull request changes no file
   the service owns (the plan's criterion 18).

## C2 (P2-N182) — Both hooks and the role pages in methodology-tools

Repository: majodali/methodology-tools. After: C1, C3.

Why after C3: the session start hook reads the plan through the
`project-orchestrator-service` package pinned in methodology-tools'
own `package.json` — `plugin/scripts/lib/session-brief.ts` imports
`dist/model/check.js` and `dist/model/loop.js` — so the pin must be
level with this repository's before the brief is measured. C3 moves
it. That is a real dependency, which is what RU-018 asks for.

Outcome: a session started in methodology-tools shows the checkout
summary and the plan's brief, and has the three role pages.

Carries the plan's criteria 1, 2, 5, 6 and 7.

1. methodology-tools' `.claude/settings.json` registers
   `SessionStart` with command
   `node "${CLAUDE_PROJECT_DIR}/plugin/scripts/session_start.ts"`,
   timeout 300, and `PostToolUse` with matcher
   `mcp__project-orchestrator__task_close` and command
   `node "${CLAUDE_PROJECT_DIR}/plugin/scripts/task_cost_hook.ts"`,
   timeout 40 — the lines this repository's own
   `.claude/settings.json` carries — and `enableAllProjectMcpServers`
   stays true.
2. Every file in C1's methodology-tools list is there at the same
   relative path, each carrying the generator's "do not edit here"
   header.
3. No copy is hand-edited: re-running the generator against the
   branch leaves no diff, and `--check` reports no drift.
4. A session started in methodology-tools after the merge has its
   `systemMessage` summary and its `additionalContext` brief quoted
   in the pull request body, with the node the brief offered.
5. The hooks' Node preflight passes in that session, or its refusal
   is quoted with what was required and what was found (RU-013).
6. The pull request body says how the role pages were reached — the
   plugin loading from checked-in settings, or the vendored copies —
   and what the session saw of each. Either answer meets this
   criterion (RU-019).
7. The pull request changes no file the service owns in
   methodology-tools, and `plan-state check` there reports no
   violation at its head.

## C3 (P2-N181) — Methodology-tools' instructions on the task loop

Repository: majodali/methodology-tools. After: nothing.

Outcome: methodology-tools' own instructions name the task loop and
the files only the service writes, its classification records the
state file as its progress truth, and its service pin is no older
than this repository's.

Carries the plan's criteria 8, 9 and 10.

1. Its `CLAUDE.md` names the task loop, links
   `docs/process/how-we-work.md` in this repository, and names as the
   service's alone: `orchestration/state.json`, the journal
   (`orchestration/journal/YYYY-MM.jsonl`, and
   `orchestration/journal.jsonl` as the frozen record),
   `docs/plan-register.md`, `docs/plan.md` and `docs/backlog.md`.
2. It also tells a session there to claim with `task_open` before any
   write, to work on a branch and open a pull request it never
   merges, and that there is no git-only fallback when the service
   cannot be reached (D014): stop and tell the person, never edit the
   state file by hand.
3. Its `docs/classification.md` records K-003 as amended for an
   orchestrated project: its state file is the progress truth and its
   Backlog is a rendering of it (RU-021).
4. Its `package.json` pins `project-orchestrator-service` at a commit
   no older than this repository's own pin, with `package-lock.json`
   matching, and `npm ci` there succeeds.
5. `plan-state check` there reports no violation, and
   `plan-state render` run against a scratch copy of the tree
   produces no change to the three rendered documents. Nothing is
   committed by either run.
6. The canonical-format warning D458 measured is either gone or
   recorded beside a reading of this repository's own `npm run check`
   taken the same day, as the plan's criterion 10 asks (RU-019).
7. The pull request changes no file the service owns in
   methodology-tools.

## C4 (P2-N183) — A check that guards methodology-tools' service-owned files

Repository: majodali/methodology-tools. After: C1, C3.

Outcome: a pull request in methodology-tools that hand-edits a file
the service owns fails a check there.

Carries the plan's criterion 11.

1. methodology-tools gains its first workflow under
   `.github/workflows/`: triggered on `pull_request`, with
   `permissions: contents: read` and a checkout at `fetch-depth: 2`,
   running `git diff --name-only HEAD^1 HEAD | node
   plugin/scripts/check_service_owned_files.ts` — the shape this
   repository's `checks.yml` uses, and why: on a pull request the
   checkout is the merge commit, so the difference to its first
   parent is what the pull request itself changes.
2. The guard runs from the vendored copies C1 ships, not a second
   source, and the workflow sets up Node at the version the
   preflight requires.
3. The pull request shows the check failing on a deliberate edit to
   `orchestration/state.json` and passing when restored.
4. The workflow runs `plan-state check` there as well, so
   methodology-tools' state file is checked on every pull request as
   this repository's is.
5. Whether the check is a required check is the owner's setting, and
   the pull request body says so rather than claiming it.

## C5 (P2-N184) — The pilot's first real tasks and the adoption record

Repository: majodali/project-orchestrator. After: C2.

Outcome: one node of methodology-tools' plan is done through the
loop, and this repository carries the record of every task it took,
with each task's measured cost.

Carries the plan's criteria 12 to 17.

1. One node of methodology-tools' plan goes `identified` → `done`:
   plan, specify, execute and verify, each step claimed with
   `task_open` by a session started in methodology-tools and closed
   with `task_close` (D464).
2. `docs/plans/p2-n006-pilot-adoption-record.md` names every task of
   that run: identifier, node, step, role, model, dates, measured
   cost, pull request, and what each task was refused or found
   missing. P6-N001's gate 1 cites this document rather than
   re-deriving it.
3. Each of those tasks carries the cost hook's measured figure in
   methodology-tools' own state file, not an estimate, and the record
   names any failure the hook caused in those sessions.
4. The commits touching methodology-tools' service-owned files on its
   default branch over the run are listed, and each one is the
   GitHub App's: no hand edit.
5. The run's cost is set beside what the same four steps cost in this
   repository, with the method named, and recorded whichever way the
   comparison falls (RU-019).
6. Every measurement C2, C3 and C4 recorded in a pull request body is
   in the record, with the task identifier it came from.
7. Anything the role pages or
   [how we work](../process/how-we-work.md) got wrong, as the run
   found it, is corrected in this repository or the record says why
   it stands. The "Enlisting a repository" bullet is rewritten to
   name both hooks' vendored files and the role pages, which D424 and
   D425 left to this node.
8. `npm run check`, `npm test`, `npm run typecheck`, `npm run lint`
   and `npm run format` pass, and the pull request changes no file
   the service owns.

## Where each of the plan's criteria is checked

| Plan criteria | Child |
|---|---|
| 1, 2, 5, 6, 7 | C2 (P2-N182) |
| 3, 4 | C1 (P2-N180) |
| 8, 9, 10 | C3 (P2-N181) |
| 11 | C4 (P2-N183) |
| 12, 13, 14, 15, 16, 17 | C5 (P2-N184) |
| 18 | C1 and C5, and as "no service-owned file changed" in C2, C3, C4 |

## What the owner does

- **O1. methodology-tools in the claiming session's repository
  scope, with git write access.** C3 is the first child that pushes
  a branch there, so O1 is due before C3 works. The P4-N047 trial
  wrote there only as the GitHub App, through the service.
- **O2. Nothing, unless the run wants P1-N016.** D464 takes one node.
  Three of methodology-tools' four open nodes — P1-N018, P1-N020 and
  P1-N021 — need no owner action; only P1-N016 waits on its D001.
  C5 takes what `task_next` answers there.
- **O3. Nothing for the token.** One `MCP_AUTH_TOKEN` already opens
  both project paths (P2-N058).
- **O4. Nothing for firing.** D465 settled it, so no stored prompt is
  created or edited under this node.
- **O5. Only if C1 measures a refusal:** a read-only credential for
  the drift check's clone of methodology-tools, or that repository
  made public. C1 asks it then, with the refusal quoted.

## What this specification does not cover

- The service firing sessions in methodology-tools: D465, a later
  node once the adoption record exists.
- One instance serving several projects:
  [P2-N026](p2-n026-several-projects.md). Nothing here changes a
  deployment.
- Gate 1 of P6-N001 itself: this node writes the record G1 reads
  ([its plan](../plans/p6-n001-adoption-by-allegro.md)).
- Work on methodology-tools' remaining open nodes beyond the one node
  D464 takes.
