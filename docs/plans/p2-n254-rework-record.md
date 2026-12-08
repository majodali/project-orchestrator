# A rework round recorded end to end (P2-N254)

Reader: the owner, and the sessions that read this node later. Assumes
[the plan](p2-n254-rework-pull-request.md), [the
specification](../specs/p2-n254-rework-pull-request.md) and [the task
loop](../process/task-loop.md), *The check node*.

## Result

The round happened live, on node **P5-N093** ("Recurring review of all
node titles"), after child 1 (P2-N255, the service's own superseded-
pull-request mechanism) had already shipped: T1006 closed it
2026-12-07T05:11:41Z, before any task below ran. The round is not
staged on a throwaway node; it is the first full round the new rule
ran end to end.

1. **Verification failed.** Task **T1036**, verifying check node
   **P5-N136** (the child P5-N093's own verification carries), closed
   `blocked` 2026-12-07T21:21:05Z, against pull request
   `majodali/project-orchestrator#238`, head `3ac5e089c7`. Four things
   unmet: criterion 8 (four check nodes still carried their parents'
   pre-rename titles), criterion 9 (the invariant-4 warning on P2-N252
   stood, unnamed), criterion 12 (D594 carries no summary) and D586
   (the term "title round" was not yet in `docs/vocabulary.md`). The
   full report is `orchestration/reviews/P5-N093/1-T1036.md`.
2. **The rework.** Task **T1043** opened on P5-N093's `execute` step,
   2026-12-07T21:52:00Z, session `session_015Vm2MrJpvnQAWcQBCvyCmH`
   (`taken: service`, a fired session). It pushed branch
   `t1043-p5-n093-check-titles` and opened pull request
   `majodali/project-orchestrator#262`.
3. **The head it branched from.** `git merge-base` of the rework's
   branch and `3ac5e089c726453f14cc420cf85ea51cce15ad65` (pull request
   #238's own head) is that same commit: the branch descends from it
   exactly, carrying #238's two commits forward, as the rule in [the
   task loop](../process/task-loop.md) and
   [implementer.md](../../.claude/agents/implementer.md) requires. Pull
   request #262's own description states it in words: "Rework of the
   failed verification on P5-N093 (check node P5-N136, task T1036),
   continuing #238 (superseded; branched from its head, 3ac5e089c7)."
4. **The superseded pull request and its close.** Two further tasks
   continued on #262 without a new branch — T1065 (D645's record) and
   T1084 (confirming the round still met all twenty criteria after a
   main merge) — the re-offered-step rule, not a second rework. At
   **T1084**'s `closed` close, 2026-12-08T02:36:24Z, the service set
   the earlier execute task's (**T1034**, the one that closed `#238`)
   `supersededBy` to `majodali/project-orchestrator#262` in that same
   commit, posted the comment "Superseded by
   majodali/project-orchestrator#262 on P5-N093." on #238, and closed
   #238 unmerged at 2026-12-08T02:36:23Z. Both the journal line and
   the task record agree:
   `orchestration/journal/2026-12.jsonl`, `task_close T1084 closed
   (P5-N136 specified again): … majodali/project-orchestrator#238
   superseded by majodali/project-orchestrator#262`, and the
   idempotent-result's own `supersededPullRequest`,
   `majodali/project-orchestrator#238`. `gh api
   repos/majodali/project-orchestrator/pulls/238` confirms on GitHub:
   `state: closed`, `merged: false`.
5. **The merge.** [Pending at the time of writing. A reviewer claimed
   P5-N136's `verify` step twice more since criterion 7: task
   **T1087** closed `needs-judgment` 2026-12-08T03:06:31Z against
   pull request #262, finding nineteen of the check node's twenty
   criteria met and opening decision **D671** on whether criterion
   12 — which no session can meet, since `task_close`'s `asks`
   carries no `summary` field for D594's over-length question —
   should be waived, struck from the node, or re-asked. The owner
   answered D671 2026-12-08 ("Agreed, the test condition can
   change."): treat D645 as waiving criterion 12 for this round. Task
   **T1106** then reopened `verify`, found the same nineteen criteria
   met with criterion 12 waived by D671, and tried a `closed` close
   against #262's head `3f37945f4a` — refused: the service will not
   merge #262, now `mergeable: false`, `mergeable_state: dirty`,
   conflicting with main in `docs/vocabulary.md` against commit
   `fab24398` (P6-N009's terms merged to main 2026-12-08T03:10:59Z);
   both sides append a section at the file's end. T1106 closed
   `blocked` 2026-12-08T04:05:05Z, naming the fix: a rework on
   P5-N093 that merges main into #262's branch, keeping both
   `docs/vocabulary.md` sections, changing nothing else. P5-N136 now
   holds that reason. That rework, and the verify round after it, are
   P5-N093's own work, under its own task and pull request #262, not
   this node's criteria; this node's own task does not do them. This
   section is completed once a later #262 round closes `closed` and
   the service merges it.]

## Criterion 6 — the round named end to end

Node P5-N093; failed verification T1036 (check node P5-N136, blocked
2026-12-07T21:21:05Z); rework task T1043, branch
`t1043-p5-n093-check-titles`, pull request #262; head branched from,
`3ac5e089c726453f14cc420cf85ea51cce15ad65`; superseded pull request
#238, closed unmerged 2026-12-08T02:36:23Z. Live, arising naturally on
an in-flight node while this node's own task waited for exactly that,
per D642 — not staged on a throwaway node.

## Criterion 7 — the fired session, its push and its pull request, no refusal

The rework's own task, T1043, is `session_015Vm2MrJpvnQAWcQBCvyCmH`,
`taken: service` — a session the service fired, under the same kind
of permission check that refused T933 twice ("Destructive or Unwanted
Actions", then "Undermining Oversight": R24, `docs/open-risks.md`).
T1043's own close summary records a completed push (`ref`
`4980b2809076d391d03b3c933873ed3c87e592ed`) and an opened pull request
(`#262`), with no refusal of any kind named — unlike T933's close,
which named its two refusals in the same field. The same holds for the
two further tasks that continued on #262: T1065
(`session_015Vm2MryJDDosSUnVERQTjm`) and T1084
(`session_015Vm2Mu6DEPB9YJCBso46an`, `taken: delegated`), each closing
with a recorded push and no refusal. This session cannot read another
session's own transcript directly; this is read from what each task's
own close and the journal record, the only account of a fired
session's run another session has access to — the same way T933's
refusal is known at all.

## Criterion 8 — the merge keeps round one's work

Round one (T1034, pull request #238) added, among four files,
`docs/title-rounds/2026-12-06.md`. Its opening paragraph, unchanged
since T938 first wrote it and still present at #262's head
(`3f37945f4aba01799cc7dddc88dd8f4151564b0e`):

> The first [title round](../title-rounds.md) (P5-N093): every
> work-node title read in tree order against the plan's six tests
> ([plan](../plans/p5-n093-whole-tree-titles.md), *What a round judges
> against*), done nodes included, at commit `6e02cc38e`.

[Completed once #262 merges: the same text, read at the merge commit.
As of this task, #262 is still open — `mergeable: false`,
`mergeable_state: dirty`, a conflict in `docs/vocabulary.md` against
main, per the merge section above — not by anything this node's own
work can finish.]

## Terms introduced

None. This record uses superseded pull request (D602), rework and
title round (D586) as the project already defines them.
