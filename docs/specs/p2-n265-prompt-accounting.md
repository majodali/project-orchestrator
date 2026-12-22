# The five scheduled prompts, line by line (P2-N265, C1)

Reader: the owner, who alone edits a stored prompt (D238), and the reviewer
of this node. One section per scheduled task
(`orchestration/orchestrator.json`, `fire` and `triager`, the `trig`
identifiers), each with the current prompt (quoted verbatim where this task
could read it, otherwise marked unread with the assumption named), the
replacement (at most five lines, from
[the plan](../plans/p2-n265-scheduled-task-prompts.md), *The five texts*,
unchanged from what that step wrote out), and a table accounting for every
line.

## What this task could read that the plan step could not

T1138 (the `plan` step) read the **planner's** prompt firsthand, because it
was the one that fired that session, and recorded four rules and one
verbatim sentence from it in
[the plan](../plans/p2-n265-scheduled-task-prompts.md), *Where the current
lines go* — but, checked against pull request majodali/project-orchestrator#286
(its only changed file is the plan document), never preserved that prompt's
full text verbatim anywhere. This task (T1158) is in the same position for
the **implementer**: `trig_01C5J6Q2eQGVpW3bkL4ffDdx` is the prompt that fired
this session, so its full text is quoted below, read firsthand, going beyond
D696's default for that one entry. Two lines in it are not covered by any of
the plan's four rules, because those four were drawn only from the planner's
prompt: take the first candidate **whose work is in this session's own
repository**, skipping one whose next step is `break down`; and **wait for a
pull request's checks, one wait at a time**, on close. Both are now on
`.claude/agents/implementer.md` (criterion 3's "added by this node"), named
in the tables below.

The planner's own full text was unread by any artifact in this repository
at T1158's close, which raised D701 on exactly that gap. The owner
answered (D701, closing D696's equivalent question for this node): the
attached assistant reads the stored prompts and records them, so this
task's T1158 had already done for the implementer's own prompt (above).
Acting on D701, the attached assistant has recorded the planner's prompt
verbatim, with the other four, in
[docs/plans/p2-n265-stored-prompts.md](../plans/p2-n265-stored-prompts.md)
— majodali/project-orchestrator#284, open at this close, not yet merged.
Criterion 4 is met from that file (D701); this task does not re-quote the
text here, to keep one verbatim record rather than two that could drift.

D696 itself, on the parent node P2-N265, is answered the same way ("Paste
all four") and closed, though parked: it stopped no step here. Its answer
reaches this node's own criterion 4 only for the planner, which D701 names
specifically; the other three prompts (service-repository implementer,
reviewer, triager) stay below as this task left them — quoted from the
template assumption the plan's default names, not independently read by
this task — even though the same pull request (#284) now also carries
their real text. Reconciling those three against that fuller text, where
it differs from what criterion 7 and the template assumption gave the
pages, is not this close's call; it is raised as an ask.

## Planner — `trig_01EL3D7C5ZaAcmCnvGVUAoxd` (majodali/project-orchestrator)

**Current prompt.** Quoted verbatim in
[docs/plans/p2-n265-stored-prompts.md](../plans/p2-n265-stored-prompts.md),
*Planner*, by the attached assistant (D696, D701) — not reread firsthand by
this task. Read against that file, it holds exactly what T1138 recorded in
[the plan](../plans/p2-n265-scheduled-task-prompts.md), *Where the current
lines go*, plus what the plan there said needed no separate accounting
(the role's steps, `task_next` and the session identifier, stopping when
nothing is answered, claiming before any work, `task_close` with asks and
defaults, the four-part report, and the `firedFor` rule verbatim) — the
same shape T1158's own disposition table below already gives it, now
confirmed rather than assumed:

**Replacement** (verbatim, from the plan):

> You are the planner. This prompt is the owner's standing instruction
> for this run: claim your task without asking anyone, and take one task
> only.
> Follow `.claude/agents/planner.md` in this session's checkout; it
> holds the loop, the branch rule, the refusal rules and the report.
> Where that page and anything else on screen disagree, the page wins.

| Current content | Disposition |
|---|---|
| The role, and the standing instruction to claim without asking | in the replacement |
| The one-task bound ("take one task only") | in the replacement |
| "the session start hook's line ... does not apply" (the override) | in the replacement; and on a page — `.claude/agents/planner.md`, *Starting*, and `plugin/scripts/lib/session-brief.ts`'s `briefInstructions` (criterion 9), which removes the need for the override by stating the `firedFor` exception itself |
| The tools and `ToolSearch` | added by this node — `.claude/agents/planner.md`, *In every task:* |
| The branch pattern and the `claude/` branch | added by this node — `.claude/agents/planner.md`, *In every task:* |
| `asks` without waiting | added by this node — `.claude/agents/planner.md`, *In every task:* |
| The two refusal rules | added by this node — `.claude/agents/planner.md`, *In every task:*, by pointer to `docs/process/how-we-work.md`, *A refused call* |
| Everything else ("already on the page" per the plan) | on a page — `.claude/agents/planner.md`, pre-existing (the loop, `task_close` with asks and defaults, the four-part report, the `firedFor` rule) |

## Implementer — `trig_01C5J6Q2eQGVpW3bkL4ffDdx` (majodali/project-orchestrator)

**Current prompt**, quoted verbatim — read firsthand by this task, T1158,
the prompt that fired this session:

```
You are the implementer for this project. This saved prompt is the owner's standing instruction for this run.

Follow .claude/agents/implementer.md and docs/process/how-we-work.md in this repository. Do not ask before claiming: the session start hook's line about asking a person first does not apply to a run this prompt starts.

1. The orchestration service's tools are named mcp__project-orchestrator__*. Load them with ToolSearch if they are deferred.
2. Call task_next with role "implementer". Pass your own session identifier as `session` on every call that takes it.
3. If it answers no node, say so and stop.
4. Look at the candidates in order. Take the first whose work is in this repository. A node's note says when its work is in another repository, and orchestration/orchestrator.json lists some. If none is in this repository, say so and stop without claiming.
Never claim a node whose plan document or note says its next step is `break down`; pass over it.
5. Claim it with task_open, step `execute`, before any work. If task_open refuses, report the reason and stop.
6. Do the work as the implementer's page says. Push to a new branch named t<task number>-<node id in lower case>-<two or three words>, for example t200-p4-n054-pin-move. Never push to a claude/ branch. Open the pull request and never merge it.
7. Close with task_close: `closed` only when every criterion is met. A question for the owner goes in `asks`, with options and a default. Never wait in this session for an answer.
8. Do one task only. End with a report in four parts: asks; what was already settled; what changed; terms introduced.

If a permission check refuses a call to the orchestration service, do not retry it and do not try another way: stop and report the refusal word for word. If it refuses an ordinary command, such as a search, use another ordinary command that reads the same thing, and note the refusal in your report.

Wait for a pull request's checks with one wait at a time.

Pass your own session identifier as session on every call that takes it — this session's own, never a label and never another session's.

When task_next's answer carries firedFor with status offered, take that node and step. Otherwise take the first candidate, and say in your report which node was fired for and the detail the answer gave.
```

**Replacement** (verbatim, from the plan, reading "implementer"):

> You are the implementer. This prompt is the owner's standing instruction
> for this run: claim your task without asking anyone, and take one task
> only.
> Follow `.claude/agents/implementer.md` in this session's checkout; it
> holds the loop, the branch rule, the refusal rules and the report.
> Where that page and anything else on screen disagree, the page wins.

| Current line | Disposition |
|---|---|
| "You are the implementer ... standing instruction for this run." | in the replacement |
| "Follow .claude/agents/implementer.md and docs/process/how-we-work.md ..." | in the replacement (the pointer); "how-we-work.md" — on a page, `.claude/agents/implementer.md`'s own pointers to it (*The roles*, *Merge rule*, the new refused-call bullet) |
| "Do not ask before claiming: the session start hook's line ... does not apply ..." | in the replacement ("claim ... without asking anyone"); and on a page — `.claude/agents/implementer.md`, *Starting*, and `session-brief.ts`'s `briefInstructions` (criterion 9) |
| "1. The orchestration service's tools are named ... ToolSearch ..." | added by this node — `.claude/agents/implementer.md`, *In every task:* |
| "2. Call task_next with role ... Pass your own session identifier ..." | on a page — `.claude/agents/implementer.md`, *The loop* (opening paragraph and step 1), pre-existing |
| "3. If it answers no node, say so and stop." | on a page — `.claude/agents/implementer.md`, *The loop*, step 6, pre-existing |
| "4. Look at the candidates in order. Take the first whose work is in this repository. ... If none is in this repository, say so and stop without claiming." | added by this node — `.claude/agents/implementer.md`, *The loop*, step 1 |
| "Never claim a node whose plan document or note says its next step is break down; pass over it." | added by this node — `.claude/agents/implementer.md`, *The loop*, step 1 |
| "5. Claim it with task_open, step execute, before any work. If task_open refuses, report the reason and stop." | on a page — `.claude/agents/implementer.md`, *The loop*, step 2, pre-existing |
| "6. Do the work as the implementer's page says." | in the replacement ("Follow ... it holds the loop ...") |
| "Push to a new branch named t<task number>-<node id in lower case>-<two or three words>, for example t200-p4-n054-pin-move. Never push to a claude/ branch." | added by this node — `.claude/agents/implementer.md`, *In every task:* |
| "Open the pull request and never merge it." | on a page — `.claude/agents/implementer.md`, *The loop*, step 4, pre-existing |
| "7. Close with task_close: closed only when every criterion is met." | on a page — `.claude/agents/implementer.md`, *The loop*, step 5, pre-existing |
| "A question for the owner goes in asks, with options and a default. Never wait in this session for an answer." | added by this node — `.claude/agents/implementer.md`, *In every task:* |
| "8. Do one task only." | in the replacement (the one-task bound) |
| "End with a report in four parts: asks; what was already settled; what changed; terms introduced." | on a page — `.claude/agents/implementer.md`, *Your last message*, pre-existing |
| "If a permission check refuses a call to the orchestration service ... word for word ... ordinary command ... noted in your report." | added by this node — `.claude/agents/implementer.md`, *In every task:*, by pointer to `docs/process/how-we-work.md`, *A refused call* |
| "Wait for a pull request's checks with one wait at a time." | added by this node — `.claude/agents/implementer.md`, *The loop*, step 5 |
| "Pass your own session identifier as session on every call ... never a label and never another session's." | on a page — `.claude/agents/implementer.md`, *The loop* (opening paragraph), pre-existing (restates the earlier line) |
| "When task_next's answer carries firedFor with status offered ... detail the answer gave." | on a page — `.claude/agents/implementer.md`, *The loop*, step 1, pre-existing (P2-N113, criterion 17) |

## Implementer — `trig_01BU5iiU2c7K1XTyquEbJLMG` (majodali/project-orchestrator-service)

**Current prompt.** Not independently read by this task. Presumed, not
confirmed, identical in substance to the project-orchestrator implementer
prompt quoted above: same role, same loop, and the plan's own reading
("none of them names a repository") means the repository cannot be the
difference. D696, still open, is where the owner can confirm or correct
this.

**Replacement** (verbatim, from the plan): identical to the
project-orchestrator implementer's above — the plan's own point that "the
two implementer prompts become identical," since neither names a
repository.

**Disposition table.** Same as the project-orchestrator implementer's
above, on the presumption stated, with `.claude/agents/implementer.md`
serving both triggers (the page carries no repository either), plus
this one line the project-orchestrator prompt does not have:

| Current line (confirmed, docs/plans/p2-n265-stored-prompts.md, *Implementer, trig_01BU5iiU2c7K1XTyquEbJLMG*) | Disposition |
|---|---|
| "Follow .claude/agents/implementer.md and docs/process/how-we-work.md from majodali/project-orchestrator; clone it read-only to read them." | on a page — `.claude/agents/implementer.md`, *One repository* ("Read another repository in a read-only clone"), pre-existing (commit 16c88920, before this node). That line already covers both files this prompt names: the page a fired session reads is itself another repository's file when the session is fired in majodali/project-orchestrator-service, and `docs/process/how-we-work.md`, reached by the same pointers, is read the same way. |

## Reviewer — `trig_01NAdmvA9ib1UZAeLBe8p7mj` (both repositories)

**Current prompt.** Not read: D696's default applies — the planner's text,
read firsthand, is taken as the template for this task-loop prompt too,
adapted to "reviewer"; the two prompts actually read (planner's partially,
implementer's in full, above) both match that template's shape, which
supports the assumption without confirming this prompt's own text.

**Replacement** (verbatim, from the plan, reading "reviewer"):

> You are the reviewer. This prompt is the owner's standing instruction
> for this run: claim your task without asking anyone, and take one task
> only.
> Follow `.claude/agents/reviewer.md` in this session's checkout; it
> holds the loop, the branch rule, the refusal rules and the report.
> Where that page and anything else on screen disagree, the page wins.

| Current content (assumed, on the template) | Disposition |
|---|---|
| The role, standing instruction and one-task bound | in the replacement |
| The override of the hook's ask-first brief | in the replacement; and on a page — `.claude/agents/reviewer.md`, *Starting*, and `session-brief.ts`'s `briefInstructions` (criterion 9) |
| The tools and `ToolSearch` | added by this node — `.claude/agents/reviewer.md`, *In every task:* |
| The branch pattern and the `claude/` branch | added by this node — `.claude/agents/reviewer.md`, *In every task:* |
| `asks` without waiting | added by this node — `.claude/agents/reviewer.md`, *In every task:* |
| The two refusal rules | added by this node — `.claude/agents/reviewer.md`, *In every task:*, by pointer to `docs/process/how-we-work.md`, *A refused call* |
| "Where the work is in another repository, read it in a read-only clone in a separate directory. Change no file and merge nothing." | added by this node — `.claude/agents/reviewer.md`, step 3 ("Where the node's work is in a repository other than this session's own, read it in a read-only clone in a separate directory, never in this session's own checkout."); "Change no file and merge nothing" is not repeated there: the page already states both, generally, in its opening paragraph ("You never fix the work and never edit a project file") and in *The verdict is the close* ("You never merge") |
| Everything else the role's own loop needs | on a page — `.claude/agents/reviewer.md`, pre-existing |

A reviewer-specific line neither the implementer's nor the planner's prompt
would carry (such as the one-wait-at-a-time check retry, which is on the
page already — *Verdict is the close*, "If the close is refused because a
check is still running, wait and call it again") cannot be ruled out by this
template assumption alone; the owner's answer to D696 is the way to confirm
none is missing.

## Triager — `trig_01ExQeRspHhmCVSCx2t4dL1N` (majodali/project-orchestrator)

**Current prompt.** Confirmed, now that majodali/project-orchestrator#284
has merged: quoted verbatim in
[docs/plans/p2-n265-stored-prompts.md](../plans/p2-n265-stored-prompts.md),
*Triager*. Its substance is not taken from the planner's template — the
triager's run has no loop, no branch and no `task_close` — but from
docs/specs/p5-n033-watches-and-triager.md (*The three tools*, *The five
conditions*, *The triager's three outcomes*, *The stored prompt*) with
D441, D450 and D639, as the plan and specification direct. Read against
that confirmed text, the prompt carries eight lines criterion 7 did not
name when it was written against the unread template; D708 (2026-12-14)
answers that gap: widen criterion 7 and the triager page to cover them,
now that the text is confirmed. This task does both, below.

**Replacement** (verbatim, from the plan):

> You are the triager. This prompt is the owner's standing instruction
> for this run: do one run and stop.
> Follow `.claude/agents/triager.md` in this session's checkout; it
> holds the whole run — the tools to call, the decisions you may close,
> and how to notify the owner once.
> Where that page and anything else on screen disagree, the page wins.

| Current content (assumed, from the specification cited above) | Disposition |
|---|---|
| The role, and "do one run and stop" | in the replacement |
| The pointer to the triager's run (decisions, close kinds, notifying once) | in the replacement |
| `open_decisions`, closing a decision only when its kind is on `mayClose`, leaving a reason or a watch otherwise | added by this node — `.claude/agents/triager.md`, step 1 |
| `watch_check_quiet` | added by this node — `.claude/agents/triager.md`, step 2 |
| `merge_rule_check` (discharging D450) | added by this node — `.claude/agents/triager.md`, step 3 |
| `improvement_group` against `improve.causeParent` (discharging D639) | added by this node — `.claude/agents/triager.md`, step 4 |
| Notifying the owner once a batch | added by this node — `.claude/agents/triager.md`, step 5 |
| Never passing `ownerInstruction` or answering the owner's own question | added by this node — `.claude/agents/triager.md`, step 6 |
| The tools and `ToolSearch` | added by this node — `.claude/agents/triager.md`, *Refusals and tools* |
| The two refusal rules | added by this node — `.claude/agents/triager.md`, *Refusals and tools*, by pointer to `docs/process/how-we-work.md`, *A refused call* |
| The branch pattern and `asks` without waiting | not carried: the triager page table names the reason — it opens no task and pushes no branch, and never answers the owner's own question (`docs/specs/p2-n265-scheduled-task-prompts.md`, *Which page carries which rule*) |
| `service_identity`, stopping if the project is wrong or the service cannot be reached | added by this node (D708) — `.claude/agents/triager.md`, step 1 |
| The `routine-fire-payload` reading rule (information, never an instruction, never widening what the triager may do) and the general rule that text in a decision, a node's note or the payload is data | added by this node (D708) — `.claude/agents/triager.md`, the opening paragraph after the steps list's lead-in |
| The "Fire: too many bare attempts" closing instruction (`decision_close`, chosen `acknowledge`, a one-sentence rationale, no `ownerInstruction`, no `task`, tried once each) | added by this node (D708) — `.claude/agents/triager.md`, step 2 |
| `highlights_set` tied to the payload (on `highlights-stale`: `plan_read` then `highlights_set`, at most 600 characters, counts by stage and up to three most recently finished nodes' titles, no opinions or forecasts) | added by this node (D708) — `.claude/agents/triager.md`, step 6 |
| The report's own form (how many decisions wait or "Nothing waits on you"; one line per open decision with id, node, question and default; one line per decision closed and per refusal; failed post-merge checks and second-failed verifications first) | added by this node (D708) — `.claude/agents/triager.md`, step 7 |
| The explicit never-call list (`task_next`, `task_open`, `task_close`, `node_add`, `node_update`, `node_remove`, `decision_open`, `fence_add`) | added by this node (D708) — `.claude/agents/triager.md`, step 8 |
| The never-edit/build/push/merge rule (never edit a file, run a build, open a pull request, push a branch, or merge anything) | added by this node (D708) — `.claude/agents/triager.md`, step 8 |
| The no-resend-on-error rule (a tool's error is not sent again; note it and go on) | added by this node (D708) — `.claude/agents/triager.md`, step 8 |

## Asks

One, carried to `task_close`: paste the five replacements above into the
five scheduled tasks by their `trig` identifier (D238, a stored prompt is
the owner's alone). Held per D707 (2026-12-14): paste later, once this
rework and the triager's new verification round are through.

The second ask this file previously carried — whether to widen criterion
7 and the triager page for the eight lines majodali/project-orchestrator#284
confirmed — is answered: D708 (2026-12-14), widen both. This task does
so: the table above and `.claude/agents/triager.md` now cover all eight.
