# A preview a verification can rely on for its own pull request (P2-N121)

Reader: the session that specifies, breaks down or executes this node,
and the owner at its gate. Node P2-N121, child of
[service change verified before it is deployed](p2-n063-verify-before-deploy.md),
added at the owner's instruction on 2026-12-01 as D294 on P2-N114
answered. Written by its plan step, T677, from the service's source at
`dc74250` and this repository at `0d0a245`.

**Outcome.** A verification that needs the preview is answered by its
own pull request's build for as long as it checks, whatever other
verifications start meanwhile.

## The gap

There is one preview stack, and the service dispatches a preview run
at `task_open` of **every** `verify` step on a node carrying a pull
request in the previewed repository (P2-N074). Verifications fired
minutes apart overwrite each other's deploy, and most never needed the
preview at all. On 2026-12-01 the preview answered
majodali/project-orchestrator-service#83's merge commit `508794e` at
10:54:36Z and, from 10:57Z to 11:12Z, another pull request's build, so
P2-N111's criterion 12 had to be exercised later from an attached
assistant session. A reviewer can do no better today than read
`service_identity` before and after its calls (D294).

## What exists today, read in the service's source and not assumed

- **The dispatch.** `previewForVerify` (`src/stateTools.ts:1159`) runs
  only for a `verify` claim, resolves the verified node's repository
  against `PREVIEW_DEPLOYS`, dispatches the workflow once per pull
  request, and answers a `preview` array: `endpoint`, `workflow`,
  `dispatched`, `runsUrl`, and a note that nothing polls for the run.
- **One stack, one endpoint.** `.github/workflows/preview.yml` fixes
  `STACK_NAME: project-orchestrator-service-preview`, holds
  `concurrency: group: preview-stack, cancel-in-progress: false`, and
  redeploys `main` to that stack daily at `17 6 * * *`. Concurrency
  queues two *runs*; it does nothing about a run starting while a
  reviewer reads what the last one deployed. The run already calls its
  own endpoint with the preview's token, read at run time from Secrets
  Manager (`scripts/preview-endpoint-check.sh`), and serves the fixture
  `MCP_PROJECTS: ${{ vars.PREVIEW_MCP_PROJECTS }}` (D150).
- **The configuration.** `PREVIEW_DEPLOYS` is a comma-separated list
  of `<owner>/<repo>|<workflow file>|<endpoint>`
  (`src/previewDeploys.ts`): absent means no repository has a preview,
  a malformed or duplicate item is refused naming what was required
  and found (RU-013), and no code in `src/` names a repository (D067).
- **The fixture is repaired by hand** (D293): an exercise left
  `majodali/orchestrator-preview`'s P1-N002 held and carrying the wrong
  repository, so no node there offered a step and no later exercise
  could open a task; it was reset at `377af0a`.

## The design

### 1. A preview reservation

A **preview reservation** is the one open task that holds a previewed
repository's preview stack. It is a pair of journal lines, the shape
`MergeWatchLine` with `MERGE_WATCH_CLOSING_EVENTS` already uses
(`src/fire/ledger.ts`): `preview-reserved`, carrying the
timestamp, the repository, the task, the node, the pull request and
the session, and `preview-released`, carrying the repository and task.
A stack is **reserved** when its latest `preview-reserved` line names
a task still open and no later `preview-released` line names that
task. So there is no new store, no new field in
`orchestration/state.json` and no lease like the one the rebuild's
milestone 3 removed; a reservation lifts at its task's close with
nothing written, and an abandoned session's lifts when `task_next`
closes its task as stale, which it already does before answering; and
the derivation reads the journal a claim reads anyway for `taken`
(`src/stateTools.ts:1618`), over this month and the previous one.
`PREVIEW_DEPLOYS` and the endpoint, which the note also asks about,
become nothing: one stack keeps one fixed endpoint, so the third field
stands and this node adds no field, P2-N116's fourth and fifth being
the only ones in flight.

### 2. The dispatch moves to a tool the reviewer calls

`preview_reserve` takes the stack and dispatches the run. It answers
what the claim's `preview` entries answer today — endpoint, workflow,
`dispatched`, `runsUrl` — and the reservation it took. It is refused,
naming why, when the caller does not hold the named node's open
`verify` task, and when another task holds the stack, which it names
with that task, its node and the time it was taken.

`task_open` of a `verify` step **no longer dispatches**. Its `preview`
entries keep every field they carry today and gain the reservation's
state: free, or reserved by a task on a node since a time, with the
sentence that `preview_reserve` takes it. This supersedes P2-N074's
criterion 13 and is the substance of ask 1: a verification needing no
running deployment now deploys nothing, so the stack is free for one
that does. Two properties follow from the same tool. The holder may
**re-dispatch** by calling it again, which writes no second line and
answers both a base that moved (the merge commit changes when another
pull request merges) and a stack the daily refresh overwrote; and with
`release: true` it **releases early**, so a verification done with the
preview need not hold the stack to its close.

### 3. What a waiting verification does

