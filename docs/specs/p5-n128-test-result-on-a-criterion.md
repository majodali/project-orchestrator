# A test's result on each criterion (P5-N128)

Reader: the session that executes this node, and the reviewer of its
check node. Written by the specify step T1210, 2026-12-09. The design
is [the plan](../plans/p5-n128-test-result-on-a-criterion.md) — *What
D624 settles*, *What exists today*, *The carrier*, *The column*, *What
this node does not build* — which this document reopens nowhere except
in *Three corrections* below. What is here is one criteria list, the
three corrections the service's source forces, and one ask.

The work is claimed from and worked in
majodali/project-orchestrator-service, read at `ed9fbcf`, that
repository's `main` head and the deployed commit on 2026-12-09:
`src/model/schema.ts`, `src/stateTools.ts`, `src/toolRun/run.ts`,
`src/toolRun/ledger.ts`, `src/planRegister/toolRunClient.ts`,
`src/view/nodePanel.ts`, and `criterionStatusCheck.ts` and
`runBrowserChecks.ts` under `src/view/preview/`. No fence and no
acceptance check, and the specify step leaves both as the plan left
them: `orchestrator-repo`, this project's one root fence (D429),
reaches no path in that repository, a derived fence admits only a
subset of its parent's, a root fence is the owner's, and D532 settles
the acceptance check.

## What the answered asks fix

The plan's three asks were put on 2026-12-08. Two are answered:

- **D726** (2026-12-09), *How the per-test report travels inside the
  tool run*: **A**, one workflow artifact named `tool-report` holding
  `report.json`, listed and downloaded at the `verify` close, read with
  `node:zlib` and no new dependency. Every criterion below is written
  for that answer; nothing here is conditional any more.
- **D727** (2026-12-09), *Which tool points the report is read at*:
  **A**, `atVerify` only, as D624 says. A result is as fresh as the
  last verification of that node; the plan's freshness limit stands.
- **D728**, *Ratify or strike the two terms*, is open and parked. It
  stops no step here: it governs only the vocabulary rows, which ask 1
  moves out of this node in any case.

## Three corrections the service's source forces

**1. The run's identifier never leaves the verdict read.** The report
needs the run's numeric id — `/actions/runs/{run_id}/artifacts` — and
`ToolRunReadResult` carries `runUrl` and no id, while
`ToolCheckOutcome`'s `passed` variant carries no URL at all
(`src/toolRun/run.ts`). The plan said the tool points go untouched.
They do, in behaviour: the one change is additive, `runUrl` on the
`passed` outcome, filled from the same two places `failed` fills it —
the live read, and `outcomeFromClose`'s already-parsed closed journal
line. The id is then the last path segment of that URL, accepted only
from `https://github.com/<the tool repository>/actions/runs/<digits>`,
so the idempotent re-read path (a verdict reused from the journal with
no GitHub call) reaches the report too, and no journal line and no
dispatch changes.

**2. A verify close reads up to five tool runs, not one.** The close
loops over every pull request of the verified node and every effective
`atVerify` workflow (`src/stateTools.ts`), bounded at
`TOOL_RUN_RESULT_MAX_ENTRIES`, which is 5. So two reports may carry the
same test name. Criterion 7 fixes which answers, and criterion 8 keeps
each run's own reading on its own `toolRuns` entry.

**3. The process pages are in the other repository.** The plan's
criterion 14 put the field, the report's shape, the bounds and the
column in `docs/process/state-model.md`, `docs/process/task-loop.md`
and `docs/vocabulary.md`. All three are in majodali/project-orchestrator;
this node's work is in majodali/project-orchestrator-service, and a
node writes to one repository (the implementer's page, *One
repository*). The criterion is therefore not this node's, and is **ask
1**. The gap is wider than this node: P5-N126's `criteria` is a line of
`state-model.md`, but P5-N127's `verdicts` and `verdictsAbsent` are
documented in neither page, and neither child carried a documentation
criterion.

## The field

`criterionSchema` gains `test`: optional, 1 to 200 characters
(`CRITERION_TEST_MAX_CHARS`), the name of the automated test that
implements the criterion, as that test's own framework names it. It is
in the node's scope by being part of `criteria`, so `scopeOf` needs no
change. Absent reads as absent, so no state file is migrated and every
node today validates unchanged. `check` gains no invariant: whether a
named test exists is nothing `orchestration/state.json` can know,
exactly as a named workflow is nothing it judges (P6-N007,
criterion 4).

## The report

One file, `report.json`, in one workflow artifact named `tool-report`,
validated whole by one schema:

- `toolRun`, a string: the identifier the service passed in the `tool`
  input, `<node>:<point>:<workflow>@<subject commit, first 12>`
  (`toolRunIdentifier`). A report whose value is not this run's own
  identifier is stale or foreign and is never read.
- `ranAt`, the timestamp shape the state file already uses,
  `YYYY-MM-DDThh:mm:ssZ`.
