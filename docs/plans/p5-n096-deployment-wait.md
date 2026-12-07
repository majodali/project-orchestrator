# The view's account of a workflow run held for the owner's approval (P5-N096)

Plan of P5-N096, by task T939 (plan step), 2026-12-06. The node was
added at the owner's instruction the same day. The owner's words, on
the node's note:

> We should probably add a state to the view to say an approval is
> pending, and a link to the PR review.

The case the note records: `ops-apply.yml`'s `apply` job is bound to
the GitHub environment `operations` with the owner as required
reviewer (P2-N223, criterion 3, owner action O11). GitHub holds the
run until the owner approves it on the run's own page, under *Review
deployments*. It is not a pull request review, and nothing in the view
says so today.

## What this step settles

The note gives this step two questions and this plan answers both.

1. **How the service learns a run is held.** By a read of GitHub's
   Actions API on a view page load, with the permissions the App holds
   today. Not by the webhook route (P2-N136), and no new App
   permission, so D204 opens no owner ask.
2. **Whether the wait counts under needs you.** It is not a node
   state: no node class, mark or count changes. It is a section on the
   plan page beside *Failed post-merge checks*, a row in the owner's
   queue, and a line on the node of the commit it belongs to. Whether
   it should also mark the node's tree row is the one ask below.

## What exists today, read and not assumed

Read with this session's own GitHub token against
majodali/project-orchestrator, 2026-12-06, and recorded so the reads
can be taken again:

- **`GET /repos/{owner}/{repo}/actions/runs?status=waiting` is
  accepted** and answers a filtered list; here it answered
  `{"total_count":0,"workflow_runs":[]}`.
- **A run object carries what a row needs**: `id`, `name` (the
  workflow), `status`, `conclusion`, `event`, `head_sha` and
  `html_url` — observed on run 47714296230, whose `html_url` is
  `https://github.com/majodali/project-orchestrator/actions/runs/47714296230`,
  the page where *Review deployments* appears. GitHub offers no
  separate approval page, so that URL is the link the owner's words
  ask for.
- **`?head_sha=<sha>` filters the same list**, and
  `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments`
  answers `200` with `[]` for a run holding none — not `404`.
- **A job is a check run.** `commits/{sha}/check-runs` answered one
  entry named `Tests, state check`, the job inside the `Checks`
  workflow, not the workflow's own name.

Read in this repository's own records rather than in the service's
source, which this task did not open:

- **The fire check is where work rides.** `runFireCheck`
  (`src/fire/run.ts`) runs after every write a tool call commits and
  on a view page load, "never on a timer or a poll" (P2-N048,
  criterion 1); it reads the journal in full and swallows its own
  failures ([the plan of P2-N080](p2-n080-deploy-report.md), §1).
