# Specification of a rework in its own pull request (P2-N254)

Reader: the session that executes either child of P2-N254, and the
reviewer of its check node. Written by the specify step T977,
2026-12-07, from [the plan](../plans/p2-n254-rework-pull-request.md),
the node's note, D602 (the term *superseded pull request*, ratified)
and D603 (the service's merge-set tests may change under this node,
each named in the pull request).

The plan settled the way: a rework opens a pull request of its own,
branched from the head of the one under review, and the service
closes the superseded one and merges only the newest. This document
settles where the supersession is recorded, what the rework answer
carries, which call sites read the merge set, and which sentences on
which pages change. Its criteria are the ones a reviewer checks; they
refine the plan's fourteen and do not add work the plan did not name.

## What already stands in the service

Read at `majodali/project-orchestrator-service` commit `d6f4503`, the
deployed commit. P2-N146 built part of this already, and a reviewer
should not mistake it for the whole:

- `supersededPullRequestsOf` (`src/model/loop.ts`) **derives**
  supersession from close order: among a node's closed execute tasks,
  per repository, each pull request but the last maps to the one that
  follows it. Nothing is recorded in the state file.
- `ensureMerged` (`src/planRegister/pullRequests.ts`) takes that map
  as `superseded` and, when a pull request named there turns out
  **closed and unmerged**, leaves it out rather than refusing the
  merge, reporting it in `leftOut`.
- Nothing closes a superseded pull request. Nothing keeps one that is
  still **open** out of the merge set: `pullRequestsOf` answers every
  closed task's pull request, and the merge tries each one.
- `merge_rule_check` (`src/stateTools.ts`) reads `pullRequestsOf` and
  requires every entry merged, so a superseded pull request closed by
  hand holds the node for the merge rule with no way out.
- The `rework` answer (`src/stateTools.ts`) carries
  `pullRequests: pullRequestsOf(state, node.id)` — refs only, no head
  commit — and a note telling the session to fix the work "on the
  same pull request", which is the rule this node retires.

So the work is: record the supersession instead of deriving it, keep a
superseded pull request out of the merge set whether it is open or
closed, close it on GitHub, free `merge_rule_check`, give the rework
answer the head commit, and change the pages.

## The record: a task's `supersededBy`

The state file records supersession on the task whose pull request was
replaced, not on the node and not by derivation.

- `supersededBy`, a new optional field of a task record
  (`src/model/schema.ts`, `taskSchema`, beside `ref` and `pr`): the
  `owner/repo#number` of the pull request that replaced this task's
  own, matching the same `PULL_REQUEST` pattern `pr` matches. Absent
  reads as "not superseded"; no state file is migrated.
- Written only by `task_close` on an `execute` step, by the rule
  below. Never written by a session's own call, never cleared, and
  never written on a task whose `pr` is null.
- `supersededPullRequestsOf` is rewritten to read this field — for
  each closed execute task of the node carrying `supersededBy`, its
  `pr` mapped to that value — in place of the close-order derivation.
  Its signature and its callers stay as they are.

A recorded field, not a derivation, because the derivation cannot tell
a replaced pull request from a second one a node legitimately carries
in the same repository, and because the owner reading the plan should
see which pull request the service decided to abandon.

## When the service supersedes

At a `task_close` on an `execute` step that records a pull request N
on node X in repository R:

1. The candidate is the most recently closed execute task of X whose
   status is `closed`, whose `pr` is in R, differs from N, and carries
   no `supersededBy` yet.
2. When there is one, the service reads its pull request through the
   App. If it is merged, nothing happens: merged work is never
   superseded.
3. Otherwise the service sets that task's `supersededBy` to N **in the
   close's own commit**, so the state file is right even if GitHub
   cannot be reached next.
4. Then, when that pull request is still open, the service posts one
   comment on it naming N and node X, and closes it unmerged. The
   comment is posted first, so the closed pull request shows why.
5. A GitHub refusal at step 4 does not fail the close. The record from
   step 3 stands, the close's answer names the pull request and what
   was refused, and the journal line carries it. The owner may close
   the pull request by hand; nothing waits on it, because step 3
   already took it out of the merge set.

