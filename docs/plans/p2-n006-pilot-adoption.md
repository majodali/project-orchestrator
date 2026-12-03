# Methodology-tools' own sessions on the task loop

Status: active (planned on 2026-12-03, task T643 on P2-N006;
specified by T666 and broken down by T667, which entered the five
children below). The grant question below is answered: D463.

Reader: the owner, and any session doing this node or one of the
children proposed at the end. It assumes this repository's README and
[how we work](../process/how-we-work.md). The enlistment and the
import this node builds on are P4-N027, in
[the pilot's plan](pilot-enlistment-methodology-tools.md); its
sections stand as the historical record (D457) and are not revised
here.

## Outcome

Sessions started in methodology-tools run the task loop with both
hooks installed, its own instructions name its state file as the
progress truth, and one node of its plan has gone from identified to
done through the loop.

## What is already true

Read in majodali/methodology-tools at commit `3a6c276` on 2026-12-03,
from a read-only clone, and in this repository at `8a13585`. Not taken
from any note.

- The service serves methodology-tools on its own project path.
  `.mcp.json` at its root names `/mcp/majodali/methodology-tools`,
  with the bearer header and `timeout` 30000, and no token in the
  file. One `MCP_AUTH_TOKEN` opens both project paths (P2-N058).
- `orchestration/state.json` is there, 21 nodes, 4 of them not done:
  P1-N016, P1-N018, P1-N020 and P1-N021. `docs/plan-register.md`,
  `docs/plan.md` and `docs/backlog.md` are the service's renderings,
  and `orchestration/journal/2026-12.jsonl` carries the two lines the
  P4-N047 trial wrote.
- `.claude/settings.json` there is one line: `enableAllProjectMcpServers`
  true. It registers no hook, declares no marketplace and enables no
  plugin. There is no `.claude/agents/` directory.
- There is no `.github/workflows/` directory at all, so nothing in
  methodology-tools checks a pull request.
- Its `package.json` pins `project-orchestrator-service` at
  `24639d8`, older than this repository's pin `659edbce`. D458
  measured that pin: `plan-state check` from it reports 0 violations
  and 1 warning ("invariant 1 orchestration/state.json is not in the
  canonical format"), and `render --write` from it strips `repository`
  and `nextStep` from all 21 nodes. D458 settled that the pin moves
  with this node. Measured again here on 2026-12-03: this
  repository's own `npm run check` at `8a13585`, on its current pin,
  reports 0 violations and the same canonical-format warning, so that
  warning is not evidence of the old pin alone.
- Its `CLAUDE.md` names no orchestration service, no task loop and no
  service-owned file. Its Classification line still records the
  deviation K-003 as "the Backlog is the single source of progress
  truth", recorded for the import.
- One decision is open there: D001 on P1-N016, asking the owner to
  lift the throwaway trial's hold. Its default is to lift it.

So the service reaches methodology-tools and holds its plan, and
nothing in that repository yet tells a session to work through the
loop or gives it the two hooks. That gap is this node (RU-017, and
D424 and D425, which left the hooks here with no change to
[how we work](../process/how-we-work.md)).

## What adoption needs

Four pieces, in the order a session meets them.

**1. The two hooks, vendored.** Both scripts live in this repository
and import from `plugin/scripts/lib/`: `session_start.ts` imports
`lib/cloud-install.ts` and `lib/session-brief.ts`, and
`task_cost_hook.ts` imports `lib/task-cost.ts`. Neither branches on
the project: the cost hook reads the service address from the
project's own `.mcp.json`, so in methodology-tools it already reaches
that repository's project path. RU-012 fixes how the copies travel:
one canonical copy here, written outward by a generator with a
`--check` drift mode, never edited in the consumer.
`plugin/scripts/vendor_cost_hook.ts` and
`plugin/scripts/lib/vendor-cost-hook.ts` already do this for the cost
hook's two files, with the drift exception
`plugin/scripts/vendor-drift-exception.json` (P2-N158). This node
widens that generator to a second consumer and to the session start
hook's files, rather than adding a second mechanism.

The alternative — registering both hooks in the plugin's
`hooks/hooks.json` under `${CLAUDE_PLUGIN_ROOT}`, so any repository
that enables the plugin gets them — is rejected for two reasons the
code shows. `session_start.ts` resolves the repository root from its
own location and runs `npm ci` and the plan read in that checkout, so
run from a plugin root it would act on the wrong tree; and the plugin
has never been observed loading (Risk R9, the ruling of 2026-08-26,
which is why `.claude/agents/` is primary here).

**2. The role pages.** A session with no role page has no loop to
follow. Whether the plugin reaches a cloud session in
methodology-tools from checked-in settings is unverified, so this
node measures it once and records what it saw: if the plugin's agents
load there, the settings lines are the whole answer; if they do not,
the three pages are vendored under `.claude/agents/` by the same
generator. Either result meets the criterion (RU-019); the measurement
also answers the same question for every later adopter (P6-N001).

**3. Its own instructions.** methodology-tools' `CLAUDE.md` must name
the loop, point at [how we work](../process/how-we-work.md) and name
the files the service alone writes, and its `docs/classification.md`
must record K-003 as amended for an orchestrated project: the state
file is the progress truth and the Backlog is a rendering (RU-021).
Without this a session there reads its Backlog as the plan and
hand-edits a file the service owns. Nothing in that repository would
stop it: it has no checks, so this node adds the guard this
repository already has (`plugin/scripts/check_service_owned_files.ts`).

**4. Real tasks.** The adoption is not the installation; it is a node
of methodology-tools' own plan carried through the loop by sessions
started there, with the cost hook recording each task's figure. That
is also gate 1 of P6-N001: G1 wants a document in this repository
naming each real task the pilot ran through its own project path. So
this node writes that record as it goes —
`docs/plans/p2-n006-pilot-adoption-record.md`, the adoption record —
and G1 cites it rather than re-deriving it.

Which node its sessions take is `task_next`'s answer there, not this
plan's choice. Of the four open nodes, P1-N020 ("Links inside
verbatim quotations of foreign text") is the one this project already
asked methodology-tools for (D073, carried in the
[rebuild](rebuild.md)); P1-N016 is first in tree order and becomes
available the moment D001 is answered.

## Repositories and the grant

Repositories: majodali/methodology-tools (write) and this one. RU-016
asks the owner only for a repository new to the project, and
methodology-tools is no longer new — D065 granted it, and P4-N045,
P4-N047 and P2-N058 wrote there. D065 granted it "for the pilot
node only", which is P4-N027, so the extension was ask 1, and D463
answered it: the grant extends to this node and its children.

D463 settled the flag in the same answer. `start` stays `auto` for
this node and for every child, and the record's "starts on approval"
clause is spent; T667 struck it from the node's note.

Each pull request in methodology-tools is opened by the session and
merged by the service when the task is accepted; the owner merges
there only where methodology-tools' merge rule says so. The P4-N027
children commits in another repository through a helper session
started there (the P2-N032 pattern); this node's children instead
need git write access to methodology-tools from the session that
claims them, because they commit files rather than state — owner
action O1.

## What the owner does

- **O1. methodology-tools in the claiming session's repository
  scope, with write access.** The P4-N047 trial wrote there only as
  the GitHub App, through the service; the children below push
  branches and open pull requests. Needed before P2-N181, the first
  child that pushes a branch there, works.
- **O2. D001 answered in methodology-tools' view** (its default
  lifts the hold). Needed before its `task_next` can offer P1-N016;
  the other three open nodes are unaffected.
- **O3. Nothing for the token.** No secret is created: the one
  `MCP_AUTH_TOKEN` already opens both project paths (P2-N058).
- **O4. Scheduled tasks in methodology-tools, only if ask 3 is
  answered the other way.** Editing or creating a stored prompt is
  the owner's alone (D238).

## Criteria

Checked at this node's verification. A criterion that measures is met
by the record, whichever way the number falls (RU-019).

1. methodology-tools' `.claude/settings.json` registers the session
   start hook at `SessionStart` and the cost hook at `PostToolUse`
   with matcher `mcp__project-orchestrator__task_close`, with the
   commands and timeouts this repository's own `.claude/settings.json`
   uses, and `enableAllProjectMcpServers` stays true.
2. Every file the two hooks need is in methodology-tools as a
   vendored copy carrying the generator's "do not edit here" header:
   `task_cost_hook.ts` and `lib/task-cost.ts`, `session_start.ts`,
   `lib/cloud-install.ts`, `lib/session-brief.ts` and anything those
   import. No copy there is hand-edited.
3. One generator writes them, extending
   `plugin/scripts/vendor_cost_hook.ts`'s file list and consumers
   rather than adding a second mechanism, and `--check` names the
   files that differ when a copy or the source moves.
4. This repository's pull-request checks run that `--check` against a
   read-only checkout of methodology-tools' default branch, as
   P2-N158 does for the service repository, and a deliberate source
   change passes by naming the node in
   `plugin/scripts/vendor-drift-exception.json`. The pull request
   shows the check failing on a deliberate difference and passing
   when restored.
5. A session started in methodology-tools shows the session start
   hook's screen summary and brief: both are quoted in the adoption
   record, with the node the brief offered.
6. The hooks' Node preflight passes in methodology-tools' cloud
   environment, or its refusal is recorded with what was required and
   what was found (RU-013).
7. The three role pages are available to a session started in
   methodology-tools. The adoption record says which way it was
   reached — the plugin loading from checked-in settings, or the
   pages vendored under `.claude/agents/` — and what was observed.
8. methodology-tools' `CLAUDE.md` names the task loop, points at
   `docs/process/how-we-work.md` in this repository, and names the
   files only the service writes: `orchestration/state.json`, the
   journal, `docs/plan-register.md`, `docs/plan.md` and
   `docs/backlog.md`.
9. methodology-tools' `docs/classification.md` records K-003 as
   amended for an orchestrated project: its state file is the
   progress truth and its Backlog is a rendering (RU-021).
10. methodology-tools' `project-orchestrator-service` pin is no older
    than this repository's own pin; `npm run check` there reports no
    violation; and `npm run render` there writes no change. The
    canonical-format warning D458 measured is either gone or recorded
    beside the same reading taken in this repository on the same day,
    which carried that warning at `8a13585` (RU-019).
11. A pull request in methodology-tools that hand-edits a file the
    service owns fails a check there. The pull request shows it
    failing on a deliberate edit and passing when restored.
12. A task closed in methodology-tools carries the cost hook's
    measured figure in its own state file, not an estimate, and the
    hook is not the source of any failure in that session.
13. One node of methodology-tools' plan goes from `identified` to
    `done` through the loop — plan, specify, execute and verify —
    each step claimed with `task_open` by a session started in
    methodology-tools and closed with `task_close`.
14. The adoption record names every task of that run: identifier,
    node, step, role, model, dates, measured cost, pull request, and
    what each task was refused or found missing.
15. No file the service owns in methodology-tools is edited by hand
    over the run: the commits touching those files on its default
    branch are listed, and each one is the App's.
16. The run's cost is recorded against what the same steps cost in
    this repository, whichever way the comparison falls.
17. Anything the role pages or
    [how we work](../process/how-we-work.md) got wrong, as the run
    found it, is corrected in this repository or the record says why
    it stands. The "Enlisting a repository" bullet that bundles the
    two hooks with `enableAllProjectMcpServers` is in scope here:
    D424 and D425 left it to this node.
18. Nothing this repository's service owns changes by hand here:
    `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on every pull request of this node.

## The children, as entered

Entered by the break down step, T667, from
[the specification](../specs/p2-n006-pilot-adoption.md), which cut
five where this plan proposed four: a node carries one `repository`,
so the generator here and the copies in methodology-tools are two
nodes, not one. Each child is `specified`, carrying the criteria list
that document wrote for it under the heading named below, so each
offers `execute` and needs no planning step of its own.

| Child | Node | Repository | Waits for | Criteria here |
|---|---|---|---|---|
| C1, the vendoring generator | P2-N180 | this one | nothing | 3, 4, 18 |
| C3, methodology-tools' instructions and pin | P2-N181 | methodology-tools | nothing | 8, 9, 10 |
| C2, both hooks and the role pages | P2-N182 | methodology-tools | P2-N180, P2-N181 | 1, 2, 5, 6, 7 |
| C4, the service-owned guard | P2-N183 | methodology-tools | P2-N180, P2-N181 | 11 |
| C5, the run and the adoption record | P2-N184 | this one | P2-N182 | 12 to 17 |

The slice that runs end to end is P2-N180 → P2-N181 → P2-N182 →
P2-N184; P2-N183 joins it late because it ships vendored files too.
Dependencies are real, not sibling order (RU-018), and the
specification says why each one holds: P2-N182 and P2-N183 need the
copies P2-N180 writes and the pin P2-N181 moves, and P2-N184
exercises what P2-N182 installs. Criterion 18 is every child's.

## What this plan does not cover

- **The service firing sessions in methodology-tools.** Ask 3; its
  default leaves it to a later node, after the adoption record
  exists. The `fire` section and the stored prompts are the owner's
  (P2-N046, D238).
- **One instance serving several projects**:
  [P2-N026](p2-n026-several-projects.md). This node changes no
  deployment.
- **Gate 1 of P6-N001.** This node writes the adoption record; G1
  cites it ([P6-N001's plan](p6-n001-adoption-by-allegro.md)).
- **Work on methodology-tools' remaining open nodes** beyond what
  ask 2 settles.
