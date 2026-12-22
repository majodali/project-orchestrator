# Specification of a rework head after a needs-judgment close (P2-N295)

Reader: the session that executes P2-N295 in
`majodali/project-orchestrator-service`, and the reviewer of its check
node. Written by the specify step T1224, 2026-12-14, from [the
plan](../plans/p2-n295-rework-head-after-needs-judgment.md), the node's
note, D617 (the re-offered `execute` step takes the rework rule),
D602 (the term *superseded pull request*), D603 (the service's
merge-set tests may change under this node, each named in the pull
request) and D706 (this node exists for the service half).

The plan settled the way: the same `rework` field answers an `execute`
step re-offered after a round that did not close `closed`, carrying
the pull request and the commit to branch from, and that round's pull
request is superseded at the next `execute` close. This document
settles which predicate finds the round, what the answer's keys hold,
where the commit comes from, which call site supersedes, and which
existing expectations change. Its criteria refine the plan's twelve and
add no work the plan did not name.

## What stands in the service today

Read at `majodali/project-orchestrator-service` commit `ea4fcb3`, the
head of `main`, one merge past the deployed `ed9fbcf` the plan read.
Nothing the plan reported has moved.

- `brief()` (`src/stateTools.ts:2770`) builds `failed` only when the
  step is `execute` **and** the node's stage is `verifying`
  (`src/stateTools.ts:2787`), and answers `rework: null` without it
  (`src/stateTools.ts:2823`). Its `rework.pullRequests` reads
  `pullRequestsOf` for the refs and `expectedHeads` for the heads.
- The candidate flag (`src/stateTools.ts:3086`) reads the same pair:
  `c.step === "execute" && c.node.stage === "verifying"`.
- `pullRequestsOf` (`src/model/loop.ts:2055`) and `expectedHeads`
  (`src/model/loop.ts:2156`) both filter `t.status === "closed"`, so a
  round that closed `needs-judgment` contributes neither its pull
  request nor its head.
- `taskToSupersede` (`src/model/loop.ts:2115`) filters
  `t.status === "closed"` too, so the supersession at
  `src/stateTools.ts:4254` never fires for such a round.
- A `needs-judgment` close leaves the node `executing`
  (`src/model/loop.ts:1793`, and the ask-driven branch at 1782, which
  sets no hold), and `stepsForStage` offers `execute` on that stage
  (`src/model/loop.ts:318`). So the re-offered step is an `execute`
  claim on an `executing` node.
- `task_close`'s `supersedes` input and `closeTask`'s application of it
  (`src/model/loop.ts:1487`) are status-blind already. Only the
  candidate search in front of them excludes such a round.

## The round to continue on

A new exported helper in `src/model/loop.ts`, beside
`supersededPullRequestsOf` and `taskToSupersede`:

```
roundsToContinue(state, nodeId): Array<{ task: string; pr: string; ref: string | null }>
```

For each repository, parsed from `pr` as `taskToSupersede` parses it,
the node's **most recent** task by `closed` such that

- `t.node === nodeId` and `t.step === "execute"`;
- `t.pr !== null`;
- `t.status` is `needs-judgment`, `blocked` or `stale` — the three a
  round that did not close `closed` can carry, an open task excluded
  because its pull request is still being worked;
- `t.supersededBy === undefined`.

One entry per repository, ordered as the repositories first appear in
`state.tasks`. The helper reads the state file only: no GitHub call and
no merged-state check, which stays at the close (*The supersession*),
so a claim costs no extra call — the App's allowance is the subject of
P2-N289, and a claim is the one call every fired session makes.

## The answer

`brief()` builds the re-offered brief when, and only when, `failed` is
`undefined`, the step is `execute`, and `roundsToContinue` answers at
least one entry. `failed` wins where both could apply (criterion 5):
a node that is `verifying` with a failed check node never reaches this
reading.

The field is the same `rework`, in the same place in `fixedFields`,
with the same four keys:

- `checkNode`: `null`. `failed`: `null`. Nothing failed a
  verification; the owner answered. A reader tells the two cases apart
  by these two keys (criterion 3), and the type of each widens to
  `string | null`.
- `pullRequests`: one `{ ref, head }` per entry of
  `roundsToContinue`, `ref` the `owner/repo#number` and `head` the
  commit of *Where the commit comes from*.
