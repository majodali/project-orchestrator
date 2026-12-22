# Criteria, verdicts and test results in the process pages (P5-N155)

Status: specified (T1239, 2026-12-14); planned (T1237, same day).
Child E of
[P5-N092](p5-n092-criterion-status.md), after
[P5-N128](p5-n128-test-result-on-a-criterion.md). Reader: the session
that executes this node and the reviewer of its check node. Assumes the
parent's [plan](p5-n092-criterion-status.md) and
[specification](../specs/p5-n092-criterion-status.md) — *The field*,
*The verdict*, *The status column* — and
[P5-N128's plan](p5-n128-test-result-on-a-criterion.md), reopened
nowhere here. Sources: the node's note, **D729** (answered 2026-12-14,
which added this node), **D728** (the two terms, 2026-12-14), **D625**
(two earlier terms, 2026-12-07), **D624**, **D726**, **D727**, and this
repository's pages read at `2c83f74`.

It has a plan document of its own, rather than a revision of the
parent's, because the parent's is 273 lines of the 300 a hand-written
document may hold (how we work, *Documents*) and already carries three
children's plans.

## Outcome

The process pages, the role pages and the vocabulary describe a node's
criteria, a verify close's verdicts, a criterion's test and its test
results as the deployed service holds and shows them, and the service
pin carries that service.

## Why this node exists

P5-N126, P5-N127 and P5-N128 built four fields into the service and one
column into the view. Three of the four are documented in no page of
this repository:

| Field | Built by | Documented today |
| --- | --- | --- |
| `criteria` on a node | P5-N126 | [state model](../process/state-model.md), field rules — the only one |
| `verdicts`, `verdictsAbsent` on a task | P5-N127 | nowhere |
| `test` on a criterion | P5-N128 | nowhere |
| `testResults` on a task, `report` on a `toolRuns` entry | P5-N128 | nowhere |

