# A test's result on each criterion (P5-N128)

Status: planned (T1208, 2026-12-08). Child C of
[P5-N092](p5-n092-criterion-status.md), after the criteria field
(P5-N126, done) and the reviewer's verdict (P5-N127, done). Reader: the
session that specifies this node, the session that executes it, and the
reviewer of its check node. Assumes the parent's
[plan](p5-n092-criterion-status.md) and
[specification](../specs/p5-n092-criterion-status.md) — *The field*,
*The verdict*, *The status column*, reopened nowhere here — and [the
tool points](p6-n007-tool-points-on-a-node.md) with [their specification
in the service](../specs/p6-n007-tool-points-in-the-service.md).
Sources: the node's note, **D624** (answered 2026-12-07) and the
references below; the service's code was read in
`majodali/project-orchestrator-service` at `ed9fbcf`, the deployed
commit and that repository's `main` head today — `src/toolRun/run.ts`,
`src/planRegister/toolRunClient.ts`, `src/model/schema.ts`,
`src/view/nodePanel.ts`.

It has a plan document of its own because the parent's is 272 lines and
a hand-written one stays under 300 (.claude/agents/planner.md). Work is
in `majodali/project-orchestrator-service`, in this project's approved
scope already (RU-016, D204), so the start waits on nobody; this pull
request is in the coordinating repository, as the parent's three
planning steps were.

## Outcome

A criterion may name the automated test that implements it, and the
criteria table shows that test's last result and run time, read from the
verification tool run's report.

## What D624 settles, and what it leaves

**D624**, *Where does a per-criterion test result come from?*, was
answered **A** on 2026-12-07: the service reads a per-test report from
the node's tool run at P6-N007's `atVerify` point, keyed by the test a
criterion names. It fixes three things — the result comes from a tool
run and not from a session's say-so, the point is `atVerify` and no
other, and the key is the test's name — and leaves open *how* the report
travels inside that run, which is **ask 1**: the service reads a run's
`conclusion` and nothing else today (`GithubAppToolRun.readVerdict`).

## What exists today

- **The tool points are built.** P6-N007 is done (2026-12-08). At a
  `verify` claim the service dispatches each effective `atVerify`
  workflow on the node repository's default branch (D637) with one
  input, `tool`, carrying the subject commit and the tool run's
  identifier, `<node>:<point>:<workflow>@<subject commit, first 12>`; at
  the close it reads each verdict onto the task as `toolRuns`. A verdict
  is pass or fail for the whole run; `ToolRunResult` carries nothing per
  test.
- **A criterion is `id` and `text`** (`criterionSchema`), whose own
  comment says why: "No status lives here: a verdict belongs to a
  verification and a test result to a run." A test's *name* is neither.
- **The table has three columns**, `#`, `Criterion` and `Status`, the
  last from the last verify task's verdict on that id (`criterionRow`,
  `criteriaTable`, `verdictFor`), a verdict row carrying
  `data-criterion-verdict`.
- **The App holds `Actions: Read and write`** (D152) and reads a
  commit's check runs already (P2-N080). Nothing runs on a timer (D218),
  and the service runs no project command and holds no checkout.

## The test name on a criterion

`criterionSchema` gains `test`: optional, 1 to 200 characters, the name
of the automated test that implements the criterion, as that test's own
framework names it. Absent reads as absent, so no state file is migrated
and every node today validates unchanged. It is written where the rest
of `criteria` is written — a `plan` or `specify` close, `node_add`,
`node_update` — and it is in `scopeOf` already by being part of
`criteria`. **No invariant**: whether a named test exists is nothing
`orchestration/state.json` can know, so `check` judges it no more than
it judges a missing workflow (P6-N007, criterion 4).

## The carrier, and what moves under the other answers

Written for **ask 1's default, option A**: the tool uploads one workflow
artifact, named `tool-report`, holding one file, `report.json`; at the
`verify` close the service lists the run's artifacts and downloads that
one.

Its shape, fixed here and documented in [the task
loop](../process/task-loop.md): `toolRun`, the identifier the service
passed in `tool`; `ranAt`; and `tests`, each of a `name`, a `result`
(`passed`, `failed` or `skipped`) and an optional `ranAt` of its own,
which stands for that test where it has one and the report's own
otherwise. A report whose `toolRun` is not this run's identifier is
stale or foreign: it is rejected and reported, never read.

**The bounds** (RU-013 — name what was required and what was found,
never pass for want of an answer): an artifact over 1 MiB is not
downloaded, a `report.json` over 4 MiB inflated is not parsed, and a
body of another shape is not read. Each is recorded as the report
unread, with the reason, and refuses nothing.

