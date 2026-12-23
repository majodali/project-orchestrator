# The task loop and the close-out

Reader: a session about to take a task, and the owner checking what the
service does. This specifies the service's loop (`src/model/loop.ts`,
majodali/project-orchestrator-service); where the two differ, the code
runs and this page has a defect. For the short version, read [how we
work](how-we-work.md). A decision or milestone cited by number is the
rebuild plan's: [the rebuild
record](../archive/plans/rebuild-record.md).

The loop is three tools, `task_next`, `task_open` and `task_close`, over
the state file. Every move is one commit by the service; close-out is
the service's own behaviour, never plan nodes.

### Steps and stages

A node's stage says which step the loop offers next, and the step's role
says who takes it. `task_close` with status `closed` moves the node as
the last column says.

| Stage | Step offered | Role | On `closed` |
|---|---|---|---|
| `identified` | `plan` | planner | `planned` |
| `planned` | `specify` | planner | `specified` |
| `specified` | `execute`, or `break down` when `nextStep` says so | implementer, planner | `verifying` with a check node; `break down`: `broken-down` |
| `executing` | `execute` (continued or reworked) | implementer | `verifying` with a check node |
| `verifying` | none on the node; its check node carries `verify`. When the verification failed: `execute`, the rework | implementer | the check node returns to `specified` for a new round |
| `broken-down` | none; the children carry the work | | when the last work child is done: `verifying` with a check node |
| check node, `specified` | `verify` | reviewer | the check node and its parent are `done`, with the date |

The last row's `closed` is the node's effective merge rule `on-green`;
under `owner-approves` a passing `verify` close finishes the node
itself when its pull requests are already merged and no parked
decision is open, and otherwise holds it for the owner instead ([the
merge rule](merging.md)).

`task_open` with step `execute` moves the node to `executing`: the stage
records that work started. The other steps leave the stage.

### The check node

Verification runs as a hidden check node (decision 13). When a node
enters `verifying` the service adds one child with `kind: "check"`,
titled "Verification of <title>", outcome "<id> is verified against its
outcome", stage `specified`, no dependencies, the parent's documents,
and the next identifier in the parent's plan line, carrying the `verify`
step. Closing that task `closed` makes the check node and its parent
`done` with the date, then climbs: a `broken-down` grandparent whose
work children are all done enters `verifying` with a check node of its
own.

A failed verification is closed `blocked`, with each unmet criterion in
the summary (corrected 2026-11-16). The check node is held `blocked`
with that summary as the reason, and that hold is the loop's, not a
question for the owner:

- The parent stays `verifying`, offering `execute` again, the rework;
  `task_next` and `task_open` answer `rework`: the check node, what
  failed, and, for each pull request to continue on, its
  `owner/repo#number` and the head commit to branch from. A rework
  opens a pull request of its own: branched from that head, on a
  branch named for the rework's own task, its base still the default
  branch, so its diff carries the superseded pull request's commits.
  At the rework's `execute` close the service records the earlier
  pull request as **superseded**, posts a comment on it naming the
  new one, and closes it on GitHub unmerged; a superseded pull
  request is left out of the node's merge set from then on, whatever
  happens to it afterward. An `execute` step offered again after a
  `needs-judgment` close takes the same rule (D617): a pull request
  of its own, branched from the head the answer names.
- The rework's close lifts the hold and returns the check node to
  `specified`, so `verify` is offered again.
- The close carries no `stop`. The view offers no "lift the hold" on a
  failed check node, and refuses a posted one: lifting it withdrew the
  rework (P4-N033). Overruling a verification means accepting the review
  on the verified node.

A verification closed `needs-judgment` is a question, not a failure: its
asks gate the check node, or with no ask it is held `gated` for the
owner, and the parent offers no rework.

The view and the renderings hide a check node unless it carries a hold
(it failed), has an open task (in flight) or is selected: its own page,
and its parent's page, always show it, and it counts in no total. The
owner's accept-review action marks the node's open check nodes done with
it. Invariant 11: a node at `verifying` has exactly one check node not
done, and a check node has a parent.

### The deadline

An open task carries a **deadline**: computed fresh wherever it is
needed, from the task, its node, the journal and the project's
`taskLiveness` settings (`orchestration/orchestrator.json`: `enabled`,
`defaultEstimateMinutes`, `estimateFactor`, `minQuietMinutes`,
`etaGraceMinutes`, `minReportMinutes`). `null` — so the task is never
closed by it — for one that is not open or whose `opened` is null, an
imported task among them.

With `enabled` false, which it is until a project's pages have told
its sessions how to stay alive, the deadline is the task's `opened`
plus the existing 24-hour cap alone: today's behaviour, unchanged.

With it true:

1. **Last activity** — the latest of the task's `opened`, the last
   journaled state write naming the task, and its last progress
   report (`lastUpdate.at`, below).