- `note`, worded for this case and not reused from the failed
  verification:

  > A round on this node stopped for the owner and left a pull request
  > open. For each pull request above, branch from its head onto a
  > branch named for this task, base the default branch, and name that
  > pull request in the new one's description; the service marks the
  > one you branched from superseded and closes it when you close this
  > task. No verification failed: the owner's answer is in the
  > decisions above.

  Where a head is `null` because the App refused the read, one
  sentence is appended naming that pull request: *The head of `<ref>`
  was not readable through the App; read it from the pull request
  yourself before you branch.*

`task_next` and `task_open` both answer it, because both build their
answer with `brief()` (`src/stateTools.ts:3094` and `3209`) and
neither passes a flag this reading consults.

### Where the commit comes from

The round's own recorded `ref`, where it has one and it is a full sha
(`FULL_SHA`, as `expectedHeads` requires). A round that stopped for
the owner often recorded none — T1182 on P2-N254 recorded
`majodali/project-orchestrator#298` and no `ref` — so where the record
has none, the claim reads that pull request's `headSha` through the
App: one `pullRequests().get(ref)` per entry lacking a `ref`, and none
at all when every entry has one. A refusal answers `head: null`, adds
the sentence above to the note, and never fails the claim, as a GitHub
refusal never fails a close (the parent's specification, criterion 8).

This is the one place this node departs from the parent's
specification, which says of the rework answer that "`head` is the
recorded head, not a fresh GitHub read"
([the parent's specification](p2-n254-rework-pull-request.md), *The
rework answer*). That sentence's reason — "it is the commit the
verification read" — reaches only the failed-verification path: a
re-offered round had no verification, and T1182 shows the record is
often empty. The read is bounded to the case the record cannot answer.
The ask this task closes with puts the departure to the owner, parked,
with keeping the read as its default.

### The candidate flag

`candidates[].rework` (`src/stateTools.ts:3086`) answers `true` for a
candidate in this case as well, so the list and the brief agree. The
flag becomes, for each candidate, `c.step === "execute"` and either the
node is `verifying` with a failed check node or `roundsToContinue`
answers at least one entry for it. It stays a boolean and reads the
state file only.

## The supersession

`taskToSupersede` (`src/model/loop.ts:2115`) changes one filter:
`t.status === "closed"` becomes `t.status !== "open"`, which admits
`needs-judgment`, `blocked` and `stale` beside `closed` and still
excludes a task whose work is live. Every other filter stands — the
same node, not this task, a pull request in the same repository that
differs from this close's own, and no `supersededBy` yet — and so does
the most-recent-by-`closed` choice.

Nothing else at `src/stateTools.ts:4254` changes: the service still
reads the candidate's pull request through the App, leaves a merged
one alone, records `supersededBy` in the close's own commit, and then
comments and closes it on GitHub, the comment first, a refusal there
naming what was refused without failing the close.

## What does not change

- **The merge set.** `pullRequestsOf` keeps its `t.status === "closed"`
  filter, so a pull request from a round that did not close `closed`
  was never in the merge set and none is added or removed here. The
  verification's `closed` close, the owner's accept in the view and
  `node_update` to `done` merge what they merge today (criterion 7).
- **`expectedHeads`** keeps its filter too; the new helper reads the
  round's `ref` itself.
- **The schema.** `supersededBy` already admits any task
  (`src/model/schema.ts:595`), and `plan-state check` reads it through
  `supersededPullRequestsOf`, which filters on the field, not on
  status. Criterion 8 is a test over a state file whose
  `needs-judgment` execute task carries it, not a schema change.
- **The first `execute` step.** No round, no entry, `rework: null`
  (criterion 4).

## The service's own instructions

Criterion 10's paragraph is `SERVER_INSTRUCTIONS`'s rework bullet
(`src/stateTools.ts:305`). Two lines change, because one of them
contradicts the rule today:

- The `needs-judgment` bullet (`src/stateTools.ts:303`) ends "once
  they are answered it offers the same step again, and a new task
  continues on the same pull request". That last clause is the rule
  D617 retired. It is replaced by: the node offers the same step
  again, and the new task opens a pull request of its own from the
  head the claim names.
- The rework bullet (`src/stateTools.ts:305`) gains the re-offered
  case in the same place, so the two bullets read as one rule.

A session that reads only the service's instructions then knows what to
do, which is the criterion's purpose; without the first change it would
read the retired rule two lines above the new one.

## Fence, acceptance check, tools

- **Fence: none.** The registry holds none for
  `majodali/project-orchestrator-service`, a root fence there is the
  owner's, and D609 already asks for one on P5-N096; this node does not
  ask again. The sibling P2-N255 shipped the same way.
- **Acceptance check: none** (D532: this project's nodes carry none
  yet). The behaviour is a sequence of service writes and GitHub calls
  that no command run from a checkout exercises; the evidence is the
  service's own tests, which criterion 13 runs.
- **Tools: none named**, so the project's default fills each of the
  three points.

## The tests

Three existing expectations this behaviour reaches, each to be named in
the pull request with what it now asserts (criterion 12, D603):

- `test/loop.test.ts:520`, which asserts `candidates` equals one entry
  with `rework: false` on a first `execute` step. It stays `false`:
  that node has no earlier round, so the assertion is unchanged.
- `test/loop.test.ts:862`, "carries the pull request and the head to
  branch from in the rework answer (P2-N255)", whose comment says the
  head is "never a fresh GitHub read". The comment is corrected to say
  that the failed-verification path never reads GitHub; its assertions
  stand.
- `test/loopFixes.test.ts:901` and `:943`, the supersession at an
  execute close. Their assertions stand; a new case beside them covers
  a `needs-judgment` round superseded the same way.

New tests cover criteria 1, 2 (both branches), 3, 4, 5, 6, 8 and 11.

## Criteria

Checked at this node's check node; a measurement is met by its record
(RU-019). They refine the node's twelve and are the twelve the plan
delivered, criterion 11 added for the candidate flag.

1. `task_next` and `task_open` on an `execute` step answer `rework`
   carrying one `{ ref, head }` per repository for which
   `roundsToContinue` finds a round — the node's most recent `execute`
   task in that repository whose status is `needs-judgment`, `blocked`
   or `stale`, that recorded a pull request and carries no
   `supersededBy` — with the note of *The answer*, telling the session
   to branch from that commit onto a branch named for its own task,
   base the default branch, and name the earlier pull request in the
   new one's description.
2. `head` is the round's recorded `ref` where it has a full sha, and
   otherwise the pull request's `headSha` read once through the App at
   the claim. A refused read answers `head: null`, the note says that
   pull request's head was not readable, and the claim succeeds. No
   call is made for an entry whose `ref` is recorded.
3. `rework.checkNode` and `rework.failed` are `null` in this case, and
   the note is the one worded for it, not the failed-verification note.
4. A first `execute` step on a node with no earlier `execute` task that
   recorded a pull request answers `rework: null`. A test names this.
5. An `execute` step on a node whose stage is `verifying` with a failed
   check node answers today's fields and today's note, unchanged, and
   `roundsToContinue` is not read for it. A test names this.
6. `taskToSupersede` admits a candidate whose status is `needs-judgment`,
   `blocked` or `stale`, and excludes an open task; at an `execute`
   close that records a pull request, such a candidate's `supersededBy`
   is recorded in the close's own commit, one comment naming the new
   pull request and the node is posted on it and it is closed unmerged,
   the comment first. A GitHub refusal does not fail the close: the
   record stands, the answer names what was refused, and the journal
   carries it.
7. The node's merge set is unchanged by this node: `pullRequestsOf`
   keeps its filter, no pull request is added to it or removed from it,
   and a verification closing `closed`, the owner's accept in the view
   and `node_update` to `done` each merge what they merge today.
8. `plan-state check` accepts a state file whose `execute` task closed
   `needs-judgment`, `blocked` or `stale` carries `supersededBy`, in
   the service and in CI, and the renderings are unchanged by it
   (invariant 9).
9. The claim's answer stays inside the claim envelope's budget
   (P2-N081): `rework` stays in `fixedFields`, counted against the
   budget there and never reduced, its growth bounded by one entry per
   repository and a constant note, and the claimed node's own record is
   never reduced.
10. `SERVER_INSTRUCTIONS` states the rule in one voice: the rework
    bullet (`src/stateTools.ts:305`) states the re-offered case, and
    the `needs-judgment` bullet two lines above no longer says a new
    task continues on the same pull request.
11. `candidates[].rework` answers `true` for a candidate in this case
    and `false` where there is no round to continue, so the list and
    the brief agree. A test names both.
12. No assertion in an existing test is removed or weakened. An
    expectation this behaviour forces may be updated, and each one is
    named in the pull request with what it now asserts (the owner's
    criterion 4, and D603 for the same question on the parent); the
    three of *The tests* are read and named whether or not they change.
13. `npm run build`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request in
    `majodali/project-orchestrator-service`.

## Terms introduced

**round to continue** — a node's most recent `execute` task in a
repository whose status is `needs-judgment`, `blocked` or `stale`, that
recorded a pull request and carries no `supersededBy`: the round whose
pull request the next `execute` step branches from. The asks request
its ratification or striking.