The `PullRequests` client gains the two calls this needs — one comment
and one close — beside `get`, `merge`, `create`, `rulesForBranch`,
`changedFiles` and `defaultBranch`. Both are the App's existing
`Pull requests: Read and write` permission; the close's criterion is
met by the record of a round, not by an assertion here.

## The merge set

`pullRequestsOf` keeps its meaning — every closed task's pull request
— because the view, `pendingDocs` and the task pages all read it. A
second helper answers the **merge set**: `pullRequestsOf` less every
key of `supersededPullRequestsOf`. Every place that merges, or waits
for a merge, reads the merge set:

- the verification's `closed` close, and the merge it performs;
- `merge_rule_check`, whose "every one of them answers merged" then
  ignores a superseded pull request, merged or not;
- the owner's accept in the view, and `node_update` to `done`;
- `pendingDocs`, which may keep reading `pullRequestsOf`: a document
  moved on a superseded pull request is carried by the rework's, which
  holds its commits.

`ensureMerged` keeps its `superseded` argument and its `leftOut`
reporting unchanged: a pull request not recorded superseded is still
refused when it turns out closed unmerged, which is the guard against
a hand-closed pull request slipping past a merge.

## The rework answer

`rework.pullRequests` becomes, for each pull request to continue on,
an object: `ref`, its `owner/repo#number`, and `head`, the commit to
branch from — the head the service recorded as that pull request's
last closed execute task's `ref` (`expectedHeads` in
`src/model/loop.ts`), or `null` where no task recorded one, as for
every pull request from before 2026-11-17. The answer's note changes
from "on the same pull request" to the new rule: branch from `head`
onto a branch named for this task, base the default branch, and name
the superseded pull request in the description. The answer stays
inside the claim envelope's budget (P2-N081).

`head` is the recorded head, not a fresh GitHub read: it is the commit
the verification read, it needs no round trip, and a head that has
moved since is already a failed verification (docs/process/task-loop.md,
Pull requests and done).

## The pages

- **docs/process/task-loop.md** states the rework rule where it
  describes the failed verification (The check node) and corrects
  "with every other unmerged pull request of the node's closed tasks"
  (Pull requests and done) to the merge set.
- **docs/process/merging.md**, line 64, holds a node whose "pull
  request was closed unmerged"; a sentence beside it excepts a
  superseded one.
- **.claude/agents/implementer.md**, step 3 and step 4: a rework no
  longer stays on its pull request. It branches from `rework`'s named
  head onto a branch named for its own task, carries the superseded
  pull request's commits, and names that pull request and what failed
  in its description. The sentence "only a rework, or a step offered
  again, stays on its pull request" keeps the re-offered step and
  drops the rework (see the ask).
- **.claude/agents/reviewer.md**: a verified node may carry superseded
  pull requests; only the newest per repository is verified and
  merged; the rule that a branch another pull request used fails
  verification stands, and a rework's own new branch does not trip it.
- `node plugin/scripts/sync_agents.ts` regenerates `plugin/agents/`
  in the same pull request (D580).

## The recorded round

Criterion 13's record is `docs/plans/p2-n254-rework-record.md`,
following `docs/plans/p2-n063-verify-before-deploy-record.md`: result
first, then one section per criterion it evidences, with the journal,
the pull requests and the session transcript as sources. It is written
after child 1 is done, because it exercises the deployed behaviour.

## The children

Two, one per repository, because one task writes to one repository.
The service repository is in this project's approved scope already
(RU-016; D204).

1. **The superseded pull request, in the service.** Repository
   `majodali/project-orchestrator-service`. Criteria 5, 6, 7, 8, 9,
   10 (the behaviour), 11, 12 and 16. No fence: this project's
   registry holds no root fence for that repository, as no node in it
   carries one, and a root fence is the owner's.
2. **The rework rule on the pages.** Repository
   `majodali/project-orchestrator`. Criteria 1, 2, 3, 4, 10 (the
   sentence), 13, 14, 15, 16 and 17. Fence `p2-n254-pages`, derived
   from `orchestrator-repo` and narrowed to `docs/`, `.claude/` and
   `plugin/agents/`. `after` child 1, so this repository never
   documents behaviour that is not deployed.

