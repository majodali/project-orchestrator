# A rework in its own pull request (P2-N254)

Reader: the implementer or reviewer taking a round on a node whose
verification failed, and the owner reading the pull requests that
round produces.

## What is wrong today

The process says a rework stays on the pull request under review.
A fired session cannot do that, and two records say so.

- In T933 a fired implementer's push to `t899-p2-n195-held-state-on`,
  the branch of majodali/project-orchestrator-service#171, was
  refused twice by the session's own permission check —
  "Destructive or Unwanted Actions", then "Undermining Oversight".
  A session may push only to branches it made (P2-N254's note; D589,
  and D529, which gives a fault that stopped a task its own node).
- P6-N008's three reworks each opened a new pull request (#219, #223,
  #226) for the same reason, leaving the earlier ones open.

So the rule and the mechanism disagree, and two further rules then
collide with what sessions actually do:

- `task_close` on a passing verification "merges the node's pull
  requests, with every other unmerged pull request of the node's
  closed tasks" (docs/process/task-loop.md, Pull requests and done).
  With one pull request per round, that merge set holds rounds that
  the next round replaced.
- A node "whose pull request was closed unmerged" stays held, and
  waits for the owner's accept (docs/process/merging.md, The hand
  merge, noticed). So closing a replaced pull request by hand today
  strands the node.

## The way chosen

A rework opens a pull request of its own. It is not a new start: the
rework branches from the head of the pull request under review, so its
diff carries that pull request's commits, and its base is still the
default branch. The service records the earlier pull request as
**superseded**, closes it on GitHub with a comment naming the new one,
and leaves it out of the node's merge set. The merge and the checks
follow the newest pull request alone.

This is what sessions already do, made lawful and made safe. The
fired session pushes only to a branch named for its own task — the
branch it made — which is what the owner's saved prompts already
direct and what every fired session does today without refusal.

### Why not let the fired session push to the branch under review

That way was considered and rejected. It needs the owner to change a
saved prompt, which no pull request can do, and the documentation this
project recorded of the fire endpoint says a saved prompt "can't act
as approval or consent for actions during the run", so the check still
judges every write (docs/plans/p2-n046-service-fired-sessions.md). The
refusal in T933 is that check. A prompt line is therefore not known to
clear it, and the chosen way needs no owner action and no classifier
to change its mind.

### What a round looks like

1. The verification closes `blocked`. The check node is held with the
   unmet criteria; the node offers `execute` again.
2. `task_next` and `task_open` answer `rework`: the check node, what
   failed, and each pull request to continue on **with the head
   commit to branch from**.
3. The implementer branches from that head onto a branch named for its
   own task, commits the fix, pushes and opens a pull request whose
   base is the default branch. Its description names the superseded
   pull request and what failed.
4. At the `execute` close the service marks the earlier pull request
   superseded and closes it on GitHub, with a comment naming the new
   one.
5. The reviewer verifies the newest pull request. A passing close
   merges it and ignores the superseded ones.

## Criteria

1. docs/process/task-loop.md states the rework rule: a rework opens a
   pull request of its own, branched from the head of the pull request
   the `rework` answer names, with its base still the default branch.
2. `.claude/agents/implementer.md` no longer says a rework stays on
   its pull request. It says a rework branches from the named head
   onto a branch named for the rework's own task, and carries the
   superseded pull request's commits.
3. `.claude/agents/reviewer.md` says a verified node may carry
   superseded pull requests, that only the newest is verified, and
   that a branch another pull request used still fails verification.
4. `node plugin/scripts/sync_agents.ts --check` exits zero, so the
   plugin's copies of both pages match.
5. `task_next` and `task_open` answering a `rework` carry, for each
   pull request to continue on, its number and the head commit to
   branch from.
6. At an `execute` close on a node that already carries an open pull
   request from an earlier closed `execute` task in the same
   repository, the service records that earlier pull request as
   superseded and closes it on GitHub with a comment naming the new
   one.
7. A superseded pull request is left out of the node's merge set: a
   verification closing `closed` merges only the newest pull request
   per repository, and a refusal names no superseded one.
