# The view's account of a workflow run held for the owner's approval — specification

Specification of P5-N096, by task T944 (specify step), 2026-12-07.
Reader: the implementer of the children below, and the reviewer of
their verification. It assumes
[the plan of P5-N096](../plans/p5-n096-deployment-wait.md) and does
not repeat it.

The plan settled two things and this specification keeps both: the
service learns of a held run by reading GitHub with the permissions
the App holds today, no webhook and no new permission; and a
**deployment wait** is not a node state, so no class, mark or count
changes. What the plan left at design depth, and one premise it rested
on that does not hold, are settled here.

## The premise that does not hold

The plan's design 2 says the read "rides on the page load
`runFireCheck` already runs on", citing P2-N048, criterion 1. Read in
the deployed service at commit `7fdb16a`, that is not so:

- `runFireCheck` and `runMergeWatchCheck` have exactly two call sites
  in the whole of `src/` — `src/stateTools.ts` (after a tool call's
  write commits) and `src/view/routes.ts`'s `checkFire`.
- `checkFire` is awaited at four places, every one a `POST`:
  `decision/:id/close`, `node/:id/action`, `node/:id/attention` and
  `node/:id/reverted`. No `GET` in the view calls it.

So the after-commit checks ride on **writes**, the view's own POSTs
among them, not on a page load. There was no page-load check to ride
on, and this node adds the first one.

The plan's conclusion survives the correction: mechanism 2 still needs
no owner action, no new App permission and no new credential, which is
what it was chosen for against the `deployment_review` webhook. Only
the cost sentence changes — the read is a new page-load path, not a
free ride — and the plan's reason for not asking about the webhook
(taking it later costs no rework) is untouched. This specification
therefore opens no ask of its own.

## Where the read hangs

On the plan page's own `GET` handler in `src/view/routes.ts` — the
tree-page route that already awaits `failedWatchesOf` for the same
page — and nowhere else. One consequence is new in kind and is
accepted deliberately: a `GET` may now append a journal line. Two
page loads racing write the same line twice, which costs one extra
commit and shows once, because the derivation deduplicates by key the
way `openMergeWatches` does.

### The read rule

For each repository `loadProjectList` answers (`src/projects.ts`), and
at most once per repository every two minutes:

1. `GET /repos/{owner}/{repo}/actions/runs?status=waiting&per_page=100`,
   sent with `If-None-Match` when this process holds an ETag for that
   URL, so a 304 answers the cached body and costs no allowance — the
   pattern `RegisterFetcher.conditionalGet` already uses (P2-N179,
   criterion 2).
2. For each run the list answers that no open `deployment-wait` line
   already covers, and for at most ten runs per repository per read,
   newest first:
   `GET /repos/{owner}/{repo}/actions/runs/{run_id}/pending_deployments`.
   The run is a deployment wait only where some entry's `reviewers` is
   non-empty.

The two-minute clock is a module-level map of repository to the
milliseconds of the last attempted read, in the same process, as the
per-repository clients in `src/planRegister/defaultFetcher.ts` are
module-level. **Not the journal**, which the plan named: no line is
written for a read that finds nothing, so a journal-derived clock
would be blind in exactly the ordinary case. A cold start loses the
clock and costs at most one extra conditional read per container.

The throttle is what keeps the view's poll (P5-N002) from making this
a per-poll call. Steady state with one standing wait is one list read
per two minutes per repository, usually a free 304, and no run
confirmation at all; the confirmation is sent only for a run id the
journal does not already carry.

The read is skipped, with `recordSkippedCheck` and no GitHub call,
while `isGithubAllowanceLow()` is true — the rule the fire check and
the merge watch already follow, "the view's background reads are
skipped first" (P2-N179, criterion 3). The skip reaches the journal on
a later write through `flushPendingCheckSkips`.

## The journal lines

Two lines, in the form `src/fire/ledger.ts` gives its others: every
field guarded, a malformed line skipped rather than thrown on, and
both added to `ParsedJournal`. Nothing is written to
`orchestration/state.json`, so this project's pin of the service need
not move for a schema change.

- `deployment-wait` — `ts`, `repository`, `runId` (a string, as `pr`
  is), `workflow`, `environment`, `sha`, `url`. One line per
  repository, run and environment with a required reviewer, written
  the first time that triple is read as held and not repeated.
