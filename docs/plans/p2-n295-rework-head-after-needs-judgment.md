# A rework head after a needs-judgment close (P2-N295)

Reader: the implementer taking an `execute` step the service offers a
second time because the first round stopped for the owner, and the
owner reading the pull requests that second round produces. Assumes
[the parent's plan](p2-n254-rework-pull-request.md), whose rule this
node carries into one more case.

Repository: `majodali/project-orchestrator-service`. It is in this
project's approved scope already (RU-016; D204, writing to the service
repository is no reason to wait for the owner). No fence: this
project's registry holds no root fence for that repository, and a root
fence is the owner's (the parent's plan, P2-N255).

## What is wrong today

D617 put the re-offered `execute` step under the same rule as a
rework: a pull request of its own, branched from the head the answer
names. `docs/process/task-loop.md` states that rule (lines 68–70) and
`.claude/agents/implementer.md` states it at step 4. The service does
not implement it.

Read at the deployed service commit `ed9fbcf`, 2026-12-14:

- The rework brief is built only for a failed verification:
  `src/stateTools.ts:2787` builds `failed` when, and only when, the
  step is `execute` and the node's stage is `verifying`, and
  `src/stateTools.ts:2823` answers `rework` as `null` without it. The
  candidate flag at `src/stateTools.ts:3086` reads the same pair.
- A `needs-judgment` close does not move the stage
  (`src/model/loop.ts:1793`, and the ask-driven branch above it at
  1782, which sets no hold at all). The node stays `executing`, and
  `src/model/loop.ts:317` offers `execute` on that stage. So the
  re-offered step is an `execute` claim on an `executing` node: the
  one shape the brief above does not cover.
- Nothing else would carry the head either. `pullRequestsOf`
  (`src/model/loop.ts:2055`) and `expectedHeads`
  (`src/model/loop.ts:2156`) both read only tasks whose status is
  `closed`, so a round that closed `needs-judgment` contributes
  neither its pull request nor its head.
- `taskToSupersede` (`src/model/loop.ts:2115`) reads only tasks whose
  status is `closed` too, so the supersession the parent's rule
  provides — the comment and the GitHub close, at
  `src/stateTools.ts:4254` — does not fire for a round that stopped
  for the owner.