8. `merge_rule_check` does not hold a node for a superseded pull
   request closed unmerged, and docs/process/merging.md says so
   beside the sentence that holds one today.
9. The state file records which pull requests are superseded, and
   `plan-state check` accepts a node carrying one.
10. One rework round is recorded end to end: the node, the failed
    verification, the rework task, its branch, its pull request, the
    superseded pull request and its close, and the merge. The record
    says whether the round was a live one that arose in this node's
    work or one staged on a throwaway node, and names which. Either
    meets this criterion (D595 on P2-N252 is open on the same
    question for that node; this one does not wait on it).
11. That record names the fired session's identifier and shows its
    push and its pull request taken with no permission refusal in its
    transcript.
12. The merged result holds the superseded pull request's work: the
    record names one file that round one changed and shows that
    content present after the merge.
13. `npm run check` passes on this repository, and the service
    repository's own checks pass on its pull request.
14. docs/open-risks.md records the fault this node closes — the two
    T933 refusals — with its status, per D529.

## The children this breaks into

Two at the break down step, one per repository, because one task
writes to one repository (`.claude/agents/implementer.md`, One
repository); a third, P2-N295, was added later, at the owner's
instruction of 2026-12-14 answering D706. The service
repository is in this project's approved scope already (RU-016; D204,
writing to the service repository is no reason to wait for the owner).
Both were entered `specified` by the break down step T988, because
their criteria are written. Neither carries an acceptance check: the
behaviour this node changes is a sequence of service writes and GitHub
calls that no command run from a checkout can exercise, and the
evidence is child 2's recorded round.

The criteria below restate [the
specification](../specs/p2-n254-rework-pull-request.md)'s seventeen,
naming which of them each child carries. They add no work the plan did
not name.

### P2-N255 — The superseded pull request in the service

Repository `majodali/project-orchestrator-service`. No fence: this
project's registry holds no root fence for that repository, and a root
fence is the owner's. Waits for nothing.

*Outcome*: the service records a replaced pull request on its task as
superseded, closes it on GitHub, keeps it out of the node's merge set
and out of `merge_rule_check`, and the rework answer carries the head
to branch from.

1. The `rework` answer of `task_next` and `task_open` carries, for
   each pull request to continue on, its `owner/repo#number` and the
   head commit to branch from — the head recorded as that pull
   request's last closed execute task's `ref` — and `null` where no
   task recorded one. Its note states the new rule in place of "on the
   same pull request", and the answer stays inside the claim
   envelope's budget (P2-N081). (Specification criterion 5.)
2. A task record may carry `supersededBy`, an `owner/repo#number`
   matching the pattern `pr` matches: the schema admits it as
   optional, absent reads as not superseded, no state file is
   migrated, and only `task_close` on an `execute` step writes it.
   (Criterion 6.)
3. At an execute close recording a pull request N on node X in
   repository R, when X already carries a different, unmerged,
   not-yet-superseded pull request in R from an earlier execute task
   closed `closed`, the service sets that earlier task's
   `supersededBy` to N in the close's own commit. (Criterion 7.)
4. The service then posts one comment on that pull request naming N
   and X, and closes it unmerged, the comment first. A GitHub refusal
   does not fail the close: the record stands, the close's answer
   names the pull request and what was refused, and the journal line
   carries it. (Criterion 8.)
5. A superseded pull request is left out of the node's merge set, so a
   verification closing `closed`, the owner's accept in the view and
   `node_update` to `done` each merge only the newest pull request per
   repository, and no merge refusal names a superseded one.
   (Criterion 9.)
6. `merge_rule_check` does not hold a node for a superseded pull
   request, merged or not. (Criterion 10, the behaviour.)
7. `plan-state check` accepts a state file whose task carries
   `supersededBy`, in the service and in CI, and the renderings are
   unchanged by the field (invariant 9). (Criterion 11.)
8. Each of the service's existing tests asserting today's merge set is
   named in this child's pull request with what it now asserts (D603).
   (Criterion 12.)