**Why A, and what each option costs**, is ask 1. **No dependency is
added for it**: the artifact's one zip entry is read with `node:zlib`'s
`inflateRawSync`, perhaps eighty lines with tests of its own, and a
dependency instead is the owner's decision, asked before the pull
request opens. **Under option B or C** only criteria 3, 4 and 5 change:
the read becomes one listing of the subject commit's check runs, or one
contents call on a committed file, each the simpler read.

## What the close records

One new field on a task, `testResults`: at most 20 entries, the bound
`criteria` itself carries, each an `id`, a criterion id of the verified
node; `test`, the name that criterion named, so a later edit of the
criteria is visible; `result`, `passed`, `failed`, `skipped` or
`not-found`; `ranAt`, absent on `not-found`; and `runUrl`, the tool
run's own.

Written only by `task_close` on a `verify` step, as `verdicts`,
`acceptance` and `toolRuns` are, and read back by `plan_read`,
`task_open` and `task_next` within the task's own record. One entry per
criterion at most: a report naming a thousand tests contributes only the
ones the node's criteria name. Each `toolRuns` entry gains `report` —
`read`, `unread` or `none`, with the reason on `unread` — because the
report belongs to the run, while the per-criterion results belong to the
criteria.

**Nothing of a report refuses or decides anything.** The service judges
no test's output and reruns nothing (RU-019, D610): a `closed` verify
close whose criterion's test failed is accepted, and the reviewer's
verdict stands beside the result for the owner to read. A node whose
criteria name no test records no `testResults`; one with no effective
`atVerify` tool takes the claim and the close exactly as today, with no
GitHub call.

## The column

The Status column, not a fourth one: P5-N092's specification already
fixes that the column shows "the last verification's verdict on that
row" and, "where an entry names the automated test that implements it,
that test's last result and the time of its run". The source is the same
task the verdict comes from — the last verify task on the node's check
child (`latestVerifyTask`), matched to rows by `id` — so the cell is one
read and one match, beside `verdictFor`'s own. A row whose criterion
names a test with a recorded result carries
`data-criterion-test-result`, as a verdict row carries
`data-criterion-verdict`, so a browser check can assert it; any other
row shows what it shows today.

**The freshness limit, named.** A result is as fresh as the last
verification of that node, not as fresh as the last run of that test.
The owner's words asked for "updated dynamically with every test
execution"; D624's answer buys the part of that which needs no timer
(D218). **Ask 2** offers the two points that would narrow the gap, and
leaves it where D624 put it.

## What this node does not build

- **No test runner and no checkout**: the service runs no project
  command (P6-N006, P6-N007); this node reads a report.
- **No change to the tool points**: the dispatch, the run lookup, the
  verdict and the journal's line pair are P6-N007's, untouched.
- **No timer** (D218), no read at a point D624 did not name, and no
  judgement of a result: no close refused and no node held.
- **No tool of this project's own**: this project names no custom tool
  (P6-N007, criterion 14), so no workflow here produces a report. The
  read is proven against a faked GitHub in the service's own tests, as
  every other GitHub seam is; Allegro is the first real user, and the
  pull request records this.
- **No fence and no acceptance check**, for child A's reasons:
  `orchestrator-repo`, this project's one root fence (D429), reaches no
  path in `majodali/project-orchestrator-service`, a derived fence
  admits only a subset of its parent's, a root fence is the owner's, and
  `fenceRequired` is false here; D532 settles the acceptance check. The
  specify step may revisit both.

## Criteria

Written for ask 1's default, option A. Under B or C, criteria 3, 4 and 5
change as *The carrier* names; nothing else does.

1. `criteria` gains an optional `test` on each entry, 1 to 200
   characters, scoped as `criteria` is; absent reads as absent, no state
   file is migrated, and `check` gains no invariant for it.
2. A `plan` or `specify` close, `node_add` and `node_update` each write
   it, with a test for each, and `plan_read`, `task_open` and
   `task_next` answer it within the node's own record.
3. At a `verify` close the service reads the report of each effective
   `atVerify` tool run: one listing of that run's artifacts and one
   download of the artifact named `tool-report`, through the App's
   `Actions: Read and write` (D152) and no new permission, with no
   checkout and no project command run.
4. The report is read only as *The carrier* fixes it — `toolRun`,
   `ranAt`, `tests` of `name`, `result` and optional `ranAt` — and one
   whose `toolRun` is not that run's identifier is rejected and
   reported, never read.
5. An artifact over 1 MiB, a `report.json` over 4 MiB inflated, a body
   of another shape, a missing artifact and a refused GitHub call are
   each recorded as the report unread with the reason, naming what was
   required and what was found (RU-013), and refuse nothing.
6. The close records `testResults` as *What the close records* states it
   — at most 20 entries, one per criterion at most, each with the
   criterion's id, the test, the result, the run time and the run's URL
   — written only by a `verify` close and refused on any other step,
   naming the step; and each `toolRuns` entry carries `report`, `read`,
   `unread` or `none`, with the reason on `unread`.