2. **The window** — a node's `execute` step uses its own
   `estimateMinutes`, delivered by a plan or specify close ([how we
   work](how-we-work.md#the-roles), Planner); every other step, and a
   node with none, uses `defaultEstimateMinutes`. The window is the
   estimate times `estimateFactor`, floored at `minQuietMinutes`.
3. **The deadline** itself is last activity plus the window — or,
   when the task's last reported ETA plus `etaGraceMinutes` falls
   later, the ETA instead.
4. **The cap wins.** A deadline past the task's `opened` plus 24 hours
   is the cap: a reported ETA never buys more than that.

A working session reports with `task_progress` — its task, its own
`session`, a `note` of 1 to 200 characters saying what is happening
and what may be blocking it, and an optional whole-minute `etaMinutes`
— which replaces the task's `lastUpdate` and moves the deadline. A
report within `minReportMinutes` of the one before it commits nothing
and is accepted, answering that nothing was recorded and when the next
one is due; `task_progress` is refused, naming what it found, when
the task is not open or its `session` is set and differs from the
caller's.

The rule runs by one shared function in two places: `task_next`, below,
and `task_check_quiet`, the triager's hourly backstop ([how we
work](how-we-work.md#watches-and-the-triager)), so a plan with no
session calling anything is not left open either. Both close every
task past its deadline `stale`, keeping its summary, and record the
deadline they used as the task's `staleDeadline`.

A write naming a task closed this way, and a `task_close` on it, are
then refused naming the deadline it passed and when it closed, so a
session that wakes later reports instead of writing into a closed
task — its branch and pull request stand, and the re-offered step
continues on them, as a re-offered step does today.

### `task_next(role?)`

1. Closes every open task past its deadline (above) as `stale`, with
   one improvement entry per close naming the deadline, the estimate
   it came from and the last activity, in one commit, before
   answering.
2. Walks the nodes in tree order, answering the first offering a step
   for the given role. A node offers none when `done`, `parked`, held,
   awaiting approval, with an open task, an open decision, or an undone
   dependency of its own or an ancestor's, or below a parked or held
   node: a hold or park pauses everything below it (owner, 2026-11-11),
   and that node's class is `paused`.
3. Answers the node in full: step, role, outcome, documents, ancestors'
   titles, and the candidates. The rest is the claim's envelope,
   bounded: recent tasks and a count of the rest, the ancestors'
   decisions leaned, and every standing decision compact, never dropped.
   Over budget it reduces further — tasks, then decisions, then the
   standing block's text, then the block itself — and `shortened` names
   each cut and where to read it in full: `plan_read` on the node.
4. Given a `repository`, answers only a candidate whose step's
   repository is it: the coordinating repository for `plan`, `specify`
   and `break down`, the node's own for `execute` and `verify`
   (P2-N071).
5. When the caller's `session` matches a `fired-session` line under six
   hours old, the answer carries `firedFor`: `node`, `step`, `firedAt`
   and `status`. `offered` promotes that node and step to `next`, first
   in `candidates`; `claimed` and `not-offered` carry a `detail`
   sentence. The match reads the journal and the caller's `session`,
   never the fire's text (P2-N113).

A stale close keeps the task's summary; the journal says why it closed.

### `task_open` is the claim

One conditional commit: it fails when another session's claim landed
first, and invariant 6 refuses a second open task on a node. It refuses
a node that does not offer the step, naming the stop condition, and a
claim for the wrong repository, naming which (P2-N071). It records the
base commit in the task's `base` field and answers what `task_next`
answers.

### `task_close(status, summary, pull request, …)`

Records the result on the task: status, closing time, summary, pull
request, commit, token counts. A planning step delivers its result here
too, applied with status `closed`: a title, an outcome and the plan
document from `plan`, the specification from `specify`. Then:

- Every ask (`asks`: question, options, default) becomes an open
  decision, whatever the status (corrected 2026-11-16: asks were dropped
  unless closed `closed`). An open decision keeps every step unavailable
  until the owner answers.
- Scope changed: the node's title, outcome, parent, dependencies or
  documents differ from the task's `base`. The task closes
  `needs-judgment` whatever status given, held `gated` with the reason,
  and the answer says so.
- `closed`: the move of the table above. Its asks gate the next step. A
  verification's asks go on the node it verified. `closed` means every
  criterion is met; a session never closes `closed` otherwise.
- `needs-judgment` or `blocked`, with asks: no hold; the decisions gate
  the node at its stage, offering the step again once answered — on
  the same pull request, how a task needing the owner hands over,
  except an `execute` step: it takes the rework rule above instead
  (D617), a pull request of its own, branched from the head the
  answer names.
- `needs-judgment` or `blocked`, no ask: the node is held `gated` or
  `blocked` with the summary as reason, and the owner lifts the hold.
- A verification closed `blocked` has failed, with or without asks: the
  check node is held, as above.
- `stale`: the record only.

### The execute close's five checks

`task_close` on an `execute` step at status `closed` applies these, in
order, before anything commits: the first four stop at the first that
fires, and the fifth, last, is the only one of the five that starts
work.

1. **Scope changed** (the rule above, now counting `fence` and
   `acceptanceCheck`): the task closes `needs-judgment` and the node
   is gated. Not a refusal — something is committed.
2. **The base**: refused, naming both, when the pull request's base is
   not the default branch of its own repository. Fires whether or not
   the node has a fence or an acceptance check.
3. **A file inside the acceptance check**: when the node has one,
   refused, naming up to ten such files and counting the rest. A
   rename counts both its paths; a deleted file counts like any
   other. It fires whether or not the node has a fence, and before
   the fence check: where a node has both, [the disjointness
   rule](state-model.md#the-disjointness-rule) puts every
   acceptance-check path outside the fence, so either refusal would
   fire, and this is the one a session can act on — the file is never
   permitted, where a file merely outside the fence may instead park
   a widening question.
4. **A file outside the fence**: when the node has a fence, refused,
   naming up to ten such files and counting the rest. A rename counts
   both its paths; a deleted file counts like any other.
5. **The before-close tools** ([the tool points](#the-tool-points),
   below): for each workflow of the node's effective `beforeClose`
   list, in order — a pass lets the close through to the next tool; a
   failure refuses it, naming the workflow, the run's URL and its
   conclusion; no verdict yet refuses it, naming the workflow and that
   the close is to be called again. An empty effective list makes no
   GitHub call.

Not refused: a close at `blocked` or `needs-judgment` — recorded, with
the files inside the acceptance check, the files outside the fence,
and each effective before-close tool's recorded verdict or its absence
all named in the answer, so the next task knows, the fifth check
reading only what the journal already carries there and dispatching
nothing; a `plan`, `specify` or `break down` close — its pull request
is in the coordinating repository and is checked against none of the
five; a node with no fence, no acceptance check and no before-close
tool — takes the close as before, the base check still firing.

The service reads the pull request's changed files and its base from
GitHub (`Pull requests: Read`, `Metadata: Read`; no new permission —
the third check reuses the same read). Either read failing, or more
than 3000 changed files (the endpoint's cap), refuses the close
naming the reason: the check never passes for want of an answer
(RU-013).

### The verify close's acceptance record

`task_close` on a `verify` step, at status `closed`, on a node with an
acceptance check, carries `acceptance`: `command`, `exitCode` and
`output`.

- `command` must be character-identical to the node's
  `acceptanceCheck.command` or the close is refused, naming both: an
  oracle a reviewer may quietly substitute is no oracle.
- A `closed` close on such a node with no `acceptance` is refused,
  naming the node's command.
- `output`, what the command printed, is stored bounded: over 8,000
  characters the first 4,000 and the last 4,000 are kept and the
  middle replaced by one line counting what was dropped; over 200,000
  given, the close is refused, naming the cap.
- `exitCode` is recorded and read by nothing: a non-zero exit refuses
  no close and changes no stage, the node finishing as its effective
  merge rule decides ([the merge rule](merging.md)) — the reviewer
  judges the result against the node's criteria, whichever way it
  falls (RU-019).
- A close at `blocked` or `needs-judgment` records `acceptance` when
  given and notes its absence when not, and is never refused for want
  of it, so a failed verification is never held up by a command that
  would not run. A verify close on a node with no acceptance check is
  unchanged.

The acceptance record lives on the task, so `task_open`, `task_next`
and `plan_read` answer it within the node's own record, which
P2-N081's bound answers whole, never reducing it, so a reviewer is
given what to run.

### The verify close's per-criterion record

`task_close` on a `verify` step carries `verdicts` (docs/specs/
p5-n092-criterion-status.md, The verdict): 0 to 20 entries, the same
bound the verified node's own `criteria` carries, each an `id` of the
verified node's own `criteria`, a `verdict` of `met`, `not-met` or
`not-assessed`, and optional text. Written only by a `verify` step;
refused on any other, naming the step. An unknown id, or one repeated,
is refused, naming the id and the node, whether or not the node
carries criteria at all. On a node whose `criteria` is present and
non-empty, a `closed` close owes `met` on every criterion and a
`blocked` close at least one `not-met`; a node whose `criteria` is
absent or empty takes every verify close exactly as before.
`verdictsAbsent` is set true on a `blocked` or `needs-judgment` close,
on such a node, that carries no `verdicts` — the absence noted rather
than missed, as `acceptanceAbsent` is for the acceptance record.
Neither `verdicts` nor a criterion's test result (below) passes or
fails the verification itself, as `findings` does not: the reviewer's
own verdict and criteria decide the close.

`task_close` also carries `testResults` (docs/specs/
p5-n128-test-result-on-a-criterion.md, What the close records): a
field of the task, written only by `task_close` on a `verify` step and
refused on any other, naming the step. One entry per test a criterion
of the verified node names, at most 20, each carrying the criterion's
`id`, the `test` name that criterion named at the time (so a later
edit of the criteria stays visible), its `result` — `passed`, `failed`,
`skipped` or `not-found` — and, absent only on `not-found`, the time it
ran and its run's URL. A criterion naming a test that no read report
carries is recorded `not-found`, with no time and no URL. Where two
read reports carry one test's name, the entry with the later run time
answers, ties going to the earlier `toolRuns` entry (below), and its
`runUrl` is that run's. No `testResults` is recorded where no report
was read at all, the reason standing on `toolRuns` instead; a node
whose criteria name no test records none either, and makes no artifact
call; and a node with no effective `atVerify` tool takes the claim and
the close exactly as today, with no GitHub call.

A test's result refuses no close and holds no node: a `closed` verify
close carrying `met` on a criterion whose test is `failed` is accepted
and its verdicts recorded unchanged (D610, RU-019).

The criteria table's Status column, on a node's own page, shows each
row the last verification's verdict on that id — from the last
`verify` task on the node's check child alone, linked to that task —
and nothing where there is none; and, where the row's criterion names
a test with a recorded result, that result and the time it ran beside
the verdict, from the same task. A table read from a note, rather than
the node's `criteria` field, shows no result: a note item names no
test.

The service itself runs no acceptance check and holds no checkout:
the command is the reviewer's to run, in the reviewer's own session,
under that session's own limits, and the service judges the result
nowhere (RU-019). The three points at which the service itself starts
a project's own custom tool and reads its pass or fail — before an
execute close, at verification, after the merge — are this loop's own
([the tool points](#the-tool-points), below), and there too the
service holds no checkout and runs no project command of its own.

### The tool points

A node's `tools` names, at each of three points in its life, the
custom tools the service starts there and whose pass or fail it reads
([the state model](state-model.md#tools), Tools; [the
vocabulary](../vocabulary.md), *custom tool*, *tool point*). Each is
dispatched as one `workflow_dispatch` of `.github/workflows/<name>` on
a stated ref with exactly one input, `tool`, a JSON object carrying
the point, the node's identifier, title, stage and repository, the
task, the step, the pull request and its head commit, the dispatched
ref, the fence's resolved `include` and `exclude`, and the acceptance
check's `paths`, bounded at 8,000 characters with those three lists
replaced by their counts past the bound and no identifying field ever
dropped; the service reads no workflow file itself. The run is found
by one listing of that workflow's runs for the dispatched ref's head
commit, with no poll: the newest run created at or after the dispatch
decides, `success` passing, any other completed conclusion failing,
`queued` or `running` deciding nothing. A tool that cannot be started
or read — the workflow missing from the ref, no `workflow_dispatch`
declared, a fork's head branch, a refused dispatch or read — refuses
what it gates, naming what was required and what was found, never
passing for want of an answer (RU-013).

1. **Before an execute close** — the fifth check, above: a failing or
   an unfinished tool refuses the close; a close at `blocked` or
   `needs-judgment` is never refused for one.
2. **At verification.** Dispatched at the `verify` claim, alongside
   the preview dispatch (P2-N074), so the run has the claim's own
   length to finish; the claim's answer names each tool's workflow,
   the dispatched ref, that it was dispatched, and the runs URL. At
   the close the service reads each verdict, records it on the task
   and names it in the answer, on every status: a failure refuses no
   close, the reviewer judging it against the node's criteria,
   whichever way it falls (D610, RU-019), as the service judges no
   acceptance check. This is also the point, and the only one (D727),
   at which the service reads a tool run's per-test report (below,
   The tool run): where the verified node's criteria name at least one
   `test`, each run whose verdict was read here is read for its
   report too.
3. **After the merge.** At each of the four merges the service makes
   — `node_update` to `done`, a `verify` close, a `decision_close`
   that finishes a node, and the owner's accept in the view — it
   starts each tool of the merged node's effective `afterMerge` list,
   after the write that merged has committed, on the node's own
   default branch with the merge commit as the subject. No tool
   refuses or undoes a merge, and none refuses the write that made it:
   a dispatch that cannot be made is recorded closed, verdict `none`,
   and tried no second time, the merge standing regardless. The
   verdict is read only after a committing write and on a view page
   load, never on a timer (D218), under the merge watch's own grace
   and verdict bound and a read cap of its own of ten runs per check,
   oldest merge first, so tool runs and merge watches cannot starve
   each other. A failing verdict opens
   exactly one decision on the node, naming the repository, the
   workflow, the run's URL and the conclusion, and the node stays
   `done` with no hold set — reported as a failed deploy is today
   (P2-N080). A run still running past the verdict bound closes
   `unread` with a decision; one with no run found closes `none`
   silently; runs the read cap leaves unread past the bound batch into
   one decision naming the count, never one per run.

**The tool run.** Each dispatch writes one journal line, `tool-run`,
naming the node, the task, the point, the workflow, the dispatched ref
and its recorded head, the subject commit, an identifier — a pure
function of the node, the point, the workflow and the subject commit,
so a second attempt on the same key computes the same one — and the
time; closed by a later line, `tool-run-closed`, carrying that
identifier and the verdict (`passed`, `failed`, `none` or `unread`),
and, for `passed` or `failed`, the run's URL and conclusion. This line
pair is the journal's alone, at all three points, for good. Separately,
a `verify` close records its verdicts on its own task, as the task's
own `toolRuns` field in `orchestration/state.json`, by `task_close`,
and they stay on the closed task's record, read back by `plan_read`,
`task_open` and `task_next`; the `verify` claim's own answer names each
tool it dispatched from the dispatch itself, not from the state file.
The opening line is written even when the close or
claim that started the tool is itself then refused (D612), so a
second attempt on the same subject commit finds it and starts nothing
twice — departing from the habit that a refused call commits nothing.

Each `toolRuns` entry of a `verify` close also carries `report`
(docs/specs/p5-n128-test-result-on-a-criterion.md, What the close
records): `read`, with the count of tests the report carried;
`unread`, with the reason; or `none`, when no report was sought — the
run had no verdict at this close, or the verified node's criteria name
no test at all, so no artifact call was made.

**The tool report.** The per-test report a tool run carries, read only
at the verification point (D727), from one artifact listing and one
download of the artifact named `tool-report`, under the App's existing
`Actions: Read and write` (D152) — no new permission, no checkout and
no project command. Validated whole by one schema: `toolRun`, the
identifier the dispatch passed in `tool`; `ranAt`; and `tests`, each of
a `name`, a `result` (`passed`, `failed` or `skipped`) and an optional
`ranAt` of its own, which stands for that test where it has one and
the report's own otherwise. A report whose `toolRun` is not that run's
own identifier is stale or foreign: it is rejected and reported, never
read. Each reading that cannot be made — an oversized artifact, an
oversized or unparseable `report.json`, a missing or expired artifact,
a run with no usable URL, a refused GitHub call, among others — is
recorded as the report unread, with the reason naming what was
required and what was found (RU-013), refusing nothing and holding
nothing. Nothing of a report reaches a node's record in
`orchestration/state.json`: it is read into the task's own
`testResults` (above, The verify close's per-criterion record) and
`toolRuns.report`, and no further.

### The blind review claim

Rule 1: one setting, under `orchestration/orchestrator.json`'s
`review` key, read as `fire`, `watch`, `triager` and `measure` are —
absent, malformed or wrongly typed reads as the defaults and throws
nothing. Three settings: `withholdWorkerAccount`, `false` as shipped
and in this project's own file, on purpose (P2-N087), so P2-N051 can
compare the two regimes; `true` in Allegro's; `diffBytes`, the cap on
the patch, 40 000; `documentBytes`, the cap on each document, 20 000.

While `withholdWorkerAccount` is on, a `verify` step's claim gains
three blocks: `files`, each pull request's changed files — path,
status, a rename's two paths, lines added and removed — whatever the
diff's size; `patch`, the unified diff in that file order, cut at
`diffBytes` with one line naming the characters and the files
dropped; and `criteria`, the text of the node's `docs.plan` and
`docs.spec` at the claim's commit, each cut at `documentBytes` with
the same marker. It marks withheld, rather than drops, each pull
request's `description` and the `summary` of every `execute` task on
the node, so the answer's shape does not move with the setting, and
it keeps the `plan`, `specify` and `break down` summaries and, on a
rework, the previous reviewer's account of the failed round. `patch`
and `criteria` are bounded by `diffBytes` and `documentBytes` alone,
not by the claim's envelope budget (P2-N081), so reducing the
envelope never drops the diff.

A failed read, of GitHub or of a document, never fails a claim: the
answer names what could not be read and why, and the claim still
commits.

A **worker-raised decision** of a node is one whose origin task is an
`execute` task on that node. The origin is read from the decision's
`rationale` — `Asked by <taskId> at close.` — against `state.tasks`,
and otherwise from the journal's `state-written` line, as
`originsOfDecisions` already reads it for `open_decisions`. A decision
on the verified node or below it whose origin cannot be read is
withheld — fail closed — the answer naming it and why. Kept, wherever
withheld: `id`, `node`, `decided`, `source` and `parked`, marked
withheld rather than dropped, so an answer's shape does not move with
the setting; withheld: `question`, `options`, `default`, `chosen`,
`rationale` and `ownerWords`. One helper decides this for all three
surfaces below, so they cannot drift.

Two more reads, besides the claim, carry the same withholding while
`withholdWorkerAccount` is on: `plan_read` and `open_decisions`, each
taking an optional `session`, the caller's own, described as the write
tools describe it. A read of a node is a **blind read** when the
setting is on and the caller's `session` holds the open `verify` task
on that node's own check node, or on the check node of an ancestor
under verification — the higher review's case. A `plan_read` naming no
`session`, while the setting is on, withholds the same, the answer
saying the read was withheld for want of a session. The window is
exactly this: a node under verification or below one, and no other
node, whatever the setting — a node that is neither answers in full,
so a `done` node's record stays whole for every later reader.

What each surface withholds and keeps, past the decisions above:

- **The claim**, on a `verify` step: withholds each pull request's
  `description` and every `execute` task's `summary`; keeps the
  `plan`, `specify` and `break down` summaries and, on a rework, the
  previous reviewer's account, as above.
- **A blind `plan_read`**: withholds every `execute` task's `summary`,
  `showcase` and `notes`; keeps the `plan`, `specify` and `break down`
  summaries, every `verify` task's own `summary` and `findings`, and
  each task's `id`, `step`, `status`, `pr`, `ref`, `session` and
  `model`.
- **A blind `open_decisions`**, bare or with `node`: withholds a
  worker-raised decision's text under the rule above, keeping `id`,
  `node`, the node's title and the raising `task` and `session`.

A failed journal read never fails a read: the answer names what could
not be read and why, and the read still answers.

**What this node does not close.** Two routes outside the service
still carry the worker's account, and this rule is their boundary, not
a narrowing of either (D692): the pull request's body on GitHub, which
carries the close summary as its body when a session closes with
`branch` rather than a pull request, served to any session that can
read the repository; and the state file and the journal in git,
`orchestration/state.json` carrying every summary and every decision
in full on `main` of the state repository. The view and the hourly
triager read the store directly, never these tools, so withholding
inside the tools costs them nothing.

### The verify refusal

Rule 3: a mend is read by another reviewer. `task_open` of a `verify`
step is refused when the caller's `session` is the session that
closed the check node's previous verify — the closed `verify` task on
it, latest by closing time, whose status is not `stale`. The refusal
names that task, its session and when it closed. It does not fire on
the first round, on a task closed `stale` (which no session did), or
on one whose `session` is null; the answer names the task it read and
the case it found. No setting turns it off and no project is exempt.
A refused session stops; every fire starts a new one (P2-N046).

### The higher review

Rule 5: a check node of a parent with work children is a **higher
review**, derived at the claim and at the fire, carrying no new field
in the state. Its claim answers the parent's `questions` and says so;
where the parent carries none, it names the parent's `docs.spec`
instead. The service fires such a check node's `verify` through the
`reviewer-higher` target of the node's repository in `fire`, falling
back to `reviewer` when none is configured and saying in the fire
report which it used.

### The review report

Rule 6: every round kept in full where the owner can read it. A
`verify` close carries `report`, the round's full text: at least one
character, at most 60 000, refused over that naming the cap. It is
required at `closed`, `blocked` and `needs-judgment` — every round,
whichever way it went; a `stale` close, which no session makes,
carries none.

The service writes it, in the close's own commit, to the state
repository at `orchestration/reviews/<verified node>/<round>-<task>.md`,
the round being the count of `verify` tasks on that check node
including this one. The file opens with the node, the check node, the
task, status, session, model, date and pull requests, then the report
verbatim. No rendering shows it, so invariant 9 holds and nothing
migrates. The node's page in the view links every round, newest
first, with its round number, task, status and date.

### Stop conditions as code

Each returns the session to the owner: the next step unavailable, the
tool's answer saying why:

- A failed check of the state file: the write is refused with the
  violations and nothing committed; a changed scope: the close above.
- An open decision on the node: `task_next` passes the node by and
  `task_open` refuses it, naming the decision — a parked one excepted,
  which stops no step ([the run](runs.md)).
- An ask at close: the decisions opened at close; a hold with no ask:
  the owner lifts it in the view.

### Pull requests and done

A node is done only when its pull requests are merged, and the service
merges them itself when the done decision is taken, so no merge waits on
a person (owner, 2026-11-11): a criterion needing a live deployment is
verified against the one preview stack, held by one verification's
reservation at a time; it deploys only when a session calls `preview_reserve`.
A session opens a pull request and never merges it. A node's **merge
rule** decides whether the verification's close merges at all: under
`owner-approves`, a passing `verify` close finishes the node itself
when its pull requests are already merged and no parked decision is
open, and otherwise holds it for the owner instead, neither a failure
nor a wait ([the merge rule](merging.md)). A parked decision defers
the merge; a reached
budget stops a fire, not a merge due ([the run](runs.md)).

- A planning step (`plan`, `specify`, `break down`) has no verification:
  its pull request merges at its `closed` close. An `execute` step's
  pull request stays open and merges when verification closes `closed`,
  with the merge set: every other pull request of the node's closed
  tasks, less any the service has recorded superseded (The check node,
  above).
- The owner's acceptance in the view, and `node_update` to `done`, merge
  the same way, validated first, so a refusal merges nothing.
- The merge goes through GitHub's endpoint, so branch protection
  decides; the service also refuses one with failing or running checks,
  a conflict with its base, or a draft. A refusal commits nothing,
  naming the reason and what already merged; the close is called again
  when it can merge.
- Work on a pull request needs an open task (owner, 2026-11-16, after
  three commits landed with none open). An `execute` task's close
  records the pull request's head as its commit; a merge refuses one
  whose head moved since, and the reviewer closes verification
  `blocked`, the rework covering the commits. Pull requests whose tasks
  closed before 2026-11-17 are not checked.
- `task_close` with `branch` in place of a pull request opens one.

The GitHub App needs `Pull requests: Read and write`, installed on each
repository whose pull requests the tasks carry.

**`node_remove`.** An obsolete node is removed, never parked or held;
git keeps its history (decision 12; owner, 2026-11-11).
`node_remove(nodeId, reason)` removes it, everything below, and their
tasks and decisions; its journal line carries what the removed tasks
cost, since they leave the state file; a node waiting for a removed one
no longer does; a `broken-down` parent whose remaining work is done
enters `verifying`. Refused while a task is open under the node.
`highWater` records the highest number removed per prefix, so none mints
twice (invariant 1). A hold or park is for work that will resume.

### Cost capture

A task's cost is measured, never estimated by the session (decision 13;
owner, 2026-11-11): tokens by type (input, output, cache read, cache
write) and the model, not money — sessions bill to the subscription;
[what a run measures](runs.md#what-a-run-measures) sums it.

- The service's `task_cost(taskId, tokens…, model, source)` records it
  on an open or a closed task; a later record replaces an earlier one.
- In an interactive session, a hook (`.claude/settings.json`,
  `plugin/scripts/task_cost_hook.ts`) runs when `task_close` returns,
  summing usage in the transcript from the session's previous
  task-close, or its start, subagents included, each model message once,
  and calling `task_cost` with source `transcript`. It never fails the
  session: when it cannot measure, there is no measured cost.
- Since 2026-11-16, every token of a session is in exactly one task (before,
  it counted from `task_open`, leaving pre-claim reading uncosted); a task
  opened inside another takes what came before its close.
- A headless run, one task per run, calls `task_cost` with its result's
  usage and source `headless`. Tokens a session gives at `task_close`
  are kept and marked `reported`.

Limits, trusted no further than they go: the transcript's format is
internal and undocumented, so the hook reads it tolerantly and may break
on a release; it lags the conversation, so the last message can be
missed; a task opened in one session and closed in another is not
measured; one closed before 2026-11-11, or without the hook, has no
measured cost; and repository hooks skip multi-repository cloud sessions
and cloud project threads.

### What a session sees when it starts

A session start hook in this repository (`.claude/settings.json`,
`plugin/scripts/session_start.ts`) runs before the first prompt (owner,
2026-11-12).

- It fetches `origin/main` and fast-forwards the main checkout when on
  `main` and clean, since Claude Code reads hooks and settings from there
  and a stale checkout ran a session without them; it never touches a work
  branch or discards anything, and says what it could not update.
- In a cloud session only, it installs this repository's dependencies
  with `npm ci` when missing (`plugin/scripts/lib/cloud-install.ts`):
  the clone is fresh, and without them the plan could not be read.
- It gives the agent the plan's brief
  (`plugin/scripts/lib/session-brief.ts`), read from `origin/main` with
  the service's own model code, as `additionalContext`: tasks on offer,
  what is in flight, and what waits on the owner. The agent does not
  restate it; in its first reply it names the task it would take and
  asks before claiming anything.
- A task is taken one of three ways, named in [how we
  work](how-we-work.md#the-three-ways-a-task-is-taken) (CLAUDE.md,
  Delegated tasks).
- It shows the person a few lines as `systemMessage`: the commit, what
  is on offer, what is in flight, how much waits on them. Nothing lets
  the agent speak first; a resume or a compaction shows the same, only
  if the checkout could not be updated.

The repository's two hooks are Node scripts (`node
"${CLAUDE_PROJECT_DIR}/…"`), portable to the owner's Windows, needing
only `node` and `git` on the path. The plugin, where enabled, adds a
shell hook, `plugin/scripts/billing_check.sh`.

### A session's write needs a task

The service refuses a session's write to a node, a decision, a fence
or a plan line (`node_update`, `node_add`, `node_remove`,
`decision_open`, `decision_close`, `fence_add`, `line_set`,
`line_order_set`) unless the call names its open task (owner,
2026-11-12). The first exception: a change the owner dictated, carried as
`ownerInstruction`; being asked to work on a node is not that. The
loop's tools, and the view's actions (the owner's), are unchanged.

The second exception is `decision_close` carrying `approvedBy` — the
decision record's own `approvedBy`, its write's authority, distinct
from the fence record's own `approvedBy` below (`fence_add`), which
approves only a root fence's content. It is a fourth authority beside
`task`, `ownerInstruction` and the triager's `mayClose` verification: a
close naming a closed, `standing: true`, unreplaced decision in the
citable set (D749) is accepted with neither `task` nor
`ownerInstruction` once `chosen` is character-identical to that cited
decision's own `default` and the close itself carries no
`standing: true` (D423, D704, D752) — so a decision whose own `default`
is null can never be closed this way, a consequence of the
character-identity check, not a separate one the service makes. What
the service does not check, the citing session attests to itself: that
the close mints no new term, no new rule or deviation, no changed test
condition, no new dependency, repository, grant, credential or setting,
no spending, no action only the owner can take, and that a later
decision or merge can still undo it. While a decision closed this way
stands replaced by a decision the owner closed, every citing close is
refused, naming the reversed decision and its replacement (D704,
D750); the owner resumes it by naming that replacement in
`orchestration/orchestrator.json`'s `standingCloses.resumedAfter`.

A pull request that changes one of the files the service owns fails this
repository's checks; a linked file moves only as [the state
model](state-model.md#changing-and-moving-a-nodes-documents) says.
Every caller holds the same token, so `ownerInstruction` rests on
honesty, not a credential — none is built.

The service's MCP instructions carry the protocol to every session that
connects: go through a task, what each close status does, never edit the
files the service writes, never merge a task's pull request, remove what
is obsolete, name yourself in `session`.

### Watches, the mailbox and the triager

A **watch** (`watch_set`, given a node, a condition, a reason and an
expiry, minted `WA-001` upward) wakes the session that set it when the
condition comes true; `watch_list` answers what fired. The wake is a
comment, carrying only the watch's identifier, on the setting session's
**mailbox** — a draft pull request it subscribes to, never merged — read
only through `watch_list`, never the comment's text. The hourly
**triager** closes an open decision only when its kind is on
`triager.mayClose`; otherwise it leaves a reason or sets a watch for the
assistant, notifying the owner once a batch. Its hourly run also calls
`merge_rule_check`, which notices a hand merge on a node held for the
merge rule and finishes it ([the merge rule](merging.md)). [P5-N033's
specification](../specs/p5-n033-watches-and-triager.md) has the tools,
conditions and records.

### `node_add` and `open_decisions`

Planning and breaking down need new nodes: `node_add(parentId, title,
outcome, after, docs, stage, start)` adds one child with the next
identifier in the parent's plan line, or a root in a named line. A
parent not yet broken down becomes `broken-down` (invariant 3).
`open_decisions(ref?, node?)` answers every open decision, or one node's
own with `node`: each with the node's title, the question, options and
default, and the raising task and session, without reading the whole
state file (P5-N007).

### `fence_add`

`fence_add(name, …)` adds a named fence to the registry and commits,
like `node_add`: a root fence, its `patterns` approved now by
`ownerInstruction` or by the fence record's own `approvedBy` naming a
closed decision — content approval only, for a write that still needs
its own `task` or `ownerInstruction`; the decision record's own
`approvedBy`, a write's whole authority, is the fourth authority above
(A session's write needs a task) — or a derived fence, `derivesFrom`
another fence's name plus an optional `select` and `exclude`, narrower
than its parent by construction and needing no approval. It names its
open task as `task`, refused without one unless it carries
`ownerInstruction`; a name already in the registry is refused, naming
it, and nothing removes a key. [The state model](state-model.md#fences)
has the registry's two kinds, the resolution and the admission rule.

### `line_set`

`line_set(line, name, purpose, reason, …)` sets one plan line's name
and purpose, or replaces them, and commits, like `fence_add`: unlike a
fence's name, a line's words are not fixed for the file's life, since
the owner may amend one. It names its open task as `task`, refused
without one unless it carries `ownerInstruction`; refused, naming the
line, when no node's identifier is in it — a key is never made for a
line that does not exist. [The state model](state-model.md#lines) has
the field, its bounds, and the two warnings the check raises when a
line and its entry fall out of step.

`line_order_set(order, reason, …)` replaces the whole line order and
commits, named its open task as `task` exactly as `line_set` is,
refused without one unless it carries `ownerInstruction`; refused,
naming it, when an entry of `order` is not a plan line or repeats one.
[The state model](state-model.md#lines) has the field and what reads
it.

### `improvement_add`, `flow_set` and `measures_read`

`improvement_add(place, text, source, session, idempotencyKey)` writes
one entry to `improvements` and commits, needing **no open task** and
no `ownerInstruction` — the one write with that exemption besides
`highlights_set`: friction is met by a session holding no task, and
the write touches nothing but its own entry. `task_close`'s `faults`
reach the same list, one entry per fault, with no call of their own.

`flow_set` records one ideal flow's name, ordered steps and bounds,
and `measures_read(project, from, to)` answers the project's fixed
value measures over five windows, the last 7 days and each of the 4
weeks before; neither changes a node, task or decision, so the rule
above does not reach them either. [The state
model](state-model.md#improvements) has the entry's fields and the
200-entry warning; [how we work](how-we-work.md#the-improvement-loop)
has the loop whole.

