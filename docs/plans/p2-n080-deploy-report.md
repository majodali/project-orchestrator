# Report of a failed deploy after the service's own merge (P2-N080)

Reader: the session that specifies or executes this node, and the
owner at its gate. Node P2-N080, child of P2-N001 (Orchestration
service), added at the owner's instruction, 2026-11-27, under D148.
Written by the plan step, T321, 2026-11-30, from the service's source
at `49d5f77` of majodali/project-orchestrator-service (its `main` that
day; this repository pins `7022a99`).

## Outcome

When a commit the service merged fails its own post-merge checks — a
failed deploy among them — the owner learns of it as an open decision
on the node that merge completed, and the view marks that node.

## The gap

On 2026-11-27 at 08:36 UTC the service merged
majodali/project-orchestrator-service#62 when the verification of
P2-N072 closed. Deploy run 57 for that merge failed at the smoke test,
so production stayed at the merge of #60 (commit `9874d87`) while the
plan showed P2-N072 done. Nobody saw it until the owner's own merge
of #61 failed the same way in run 58, two and a half hours later.

The cause that day was the smoke test itself. The gap is general: a
merge by the owner is watched by the owner; a merge by the service is
watched by nobody.

## What exists today

Read in the service's source at `49d5f77`, and not taken on trust from
the node's note.

- **The merge.** `ensureMerged` (`src/planRegister/pullRequests.ts`)
  merges a node's pull requests at the close that completes it.
  `PullRequests.merge` answers the merge commit's sha;
  `EnsureMergedResult` keeps only the refs and discards it.
- **The deploy.** `.github/workflows/deploy.yml` runs on `push` to
  `main`: OIDC preflight, `scripts/deploy.sh`, publish a version,
  point `preprod` at it, smoke-test it, and promote `live` only if the
  smoke test passed. A failure before the promote step leaves `live`
  at the previous version and the run red.
- **A push-triggered run is a check run on the commit.** Observed
  2026-11-30: `commits/257e8f0/check-runs` of this repository answers
  one run, "Tests, state check", `completed`, `success`, with its
  `details_url`. A merge commit's Deploy run is readable by sha alone,
  with no knowledge of workflows or runs.
- **The service already reads that endpoint.**
  `src/planRegister/commitChecks.ts` summarises a commit's check runs
  for the view's header (owner, 2026-11-11: a red default branch went
  unseen for a day), needing `Checks: Read-only`, which the App holds.
  `summarizeCheckRuns` keeps the failing names, not their URLs.
- **The fire check is the place work rides on.** `runFireCheck`
  (`src/fire/run.ts`) runs once after every write a tool call commits
  (`src/stateTools.ts:372`) and on a view page load
  (`src/view/routes.ts:383`) — "never on a timer or a poll"
  (P2-N048, criterion 1). It already reads the journal in full, opens
  a decision for the owner, refuses to open a second for the same node
  (`hasOpenReport`), and swallows its own failures so a write that
  committed is never undone by it.

Four findings the specify step should not re-derive.

- **F1. This node cannot carry the repository.** `scopeOf`
  (`src/model/loop.ts:548`) includes `repository`, and `task_close`
  compares a node's scope against its scope at the task's base commit
  (`src/model/loop.ts:736`, `src/stateTools.ts:1110`). Setting
  `repository` on this node during a task on it therefore forces
  `needs-judgment` and blocks the merge of that task's own pull
  request. P2-N065's criterion 4 asked which way a repository change
  would fall; the code answers that it counts as a changed scope. So
  the repository goes on the children, as the note allows.
- **F2. No App permission is needed.** The note says the App's
  permissions "may not include reading Actions runs (D130, D152)".
  D130 is about a reviewer *session's* GitHub access, not the App's;
  D152 was answered by granting the App `Actions: Read and write`,
  which P2-N074's live preview dispatch uses. This design reads check
  runs, needing only the `Checks: Read-only` above.
- **F3. The view's header does not cover the service repository.**
  `checksOf(source, page.sha)` (`src/view/routes.ts:598`) reads the
  *coordinating* repository's checks at the state commit, so a red
  Deploy in majodali/project-orchestrator-service appears nowhere in
  the view today.
- **F4. The writes cluster at the wrong moment.** The fire check
  following a merge runs seconds after it; a deploy takes minutes. The
  merge's own round never sees the verdict, so the next write or view
  load must.