- `deployment-wait-cleared` — `ts`, `repository`, `runId`, `status`,
  `conclusion`. One line on the first read that no longer finds the
  run held, closing every open line of that run.

`status` and `conclusion` come from one `GET .../actions/runs/{run_id}`,
because a run that has left the `status=waiting` list is not in the
answer that revealed it. When that read fails, both are null and the
wait still clears: a wait must never stand forever on a failed read.

The time between a wait's two lines is the owner's attention on a
deployment approval. What a run measures (P6-N011) may pick it up;
this node only records it.

## Where the code goes

| Where | What |
|---|---|
| `src/fire/ledger.ts` | The two line types, their writers and their parse branches |
| `src/fire/deploymentWait.ts` | Pure: given the list read, the confirmations and the open lines, which lines to write — mirroring `src/fire/mergeWatch.ts` |
| `src/view/deploymentWaits.ts` | Pure: the open waits from the journal alone, and the subset for one node — mirroring `src/view/mergeWatchFailures.ts` |
| `src/view/parts.ts` | `deploymentWaitsSection`, beside `failedWatchesSection` |
| `src/view/treePage.ts` | The section in both page bodies, fed a new parameter defaulting to none |
| `src/view/nodePanel.ts` | A fourth group in `renderOwnerQueue`, which gains the journal text the panel's other branches already receive; the line on a matched node's panel |
| `src/view/nodePage.ts` | The node's own waits, as it already shows its failed watches |
| `src/view/routes.ts` | The read on the tree-page `GET`, and the waits passed to the render |

## The node a wait belongs to

A wait's head commit is matched against **every** `merge-watch` line,
open or closed — `parseJournal`'s `mergeWatchOpens`, not
`openMergeWatches`. A merge watch closes at the 60-minute verdict
bound at the latest; a deployment approval may take days, so a wait
routinely outlives the watch that would name its node.

Where a line's `sha` equals the wait's, the row names and links that
node. Where none does — a `workflow_dispatch` run, or a merge the
owner made by hand — the row names the workflow and no node, and the
queue entry is a plain row rather than the node link every row in
`renderOwnerQueue` is today.

## Verification criteria