P5-N128's own criterion 14 carried the pages, but its work is in
`majodali/project-orchestrator-service` and a node writes to one
repository (the implementer's page, *One repository*). D729 answered
that gap with this node: one child of P5-N092 in
`majodali/project-orchestrator`, documenting all four fields, the
report's shape and the column, with the vocabulary rows D728 ratifies.
P6-N060 is the same shape under P6-N007 and is the model followed here,
including its pin bump.

## What this plan adds to D729's four fields

Three things, each a gap this node is the first to be able to close.
They are named here because they widen the node past the four fields
D729 names, and the owner may strike any of them when reading this
document.

1. **Two vocabulary rows D625 already ratified.** D625 ratified
   *criterion verdict* and *criterion status* on 2026-12-07.
   `docs/vocabulary.md` carries neither. Writing them records a
   ratified decision; it introduces nothing.
2. **A stale sentence in how we work.** Its *Documents* section opens
   "A node's criteria are a list of at most 20 items in its plan
   document". Since P5-N126 (D582) the criteria are a field of the
   node's own record. The sentence contradicts a recorded decision,
   which is a finding to correct in the file that carries it
   (.claude/agents/planner.md, *In every task*).
3. **The role pages.** `.claude/agents/planner.md` tells a planner to
   put a criteria list "in that document" and says nothing of the
   field or of the test an entry may name, so a planner reading only
   its page will never set one and P5-N128's feature stays unused.
   `.claude/agents/reviewer.md` tells a reviewer to give each
   criterion "one word, `met` or `not met`" and names neither the
   third verdict the service accepts, `not assessed`, nor the field
   the close writes them to. Two of the three sessions on the loop
   read these pages and not the process pages.

## Where each statement goes

The pages already have the places; no new page is added.

- **The state model**, *The data model*, field rules: `test` joins the
  rules for `criteria`, `questions`, `tools` and `acceptanceCheck`,
  which name each field's bounds, what absent reads as, which closes
  and tools write it, and whether it counts as the node's scope.
- **The task loop**: a section of its own for what a `verify` close
  records per criterion, beside *The verify close's acceptance record*
  and *The review report*, which are the two sections of that shape
  already there. The report's shape and the eight readings that cannot
  be made belong with *The tool points* and *The tool run*, whose
  `toolRuns` paragraph is where `report` joins.
- **The column** belongs in the task loop too: the node's note puts the
  UI's column there, and the page already describes what a verification
  leaves on a view page.
- **The vocabulary**: four rows, under the dated heading its sections
  use.
- **How we work**: the corrected *Documents* bullet, in its own words
  and no longer.
- **The role pages**: one sentence each in `planner.md` and
  `reviewer.md`, with `plugin/agents/` synced in the same pull request.

## Reading the service, and the pin

Every statement is read from the service's own source, not from an
earlier document, and the pull request names the commit and the file it
was read from. `package.json` pins the service at
`081b3f7d89f723fd27f005479bd2e020b5035645`, which predates all three
children: the pin is bumped first, to a commit of the service's default
branch carrying `majodali/project-orchestrator-service#237` (P5-N127)
and `#247` (P5-N128), and the pages are then read against that commit.
P6-N060's criterion 13 and P6-N068's specification both bump the pin
for the same reason — a page describing a service change names a pinned
service that carries it.

Two cautions for the execute session:

- The deployed commit may lag the pinned one; `#247` merged on
  2026-12-14 and the session start hook of that morning still named
  `ed9fbcf` as deployed. The pages describe what the service holds, so
  the pin leads; the pull request records both commits as it finds
  them.
- Pin drift: while the pin is older than the renderer that wrote
  `docs/plan.md`, `docs/plan-register.md` and `docs/backlog.md`,
  `npm run check` reports an invariant 9 difference in them. Bumping
  the pin is the remedy. Those three files are the service's to write
  and a pull request that touches them fails the checks (CLAUDE.md), so
  nothing is rendered or edited by hand in this pull request whatever
  the check says; a difference that survives the bump is recorded
  verbatim and reported.

Reading the service means adding `majodali/project-orchestrator-service`
to the session for reading. That is a read, not a write; RU-016 governs
write access and no new repository is asked of the owner (D204).

## What this node does not do

- It changes no service behaviour and no view code. Every sentence
  describes what is already built and merged.
- It touches none of the three rendered documents and adds no
  invariant.
- It does not document the other two tool points for the report:
  D727 fixed the report as read at verification alone, and the pages
  say that, not more.
- It proposes no fence of its own. `p6-n006-pages-and-copies` —
  `docs/`, `.claude/`, `plugin/agents/`, `package.json`,
  `package-lock.json`, less the three rendered files — is already in
  the registry, is the fence P6-N060 used for the same shape of work,
  and its resolved include is exactly this node's work. The specify
  close sets it; nothing is widened and nothing is added.

## Specification (T1239, 2026-12-14)

The plan's criteria stand at the depth the work needs, so this node
gets no specification document of its own. This section records what
the specify step settled; the list below is the list its close
delivers.

- **The fence**: `p6-n006-pages-and-copies`, set at this close. It is
  a derived fence already in the registry, narrower than
  `orchestrator-repo` by construction, so it needs no approval (the
  planner's page, *Fences*).
- **Two criteria tightened**: 5 names `docs/process/task-loop.md`
  rather than "one of the two pages", following *Where each statement
  goes*; 8 says under which headings the four vocabulary rows go and
  which document words each term. Nothing else changed, and the ids
  stay the plan's, so a verdict keys to the same row.
- **No acceptance check.** Every path this node writes lies inside the
  fence, and an acceptance check's paths must be provably disjoint
  from it ([the state model](../process/state-model.md), *The
  disjointness rule*), so an oracle would have to be new code outside
  `docs/`, `.claude/`, `plugin/agents/` and the two manifests — work
  this node does not do. Criterion 13's checks stand in its place.
- **The tool points** are left unnamed: the project's defaults fill
  all three.
- **Next: `execute`.** The node has no work children, so it carries no
  questions.

## Criteria

1. `docs/process/state-model.md`'s field rules describe a criterion
   entry's `test`: optional, 1 to 200 characters, bounded and scoped as
   `criteria` is, absent reading as absent with no state file migrated,
   written at the `plan` and `specify` closes and by `node_add` and
   `node_update`, answered within the node's own record by `plan_read`,
   `task_open` and `task_next`, and counting as the node's scope as
   `criteria` does; and the page says `check` gains no invariant for
   it.
2. `docs/process/task-loop.md` carries one section on what a `verify`
   close records per criterion: `verdicts`, written only by a `verify`
   step and refused on any other, naming the step; each entry an id of
   the verified node's own criteria, a verdict of `met`, `not met` or
   `not assessed`, and optional text; an unknown or repeated id refused
   naming the id and the node; a `closed` close owing `met` on every
   criterion and a `blocked` close at least one `not met`;
   `verdictsAbsent` set by a `blocked` or `needs-judgment` close
   carrying none; and a node whose criteria are absent or empty taking
   every verify close exactly as before.
3. The same page describes `testResults`: a field of the task, written
   only by `task_close` on a `verify` step and refused on any other,
   naming the step; one entry per test a criterion names, carrying its
   result, the time it ran and its run URL; `not-found`, with no time
   and no URL, where no read report carries that name; the later run
   time answering where two read reports carry one name, ties going to
   the earlier `toolRuns` entry; and no `testResults` recorded where no
   report was read, the reason standing on `toolRuns` instead.
4. The page's *The tool run* paragraph says each `toolRuns` entry of a
   `verify` close carries `report`: `read` with the count, `unread`
   with the reason, or `none`.
5. `docs/process/task-loop.md`, at *The tool points* and *The tool
   run*, carries the tool report's shape and how it is read: `toolRun`, `ranAt`, and `tests` of `name`, `result` and an
   optional `ranAt`, validated whole by one schema; a report whose
   `toolRun` is not that run's identifier rejected and reported, never
   read; read at the verification point alone (D727) from one artifact
   listing and one download of the artifact named `tool-report`, under
   the App's existing `Actions: Read and write` (D152) with no new
   permission, no checkout and no project command; each reading that
   cannot be made recorded as the report unread with the reason, naming
   what was required and what was found (RU-013), refusing nothing and
   holding nothing; and nothing of a report reaching a node's record in
   `orchestration/state.json`.
6. The pages say a test's result refuses no close and holds no node: a
   `closed` verify close carrying `met` on a criterion whose test is
   `failed` is accepted and its verdicts recorded unchanged (D610,
   RU-019).
7. `docs/process/task-loop.md` describes the criteria table's Status
   column: the last verification's verdict on that row, from the last
   `verify` task on the node's check child alone, linked to that task,
   and nothing where there is none; and, where the row's criterion
   names a test with a recorded result, that result and the time it ran
   beside the verdict. A table read from a note shows no result.
8. `docs/vocabulary.md` gains four rows, under two dated headings in
   the page's own `## Ratified <date>, <topic>` form and folded into no
   existing section: **criterion test** and **tool report** under a
   2026-12-14 heading, citing D728 and worded as [P5-N128's
   plan](p5-n128-test-result-on-a-criterion.md), *Terms introduced*,
   words them; **criterion verdict** and **criterion status** under a
   2026-12-07 heading of their own, citing D625, which ratified both
   and which no row has carried since, and worded as [the parent's
   plan](p5-n092-criterion-status.md), *Terms introduced*, words them.
   Each row carries its anchor, its meaning and its source in the
   *Ratified in* column, as the page's rows do.
9. `docs/process/how-we-work.md`'s *Documents* bullet no longer says a
   node's criteria are a list in its plan document: it says they are a
   field of the node's own record, at most 20 entries, and what the
   plan document carries instead (P5-N126, D582).
10. `.claude/agents/planner.md` says a `plan` or `specify` close
    delivers the criteria as the node's field and that an entry may
    name the automated test that implements it;
    `.claude/agents/reviewer.md` says the close records one verdict per
    criterion — `met`, `not met` or `not assessed` — and that a
    criterion's test result is a reading to judge against the criteria,
    never a failed close by itself (D610, RU-019).
    `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copies current.
11. The `project-orchestrator-service` pin in `package.json` and
    `package-lock.json` is bumped to a commit of that repository's
    default branch carrying P5-N126's, P5-N127's and P5-N128's merged
    pull requests, `majodali/project-orchestrator-service#237` and
    `#247` among them, and the pull request names that commit and the
    deployed commit as it found them.
12. Every statement the pull request adds or changes is read from the
    service's own source at that pinned commit, and the pull request
    names, for each of the four fields, the file and the symbol it was
    read from. A statement the source does not bear is dropped or
    corrected and the pull request says which, whichever way the
    reading falls (RU-019).
13. The checks pass: `npm run check`, `npm test`, `npm run lint` and
    `npm run format`. Nothing is rendered or edited by hand in the
    three rendered documents whatever `npm run check` reports; a
    difference it reports in them after the bump is recorded verbatim
    in the pull request.
14. No page says the service runs a project command, holds a checkout,
    judges a test result or reruns a tool run, and each sentence added
    names the field, the refusal, the point or the column it describes.

## Terms introduced

None. *criterion test* and *tool report* are D728's, ratified
2026-12-14; *criterion verdict* and *criterion status* are D625's,
ratified 2026-12-07. This node writes their rows; it coins nothing.

## References

- The node's note, P5-N155, and D729, which added it.
- [The parent's plan](p5-n092-criterion-status.md) and
  [specification](../specs/p5-n092-criterion-status.md).
- [P5-N128's plan](p5-n128-test-result-on-a-criterion.md) and
  [specification](../specs/p5-n128-test-result-on-a-criterion.md) — the
  report's shape, the two GitHub calls, the eight unread reasons,
  `testResults` and the column.
- P6-N060, *The tool points in the process pages*, the same shape under
  P6-N007, and its fence `p6-n006-pages-and-copies`.
- [The state model](../process/state-model.md), [the task
  loop](../process/task-loop.md), [how we
  work](../process/how-we-work.md), [the
  vocabulary](../vocabulary.md).
