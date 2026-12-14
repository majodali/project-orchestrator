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
   continued on #262 without a new branch — T1065 (D645's record),
   `execute` offered again after T1043 itself closed `needs-judgment`
   on a scope change, and T1084 (confirming the round still met all
   twenty criteria after a main merge), `execute` offered again after
   T1065's own `needs-judgment` close for the same reason. Both are
   exactly the case D617 later names — an `execute` step offered again
   after a `needs-judgment` close — and both continued the existing
   pull request instead of branching anew from a recorded head: at the
   time, the deployed service built the `rework` answer's head only
   for a failed verification (`stage: "verifying"` with a blocked
   check node), not for a plain `needs-judgment` close, so neither
   session had a head to branch from. This is the gap T1176 names
   under *What remains*, below, not a second instance of the rule this
   record otherwise demonstrates. At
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
5. **The merge.** A reviewer claimed P5-N136's `verify` step twice
   more since criterion 7: task **T1087** closed `needs-judgment`
   2026-12-08T03:06:31Z against pull request #262, finding nineteen
   of the check node's twenty criteria met and opening decision
   **D671** on whether criterion 12 — which no session can meet,
   since `task_close`'s `asks` carries no `summary` field for D594's
   over-length question — should be waived, struck from the node, or
   re-asked. The owner answered D671 2026-12-08 ("Agreed, the test
   condition can change."): treat D645 as waiving criterion 12 for
   this round. Task **T1106** then reopened `verify`, found the same
   nineteen criteria met with criterion 12 waived by D671, and tried
   a `closed` close against #262's head `3f37945f4a` — refused: the
   service would not merge #262, `mergeable: false`,
   `mergeable_state: dirty`, conflicting with main in
   `docs/vocabulary.md` against commit `fab24398` (P6-N009's terms
   merged to main 2026-12-08T03:10:59Z); both sides append a section
   at the file's end. T1106 closed `blocked` 2026-12-08T04:05:05Z,
   naming the fix: a rework on P5-N093 that merges main into #262's
   branch, keeping both `docs/vocabulary.md` sections, changing
   nothing else.

   That fix was itself a rework, under P5-N093's own `execute` step,
   not this node's: task **T1111** (session
   `session_015Vm2MunEXSwwdfijYr8ZEC`, `taken: service`), opened
   2026-12-08T04:09:28Z, branched from #262's head
   (`3f37945f4aba01799cc7dddc88dd8f4151564b0e`), merged main keeping
   both `docs/vocabulary.md` sections, pushed branch
   `t1111-p5-n093-merge-vocab-conflict` and opened pull request #277, closing
   with a recorded push and no refusal. The service set T1084's
   `supersededBy` to #277 and closed #262 unmerged. Verifying it,
   task **T1119** (`blocked`, closed 2026-12-08T04:29:03Z) found
   nineteen criteria met, criterion 12 waived, but GitHub still
   reported #277 `mergeable: false`, `mergeable_state: dirty`: main
   had gained a second `docs/vocabulary.md` append (P5-N119's
   improvement-loop section) in the few minutes since #277 branched.
   T1119 named the same fix again: another rework merging main,
   keeping both sections in date order.

   That second further rework is task **T1124** (session
   `session_015Vm2MtVYebLXpraQg9USWw`, `taken: service`), opened
   2026-12-08T04:33:41Z, branched from #277's head
   (`c86b01dcefa00f7ad0bb5fb47de24f18716f01fe`), pushed branch
   `t1124-p5-n093-merge-main`, opened pull request #281 — again a
   recorded push and pull request with no refusal. The service set
   T1111's `supersededBy` to #281 and closed #277 unmerged. Verifying
   it, task **T1127** (session `session_015Vm2MtK7bizZ8XVsunc53X`)
   found all twenty criteria met (criterion 12 waived by D671),
   GitHub reporting #281 `mergeable: true`, `mergeable_state: clean`,
   and closed `closed` 2026-12-08T04:47:21Z. The service merged #281
   into main as commit `880e82b7222dec407aee6a96835dbb08ea672ad6`
   (`gh api repos/majodali/project-orchestrator/pulls/281` confirms
   `merged: true`), and P5-N093 and its check node P5-N136 both moved
   to `done` 2026-12-08.

   So round one's own rework (T1043, #262) was superseded twice more
   before anything merged — each later supersession itself a rework
   of a failed `verify`, not a second case of the same round — and
   the pull request that actually merged is #281, three steps removed
   from round one's own #262. Criterion 6 asks for one rework round
   named end to end, which the chain below gives in full for T1043;
   criterion 8 asks only that round one's own file still reads the
   same at the merge that eventually lands it, which it does (next
   section).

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
since T938 first wrote it, still present at #262's head
(`3f37945f4aba01799cc7dddc88dd8f4151564b0e`), carried unchanged
through both further reworks, and present at the merge commit,
`880e82b7222dec407aee6a96835dbb08ea672ad6` (`git show
880e82b7222dec407aee6a96835dbb08ea672ad6:docs/title-rounds/2026-12-06.md`,
confirmed by this task and, independently, `gh api
repos/majodali/project-orchestrator/compare/880e82b7222dec407aee6a96835dbb08ea672ad6...main`
showing it zero commits behind main):

> The first [title round](../title-rounds.md) (P5-N093): every
> work-node title read in tree order against the plan's six tests
> ([plan](../plans/p5-n093-whole-tree-titles.md), *What a round judges
> against*), done nodes included, at commit `6e02cc38e`.

## What remains

D698 (P2-N279) answered that D617 — an `execute` step offered again
after a `needs-judgment` close takes the rework rule, the same as a
failed verification — is not discharged by this record alone: T1065
and T1084, above, are exactly that case, and both continued the
existing pull request rather than branching anew, because the
deployed service (commit `081b3f7d8`) builds the `rework` answer's
head only at `stage: "verifying"` with a blocked check node
(`stateTools.ts:2786`, `loop.ts:291`); a `needs-judgment` close leaves
the node's stage where it was (`loop.ts:1709`), so the answer carries
no head for a session to branch from. This round's pages (*the task
loop*, *implementer.md*) now state the rule uniformly; the service
code that would give a session a head to act on it, for this one
case, did not yet exist when T1065 and T1084 ran. That is a change to
`majodali/project-orchestrator-service`, outside this node's own
repository and fence: D706 (2026-12-14) answered to open it, and
**P2-N295** ("A rework head after a needs-judgment close"), a child
of this node, now carries it.

## Terms introduced

None. This record uses superseded pull request (D602), rework and
title round (D586) as the project already defines them.