- `tests`, 1 to 1000 entries, each of `name` (1 to 200 characters),
  `result` (`passed`, `failed` or `skipped`) and an optional `ranAt` of
  its own, which stands for that test where it has one and the
  report's own otherwise.

**Reading the artifact.** Two calls, both through the App's `Actions:
Read and write` (D152): `GET
/repos/{owner}/{repo}/actions/runs/{run_id}/artifacts?per_page=100`,
then `GET /repos/{owner}/{repo}/actions/artifacts/{artifact_id}/zip`,
whose redirect to the signed URL `fetch` follows itself. The zip's
central directory is parsed for the entry named `report.json`; method 0
(stored) is taken as-is, method 8 (deflate) is inflated with
`node:zlib`'s `inflateRawSync`, and any other method is not read.

**The bounds** (RU-013 — name what was required and what was found,
never pass for want of an answer). The listing's `size_in_bytes` over
1 MiB: the artifact is not downloaded. `report.json` over 4 MiB
inflated: it is not parsed. These eight readings are each recorded as
the report unread, with the reason, and refuse nothing: over the
artifact bound; over the inflated bound; no `report.json` in the zip,
or a zip that will not parse; a compression method that is neither 0
nor 8; a body that fails the schema, named by the first issue's path
and message; a `toolRun` that is not this run's; a missing or expired
artifact; a run with no recorded URL, or one whose URL is not this
repository's run URL; and a refused GitHub call, by status.

## What the close records

One new field on a task, `testResults`: at most 20 entries
(`CRITERIA_MAX_ENTRIES`), one per criterion of the verified node at
most, each of

- `id`, a criterion id of the verified node;
- `test`, the name that criterion named, so a later edit of the
  criteria is visible;
- `result`, `passed`, `failed`, `skipped` or `not-found`;
- `ranAt`, absent only on `not-found`;
- `runUrl`, the answering run's own, absent only on `not-found`.

Written only by `task_close` on a `verify` step, as `verdicts`,
`acceptance` and `toolRuns` are, and read back by `plan_read`,
`task_open` and `task_next` within the task's own record. A report
naming a thousand tests contributes only the ones the node's criteria
name. Each `toolRuns` entry gains `report` — `read` with the count of
tests, `unread` with the reason, or `none` when the run had no verdict
at this close and no report was sought — because the report belongs to
the run, while the per-criterion results belong to the criteria.

**Nothing of a report refuses or decides anything** (RU-019, D610): a
`closed` verify close whose criterion's test failed is accepted, and
the reviewer's verdict stands beside the result for the owner to read.

## The column

The Status column, not a fourth one (P5-N092's specification, *The
status column*). `criterionRow` already takes the row's verdict beside
its `{ id, text }`; it gains the row's recorded test result the same
way, and `criteriaPart` passes `latestVerify?.testResults` beside
`latestVerify?.verdicts` it passes today. The source is therefore the
same task the verdict comes from — the last verify task on the node's
check child (`latestVerifyTask`), matched to rows by `id`. A table read
from a note can carry no result, because a note item has no `test`, so
`data-criteria-source="note"` renders exactly as it does today.

## Criteria

1. `criterionSchema` gains `test`: optional, 1 to 200 characters,
   scoped as `criteria` is with no change to `scopeOf`; absent reads as
   absent, no state file is migrated, and `check` gains no invariant
   for it.
2. A `plan` or `specify` close's `criteria`, `node_add` and
   `node_update` each take `test`, and `plan_read`, `task_open` and
   `task_next` answer it within the node's own record. A 200-character
   name is accepted and a 201-character one refused, naming the bound.
   A test for each of the three writes and each of the three reads.
3. At a `verify` close on a check node whose parent's `criteria` names
   at least one `test`, the service reads the report of each effective
   `atVerify` tool run whose verdict it read at this close: one
   artifact listing and one download of the artifact named
   `tool-report`, through the App's `Actions: Read and write` (D152)
   and no new permission, with no checkout and no project command run.
   The run's id is read from the run's URL as *Three corrections* (1)
   fixes it, and the `passed` outcome carries that URL from both the
   live read and the reused journal line.
4. The report is read only as *The report* fixes it — `toolRun`,
   `ranAt`, and `tests` of `name`, `result` and optional `ranAt` —
   validated whole by one schema; and one whose `toolRun` is not that
   run's identifier is rejected and reported, never read.
5. Each of the eight readings *The bounds* names is recorded as the
   report unread with the reason, naming what was required and what was
   found (RU-013), and refuses nothing and holds nothing.
6. `testResults` is a field of a task as *What the close records*
   states it, written only by `task_close` on a `verify` step and
   refused on any other step, naming the step; and each `toolRuns`
   entry carries `report`, `read` with the count, `unread` with the
   reason, or `none`.
7. Where two read reports carry one test's name, the entry with the
   later run time answers, ties going to the earlier `toolRuns` entry,
   and `runUrl` is that run's. A test no read report carries is
   `not-found` with no time and no URL; where no report was read at
   all, no `testResults` is recorded and the reason stands on
   `toolRuns`; a node whose criteria name no test records no
   `testResults` and makes no artifact call; and a node with no
   effective `atVerify` tool takes the claim and the close exactly as
   today, with no GitHub call. A test for each of the five.
8. No close is refused and no node held for a test's result: a `closed`
   verify close carrying `met` on every criterion, while one
   criterion's test is `failed`, is accepted and its verdicts recorded
   unchanged (RU-019, D610), with a test.
9. The Status column shows, on a row whose criterion names a test with
   a recorded result, that result and the time it ran, beside the
   verdict where there is one, from the last verify task on the node's
   check child only; the whole-node judgement, the verify summary and
   `data-criteria-source`'s values are unchanged, and a table read from
   a note shows no result.
10. Such a row carries `data-criterion-test-result`; any other row
    renders exactly as it does today; and the panel of a node with
    twenty criteria, each naming a test and carrying a 560-character
    text, a verdict and a result, reads at a phone's width (360x640)
    with no horizontal scrolling of the page.
11. Tests cover the bounds of criterion 2, both calls and the run-id
    read of criterion 3, the rejection and the shape of criterion 4,
    each of the eight reasons of criterion 5, the close and its refusal
    on another step of criterion 6, each case of criterion 7, the
    accepted failed test of criterion 8, and the column with a result,
    with a verdict only, and with neither.
12. A browser check under `src/view/preview/`, named so that
    `findChecks`' rule picks it up with no change to
    `runBrowserChecks.ts` and none to `.github/workflows/checks.yml`,
    shows a row carrying a test's result under `npm run
    view:browser-checks` (D131, P5-N031).
13. The service's `package.json` gains no dependency: the artifact's
    `report.json` entry is read from the zip with `node:zlib` alone,
    with its own tests over a stored entry, a deflated entry, a zip
    with no such entry, a truncated zip and an entry over the inflated
    bound.
14. Nothing of a report reaches a node's record in
    `orchestration/state.json`, and the read is proven against a faked
    GitHub, as every other GitHub seam in that repository is; the pull
    request records that no workflow of the service repository produces
    a report, so nothing real was read (P6-N007, criterion 14).
15. No assertion in an existing test is removed or weakened (D451,
    RU-014), and the checks pass: `npm test`, the typecheck, `npm run
    lint`, `npm run format` and `npm run view:browser-checks`.

## What this node does not carry

- **The process pages and the vocabulary rows**: ask 1, for *Three
  corrections* (3)'s reason.
- **No test runner and no checkout**: the service runs no project
  command (P6-N006, P6-N007); this node reads a report.
- **No change to the tool points' behaviour**: the dispatch, the run
  lookup, the verdict and the journal's line pair stay P6-N007's, with
  the one additive field *Three corrections* (1) names.
- **No timer** (D218) and no judgement of a result.


## What this specification asks the owner

**1. Where the process pages are documented.** The report's shape is a
contract a tool author must meet, and `test`, `testResults` and the
report belong in `docs/process/state-model.md` and
`docs/process/task-loop.md`, with a vocabulary row for each term D728
ratifies. All three files are in majodali/project-orchestrator and this
node's work is in majodali/project-orchestrator-service. Not parked:
it stops no step of this node, and the execute step may start at once
under any answer.

- **A. One new child of P5-N092 in majodali/project-orchestrator,
  after P5-N128**, documenting all four fields — `criteria`,
  `verdicts`, `test`, `testResults` — the report's shape and the
  column, with the rows D728 ratifies. **The recommended default**:
  P6-N060, *The tool points in the process pages*, is the same shape
  under P6-N007, and it closes P5-N127's gap in the same pull request.
  It adds a fifth child to a parent whose specification names four,
  which is why it is yours and not mine.
- **B. Keep the documentation on this node**, and let the execute
  session open a second pull request in the coordinating repository.
  Contradicts the implementer's page, *One repository*.
- **C. Make P5-N128 interior**, with one service child and one
  coordinating-repository child: the same pages, at the price of a
  higher review and two verifications for one pull request of code and
  one of documentation.

## Terms introduced

No terms introduced: *criterion test* and *tool report* are the plan's
own, and D728 holds them.

## References

[The plan](../plans/p5-n128-test-result-on-a-criterion.md); the parent's
[plan](../plans/p5-n092-criterion-status.md) and
[specification](p5-n092-criterion-status.md); the tool points'
[plan](../plans/p6-n007-tool-points-on-a-node.md),
[service](p6-n007-tool-points-in-the-service.md) and
[pages](p6-n007-tool-points-in-the-pages.md) specifications; [the state
model](../process/state-model.md), [the task
loop](../process/task-loop.md), [the vocabulary](../vocabulary.md).
D131, D152, D218, D429, D451, D532, D610, D624, D625, D726, D727, D728,
P5-N031, P5-N091, P5-N126, P5-N127, P6-N006, P6-N007, P6-N060, RU-013,
RU-014, RU-019.
