# A preview a verification can rely on for its own pull request — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N121's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N121**, child of [service change verified before it is
deployed](../plans/p2-n063-verify-before-deploy.md), specifying the design its
[plan](../plans/p2-n121-preview-reservation.md) fixed (T677). The plan decided
*what* and *why*, cited here and not retold; a separate file because it stands
at its 300-line bound. Written by T703 against
majodali/project-orchestrator-service at `b607dec`, read 2026-12-03 — not the
commit `package.json` pins (`659edbc`), which criterion 16 moves; the plan
read `dc74250`. This repository at `04c4ab5`. **This criteria list supersedes
the plan's**, keeping its C1/C2/C3 split: seven findings move it, and D475
strikes one of its words.

## What the owner settled

**D473**, option A: the dispatch moves out of the `verify` claim into
`preview_reserve`, superseding P2-N074's criterion 13. **D474**, option A:
`project_reset` may ship in the production function on its configuration
bound. **D475**, option **B**, not the plan's default: *preview reservation*
and *reserving task* are ratified, and *baseline* is **struck**, the owner
having ratified that word on 2026-12-02 for Allegro's committed count that may
only fall ([vocabulary](../vocabulary.md#def-baseline)). The state document a
reset writes a fixture project back to is **the reset state** everywhere, and
takes a row of its own, ratified by that answer.

## Findings, beside the plan's "What exists today"

Read in the service at `b607dec`, every file and line named.

**F1 — two concurrent reserves can both be written, so the holder is the
earliest line, not the latest.** `appendJournalLine`
(`src/model/store.ts:428`) commits one line conditional on the branch head
alone, and its one retry re-appends the same line without deriving the
reservation again, so two sessions that both read a free stack both get a line
committed. The plan's "latest `preview-reserved` line" becomes **the earliest
unreleased line whose task is open**, and a reserve derives again at the
commit it just made: a caller finding an earlier line releases its own and is
refused, both naming the same holder.

**F2 — the claim's journal read is before its own commit, and `ParsedJournal`
carries no preview line.** `task_open` parses the journal at `preRead.sha`
(`src/stateTools.ts:1620`) for `fired` and `firedSession`; `ParsedJournal`
(`src/fire/ledger.ts:106`) has six fields, none a preview line. Two more serve
the claim's reservation state from that same text, so it reads the journal
once (criterion 7), but as it stood before its own commit — nothing lost, a
claim taking no reservation, and the field names the commit it was read at.

**F3 — the holder test has a field to rest on.** `Task.session`
(`src/model/schema.ts:184`) carries the session that ran the task, nullable.
"The caller holds the named node's open `verify` task" is exactly: the node
has an open task, its step is `verify`, and its `session` equals the call's. A
task recording no session can never be held, nor a call giving none hold one;
both refusals say so.

**F4 — a task condition narrowed to `closed` misses three of the four ways a
reservation lifts.** `matchesTaskClose` (`src/watch/decide.ts:121`) matches
only the status named, and a holder closing `blocked`, `needs-judgment` or
`stale` frees the stack as much as one closing
`closed`. So the waiting reviewer's watch is unnarrowed, `{ type: "task"
}`, which `matchesTaskOpen` (`:114`) also wakes on a task *opening* there:
every wake means "call `preview_reserve` again; if refused, set the watch
again", never "the stack is mine".

**F5 — `store.write` cannot clear a journal, and no writer deletes.** `write`
(`src/model/store.ts:273`) commits exactly five paths and appends its own
`state-written` line to the current month's file; `CommitRequest.files` is a
path-to-content map (`src/planRegister/gitWriter.ts:31`), so a file is
overwritten, never removed. `write` also throws `StateUnreadableError` when
the base state does not parse (`:287`) — the case a reset exists for. So
`project_reset` gets its own entry point, which does not parse the base state
and clears **both** journal months, `readJournalAt` reading two (`:391`).

**F6 — the empty setting comes from the template, not a workflow line.**
`scripts/deploy.sh:84` records P2-N099's fault A: `sam deploy
--parameter-overrides` refuses `PreviewDeploys=`, so an empty value omits the
override and `template.yaml`'s `Default: ""` (`:62`) applies.
`RESETTABLE_PROJECTS` takes that shape, so production's list is empty by that
default, not by a missing `deploy.yml` line.

**F7 — a reset leaves the fixture's journal at one line, and the preview's
step order matters.** The reset is journalled (D474), so the fixture's journal
holds the reset's own `state-written` line.
`scripts/preview-firedfor-check.sh` rests on the fixture answering no
`firedFor` for an unmatched session (D325 on P2-N122), which one such line
does not change; the reset step is ordered after that check and the endpoint
check all the same, so no check already there changes meaning.

## The specification

### 1. The two lines, and when a stack is reserved

`preview-reserved` carries `ts`, `repository`, `pr`, `node`, `task` and
`session` — `MergeWatchLine`'s shape (`src/fire/ledger.ts:68`), the pull
request in place of its `sha` — written in `mergeWatchOpenLine`'s `{ event,
...line }` form. `preview-released` carries `ts`, `repository` and `task`.
`ParsedJournal` gains `previewReserved` and `previewReleased`, parsed as the
merge-watch lines are: a line missing a field, or carrying one of the wrong
type, is skipped, never guessed at.

Over the journal `readJournalAt` answers (this month and the previous one,
oldest first), for a previewed repository: take its `preview-reserved` lines
in file order; drop each whose `task` a later `preview-released` line for that
repository names, and each whose `task` is not an open task of the state. The
**earliest** line left is the reservation (F1); on identical `ts`, the lower
task number. None left, and the stack is free. A task open past the 24-hour
bound is closed `stale` by `task_next` before it answers, so no reservation
outlives the two months read.

### 2. `preview_reserve`

Inputs: `node`, the check node whose open `verify` task the caller holds;
`session`; `release`, optional. The repository is the verified node's own,
resolved as `previewForVerify` resolves it (`src/stateTools.ts:1178`) — never
an input, so no caller names one.

Reserving: derive (1); write `preview-reserved`; derive again at the commit
just made; on an earlier holder, write `preview-released` for this task and
answer that refusal (F1). Then dispatch the run for each of the verified
node's pull requests and answer `{ preview, reservation }`: `preview` the
array `previewForVerify` answers today, entry for entry — `pullRequest`,
`endpoint`, `workflow`, `dispatched`, `runsUrl`, `note`, and the `error`,
`previewed` and `manualDispatch` an entry carries instead; `reservation` the
`repository`, `task`, `node`, `pr`, `session` and `since` of the line taken. A
second call from the holder dispatches again and writes no second line — the
plan's re-dispatch, for a merge base that moved or a stack the daily refresh
overwrote. With `release: true` it writes `preview-released` and answers `{
released }`, nothing dispatched.

Refused, each naming what was required and what was found (RU-013), nothing
written: the call gives no `session`, or the task holding the node records
none (F3); the node has no open task, its task's step is not `verify`, or its
task's `session` is another (F3); another task holds the stack, named with its
node, its session and the time taken; `release` from a caller that does not
hold it, saying who does or that the stack is free; the verified node's
repository has no preview in `PREVIEW_DEPLOYS`, or that setting is malformed,
named as `loadPreviewDeploys` names it. No code in `src/` branches on a
repository name for any of it (D067).

### 3. What a `verify` claim answers, and what a waiting reviewer does

`task_open` of a `verify` step dispatches nothing. Its `preview` entries keep
every field they carry today **but** `dispatched` and the `note` describing
what `workflow_dispatch` answered — both facts about a dispatch that no longer
happens there. The answer gains one sibling key, `previewReservation`: the
repository, `free` or the holder's `task`, `node`, `session` and `since`, the
commit it was read at (F2), and one sentence naming `preview_reserve` as what
takes the stack. P2-N127 nests its reading in the same entries, so whichever
of the two lands second leaves the other's fields as they were (criterion 7).

A reviewer verifies every criterion that needs no running deployment. For one
that does, with the stack held: set a watch on the holding node, condition `{
type: "task" }`, unnarrowed (F4), and on every wake call `preview_reserve`,
setting the watch again if refused. Where watches are off, or the wait would
outlast the session, record which task held the stack and close `blocked`,
naming the criterion not exercised — the rework path, not an owner question.
Release early once done with it.

### 4. `project_reset` and `RESETTABLE_PROJECTS`

Inputs: `repository`, `state` (a complete state document), `session`. The
project written is the endpoint's own, `/mcp/<owner>/<repo>`; `repository`
naming another is refused, naming both, so a call copied from one project
cannot reset a second. `RESETTABLE_PROJECTS` is a comma-separated list of
`owner/repo`, read by a loader of its own the way `src/previewDeploys.ts`
reads `PREVIEW_DEPLOYS`: configuration, never git, no repository named in code
(D067), absent or empty meaning no project is resettable, a malformed or
duplicate item refused naming what was required and found (RU-013). One not on
the list is refused, named.

The document is parsed and checked by the model's own `parseState` and
`checkState`; a failure answers the findings with nothing committed. What
commits, in one commit (F5): the state file formatted as a write formats it,
the three renderings rendered from it, the current month's journal holding the
reset's own `state-written` line alone, and the previous month's file emptied
when it exists at the base commit. The base state is never parsed, so a
fixture whose state file does not validate is still resettable — D293's case.
One conditional commit on the branch head, one retry on a moved head, as
`write` does.

### 5. The reset state, and the step that posts it

The reset state is a file in the service repository, beside the scripts that
exercise the preview. `template.yaml` gains a `ResettableProjects` parameter
with `Default: ""` and `RESETTABLE_PROJECTS: !Ref ResettableProjects` in the
function's environment; `scripts/deploy.sh` passes the override only for a
non-empty value (F6); `preview.yml`'s Deploy step sets `RESETTABLE_PROJECTS:
${{ vars.PREVIEW_MCP_PROJECTS }}` and `deploy.yml` sets it nowhere. A step in
`preview.yml`, after `live` is promoted and after the endpoint and `firedFor`
checks (F7), posts the file to the preview endpoint as one `project_reset`
call, reading the bearer token at run time the way
`scripts/preview-endpoint-check.sh` reads it. So every preview deploy leaves
the fixture at its reset state, D293's repair by hand not needed again.

## Verification criteria

The children, added by T712: **C1 — P2-N194, the preview reservation and the
tool that takes it** (1 to 8, the thin slice that runs end to end) and **C2 —
P2-N196, the fixture restored by every preview deploy** (9 to 13, independent
of C1, RU-018) in majodali/project-orchestrator-service (RU-016), **C3 —
P2-N198, the reviewer's page and the process pages on the reservation** (14 to
17) here, after both. Each is entered `specified`, its criteria being these,
and starts by itself (D204); the owner's actions are none.

1. (C1) The two lines carry the fields section 1 names, written in
   `mergeWatchOpenLine`'s form, and `ParsedJournal` carries both; a line
   missing a field or carrying a wrong type is skipped, not guessed at.
2. (C1) A stack's reservation is the earliest `preview-reserved` line for that
   repository, in the journal's own order, that no later `preview-released`
   line releases and whose task is open; ties on `ts` go to the lower task
   number. Tests cover a free, a reserved, a released and a closed-holder
   stack, the last for each close status, and two months read oldest first.
3. (C1) `preview_reserve` dispatches the run for each of the verified node's
   pull requests and answers `preview` entry for entry as a claim answers
   today, plus `reservation` naming the repository, task, node, pull request,
   session and time taken.
4. (C1) It is refused, nothing written, in each of the five cases section 2
   lists, each naming what was required and what was found; a holder refusal
   names the holding task, its node, its session and the time taken. No file
   in `src/` names a repository or project for this (D067).
5. (C1) Two reserves that both read a free stack end with one holder: the
   later writer finds the earlier line at its own commit, writes
   `preview-released` for itself, and is refused naming the holder, shown by a
   test that interleaves the two appends (F1).
6. (C1) A second call from the holder re-dispatches and writes no second
   `preview-reserved` line, shown by the journal across two calls; with
   `release: true` it writes `preview-released` and dispatches nothing, and a
   call from another task is then accepted.
7. (C1) `task_open` of a `verify` step makes no `workflow_dispatch` call,
   shown with the dispatcher stubbed; its `preview` entries keep every field
   they carry today field for field but `dispatched` and the
   `workflow_dispatch` note; and `previewReservation` says free or names the
   holder's task, node, session and time, the commit it was read at, and
   `preview_reserve`. The journal is read once.
8. (C1) End to end against this pull request's own preview deployment
   (P2-N063): one task reserves and the run deploys its commit; a second
   `verify` claim names the first as holder and dispatches nothing; the first
   releases and the second reserves. Recorded whichever way it falls (RU-019).
9. (C2) `project_reset` writes the state file, the three renderings and the
   journal in one commit, the current month holding its own `state-written`
   line alone and the previous month's file emptied when it exists at the base
   commit; it succeeds over a base whose state file does not validate — the
   two things `store.write` cannot do (F5).
10. (C2) It is refused unless the repository is on `RESETTABLE_PROJECTS` and
    is the endpoint's own project, naming both, and refuses a document failing
    `parseState` or `checkState` with the findings named, nothing committed.
11. (C2) `template.yaml` carries `ResettableProjects` with an empty default
    and the function's `RESETTABLE_PROJECTS`; `deploy.sh` passes the override
    only for a non-empty value (F6); `preview.yml` sets it from
    `vars.PREVIEW_MCP_PROJECTS` and `deploy.yml` sets it nowhere, so a
    production deployment refuses every call by name, shown by a test over an
    empty list.
12. (C2) The reset state is a file in the service repository, which
    `preview.yml` posts to the preview endpoint after `live` is promoted and
    after the endpoint and `firedFor` checks, with the token read at run time
    the way `scripts/preview-endpoint-check.sh` reads it, and no token value
    reaches a log line, an answer or the journal.
13. (C2) One run recorded end to end: the fixture dirtied the way D293
    describes, then a preview deploy, then `task_next` against the preview
    answers a step again — what D293 repaired by hand, repaired by the run.
14. (C3) `.claude/agents/reviewer.md` says that a `verify` claim dispatches no
    preview, that `preview_reserve` takes the stack and re-dispatches, what a
    reviewer does when another task holds it (the unnarrowed watch on that
    node, and `blocked` naming the criterion when the wait cannot be had), and
    that it releases early when done. `sync_agents.ts --check` is clean.
15. (C3) `docs/process/task-loop.md` and `docs/process/how-we-work.md` say
    that one verification holds the preview stack at a time and that the stack
    is deployed only when a session asks, both within their line bounds, a
    line going for each added.
16. (C3) `docs/vocabulary.md` carries a row for *preview reservation*, one for
    *reserving task* and one for *reset state*, each naming D475 as what
    ratified it, and none for *baseline*, whose existing row keeps Allegro's
    meaning — no document of this node using that word for the reset state;
    `docs/open-risks.md` carries the daily refresh as the one overwrite a
    reservation does not prevent; and `package.json` pins
    project-orchestrator-service at C1's merge commit.
17. (C3) `npm run check`, `npm run render` (no diff), `npm test`, `npm run
    lint` and `npm run format` pass; in the service repository build, tests,
    lint, format, `sam validate --lint` and the route check pass; and no pull
    request changes one of the five files the service owns.

## References

[The plan](../plans/p2-n121-preview-reservation.md), for the design and for
why not a stack per pull request; [P2-N063's
plan](../plans/p2-n063-verify-before-deploy.md) and
[specification](p2-n063-verify-before-deploy.md), for the preview; [P2-N116's
plan](../plans/p2-n116-preview-read-by-service.md) and
[specification](p2-n116-preview-read-by-service.md), for the reading this
meets. P2-N074's criterion 13, superseded by D473; P2-N127, the reading nested
in the same entries; D293, D294 on P2-N114; D325 on P2-N122; D473, D474, D475;
D149, D150, D151, D156, D157, D204; R19; D067, D148, P5-N033, RU-013, RU-016,
RU-018, RU-019.