9. `npm run check`, `npm test`, `npm run lint` and `npm run format`
   pass on this child's pull request, in
   `majodali/project-orchestrator-service`. (Criterion 16.)

### P2-N256 — The rework rule on the pages

Repository `majodali/project-orchestrator`. Fence `p2-n254-pages`,
derived from `orchestrator-repo` and narrowed to `docs/`, `.claude/`
and `plugin/agents/`. Waits for P2-N255, so this repository never
documents behaviour that is not deployed and the recorded round
exercises the deployed behaviour.

*Outcome*: the task loop, the merging page and the implementer's and
reviewer's pages state the rework rule and the superseded pull
request, and a recorded round shows one rework taken end to end with
no permission refusal.

1. docs/process/task-loop.md states the rework rule: a rework opens a
   pull request of its own, branched from the head commit the `rework`
   answer names, on a branch named for the rework's own task, its base
   still the default branch; and it says the superseded pull request is
   closed by the service and left out of the node's merge set,
   correcting "with every other unmerged pull request of the node's
   closed tasks" (Pull requests and done). (Criterion 1.)
2. `.claude/agents/implementer.md` no longer says a rework stays on
   its pull request. It says a rework branches from the named head onto
   a branch named for its own task, carries the superseded pull
   request's commits, and names that pull request and what failed in
   its description; the sentence "only a rework, or a step offered
   again, stays on its pull request" keeps the re-offered step and
   drops the rework. (Criterion 2.)
3. `.claude/agents/reviewer.md` says a verified node may carry
   superseded pull requests, that only the newest per repository is
   verified and merged, and keeps the rule that a branch another pull
   request used fails verification, saying a rework's own new branch
   does not trip it. (Criterion 3.)
4. `node plugin/scripts/sync_agents.ts --check` exits zero, so the
   plugin's copies of both pages match (D580). (Criterion 4.)
5. docs/process/merging.md says a superseded pull request closed
   unmerged does not hold the node, beside the sentence that holds one
   today (line 64). (Criterion 10, the sentence.)
6. One rework round is recorded end to end in
   docs/plans/p2-n254-rework-record.md: the node, the failed
   verification, the rework task, its branch, its pull request, the
   head it branched from, the superseded pull request and its close,
   and the merge. The record says whether the round was a live one that
   arose in this node's work or one staged on a throwaway node, and
   names which. Either meets this criterion. (Criterion 13.)
7. That record names the fired session's identifier and shows its push
   and its pull request taken with no permission refusal in its
   transcript. (Criterion 14.)
8. The record names one file that round one changed and shows that
   content present at the merge commit. (Criterion 15.)
9. docs/open-risks.md records the fault this node closes — the two
   T933 refusals — with its status (D529). (Criterion 17.)
10. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on this child's pull request, in
    `majodali/project-orchestrator`. (Criterion 16.)

D617 is parked and open on whether an `execute` step offered again
after a `needs-judgment` close takes the same rule. It stops no step
of either child. If it is answered "the same rule, under this node"
before P2-N256's execute step, that sentence belongs on these same
pages in the same pull request; the ten criteria above do not
presuppose it.

### P2-N295 — A rework head after a needs-judgment close

Repository `majodali/project-orchestrator-service`. No fence, for the
same reason P2-N255 carries none. Added 2026-12-14 at the owner's
instruction answering D706, after T1182 found that D617's rule is
stated on every page and the service implements it only for a failed
verification.

*Outcome*: an `execute` step offered again after a `needs-judgment`
close is answered the pull request to continue on and the commit to
branch from, and its close records that pull request superseded, as a
rework's close does.

Its twelve criteria and the code it changes are in [its own
plan](p2-n295-rework-head-after-needs-judgment.md), a separate document
because this one is already 258 lines against the planner's 300-line
bound. P2-N279, the verification of this node, waits for P2-N295.

## Terms introduced

- **Superseded pull request**: a pull request of a node's earlier
  execute round, replaced by a later round's pull request that carries
  its commits, closed unmerged and left out of the node's merge set.