## How much machinery this deserves

The fault costs the owner an hour of a plan that reads wrongly, a few
times a month. The node's note names three mechanisms.

1. **The deploy workflow calls the service.** Immediate, and the only
   one that works when nothing else calls the service. It needs a
   credential in the workflow: the single bearer token would give the
   deploy run write access to the plan, so it needs a second token and
   a route of its own, which only the owner can create.
2. **The reviewer's close waits for the deploy.** Rejected: P2-N063
   exists so that no verification waits on a deployment, and a close
   that waited could not act on what it saw.
3. **The service looks, the next time it is called.** No timer, no new
   credential, no new permission; it rides on the journal read and the
   GitHub client the fire check already has. Its cost is latency: the
   verdict lands at the next write or view load (F4).

This plan takes 3, and asks the owner whether to add 1 (ask 2). A
timer is not proposed: P2-N048's criterion 1 rules one out, and
changing that is the owner's, not this node's.

## The design

### 1. The merge watch

Every merge the service makes opens a **merge watch**: one journal
line, `event: "merge-watch"`, naming the repository, the merge commit
sha, the pull request ref, the node, the task and the time. Nothing is
added to the state file, so this project's pin of the service does not
have to move for a schema change.

A watch is open until a later line closes it: `merge-watch-passed`,
`merge-watch-failed`, `merge-watch-none` or `merge-watch-unread`. The
open watches are derived from the journal alone, which the fire check
already reads in full.

The watch is not limited to repositories that deploy: nothing in the
code then names a repository (D067), the owner maintains no list, and
the same mechanism catches a red default branch in the coordinating
repository, the fault the view's header was added for. Ask 1 offers
the narrow form.

### 2. When it is checked

In the two places `runFireCheck` already runs: after every write a
tool call commits, and on a view page load. For each open watch the
service reads `GET /repos/{owner}/{repo}/commits/{sha}/check-runs`
through the App and closes the watch when the answer settles it:

- all completed, none failed → `merge-watch-passed`, silent;
- a completed check failed → `merge-watch-failed`, and the report
  below;
- no check run at all, past the bound → `merge-watch-none`, silent:
  that repository runs no check on a push;
- still running at the bound → `merge-watch-unread`, with a report
  saying what was read.

No GitHub call is made when no watch is open. A failure to read GitHub
closes nothing and fails nothing: the watch stays open for the next
round.

### 3. What the owner sees

One open decision on the node that merge completed, naming the
repository, the commit, each failing check and its run URL, with three
options and a default. The view already lists open decisions and the
node's page shows them, so the first child reaches the owner through a
channel that exists.

The node stays `done`. Nothing reopens it and no hold is set on it:
the work merged, and a failed deploy is a fault of the deploy path —
on 2026-11-27 it was the smoke test, not the node's change. The open
decision and the view's line are what stop the node reading as
cleanly finished.

## What this node does not cover

- Rerunning a failed deploy, or judging why it failed. The decision
  names the run; the owner reruns it. A service that reruns workflows
  is a node of its own.
- The latency F4 names, unless ask 2 is answered with option B.
- A merge the service did not make: the owner's own merges are
  watched by the owner.

## Repository access

P2-N080 claims no repository: its plan and specification are written
in majodali/project-orchestrator, where plans live, and F1 shows it
cannot take one under its own task. The children carry it, set in the
`node_add` call that creates each (RU-016, whose approved scope
permanently includes the service repository):

- C1 and C2: `majodali/project-orchestrator-service`.
- C3: none, so the project's coordinating repository.

All three start automatically: D204 (standing) holds that writing to
the service repository is no longer a reason to wait, and nothing here
needs a credential, a grant or spending. The bullet in
`.claude/agents/planner.md` that sets `start: approve` on a child
writing to another repository predates D204 and contradicts it; that
page is not this task's to write.

## Leaf or interior

Interior, three children, cut by feature, the first end to end.

- **C1, the merge watch and the report** (service). The whole of §1,
  §2 and the decision of §3: a failed deploy reaches the owner through
  the view's existing decision list.
- **C2, the failed merge in the view** (service). The header line and
  the mark on the node's own page. `after`: C1.
- **C3, the process rule** (coordinating repository). What
  `docs/process/how-we-work.md` says happens when a post-merge check
  fails after the service's merge. `after`: C1; independent of C2
  (RU-018).

## Verification criteria