7. A criterion naming a test the report does not carry is recorded
   `not-found` with no time; a node whose criteria name no test records
   no `testResults`; a node with no effective `atVerify` tool takes the
   claim and the close exactly as today with no GitHub call. A test for
   each of the three.
8. No close is refused and no node held for a test's result: a `closed`
   verify close whose criterion's test is `failed` is accepted and its
   verdict recorded unchanged (RU-019, D610), with a test.
9. The Status column shows, on a row whose criterion names a test with a
   recorded result, that result and the time it ran, beside the verdict
   where there is one, from the last verify task on the node's check
   child only; the whole-node judgement, the verify summary and
   `data-criteria-source`'s values are unchanged.
10. Such a row carries `data-criterion-test-result`; any other row
    renders exactly as it does today; and the panel of a node with
    twenty criteria, each naming a test and carrying a 560-character
    text, a verdict and a result, reads at a phone's width with no
    horizontal scrolling of the page.
11. Tests cover the field's bounds (a 200-character name, a
    201-character one refused), every read in criteria 4, 5 and 7, the
    close in criterion 6 and its refusal on another step, and the column
    with a result, with a verdict only, and with neither.
12. A browser check under `src/view/preview/`, picked up by `npm run
    view:browser-checks`, shows a row carrying a test's result (D131,
    P5-N031).
13. The service's `package.json` gains no dependency: the artifact's one
    zip entry is read with `node:zlib`, with its own tests.
14. The field, the report's shape, the bounds and the column are in [the
    state model](../process/state-model.md) and [the task
    loop](../process/task-loop.md), contradict no test, and [the
    vocabulary](../vocabulary.md) carries a row for each term ask 3
    ratifies.
15. Nothing of a report reaches a node's record, the three rendered
    documents are unchanged in form (invariant 9), `plan-state check`
    passes, and the pull request records that no workflow of this
    repository produces a report, so the read is proven against a faked
    GitHub (P6-N007, criterion 14).
16. No assertion in an existing test is removed or weakened (D451,
    RU-014), and the checks pass: `npm test`, the typecheck, `npm run
    lint`, `npm run format` and `npm run view:browser-checks`.

## What this plan asks the owner

**1. How the per-test report travels inside the tool run.** D624 fixed
that it comes from the node's tool run at `atVerify`, not how. The
service reads a run's `conclusion` and nothing else today. This one is
not parked: it sizes the execute step, and an answer after the work is
an answer too late.

- **A. One workflow artifact, named `tool-report`, holding
  `report.json`, listed and downloaded at the `verify` close.** The
  recommended default. The report stays out of everything else the
  service judges a pull request by, and it needs no new permission. The
  cost is the zip: eighty-odd lines over `node:zlib` and no dependency.
- **B. A check run on the subject commit, the JSON in `output.text`.**
  One listing, the pattern P2-N080 already uses, no zip, bounded by
  GitHub's 65 535 characters — and the report becomes one of the
  commit's check runs, which is what the `on-green` merge rule reads.
- **C. The tool commits the report to the node repository at a fixed
  path, read with one contents call.** The simplest read, at the price
  of a commit per tool run on the default branch, racing the merges the
  service makes there.

**2. Which tool points the report is read at.** Parked: it stops no
step, A being buildable and the others additive.

- **A. `atVerify` only, as D624 says.** The recommended default: a
  result is as fresh as the last verification of that node.
- **B. `atVerify` and `beforeClose`,** so an execute close refreshes the
  results too — one more point wired, a second task carrying results,
  and the freshest the no-timer rule allows.
- **C. `atVerify` and `afterMerge`,** so the table can show a result
  measured on the default branch after the merge, read lazily as the
  merge watch's verdict is.

**3. Two terms this plan introduces.** Ratify or strike. Parked: they
stop no step. Default: ratify both, and this node's documents and [the
vocabulary](../vocabulary.md) use them.

- **criterion test** — the automated test a criterion names as its
  implementation, held as that criterion's `test`.
- **tool report** — the per-test report one tool run carries, read at
  the point D624 names and judged by nobody.

## References

[The parent's plan](p5-n092-criterion-status.md) and
[specification](../specs/p5-n092-criterion-status.md); [the tool
points](p6-n007-tool-points-on-a-node.md) and [their specification in
the service](../specs/p6-n007-tool-points-in-the-service.md); [the
deploy report](p2-n080-deploy-report.md); [the state
model](../process/state-model.md), [the task
loop](../process/task-loop.md), [the vocabulary](../vocabulary.md).
D131, D152, D204, D218, D429, D451, D532, D582, D610, D612, D623, D624,
D625, D637, P2-N080, P5-N031, P5-N091, P5-N126, P5-N127, P6-N006,
P6-N007, RU-013, RU-014, RU-016, RU-019.
