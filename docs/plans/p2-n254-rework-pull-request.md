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

Two, one per repository, because one task writes to one repository
(`.claude/agents/implementer.md`, One repository). The service
repository is in this project's approved scope already (RU-016; D204,
writing to the service repository is no reason to wait for the owner).

1. **The superseded pull request, in the service.** Repository
   majodali/project-orchestrator-service. Criteria 5, 6, 7, 8 (the
   behaviour), 9 and 13. The rework answer gains the head commit; the
   execute close supersedes and closes the earlier pull request; the
   merge set and `merge_rule_check` skip a superseded one.
2. **The rework rule on the pages.** Repository
   majodali/project-orchestrator. Criteria 1, 2, 3, 4, 8 (the
   sentence), 10, 11, 12, 13 and 14. `after` child 1, so this
   repository never documents behaviour that is not deployed.

Criterion 10's recorded round belongs to child 2, taken after child 1
is done, since it exercises the deployed behaviour.

## Terms introduced

- **Superseded pull request**: a pull request of a node's earlier
  execute round, replaced by a later round's pull request that carries
  its commits, closed unmerged and left out of the node's merge set.