Neither child carries an acceptance check: the behaviour this node
changes is a sequence of service writes and GitHub calls, which no
command run from a checkout can exercise, and the evidence is the
recorded round.

## What this does not cover

- The view's node page does not mark a superseded pull request. The
  plan's criteria do not ask for it; it is a separate node if the
  owner wants it.
- `maxReworkRounds` is untouched: how many rounds a node may take is
  not what this node changes.
- An execute step offered again after a `needs-judgment` close meets
  the same refusal and is not in the plan's criteria. It is the ask
  below.

## Criteria

1. docs/process/task-loop.md states the rework rule: a rework opens a
   pull request of its own, branched from the head commit the
   `rework` answer names, on a branch named for the rework's own
   task, its base still the default branch; and it says the
   superseded pull request is closed by the service and left out of
   the node's merge set.
2. `.claude/agents/implementer.md` no longer says a rework stays on
   its pull request, and says what *The pages* above sets out.
3. `.claude/agents/reviewer.md` says a verified node may carry
   superseded pull requests, that only the newest per repository is
   verified and merged, and keeps the rule that a branch another pull
   request used fails verification.
4. `node plugin/scripts/sync_agents.ts --check` exits zero.
5. The `rework` answer of `task_next` and `task_open` carries, for
   each pull request to continue on, its `owner/repo#number` and the
   head commit to branch from, null where no task recorded one.
6. A task record may carry `supersededBy`, an `owner/repo#number`;
   the schema admits it, absent reads as not superseded, and only
   `task_close` on an `execute` step writes it.
7. At an execute close recording a pull request, when the node
   already carries a different, unmerged, not-yet-superseded pull
   request in the same repository from an earlier execute task closed
   `closed`, the service sets that earlier task's `supersededBy` in
   the close's own commit.
8. The service then posts one comment on that pull request naming the
   new one and the node, and closes it unmerged. A GitHub refusal
   does not fail the close: the record stands, the answer names what
   was refused, and the journal carries it.
9. A superseded pull request is left out of the node's merge set, so
   a verification closing `closed`, the owner's accept in the view
   and `node_update` to `done` each merge only the newest pull
   request per repository, and no merge refusal names a superseded
   one.
10. `merge_rule_check` does not hold a node for a superseded pull
    request, merged or not, and docs/process/merging.md says so
    beside the sentence that holds one today.
11. `plan-state check` accepts a state file whose task carries
    `supersededBy`, in the service and in CI, and the renderings are
    unchanged by the field (invariant 9).
12. Each of the service's existing tests asserting today's merge set
    is named in child 1's pull request with what it now asserts
    (D603).
13. One rework round is recorded end to end in
    docs/plans/p2-n254-rework-record.md: the node, the failed
    verification, the rework task, its branch, its pull request, the
    head it branched from, the superseded pull request and its close,
    and the merge. The record says whether the round was a live one
    that arose in this node's work or one staged on a throwaway node,
    and names which. Either meets this criterion.
14. That record names the fired session's identifier and shows its
    push and its pull request taken with no permission refusal in its
    transcript.
15. The record names one file that round one changed and shows that
    content present at the merge commit.
16. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on each child's pull request, in its own repository.
17. docs/open-risks.md records the fault this node closes — the two
    T933 refusals — with its status (D529).

## The ask

One, for the owner, parked: it stops no step of this node and no
child.

An `execute` step offered again after a `needs-judgment` close meets
the same refusal this node fixes — the page tells the session to
continue "on the same pull request", and a fired session may push
only to a branch it made. The plan's criteria cover the rework alone.
Recommended default: the same rule, under this node — a pull request
of its own, branched from the head of the one the answer names — so
one rule covers both ways a node's execute step comes round again.

## Terms introduced

Beside **superseded pull request** (D602, ratified at the plan step):

- **Merge set**: a node's pull requests that must merge for it to be
  done — every pull request of its closed tasks, less every
  superseded one. The phrase names what `pullRequestsOf` answered
  before this node and what the merge, the owner's accept and
  `merge_rule_check` read after it.