A reviewer told the stack is reserved verifies every criterion that
needs no running deployment, and for one that does it waits rather
than failing the node: a watch on the holding node, condition
`{ type: "task", status: "closed" }`, wakes it (P5-N033, `watch_set`),
and it then calls `preview_reserve`. No new watch condition is needed.
Where watches are off, or the wait would outlast the session, the
reviewer records which task held the stack and closes `blocked` naming
the criterion it could not exercise: the rework path, not an owner
question.

### 4. The fixture's reset state, restored by every deploy

`project_reset` takes a project repository and a complete state
document, validates it with the model's own check, and writes it as
one commit, clearing that project's journal in the same commit so a
later exercise's `firedFor` matching and task numbering start clean.
It is refused unless the repository is named in a new deployment
setting, `RESETTABLE_PROJECTS`, read the way `PREVIEW_DEPLOYS` is
(configuration, not code; D067). `preview.yml` sets it from
`vars.PREVIEW_MCP_PROJECTS`; `deploy.yml` sets nothing, so production's
list is empty and every call there is refused by name. Both workflow
files are always `main`'s own, so a pull request cannot make
production resettable. The reset state is a file in the service
repository, beside the scripts that exercise the preview, and
`preview.yml` posts it to the preview's endpoint after `live` is
promoted, with the token it already reads. So every preview deploy
leaves the fixture at its reset state, D293's repair by hand is not
needed again, and neither the fixture repository nor the preview App
gains anything.

## How it fits P2-N116

P2-N116 answers what a reviewer *reads* from the preview — a reading,
the expected commit, a named call (D297 to D299) — and names "a
preview pinned to one pull request" as what stays impossible there,
pointing at D294 and so here. This node answers whose the stack is
while that reading is taken. They meet in the `preview` entries of a
`verify` claim, where P2-N127 nests a reading and this node adds the
reservation's state and takes the dispatch out. Either may land first,
so criterion 5 requires the second to leave the first's fields as they
were.

## What stays impossible this way

- **The daily refresh.** The scheduled run redeploys `main` and knows
  nothing of a reservation; reading one would put the production
  service's token in the preview workflow, the direction D151 bars. A
  reservation held at 06:17 UTC is overwritten, the holder's reading
  names the mismatch (P2-N116) and `preview_reserve` re-dispatches;
  `PREVIEW_SCHEDULE_ENABLED` stays the owner's switch.
- **A second project's nodes.** The reservation is derived from the
  calling project's own journal, so a node in another project the
  service serves, carrying the previewed repository, is outside it.
- **A queue.** The service hands nothing over when a reservation
  lifts, and a node whose reviewer never calls `preview_reserve` gets
  no preview; criterion 12 puts that duty in the reviewer's page.

## The children, and the repository

The work falls in both repositories, so this node keeps `repository`
clear (D156 on P2-N065 put the field in `scopeOf`) and each child
carries its own. All three start by themselves, nothing being new in
repository, grant, credential or spending (D204), and **the owner's
actions are none**: no IAM change, no secret, no repository variable,
nothing per pull request, since `RESETTABLE_PROJECTS` comes from a
variable the preview already reads.

- **C1 — P2-N194, the preview reservation and the tool that takes
  it**, in **majodali/project-orchestrator-service** (RU-016): the
  specification's criteria 1 to 8, the thin slice that runs end to end.
- **C2 — P2-N196, the fixture restored by every preview deploy**, same
  repository: criteria 9 to 13, independent of P2-N194 (RU-018).
- **C3 — P2-N198, the reviewer's page and the process pages on the
  reservation**, here: criteria 14 to 17, after both.

## Verification criteria

Superseded by the specification's list, which keeps this C1/C2/C3 split.

1. (C1) A stack is reserved when the journal's latest
   `preview-reserved` line for that repository names a task still open
   with no later `preview-released` line for it; tests cover a free, a
   reserved, a released and a closed-holder stack, the last whatever
   its close status.
2. (C1) `preview_reserve` dispatches the run for the named node's pull
   request and answers what the claim answers today — endpoint,
   workflow, `dispatched`, `runsUrl` — and the reservation taken.
3. (C1) It is refused, naming why, when the caller does not hold the
   named node's open `verify` task, and when another task holds the
   stack, which the refusal names with its node and the time taken.
4. (C1) A second call from the holder re-dispatches and writes no
   second `preview-reserved` line, shown by the journal across two
   calls; with `release: true` it writes `preview-released`, and a
   call from another task is then accepted.
5. (C1) `task_open` of a `verify` step dispatches nothing — no
   `workflow_dispatch` call, shown by a test with the dispatcher
   stubbed — and its `preview` entries keep every field they carry
   today but the dispatch's own, field for field, and say whether the
   stack is free or reserved, naming the holding task, its node and
   the time, and `preview_reserve` as what takes it.
6. (C1) A repository with no preview configured answers a `verify`
   claim exactly as today, reading the journal once over this month and
   the previous one, and `preview_reserve` for it is refused naming the
   missing configuration (RU-013); no code in `src/` branches on a
   repository name (D067).
