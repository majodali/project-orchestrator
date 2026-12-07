# The view's account of a workflow run held for the owner's approval — specification

Specification of P5-N096. Written by task T944 (specify step),
2026-12-07; the three children and two corrections added by task T960
(break down step) the same day. Reader: the implementer of one child,
and the reviewer of its verification. It assumes
[the plan of P5-N096](../plans/p5-n096-deployment-wait.md).

The plan settled two things. The first stands whole: the service learns
of a held run by reading GitHub with the permissions the App holds
today, no webhook and no new permission. The second — that a
**deployment wait** is not a node state — the owner narrowed in D592.

## The premise that does not hold

The plan's design 2 says the read "rides on the page load
`runFireCheck` already runs on", citing P2-N048, criterion 1. Read in
the deployed service at commit `7fdb16a`, that is not so.
`runFireCheck` and `runMergeWatchCheck` have exactly two call sites in
the whole of `src/` — `src/stateTools.ts`, after a tool call's write
commits, and `src/view/routes.ts`'s `checkFire`, awaited at four
places, every one a `POST`: `decision/:id/close`, `node/:id/action`,
`node/:id/attention` and `node/:id/reverted`. No `GET` in the view
calls it. The after-commit checks ride on **writes**, the view's own
POSTs among them, not on a page load, so there was no page-load check
to ride on and this node adds the first one.

The plan's conclusion survives: mechanism 2 still needs no owner
action, no new App permission and no new credential, which is what it
was chosen for against the `deployment_review` webhook. Only the cost
sentence changes. T944 raised the finding as **D601**, parked and open
on this node — keep the page-load read, hang it on the view's four POST
handlers only, or take the webhook instead, keeping it the default —
which governs child A's criterion 1 and nothing else here.

## D592's answer, recorded while T944 was open

D592 asked whether a deployment wait should also mark its node's row in
the tree and count in the view's needs-you chip, on a node already
`done` when the run is held. T944 wrote its criteria against the
decision's **default** — no mark, no count — and recorded it in its
references as "D592 (no node mark or count)". The owner answered
otherwise, at 01:10:09Z on 2026-12-07, after T944 opened at 00:58:07Z
and before it closed at 01:15:07Z, so the answer reached neither that
task's `task_open` envelope nor its criteria:

> yes: reuse the needs-you mark on the done node while a wait on its
> commit stands

So the node a wait's head commit matches carries the needs-you mark on
its tree row and counts in band 1's chip while the wait stands.
**Reuse** is the operative word: no seventh mark, D438's six statuses
closed, `src/model/check.ts` unedited and `orchestration/state.json`
unwritten — the mark and the count are derived in the view from the
journal's open waits, beside the node's class, as the matched node's
panel line is. A wait matching no `merge-watch` line marks no node.
T944's criterion 9 said "no node's class or mark changes … and band 1's
'needs you' chip still counts nodes only"; its first half stands as
child A's criterion 9 and its second is replaced by child B's
criterion 3.

The owner's words on the node's note, recorded the same day: "email is
not the best way to alert me. In the view or here in the session are
far better." The view is these children's business; reaching the owner
in the attached assistant's session is outside this node's outcome and
is the ask T960 leaves at its close.

## What this specification settles past the plan

The plan's §1 to §4 stand but for the two corrections. Four points it
left at design depth are settled here; the criteria carry the rest.

**Where the read hangs.** On the plan page's own `GET` handler in
`src/view/routes.ts` — the tree-page route that already awaits
`failedWatchesOf` for the same page — and nowhere else, unless D601 is
answered otherwise. One consequence is new in kind and is accepted
deliberately: a `GET` may now append a journal line. Two page loads
racing write the same line twice, which costs one extra commit and
shows once, because the derivation deduplicates by key the way
`openMergeWatches` does.

**The clock.** A module-level map of repository to the milliseconds of
the last attempted read, in the same process, as the per-repository
clients in `src/planRegister/defaultFetcher.ts` are module-level.
**Not the journal**, which the plan named: no line is written for a
read that finds nothing, so a journal-derived clock would be blind in
exactly the ordinary case. The throttle is what keeps the view's poll
(P5-N002) from making this a per-poll call.

**What the lines measure.** The time between a wait's two lines is the
owner's attention on a deployment approval; what a run measures
(P6-N011) may pick it up.

**The node a wait belongs to.** Its head commit is matched against
**every** `merge-watch` line, open or closed — `parseJournal`'s
`mergeWatchOpens`, not `openMergeWatches` — because a merge watch
closes at the 60-minute verdict bound at the latest while a deployment
approval may take days, so a wait routinely outlives the watch that
would name its node.

## Where the code goes