The list in force for the execute step. It supersedes the plan's,
which it keeps except where the two findings above correct it:
criterion 1 (the trigger and the throttle's source) and criterion 14
(what the section says about a failed read).

1. The read hangs on the plan page's own `GET` handler and nowhere
   else, and the pull request records that at the commit it starts
   from the service's only `runFireCheck` and `runMergeWatchCheck`
   call sites are `src/stateTools.ts` and the view's four POST
   handlers, so no page-load check existed to ride on.
2. At most one list read per repository every two minutes, from a
   module-level clock in the same process and not from the journal; no
   timer and no scheduled task is added (P2-N048, criterion 1). The
   list read carries `If-None-Match` when the process holds an ETag,
   so a 304 costs no allowance (P2-N179, criterion 2). The pull
   request states the cold-start cost: at most one extra read per
   container.
3. The repositories read are exactly those `loadProjectList` answers:
   no repository is named in the new code, and none is added for the
   owner to maintain (D067).
4. The read is skipped, with `recordSkippedCheck` and no GitHub call,
   while `isGithubAllowanceLow()` is true (P2-N179, criterion 3), and
   the skip reaches the journal through `flushPendingCheckSkips`.
5. A run counts as a deployment wait only where `pending_deployments`
   answers an entry whose `reviewers` is non-empty; a run held only by
   a wait timer or a branch policy does not, and the pull request
   records what each case read. The confirmation is sent only for a
   run no open `deployment-wait` line covers, and for at most ten runs
   per repository per read, newest first.
6. The pull request records what the App's own installation token
   answered for both endpoints, and what `commits/{sha}/check-runs`
   answered for a held run (the plan's F4), whichever way each falls
   (RU-019). No new App permission is requested.
7. The journal lines are `deployment-wait` and
   `deployment-wait-cleared` with the fields named above, parsed in
   `src/fire/ledger.ts` in the form its other lines take, with every
   field guarded and a malformed line skipped. `deployment-wait` is
   written once per repository, run and environment and is not
   repeated by a later read.
8. A clearing line's `status` and `conclusion` come from one read of
   the run; when that read fails both are null and the wait clears
   anyway.
9. `orchestration/state.json` is not written at all: `src/model/check.ts`
   is not edited, the six-status vocabulary (D438) gains no member, no
   node's class or mark changes, and band 1's "needs you" chip still
   counts nodes only.
10. The open waits are derived from the journal alone by a pure
    module: an open wait is a `deployment-wait` line whose repository
    and run id no later `deployment-wait-cleared` closes, deduplicated
    by that pair as `openMergeWatches` deduplicates, so a line written
    twice by two concurrent page loads shows once.
11. A failed GitHub read and a failed journal append each write no
    line, clear no wait and fail no page.
12. The plan page carries a section *Deployments waiting for your
    approval* beside *Failed post-merge checks*, naming per wait the
    repository, the workflow, the environment, the head commit, how
    long it has waited, and a link to the run's `html_url` that opens
    in a new tab with `rel="noopener"` (P5-N089, criterion 1). The
    section is absent when there is no open wait, as the failed-checks
    section is.
13. When this page's own read failed or was skipped, the section
    renders with a line saying the runs could not be read, above
    whatever open waits the journal carries, and names the commit the
    journal was read at — not a time of the last successful read,
    which journal-only state cannot answer.
14. The owner's queue carries a fourth group, *Deployments waiting for
    your approval*, with its own `data-queue-count`, beside the open
    decisions, the starts waiting on approval and the held nodes,
    rendering `None.` and 0 when there is none.
15. Where some `merge-watch` line's `sha` equals the wait's head
    commit, open or closed, the row and the queue entry name and link
    that node, and the node's panel and page carry the line while the
    wait stands. Where none matches, the row names the workflow and no
    node and the queue entry is a plain row. Both cases are shown in
    the pull request.
16. No button, route or operation approves a pending deployment, and
    the pull request says why (the plan's §4, D509, P2-N223
    criterion 9).
17. A browser check covers criteria 12, 14 and 15 against a stubbed
    GitHub answer, as the check at
    `src/view/preview/operationAnswerCheck.ts` covers the
    failed-checks section.
18. Recorded against one real wait if one occurs while the task is
    open: an `ops-apply.yml` run held at `operations`, with the
    section and the queue row as they rendered, the time between the
    two journal lines, and the row gone after the approval. If none
    occurs, the pull request says so and records the stubbed render
    and the live answers of both endpoints instead (RU-019).
19. The row for the term **deployment wait** is added to
    `docs/vocabulary.md` in this repository, in the form its other
    rows take, once D591 ratifies it.
20. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each named in
    the pull request. Tests, typecheck, lint and format pass.

## The children

The node offers `break down`: criteria 1 to 18 and 20 are one pull
request in majodali/project-orchestrator-service, and criterion 19 is
one row in this repository, so the work spans two repositories and a
child writes to one.

| Proposed title | Repository | Carries | `after` |
|---|---|---|---|
| A held deployment read, recorded and shown in the view | majodali/project-orchestrator-service | 1–18, 20 | none |
| The deployment wait's row in the vocabulary | majodali/project-orchestrator | 19 | child A |

Neither child depends on P2-N233. The first applied change is what
produces a real held run and is in flight; criterion 18 is a
measurement and is met by its record either way (RU-019).

## The fence

Neither this node nor its children carries one. Only an `execute`
close is checked against a fence
([the state model](../process/state-model.md#fences)), and this node
offers `break down`, so its own fence would never be read.
`fenceRequired` is absent from `orchestration/orchestrator.json`, so
a `specify` close without one is accepted. Every fence in the registry
resolves to this repository's own paths — `docs/`, `.claude/`,
`plugin/`, `test/` and the manifests — so fencing child A would need a
root fence over the service's `src/`, which is a widening and
therefore the owner's. Child B could take a derived fence under
`orchestrator-repo` at its own specify step.

## Terms introduced

No terms beyond the plan's **deployment wait**, which D591 is open on.

## References

- [The plan of P5-N096](../plans/p5-n096-deployment-wait.md) — the
  design this specifies, and findings F1 to F4
- [The plan of P2-N080](../plans/p2-n080-deploy-report.md) and
  [its specification](p2-n080-deploy-report.md) — the merge watch,
  mirrored throughout
- [The state model](../process/state-model.md) — fences, and what a
  `specify` close delivers
- D591 (ratify "deployment wait"), D592 (no node mark or count), both
  parked on this node; D067 (no repository named in code); D204 (which
  starts wait for the owner); D438 (the six statuses); D509 and
  P2-N223 criterion 9 (the service never approves its own apply);
  RU-019 (a measurement is met by its record)
