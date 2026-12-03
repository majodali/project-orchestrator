# Adoption by Allegro (P6-N001)

Reader: the session that specifies, breaks down or executes a node of
this line, and the owner at its gates. Node P6-N001, the root of plan
line P6, added at the owner's instruction, 2026-12-02 ("Record it.")
and released for planning 2026-12-03 ("release it"). Written by the
plan step, T553, 2026-12-03, from the node's note — the owner's
requirements verbatim and what they settled with the attached
assistant on 2026-12-02 and 2026-12-03 — and from this repository's
process pages at `08bb18d`. The note is the record of the owner's
words; this plan neither restates it nor reopens it.

## Outcome

Allegro's work runs on the orchestrator: the three gates are passed,
the service holds every capability the owner's requirements name, and
one budgeted run in majodali/allegro has ended with its four-part
report.

## The three gates

The owner's gates stand before any node of majodali/allegro is
executed, not before the capability work below.

1. The pilot on majodali/methodology-tools has run real tasks
   (P4-N027, P4-N047, P2-N058, P2-N006).
2. This project is promoted to C2. Its
   [classification](../classification.md) records the owner's intent
   to promote before orchestrating C2+ projects, and RU-007 ties the
   promotion to the moment it begins.
3. A mode in which the owner approves each pull request: the merge
   rule, settled in the note.

## What exists today

Read in this repository's process pages at `08bb18d`, with the
service pinned at `cdd03fa` in `package.json`. Not taken from the
note.

- **Several projects, one deployment.** P2-N054 and P2-N055 are done:
  one deployment serves several projects, each on its own endpoint
  path with its own state file, keyed by repository, and a node
  carries the repository its work is claimed from. P2-N071 resolves a
  planning step to the coordinating repository. So Allegro's state
  repository needs no new field: `project` names it, and every work
  node carries majodali/allegro.
- **The view serves one project.** P2-N057, the view over several
  projects, is `specified` and waits for the owner to approve its
  start. Until it is done the owner has no page for a second
  project's plan, decisions, approvals or accepts.
- **Merging.** The service merges a node's pull requests when its
  verification closes `closed`, through GitHub's merge endpoint, and
  refuses a pull request that is failing, running, conflicting, a
  draft, or whose head moved after its last execute close
  ([the task loop](../process/task-loop.md), Pull requests and done).
  There is no mode in which the owner's accept is what merges.
- **No fence and no acceptance check.** The node fields are listed in
  [the state model](../process/state-model.md); none names paths or a
  command. Nothing reads a pull request's changed files at an execute
  close: the close records the head commit, and the merge checks only
  that it has not moved.
- **What a reviewer is given.** `task_open` answers the node, its
  documents and the decisions; P2-N087 gives the reviewer the pull
  request's description on purpose. There is no project setting that
  withholds the worker's account, and no refusal of a verify by the
  session that closed the previous one.
- **One kind of decision.** An open decision on a node keeps every
  step from being offered (the task loop, Stop conditions as code).
  Nothing can be opened and carried past.
- **No budget on a node.** `orchestration/orchestrator.json` carries
  `limits`, `maxReworkRounds`, `checkAfterMinutes`, a null
  `weeklyBudget` and the fire caps, all for the whole project.
- **Cost per task only.** `task_cost` records tokens by type and the
  model on each task (the task loop, Cost capture). Nothing sums them
  by pull request or by role, and nothing measures the owner's
  attention.
- **A wake exists.** Watches, the mailbox and the wake comment are
  built (P5-N033), which is the mechanism the end report's wake uses.

## What the settlements did not cover

Two items of the owner's list under "Who merges" were not settled in
the assistant session, so this plan settles them as mechanism, which
is the planner's to decide:

- **Never a rebase or a forced push.** The service rebases nothing
  and pushes nothing; the rule binds sessions. The orchestrator's
  part is a refusal: an execute close whose pull request's base is
  not the project's default branch is refused, naming the base.
- **No task is cut from a task not yet merged.** The same refusal
  carries it: a branch cut from an unmerged branch has that branch as
  its base.

Two further items of the list need no mechanism of their own.
**Baselines** are Allegro's; a ratchet command is an acceptance
check, which the note's settlement allows. **Tests are not weakened**
is settled in the note: such a file is listed in the node's fence,
D383's reading applies to a criterion forbidding a change to an
existing test, and the reviewer reads that file's diff.

## The children