| Where | What | Child |
|---|---|---|
| `src/fire/ledger.ts` | The two line types, their writers and their parse branches | A |
| `src/fire/deploymentWait.ts` | Pure: given the list read, the confirmations and the open lines, which lines to write — mirroring `src/fire/mergeWatch.ts` | A |
| `src/view/deploymentWaits.ts` | Pure: the open waits from the journal alone, and the subset for one node — mirroring `src/view/mergeWatchFailures.ts` | A |
| `src/view/parts.ts`, `src/view/treePage.ts` | `deploymentWaitsSection`, beside `failedWatchesSection`, in both page bodies, fed a new parameter defaulting to none | A |
| `src/view/routes.ts` | The read on the tree-page `GET`, and the waits passed to the render | A |
| `src/view/nodePanel.ts`, `src/view/nodePage.ts` | A fourth group in `renderOwnerQueue`, which gains the journal text the panel's other branches already receive; the line on a matched node's panel and page, as the node already shows its failed watches | B |
| Wherever a tree row's `data-attention` mark and the ancestors' count flags are set (P5-N037) | The needs-you mark and count on a matched node, under D592; the implementer names the file in the pull request | B |

## The children

Three, entered by T960 on 2026-12-07. Child A is the thin slice that
runs end to end — the read, what it records, and the surface the owner
looks at first. Child B is the remaining surfaces and D592's mark.
Child C is one row in this repository: a child writes to one repository
(the implementer's page, One repository).

| Node | Title | Repository | `after` |
|---|---|---|---|
| P5-N107 | Deployments waiting for your approval, listed on the plan page | majodali/project-orchestrator-service | none |
| P5-N108 | A waiting deployment in your queue and marked on its node | majodali/project-orchestrator-service | P5-N107 |
| P5-N109 | The deployment wait's row in the vocabulary | majodali/project-orchestrator | none |

P5-N108 waits on P5-N107 for a real dependency: it renders from the
journal lines and the pure module P5-N107 adds. P5-N109 waits on
nothing (RU-018) — the term is ratified and defined, and both this
node's documents already use it on `main`, so a dependency on the
service work would be a false one; T944's proposed table put it after
the service child and T960 dropped that ordering. Neither service child
depends on P2-N233: the first applied change is what produces a real
held run and is in flight, and the measurement criterion is met by its
record either way (RU-019).

The three lists below supersede T944's single list of twenty and the
plan's of fourteen, keeping T944's wording but for the two corrections.

### Criteria of child A, the read and the plan page's section

1. The read hangs where D601 says and nowhere else; while D601 is open
   its default governs, the plan page's own `GET` handler in
   `src/view/routes.ts`. The pull request records that at the commit it
   starts from, the service's only `runFireCheck` and
   `runMergeWatchCheck` call sites are `src/stateTools.ts` and the
   view's four POST handlers, so no page-load check existed to ride on.
2. At most one list read per repository every two minutes, from a
   module-level clock in the same process and not from the journal; no
   timer and no scheduled task is added (P2-N048, criterion 1). The
   list read carries `If-None-Match` when the process holds an ETag, so
   a 304 costs no allowance (P2-N179, criterion 2). The pull request
   states the cold-start cost: at most one extra read per container.
3. The repositories read are exactly those `loadProjectList` answers:
   no repository is named in the new code, and none is added for the
   owner to maintain (D067).
4. The read is skipped, with `recordSkippedCheck` and no GitHub call,
   while `isGithubAllowanceLow()` is true (P2-N179, criterion 3), and
   the skip reaches the journal through `flushPendingCheckSkips`.
5. A run counts as a deployment wait only where `pending_deployments`
   answers an entry whose `reviewers` is non-empty; a run held only by
   a wait timer or a branch policy does not, and the pull request
   records what each case read. The confirmation is sent only for a run
   no open `deployment-wait` line covers, and for at most ten runs per
   repository per read, newest first.
6. The pull request records what the App's own installation token
   answered for both endpoints, and what `commits/{sha}/check-runs`
   answered for a held run (the plan's F4), whichever way each falls
   (RU-019). No new App permission is requested.
7. The journal lines are `deployment-wait` (`ts`, `repository`,
   `runId` as a string, as `pr` is, `workflow`, `environment`, `sha`,
   `url`) and `deployment-wait-cleared` (`ts`, `repository`, `runId`,
   `status`, `conclusion`), parsed in `src/fire/ledger.ts` in the form
   its other lines take, every field guarded and a malformed line
   skipped. `deployment-wait` is written once per repository, run and
   environment and is not repeated by a later read.
8. A clearing line's `status` and `conclusion` come from one
   `GET .../actions/runs/{run_id}`, a run that has left the
   `status=waiting` list not being in the answer that revealed it; when
   that read fails both are null and the wait clears anyway, so a wait
   never stands forever on a failed read.
9. `orchestration/state.json` is not written at all and
   `src/model/check.ts` is not edited: D438's six statuses gain no
   member and no node's class changes. The needs-you mark and count are
   child B's, under D592.
10. The open waits are derived from the journal alone by a pure module:
    an open wait is a `deployment-wait` line whose repository and run
    id no later `deployment-wait-cleared` closes, deduplicated by that
    pair as `openMergeWatches` deduplicates, so a line written twice by
    two concurrent page loads shows once.
11. A failed GitHub read and a failed journal append each write no
    line, clear no wait and fail no page.
12. The plan page carries a section *Deployments waiting for your
    approval* beside *Failed post-merge checks*, naming per wait the
    repository, the workflow, the environment, the head commit, how long
    it has waited, and a link to the run's `html_url` that opens in a
    new tab with `rel="noopener"` (P5-N089, criterion 1). It is absent
    when there is no open wait, as the failed-checks section is.
13. When this page's own read failed or was skipped, the section renders
    a line saying the runs could not be read, above whatever open waits
    the journal carries, and names the commit the journal was read at —
    not a time of the last successful read, which journal-only state
    cannot answer.
14. Where some `merge-watch` line's `sha` equals a wait's head commit,
    open or closed, the section's row names and links that node; where
    none matches, the row names the workflow and no node. Both cases
    are shown in the pull request.
15. No button, route or operation approves a pending deployment, and
    the pull request says why (the plan's §4, D509, P2-N223
    criterion 9).
16. A browser check covers criteria 12, 13 and 14 against a stubbed
    GitHub answer, as the check at
    `src/view/preview/operationAnswerCheck.ts` covers the
    failed-checks section.
17. Recorded against one real wait if one occurs while the task is open:
    an `ops-apply.yml` run held at `operations`, the section as it
    rendered, the time between the two journal lines, and the row gone
    after the approval. If none occurs, the pull request says so and
    records the stubbed render and both endpoints' live answers instead
    (RU-019).
18. No assertion in an existing test is removed or weakened; an
    expectation a new behaviour forces may be updated, each named in
    the pull request. Tests, typecheck, lint and format pass.

### Criteria of child B, the queue, the node and the mark

1. The owner's queue — the node panel with nothing selected — carries a
   fourth group, *Deployments waiting for your approval*, with its own
   `data-queue-count`, beside the open decisions, the starts waiting on
   approval and the held nodes, rendering `None.` and 0 when there is
   none.
2. Where some `merge-watch` line's `sha` equals a wait's head commit,
   open or closed, the queue entry names and links that node and the
   node's own panel and page carry the line while the wait stands, as
   the node already shows its failed watches; where none matches, the
   queue entry is a plain row rather than a node link. Both cases are
   shown in the pull request.
3. While a wait on its commit stands, the matched node's tree row
   carries the needs-you mark the view already has and the node counts
   in band 1's needs-you chip, the ancestors' count flags moving with
   it (P5-N037). By reuse, not addition: D438's six statuses gain no
   member, `src/model/check.ts` is not edited and
   `orchestration/state.json` is not written (D592). A wait matching no
   `merge-watch` line marks no node.
4. The pull request names the file where the tree row's
   `data-attention` mark and the ancestors' count flags are set, and
   shows the mark present while a wait stands and gone once it clears.
5. A browser check covers criteria 1, 2 and 3 against a stubbed GitHub
   answer, as the check at
   `src/view/preview/operationAnswerCheck.ts` covers the failed-checks
   section.
6. No assertion in an existing test is removed or weakened; an
   expectation a new behaviour forces may be updated, each named in the
   pull request. Tests, typecheck, lint and format pass.

### Criteria of child C, the vocabulary row

1. `docs/vocabulary.md` carries a row for **deployment wait**, in the
   form the file's other rows take, with the meaning D591 ratified as
   written on 2026-12-07: the period in which GitHub holds a workflow
   run at a job whose environment requires a reviewer, from the service
   first reading it to the first read that no longer finds it held.
2. Nothing else in that file changes and no other file is touched.
   `npm run check`, `npm test`, `npm run lint` and `npm run format`
   pass.

## The fences

- **P5-N107 and P5-N108**: none. Their work is `src/` and `test/` of
  the service repository, which no fence in the registry admits, every
  fence resolving to this repository's own paths; fencing them would
  need a root fence over the service's `src/`, a widening and so the
  owner's (the planner's page, Fences). `fenceRequired` is absent from
  `orchestration/orchestrator.json`, so a close without one is
  accepted. P5-N104, entered the same day, records the same condition.
- **P5-N109**: `p6-n005-pages`, the existing derived fence over `docs/`
  and `.claude/`, which admits `docs/vocabulary.md` and nothing outside
  this repository's pages. A fence selecting `docs/vocabulary.md` alone
  would be narrower and is legal under `orchestrator-repo`; T960 did
  not add one because `fence_add` is not in the planner role's tool
  list (`.claude/agents/planner.md`).
- **P5-N096 itself**: none. Only an `execute` close is checked against a
  fence ([the state model](../process/state-model.md#fences)).

## Terms introduced

None past the plan's **deployment wait**, which D591 ratified as written
on 2026-12-07 and which P5-N109 enters in the vocabulary.

## References

- [The plan of P5-N096](../plans/p5-n096-deployment-wait.md) — the
  design this specifies, and findings F1 to F4
- [The plan of P2-N080](../plans/p2-n080-deploy-report.md) and
  [its specification](p2-n080-deploy-report.md) — the merge watch,
  mirrored throughout
- Every decision and ruling is cited where it bears: D591, D592 and
  D601 on this node; D067, D204, D438, D509, P2-N179, P2-N223
  criterion 9, RU-018 and RU-019.