T1065 and T1084 on P5-N093 are the live evidence (P2-N295's note), and
T1151 and T1176 on P2-N279 both recorded the gap as a finding.

So a session following the page has nothing to follow: it is told to
branch from the head the answer names, and the answer names none.

## The way chosen

The brief answers the same `rework` field for this case, so one field
carries one rule, as D617 and the pages already say. The service

1. finds, per repository, the node's most recent `execute` task that
   recorded a pull request and did not close `closed` — a round that
   stopped for the owner, was held, or was closed stale — and whose
   pull request is not already superseded;
2. answers that pull request's `owner/repo#number` with the commit to
   branch from, and a note worded for this case;
3. and, at the next `execute` close that records a pull request in the
   same repository, records that earlier pull request superseded,
   comments on it naming the new one and the node, and closes it
   unmerged — what a rework's close already does.

`rework.checkNode` and `rework.failed` are `null` here, and that is how
a reader tells the two cases apart: nothing failed, the owner answered.

### Where the commit comes from

The earlier task's recorded `ref`, where it has one. A round that
stopped for the owner often recorded none — T1182 on P2-N254 recorded
a pull request and no `ref` — so where the record has none the claim
reads that pull request's current head through the GitHub App. That is
one read, on a claim that is rare, and the supersession path at
`src/stateTools.ts:4262` already reads a pull request the same way. A
refused read answers `null` and says so in the note: it never fails the
claim, as a GitHub refusal never fails a close (the parent's
specification, criterion 8).

### Two cases the parent's rule did not name

- **A held or stale round, not only a `needs-judgment` one.** A
  `blocked` close with asks re-offers the step the same way
  (`docs/process/task-loop.md`, the close statuses), a `blocked` close
  without asks re-offers it once the owner lifts the hold, and a stale
  close leaves the node `executing` too. All three leave a pull request
  behind for the same reason, and one predicate covers them: an
  `execute` task that recorded a pull request and did not close
  `closed`. Carving the other two out would be more code, not less.
- **The supersession, not only the answer.** The rule D617 adopted has
  two halves — the branch point and the retiring of what it branched
  from (`docs/process/task-loop.md`, lines 62–70). Shipping the first
  alone would leave the earlier pull request open on GitHub with its
  commits inside a newer one. The owner can strike this half: the
  criteria name it separately.

## What this does not change

- A first `execute` step on a node with no earlier `execute` round
  answers `rework: null`, as today.
- An `execute` step offered after a failed verification answers exactly
  what it answers today — the check node, what failed, the node's pull
  requests from `pullRequestsOf`, and today's note. Where a node is
  `verifying` with a failed check node, that path wins and this one
  does not run.
- The node's merge set. A pull request recorded by a task that did not
  close `closed` was never in it (`pullRequestsOf`), so nothing is
  added to it or taken out of it here.
- The pages. `docs/process/task-loop.md` and
  `.claude/agents/implementer.md` already state the rule this node
  implements; reconciling the sentences that contradict it is
  P2-N254's own rework, not this node's work, and it is in another
  repository.

## Criteria

1. `task_next` and `task_open` on an `execute` step, for a node whose
   most recent `execute` task in a repository recorded a pull request
   and did not close `closed`, and whose pull request is not already
   superseded, answer `rework` carrying that pull request's
   `owner/repo#number` and the commit to branch from, one entry per
   repository, with a note telling the session to branch from that
   commit onto a branch named for its own task, base the default
   branch, and name the earlier pull request in the new one's
   description.
2. The commit answered is the earlier task's recorded `ref` where it
   has one; where it has none, the pull request's head read through
   the GitHub App at the claim. A read the App refuses answers `null`,
   the note says the head was not readable, and the claim itself
   succeeds.
3. `rework.checkNode` and `rework.failed` are `null` in this case, and
   the note is the one worded for it, not the failed-verification note.
4. A first `execute` step on a node with no earlier `execute` task that
   recorded a pull request answers `rework: null`. A test names this.
5. An `execute` step on a node whose stage is `verifying` with a failed
   check node answers today's fields and today's note, unchanged, and
   this node's reading does not run for it. A test names this.
6. At an `execute` close that records a pull request, when the node
   already carries a different, unmerged, not-yet-superseded pull
   request in the same repository from an earlier `execute` task that
   did not close `closed`, the service records that earlier task's
   `supersededBy` in the close's own commit, posts one comment on that
   pull request naming the new one and the node, and closes it
   unmerged — the comment first, as the rework path does. A GitHub
   refusal does not fail the close: the record stands, the answer names
   what was refused, and the journal carries it.
7. The node's merge set is unchanged by this node: no pull request is
   added to it or removed from it, and a verification closing `closed`,
   the owner's accept in the view and `node_update` to `done` each
   merge what they merge today.
8. `plan-state check` accepts a state file whose `execute` task closed
   `needs-judgment`, `blocked` or `stale` carries `supersededBy`, in
   the service and in CI, and the renderings are unchanged by it
   (invariant 9).
9. The claim's answer stays inside the claim envelope's budget
   (P2-N081): the fields this node adds are leaned and reduced in the
   stated order, and the claimed node's own record is never reduced.
10. The service's own instruction text — the paragraph at
    `src/stateTools.ts:305` that tells a connecting session what a
    rework is — states the re-offered case in the same place, so a
    session that reads only the service's instructions knows the rule.
11. No assertion in an existing test is removed or weakened. An
    expectation this behaviour forces may be updated, and each one is
    named in the pull request with what it now asserts (the owner's
    criterion 4, and D603 for the same question on the parent).
12. `npm run build`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request in
    `majodali/project-orchestrator-service`.

## Order

P2-N279, the verification of P2-N254, waits for this node: the owner's
instruction of 2026-12-14 in this node's note, criterion 3 ("P2-N254 is
verified again after this node"). The dependency is recorded on
P2-N279 as `after`, so the plan enforces it rather than a sentence
asking a session to remember it.

## Terms introduced

None. "Superseded pull request" is the parent's, ratified by D602; the
rest is the methodology's and the project's existing vocabulary.