1. `ensureMerged` answers each merge's commit sha, and every caller
   that merges passes it on.
2. Each merge the service makes appends one `merge-watch` journal
   line, naming the repository, the merge commit sha, the pull request
   ref, the node, the task and the time, written by the tool call that
   merged.
3. The open watches are derived from the journal alone. No field is
   added to `orchestration/state.json`, and this project's pin of the
   service does not move for this node.
4. The check runs in the two places `runFireCheck` runs, and nowhere
   else: after a committing write, and on a view page load. No timer
   and no poll is added (P2-N048, criterion 1).
5. A watch's commit is read by
   `GET /repos/{owner}/{repo}/commits/{sha}/check-runs` through the
   App, needing no permission beyond the `Checks: Read-only` the
   view's header uses. The pull request states that, with F2's
   reading of D130 and D152.
6. No GitHub call is made for the watch when no watch is open. A test
   shows it.
7. All checks completed and none failed closes the watch
   `merge-watch-passed` and reports nothing.
8. A completed, failed check closes the watch `merge-watch-failed` and
   opens one decision on the node that merge completed, naming the
   repository, the commit, each failing check's name, its run URL from
   the check's `details_url`, and whether that commit is still the
   default branch's head.
9. That decision carries three options — rerun the failed run, add a
   node for the fix, accept that the commit is not live — and defaults
   to rerunning the run, with a node for the fix if it fails again.
10. At most one decision per watch: a later round of the same watch
    opens none.
11. At a stated bound, a watch still running closes
    `merge-watch-unread` with a decision naming what was read, and one
    with no check run at all closes `merge-watch-none` with none.
12. The watches one check considers are bounded and the bound stated;
    beyond it the oldest close `merge-watch-unread` with one decision
    naming the count (P2-N081).
13. A failure to read GitHub never fails the tool call that triggered
    the check, closes no watch, and opens no decision. A test shows it.
14. The view's landing page names each `merge-watch-failed` whose
    decision is open — repository, commit, failing check — beside the
    commit-check line it already shows, and the node's own page says
    the same on the node that merge completed.
15. The node a failed watch names stays `done`: nothing reopens it and
    no hold is set on it.
16. No code in `src/` names a repository or a project for this (D067):
    every repository-shaped value comes from the merge the service
    made.
17. Tests cover a watch that passes, one that fails and opens exactly
    one decision, a second round of it that opens none, one with no
    check run, one still running at the bound, an unreadable GitHub,
    and a view page showing a failed watch. An existing test is added
    to and not otherwise changed; any other change is an ask.
18. `docs/process/how-we-work.md` says what happens when a post-merge
    check fails after the service's merge and what the owner's options
    are. `docs/process/task-loop.md` is at its 300-line bound, so
    nothing is added there unless a line is removed.
19. Build, tests, lint and format pass on each pull request, and no
    pull request changes one of the five files the service owns.

## Asks for the owner

1. **What is watched.** The outcome above widens the node's own
   sentence from "a repository whose merge deploys" to any failing
   post-merge check in any repository the service merged to. Options:
   A, ratify it — no configuration, no code naming a repository, and
   it catches a red default branch here too; B, narrow it to a new
   `DEPLOY_WATCH` variable the owner maintains. Default: A.
2. **How fast.** Options: A, the design above — the verdict lands at
   the next write or view load, usually minutes, and nothing at all
   while the service is never called; B, also have `deploy.yml` call
   the service when it finishes, which reports within seconds and
   costs a second bearer token, a route and an owner action. Default:
   A, with B as a node of its own if A proves too slow in use.
3. **The two terms.** Ratify or strike *merge watch* and *post-merge
   check*, added as proposed rows to `docs/vocabulary.md`. Default:
   ratify both.

## Terms introduced

- **merge watch**: the journal record that the service merged to a
  commit whose own checks it has not yet seen finish.
- **post-merge check**: a check run on the commit a merge produced, as
  distinct from the checks of the pull request that was merged.

## References

The node's note, for the owner's instruction and the 2026-11-27
record. P2-N063 (`docs/plans/p2-n063-verify-before-deploy.md`), whose
previews verify before the merge where this node watches after it;
P2-N048 (the fire check), P2-N074 (the preview dispatch), P2-N081
(bounded answers), P2-N065 and P2-N071 (the repository field). D067,
D137, D148, D152, D204, RU-016, RU-018.