7. (C1) End to end against this pull request's own preview deployment
   (P2-N063): one task reserves and the run deploys its commit; a
   second `verify` claim names the first as holder and dispatches
   nothing; the first releases and the second reserves. Recorded
   whichever way it falls (RU-019).
8. (C2) `project_reset` writes a project's state file from a supplied
   document and clears that project's journal in one commit, is refused
   unless the repository is named in `RESETTABLE_PROJECTS`, and refuses
   a document failing the model's check, naming the findings, with
   nothing committed.
9. (C2) `preview.yml` sets `RESETTABLE_PROJECTS` from
   `vars.PREVIEW_MCP_PROJECTS` and `deploy.yml` sets it not at all, so
   a production deployment refuses every call by name, shown by a test
   over an empty list.
10. (C2) The fixture's reset state is a file in the service repository,
    which `preview.yml` posts to the preview endpoint after `live` is
    promoted, with the token read at run time the way
    `scripts/preview-endpoint-check.sh` reads it, and no token value
    reaches a log line, an answer or the journal.
11. (C2) One run recorded end to end: the fixture dirtied the way D293
    describes, then a preview deploy, then `task_next` against the
    preview answers a step again — what D293 repaired by hand,
    repaired by the run.
12. (C3) `.claude/agents/reviewer.md` says that a `verify` claim
    dispatches no preview, that `preview_reserve` takes the stack and
    re-dispatches, what a reviewer does when another task holds it
    (the watch on that node, and `blocked` naming the criterion when
    the wait cannot be had), and that it releases early when done.
    `sync_agents.ts --check` is clean.
13. (C3) `docs/process/task-loop.md` and
    `docs/process/how-we-work.md` say that one verification holds the
    preview stack at a time and that the stack is deployed only when a
    session asks, both within their line bounds, a line going for each
    added.
14. (C3) `docs/vocabulary.md` carries a row for each term ask 3
    ratifies, `docs/open-risks.md` the daily refresh as the one
    overwrite a reservation does not prevent, and `package.json` pins
    project-orchestrator-service at C1's merge commit.
15. (C3) `npm run check`, `npm run render` (no diff), `npm test`,
    `npm run lint` and `npm run format` pass; in the service
    repository build, tests, lint, format, `sam validate --lint` and
    the route check pass; and no pull request changes one of the five
    files the service owns.

## Decisions, answered at the gate

Three, answered 2026-12-03 — **D473** A, **D474** A, **D475** B, which
strikes *baseline*. The options as put, and this plan's defaults:

1. **Where the preview is deployed from.** Default: move the dispatch
   out of the `verify` claim into `preview_reserve`, superseding
   P2-N074's criterion 13, so only a verification that needs the
   preview deploys it. Option B keeps the automatic dispatch and skips
   it only when the stack is reserved — cheaper, but a verification
   needing no deployment still holds the stack. Option C is a stack
   per pull request, not chosen for four reasons read in the preview
   role's own policy document
   (`docs/deploy-role-permissions-preview.md`). That role is scoped to
   one stack name, `stack/project-orchestrator-service-preview/*`
   (line 49), and widening it is the owner's hand in the IAM console,
   over a credential R19 already records as reaching any HTTP API in
   the account. By that document's arithmetic the execution role's
   name is already one character over IAM's 64-character limit and is
   cut by the overage, so a `-pr<n>` suffix would leave neither it nor
   the function's name carrying the pull request. `PREVIEW_DEPLOYS`'s
   third field is one fixed endpoint, while a stack per pull request
   has one each that only the run knows, and the service holds no AWS
   credential to read a stack's outputs. And nothing is saved: the
   collision is not a shortage of stacks but a service deploying for
   verifications that never asked.
2. **A tool that overwrites a project's plan, shipped in the
   production function.** `project_reset` is refused unless the
   repository is in `RESETTABLE_PROJECTS`, which production does not
   set. Default: accept on that bound. The alternative is a script in
   the preview workflow that mints an installation token from the
   preview App's key on the runner and writes the fixture over
   GitHub's contents API, keeping the tool out of the service
   entirely.
3. **Ratify or strike the three terms**: *a preview reservation*, the
   one open task that holds a previewed repository's preview stack;
   *the reserving task*, the task that holds it; *a baseline*, the
   state document a reset writes a fixture project back to. Default:
   ratify all three. Answered B: *baseline* struck for Allegro's own
   meaning, the document named **the reset state** above.

## References

[P2-N063's plan](p2-n063-verify-before-deploy.md) and
[specification](../specs/p2-n063-verify-before-deploy.md), for the
preview and O-prev-1 to O-prev-7;
[P2-N116's plan](p2-n116-preview-read-by-service.md), for the reading
this meets; P2-N074 and its criterion 13, superseded by ask 1's
default; D293 and D294 on P2-N114; D149, D150, D151, D156, D157, D204,
D297 to D299; R19; D067, D148, P5-N033, RU-013, RU-016, RU-018,
RU-019. The service's source at `dc74250`, every line named above.