- **The App's permissions.** `Actions: Read and write` and `Checks:
  Read-only` are held ([the plan of
  P2-N080](p2-n080-deploy-report.md), F2;
  [P2-N223](p2-n223-aws-operations.md), What exists today). Reading
  the two endpoints above needs `Actions: Read`.
- **The webhook route exists.** `POST /github/webhook`, signed with
  the App's webhook secret, subscribed to `push` on the default
  branch (P2-N136, done).
- **The view already links out and already shows operations.** Every
  GitHub link in a node's details opens in a new tab with
  `rel="noopener"` (P5-N089, criterion 1); the plan page carries the
  section *Failed post-merge checks* with an operation's button and
  its answer beside it (P2-N080, criterion 14; P5-N087).

## Four findings the specify step need not re-derive

- **F1. The merge watch cannot carry this.** A watch opens on "every
  merge the service makes" ([P2-N080](p2-n080-deploy-report.md), §1).
  A pull request touching `ops/**` is merged by the *owner*, by hand,
  under `owner-approves` and CODEOWNERS (P2-N223, criterion 9), and
  `ops-apply.yml` also runs on `workflow_dispatch` (criterion 3).
  Both of the paths that produce a held run can therefore leave no
  merge watch open, so the mechanism must not depend on one.
- **F2. The node is already `done` when the run is held.** The merge
  that triggers the run is the one that finishes the node, by the
  service's merge or by the owner's hand merge that
  `merge_rule_check` later notices. A `done` node cannot be `gated`,
  so "needs you" in the sense of `NodeClass` (D438) is not available
  and nothing should reopen the node — the same shape P2-N080 chose
  for a failed post-merge check ([how we
  work](../process/how-we-work.md), A failed check after a merge).
- **F3. `status: waiting` alone does not mean the owner is wanted.**
  GitHub holds a run as `waiting` for a wait timer or a branch policy
  as well as for a required reviewer. `pending_deployments` is what
  separates them: it names the environment and its `reviewers`. So
  the list read finds candidates and the per-run read confirms them.
- **F4. A check run says only that the job has not finished.** A
  reviewer-held job appears among `commits/{sha}/check-runs` as a
  check run that has not completed, which the merge watch reads as
  *still running* and closes `merge-watch-unread` past its bound
  ([P2-N080](p2-n080-deploy-report.md), §2). What that read answers
  for a held run is not known here and is recorded by the execute
  step (criterion 3), whichever way it falls (RU-019).

## How much machinery this deserves

The fault costs the owner a run that sits un-applied until they
happen to open GitHub; today exactly one workflow in one repository
can produce it. Three mechanisms were weighed.

1. **The `deployment_review` webhook.** The route exists (P2-N136),
   so the work is an event branch and the owner subscribing the App to
   the event in its settings. It is the only mechanism that knows
   within a second, and it is the only one that needs an owner action.
   A missed delivery, though, leaves nothing to re-derive the state
   from, so it wants a read beside it anyway.
2. **A read on each view page load.** No owner action, no new
   permission, no new credential, no timer: it rides on the page load
   `runFireCheck` already runs on, which is also when the answer is
   wanted — nobody needs the row while nobody is looking.
3. **A read after every write as well.** Rejected: no session acts on
   a held deployment, so the writes buy nothing and spend the
   installation token's 5,000 requests an hour
   ([P2-N025](p2-n025-service-state-store.md)).

This plan takes 2. It does not ask about 1, because taking it later
costs no rework: the journal lines, the derivation and the render are
the same whichever trigger fills them, and only the trigger differs.
If the owner wants the state within a second, that is a node of its
own and this one does not block it.

## The design

### 1. The read

On a view page load, for each repository the deployment serves — no
list of repositories in the code and none for the owner to maintain
(D067, the rule P2-N080 followed) — and at most once per repository
every two minutes, taking the last read's time from the journal:

- `GET /repos/{owner}/{repo}/actions/runs?status=waiting`, one call;
- for each run it answers,
  `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments`,
  and the run is a **deployment wait** only where that answer names at
  least one required reviewer for an environment.

The throttle matters because the view polls (P5-N002): without it the
read would ride every poll. Where the last read's time is taken from
is corrected by
[the specification](../specs/p5-n096-deployment-wait.md): the journal
carries no line for a read that finds nothing, so the clock is held in
the process, not derived from the journal. The specification also
records that no page-load check existed to ride on — the after-commit
checks run after writes only — and why that leaves this design's
choice of mechanism standing. At most 30 calls an hour per repository
while a page is open, and none while no page is.

A read that fails changes nothing and fails nothing, P2-N080's rule:
no line is written, no wait is cleared, and the section says the runs
could not be read and when the last read succeeded.

### 2. What is written

Nothing in `orchestration/state.json`: two journal lines, as the merge
watch does, so this project's pin of the service need not move for a
schema change.

- `deployment-wait`, the first time a run is read as held: the
  repository, the run id, the workflow name, the environment, the head
  sha, the run's `html_url` and the time. Not repeated on later reads.
- `deployment-wait-cleared`, the first read that no longer finds it
  held: the run id and how it ended, from the run's `status` and
  `conclusion`.

The time between the two is the owner's attention on a deployment
approval. What a run measures (P6-N011) may pick it up; this node only
records it.

### 3. Where it shows

- **The plan page**, a section *Deployments waiting for your
  approval*, beside *Failed post-merge checks*: one row per wait with
  the repository, the workflow, the environment, the head commit, how
  long it has waited, and the link to the run's page in a new tab.
- **The owner's queue**, the node panel with nothing selected, beside
  the open decisions, the starts waiting on approval and the held
  nodes.
- **The node**, where a `merge-watch` line's sha matches the head
  commit: the row names and links that node, and the node's panel
  carries the same line while the wait stands. Where no line matches —
  a `workflow_dispatch` run, or a merge the owner made by hand — the
  row names the workflow and no node.

### 4. What it never does

The view links out; it does not approve. The required reviewer is the
owner, and an approval sent with the App's installation token would
make the service the approver of its own operations apply — the
separation P2-N223's criterion 9 and D509 keep. No button, route or
operation (P2-N223, criterion 10) approves a pending deployment.

## Verification criteria

Superseded by the three per-child lists in
[the specification](../specs/p5-n096-deployment-wait.md), which keep
these except for three corrections it records: criterion 1's source for
the last read's time; criterion 9's naming of when the last read
succeeded, which journal-only state cannot answer; and criterion 7,
which D592's answer overturns in part — the node of a wait's head
commit does carry the needs-you mark and does count in the chip,
reusing the mark the view already has. The list below is the plan's own
record.

1. On a view page load, and nowhere else, the service reads
   `actions/runs?status=waiting` for each repository the deployment
   serves, at most once per repository every two minutes with the last
   read's time taken from the journal; no timer and no poll is added
   (P2-N048, criterion 1), and no repository is named in the code
   (D067).
2. A run counts as a deployment wait only where
   `pending_deployments` names at least one required reviewer for an
   environment; a run held only by a wait timer or a branch policy
   does not, and the pull request records what each case read.
3. The pull request records what the App's own installation token
   answered for both endpoints, and what
   `commits/{sha}/check-runs` answered for a held run (F4), whichever
   way each falls (RU-019). No new App permission is requested.
4. The plan page carries a section *Deployments waiting for your
   approval* naming, per wait, the repository, the workflow, the
   environment, the head commit, how long it has waited, and a link to
   the run's `html_url` that opens in a new tab with `rel="noopener"`
   (P5-N089, criterion 1).
5. The owner's queue, the node panel with nothing selected, lists each
   wait beside the open decisions, the starts waiting on approval and
   the held nodes.
6. Where a `merge-watch` line's sha matches the wait's head commit,
   the row names and links that node and the node's panel carries the
   line while the wait stands; where none matches, the row names the
   workflow and no node. Both cases are shown in the pull request.
7. No node's class, mark or count changes: `src/model/check.ts` is not
   edited, the six-status vocabulary (D438) gains no member, and band
   1's "needs you" chip still counts nodes only.
8. `orchestration/state.json` is not written at all, and the two
   journal lines are `deployment-wait` and `deployment-wait-cleared`
   with the fields §2 names; `deployment-wait` is written once per run
   and is not repeated by a later read.
9. A failed GitHub read writes no line, clears no wait and fails no
   page: the section says the runs could not be read and names when
   the last read succeeded.
10. No button, route or operation approves a pending deployment, and
    the pull request says why (§4, D509, P2-N223 criterion 9).
11. Recorded against one real wait if one occurs while the task is
    open: an `ops-apply.yml` run held at `operations`, with the
    section and the queue row as they rendered, the time between the
    two journal lines, and the row gone after the approval. If none
    occurs, the pull request says so and records the stubbed render
    and the live answers of both endpoints instead (RU-019).
12. A browser check covers criteria 4 and 5 against a stubbed GitHub
    answer, as P5-N087's criterion 4 covers its section.
13. The vocabulary row for the term below is added to
    `docs/vocabulary.md` in this repository, in the form its other
    rows take, once the term is ratified.
14. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each named in
    the pull request. Tests, typecheck, lint and format pass.

## Terms introduced

- **deployment wait** — the period in which GitHub holds a workflow
  run at a job whose environment requires a reviewer, from the service
  first reading it to the first read that no longer finds it held.

The project's ratified **run** is the work done under one budgeted
node ([the vocabulary](../vocabulary.md), 2026-12-03), so a GitHub
workflow run needs its own words; the node's title said "run" alone
and this step delivers one that says "workflow run". The ask below
asks the owner to ratify the term or strike it.

## Not this node's work, and one note on its shape

- **Three children.** T960 broke the node down on 2026-12-07: P5-N107
  (the read and this page's section) and P5-N108 (the queue, the node
  and D592's mark) in majodali/project-orchestrator-service, and
  P5-N109, the vocabulary row, here. P5-N109 waits on neither
  (RU-018). The specification's "The children" carries the table and
  each child's criteria.
- **No dependency on P2-N233.** The first applied change (P2-N223's
  C1) is what produces a real held run, and it is in flight. This node
  does not wait for it: criterion 11 is a measurement and is met by
  its record either way (RU-019).
- **The webhook.** Carrying `deployment_review` on P2-N136's route is
  a node of its own if the owner wants the state within a second (How
  much machinery, 1).
- **The approval itself** stays on GitHub (§4).