Ten, in the owner's ratified order for the gaps, with the two gates
and the run around them. The break down step enters them; this plan
fixes their titles, outcomes and order. Each child's criteria are
written at its own planning step, against the design the note
settles, except where named below.

**G1. The pilot's real tasks recorded.** The gate-1 record: a
document in this repository naming each real task majodali/methodology-tools
ran through its own project path, with identifiers, dates, what each
cost and what failed. After P2-N058, P4-N047 and P2-N006.

**G2. This project promoted to C2.** `docs/classification.md`
declares C-tier C2, every obligation the pinned methodology version
(1.6.0) attaches to C2 is met or its omission declared, and the owner
ratifies the declaration. RU-007's condition is this line.

**C1. Allegro's plan state in its own repository.** The state
repository is added to this deployment as a project; Allegro's
`.mcp.json` names its project path; Allegro's role pages are copies
that name no model; the interim backlog rule is written into the
process pages; and one real node of Allegro is planned, executed and
merged end to end. The thin slice: it runs the whole loop across two
repositories using what is already built. After G1 and G2. Its own
close asks the owner for the three scheduled tasks and their models.
It also carries Allegro's two machine rules (heavy jobs one at a
time, a fault probe on a copy of the tree) into Allegro's own session
instructions, where the note places them.

**C2. The fence on a node.** A node carries one list of the paths its
task may touch, exclusion patterns allowed, written when the node is
specified; an execute close whose pull request touches a file outside
it is refused, naming the file; and the base refusal of "What the
settlements did not cover" above.

**C3. The acceptance check on a node.** A node names its acceptance
check as paths plus the command; the service refuses a node whose
acceptance-check paths lie inside its own fence, and refuses an
execute close whose pull request touches one; a verify close on such
a node carries what the command printed, bounded, or is refused.

**C4. The merge rule on a node.** A node carries a merge rule of two
values, a project sets its default, and Allegro's default is "owner
approves": the reviewer's pass leaves the node waiting for the owner,
whose accept in the view merges, and whose merge by hand on GitHub is
noticed and finishes the node. After P2-N057, which gives Allegro's
project a view to accept in.

**C5. The review rules.** The project setting that gives a verify
claim the diff, the criteria, the acceptance check and the check
results and omits the pull request's description and the worker's
close summary, on for Allegro and off here; the refusal of a verify
from the session that closed the node's previous verify; the parent's
check node verified after its children on its own scheduled task,
with the questions its specification fixes; and every review round
written as a file in the state repository and linked from the node.

**C6. Parked decisions, the budget and the run.** The parked decision
as a second kind, stopping no step and blocking only the node's
merge; the budget on a parent node in pull requests, a date or both,
which stops further fires under it and opens one decision; and the
run, whose end wakes the attached assistant through the mailbox to
write the four-part report with the parked decisions as its asks.

**C7. What a run measures.** The owner's attention in three figures
(actions by kind, the time the view was in focus, the owner's own
estimate in minutes, the first two labelled estimates); pull requests
opened, merged, held and reverted, review rounds and rework from the
state and the journal; findings by kind carried on a verify close
from a set the project fixes; and usage by pull request and by role
summed from each task's cost record, with sessions that opened no
task counted by number.

**C8. Allegro's first budgeted run.** One budgeted parent node in
Allegro's plan, worked end to end under C1 to C7, ending with its end
report. This is the node P6-N001's own criteria are checked against.
After C1 to C7.

C2 to C7 need no gate: they change the service and this repository,
not Allegro. C2 and C3 are one pair (the acceptance check is defined
against the fence) and are ordered C2 then C3. C4 to C7 each stand on
their own and wait for nothing but C2 and C3 where their criteria
name a fence.

## Criteria

Checked at P6-N001's own verification, after its children, against
Allegro's first budgeted run (C8) unless a criterion names another
child. A criterion that measures is met by the record, whichever way
the number falls (RU-019).

1. Gate 1: G1's document names each real task the methodology-tools
   pilot ran through its own project path, by identifier and date.
2. Gate 2: `docs/classification.md` declares C-tier C2, with the
   owner's ratification recorded and every C2 obligation of
   methodology v1.6.0 met or its omission declared.
3. Gate 3: every work node of the run carries a merge rule, Allegro's
   project default is "owner approves", and the journal shows no
   pull request merged in majodali/allegro without the owner's accept
   or hand merge.
4. No commit the service made for Allegro's project is on
   majodali/allegro's default branch: the commits under the App's
   author on that branch are listed, and the expected count is zero.
5. Allegro's backlog and changelog carry no commit of the service,
   and each work node of the run names the Allegro backlog item it
   serves.
6. Every execute task of the run closed under a fence written before
   the work began, and C2's tests show an execute close refused for a
   file outside the fence, with the file named in the refusal.
7. For every node of the run that has an acceptance check, its paths
   lie outside that node's fence and the verify close carries what
   the command printed; and C3's tests show both refusals, the node
   whose paths lie inside its fence and the close that touches one.
8. One recorded verify claim of the run carries the diff, the
   criteria, the acceptance check and the check results, and neither
   the pull request's description nor the worker's close summary.
9. C5's tests show a verify refused to the session that closed the
   node's previous verify, and no verify of the run was taken by a
   session that closed the previous one.
10. The run's parent node was verified by its own check node after
    its children, fired by its own scheduled task, against the
    questions its specification fixes.
11. Every review round of the run is a file in the state repository,
    linked from its node in the view.
12. Where a question of the owner's arose during the run it was
    opened as a parked decision, the step went on, and the node did
    not finish until it was answered; where none arose the record
    says so and C6's tests show the behaviour.
13. The run's budget is on its parent node; when it was reached or
    the node finished, the service fired nothing further under it and
    opened exactly one decision to the owner.
14. The end report exists in four parts — asks, what is already
    covered, what changed, terms introduced — written by the attached
    assistant from the records after the mailbox wake, with the
    parked decisions as its asks.
15. The end report carries the owner's attention as three figures,
    the first two labelled estimates, each with the source it was
    read from.
16. The end report carries pull requests opened, merged, held and
    reverted, review rounds, rework rounds and findings by kind, each
    traced to the state file or the journal.
17. The end report carries usage by pull request and by role, summed
    from the tasks' cost records, and the number of sessions that
    opened no task.
18. No file of majodali/allegro or of its state repository names a
    model for a role; the model each task ran on is in its cost
    record.
19. Allegro's own session instructions say that heavy jobs run one at
    a time and that a fault probe runs on a copy of the tree.
20. At least one pull request of the run merged in majodali/allegro
    through the loop, and `plan-state check` passes over the state
    repository's state file at that commit.

## Asks

1. **The state repository.** Create the repository that holds
   Allegro's state, journal and renderings (the owner's action,
   D204), and name it. Options: `majodali/allegro-plan`;
   `majodali/allegro-orchestration`; a name the owner gives; or keep
   the state in majodali/allegro behind path-filtered checks.
   Default: `majodali/allegro-plan`.
2. **The promotion to C2.** Is it G2, a child of this line that
   drafts the amended declaration for the owner to ratify, or the
   owner's own act outside the plan? Options: a child of this line; the
   owner's own act, with this line recording it. Default: a child of
   this line.
3. **The view for Allegro's project.** C4's owner-approves merge
   needs the owner's accept in Allegro's own view, which is P2-N057,
   whose start waits for the owner. Options: approve P2-N057's start
   and let C4 wait for it; or build C4 against the merge by hand on
   GitHub first and let the accept follow. Default: approve P2-N057's
   start and let C4 wait for it.
4. **Allegro's migration to the orchestrator's model.** The owner's
   direction beyond the interim backlog rule is a ruling in Allegro.
   Options: a node of this line added after C8; a node of Allegro's
   own plan; not yet. Default: a node of this line added after C8.

## Terms introduced

The ten terms the owner ratified for this plan on 2026-12-02 and
2026-12-03 have their rows in [the vocabulary](../vocabulary.md).
Two terms this plan uses are not among them and are asked for here:

- **gate**: a condition of the owner's that must be recorded as met
  before any node of majodali/allegro is executed.
- **end report**: the four-part report that closes a run, written
  from the records when the budgeted node finishes or its budget is
  reached.

## References

The node's note, for the owner's list and every settlement cited
here. [The task loop](../process/task-loop.md) and [the state
model](../process/state-model.md), for what exists today.
[P2-N026](p2-n026-several-projects.md), for several projects on one
deployment; [P5-N033](../specs/p5-n033-watches-and-triager.md), for
the mailbox and the wake; [P2-N046](p2-n046-service-fired-sessions.md),
for the fired sessions the scheduled tasks rest on. D204, D383,
RU-007, RU-016, RU-017, RU-019, RU-021.
