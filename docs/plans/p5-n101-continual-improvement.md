# Continual improvement built into the orchestrator (P5-N101)

Status: broken down (T974, 2026-12-07; planned T947, specified T969). Child of P5-N001, the view and the
owner's experience. Reader: the sessions that break down, specify and
execute this node and its children, and each check node's reviewer. The
work is in `majodali/project-orchestrator-service` and in this
repository, both in this project's approved scope (RU-016), and needs no
credential or setting the owner alone holds, so the start waits on nobody
(D204). The weekly review is fired by the planner and implementer
scheduled tasks that already exist (P2-N046): no new scheduled task is
asked of the owner. The node's note, written at the owner's instruction
on 2026-12-06, carries their request, the proposal they accepted, their
additions, the two terms they ratified and the build order; nothing below
changes any of it.

Revised by the break down, T974: the four answers below, the seventh
measure, the fourth flow and the eleven children. It runs past the
planner's 300-line guide by about thirty lines, the owner's answers and
the children's table being what will not fit; the alternative was
cutting the plan and specify steps' own reasoning, and T974's close
reports the overrun instead.

**Settled here**: every design question the six parts below answer, and
the children and their order. **The owner's**, asked here as four
parked decisions, are **all four answered**, on 2026-12-07, between the
specification and the break down (T974), and two answers go past the
default this document drafted. Each part below carries its own answer:
**D605** adds a seventh measure, lead time, and asks that it be read
against complexity and delivered value (part 3, and child 11);
**D606** adds a fourth ideal flow, the owner's own (part 5); **D607**
moves a session's fault at close to the list ("Not this node's work");
**D608** ratifies the five terms ("Terms introduced").

## What was measured

Read at commit `8ac1499`, both journal files under `orchestration/` and
the state file; each figure repeatable by the method named. **The plan
today**: 491 nodes, 928 tasks, 579 decisions, 7 open; the state file
2,458,088 bytes; the journal 6,082 lines, 32 event kinds. **Bare
fires**: of 606 `fired-session` lines, **81 (13.4%)** name a session
that opened no task, 13 in November and 68 in December — the suffix of
`fired-session.sessionId` matched against the `session` of every line
carrying a `T` task, the prefixes differing; D597 asks about this fault
on one node, and the figure says it is general. **Rework**: 216 execute
tasks beyond the first on 106 of the 224 nodes that have had one; 12
tasks `stale`, 142 `blocked`, 73 `needs-judgment`; `merge-refused` 34
times. **Decision wait, approximate**: over the last 60 closed
decisions whose two ends can be found the median is **1.9 hours**, the
mean 3.9, the longest 18.4, and **1 of the 60** was closed by the owner
in the view, the rest by sessions under the D423 trial (D486, D547) —
approximate because the open end is a text match, which finds both ends
of only **237 of 530**, the reason for criterion 11.

## 1. The list, and the three ways in

`improvements`, an optional top-level array of the state file beside
`nodes`, `tasks`, `decisions`, `fences`, `lines` and `highlights`,
absent until the first write as `highlights` is (P5-N052) and `lines`
will be (P5-N099): a file without it validates, so no hosted project's
file is invalidated. Criterion 1 gives the six fields an entry holds in
child 1. `id` runs `IE-1` upward, minted by the service; `place` is
attached by whatever writes the entry and never typed. Later slices add
`cause` and the proposed node (part 2), the flow a departure belongs to
(part 5), and `about` (part 6).

`improvement_add(place, text, source, session, idempotencyKey)` writes
one entry and commits, one call one commit. It is the one write that
needs **no open task**: friction is met by a session holding no task, by
the view and by the service itself, and a notice that needs a claim is a
notice not taken. It is no route around the task rule: it writes nothing
but an `improvements` entry. The three ways in:

- **The owner**: one control on a node in the view — one action, a line
  of text, the place attached from the page, the answer shown as every
  other operation's is (P5-N087). Child 2 carries the same control on the
  decision panel and every page.
- **A session**: `task_close` gains `faults`, shaped as `findings`
  already is, each written as an entry on the task's node. D529's rule
  for when a fault gets a node stands; where a fault is *recorded* moves
  from docs/open-risks.md, by hand, to the list, by the service (D607).
- **The service**: its own symptoms, where it sees them — a bare fire, an
  unhandled error answered to a caller, a refused `task_close`, a task
  closed `stale`.

The list holds **open** entries only. An entry is closed when a review
has read it and either a node carries it or the review records that none
will; it is dropped from the state file in that commit, its record
standing in the journal (`improvement-recorded`, `improvement-closed`)
and in git. At 200 open entries the check warns, naming the count, and
nothing is refused for want of room: a refused notice is a lost notice.

## 2. Sorted by cause

The hourly triager groups open entries by `cause`, a slug with a
one-line reason, leaving one it cannot place ungrouped rather than
guessing (criteria 8 and 9). This is D529 applied to everything: one
occurrence stays recorded; a repeat, or an entry whose place stopped a
task, gets one proposed node. That node is `start: approve`, because an
improvement the owner has not seen must not consume the loop; and a
cause that stopped a task makes a review due at once, the early route
the owner asked for.

## 3. The measures

`measures_read(project, from, to)` answers the project's fixed set over
five windows — the last 7 days and each of the 4 weeks before — and the
view shows each as a trend; a window with no line answers null with its
reason (RU-019). The set, as D605 answered it on 2026-12-07 — the
six drafted here and a seventh the owner added:

| Measure | The value it returns | Unit, direction | Source |
|---|---|---|---|
| Decision wait | The owner's own time, while the loop stands still | Median and 90th-percentile hours, lower better | `decision-opened`, `decision-closed`, split by who closed |
| Offered-step wait | Ready work not being worked | Median hours, lower better | `step-offered`, a task's `opened` |
| Bare fires | Fires that bought nothing | Count and share of fires, lower better | `fired-session` against the tasks' sessions, as P6-N011 defines |
| Rework and refusals | Work done twice | Execute tasks after a `blocked` verify, per node and in all; refused closes and merges; lower better | The tasks, `close-refused`, `merge-refused` |
| Cost per node done | What a finished node costs | Tokens by type, per node and per role, no-cost tasks named | The tasks' `tokens` and `costSource` (P6-N011) |
| Hand actions | Work the orchestrator left to the owner | Count by `kind`, hand merges named as a gap, lower better | `state-written` whose session is the view's own (runs.md) |
| Lead time (D605) | How long a piece of work takes to land | Median days from a node added to it done, lower better | A new `added` field on the node record, read against `done` |

**Lead time needs a field, as decision wait does.** The node record
carries no date it was added, and a `state-written` line names the node
but tells a `node_add` from any other write only by its note text,
which the rule below forbids. So lead time takes an `added` field on
the node, optional with no default, written only by `node_add`,
answering null with its reason for a node added before it existed
(RU-019) — the shape refinement 2 gives the decision's `opened`.

**No measure rests on a text match of a note**: such a match found both
ends of only 237 of 530 closed decisions. Each rests on a field or a
named journal event, and the specification's refinements 1 and 2 settle
which events are new: `step-offered` and `close-refused`, written by the
slice that reads them, decision wait taking a field instead. These are
the project's measures over time; P6-N011's stay one run's own, and
where the two overlap the definition is P6-N011's.

## 4. The review

A review is due 7 days after the last one closed — weekly at the least,
as the owner asked — or at once on a cause that stopped a task; criteria
12 and 13 give the rest. **Nothing new fires it**: the implementer's
scheduled task takes the review node like any other offered step, so the
owner is asked for no new schedule. The review reads the whole tree as
well as the list and the measures, P5-N093's whole-tree read being one
part of it, and writes `docs/reviews/<date>-improvement-review.md`. Its
proposals reach the owner as the asks of its first close, and the
accepted ones are added under a second task on the same node — the
two-task shape P5-N093 uses for its renames.

## 5. Ideal flows, and confirming an improvement

A flow record, set by `flow_set` in a `flows` section: a name, the
ordered steps, and the bounds — `maxSteps`, `maxMinutes` and
`needsAtHand`, what the actor must have without searching for it
(criterion 14). The service **counts only the steps it can see**, its
own calls and the view's actions; it cannot see a session's reading or
the owner's searching, so a departure it cannot see is recorded as an
entry attached to the flow and counted against its adherence.

D606 defines **four** flows first: the three drafted here — the owner
answering an open decision in the view; a fired session taking its
task; the owner accepting a verified node — and a fourth the owner
names, broader and containing them, **a small feature from being added
to being deployed**: adding it, reviewing its plan or design, seeing
progress, responding when issues arise, reviewing results, seeing it
through to deployment. Its bound is the owner's — minutes or an hour
for a small feature, and visible in the view as it happens — so the
view shows a run against its bounds **while it is still going**.

Each improvement names the figure it should move and that figure's
value when proposed, and the next review records whether it moved —
whichever way it falls (RU-019): one that did not move is a plan
change, not a failed node. The owner's two-sided rule binds the review
(criterion 15): an improvement must improve the measures or a flow's
adherence and not harm the other.

## 6. Between projects

An entry about a hosted project's own product stays in that project's
list; one about the orchestrator is copied into this project's list,
naming both. Absent `about` reads as the project's own, so no earlier
entry is re-routed by this slice.

## How the work splits

**Eleven** children, entered by T974 on 2026-12-07: the
specification's ten in the owner's build order, and an eleventh
carrying the second half of D605, answered after it was written. Each
writes to one repository; "this repo" is the coordinating repository.
Child 1 is the thin slice and runs end to end — friction noticed three
ways, landing in one list, read on one page — and each slice is used on
this project before the next is built, the dogfooding the owner asked
for.

| # | Node | Child | Repository | After |
|---|---|---|---|---|
| 1 | P5-N111 | The improvement list, the owner's notice and a session's fault | service | — |
| 2 | P5-N112 | The notice control on every page of the view | service | P5-N111 |
| 3 | P5-N113 | The service's own symptoms as improvement entries | service | P5-N111 |
| 4 | P5-N114 | The project's measures and their trend in the view | service | P5-N111 |
| 5 | P5-N115 | Entries grouped by cause and the node a repeat gets | service | P5-N111 |
| 6 | P5-N117 | The weekly improvement review | service | P5-N114, P5-N115 |
| 7 | P5-N116 | A process's ideal flow and its departures | service | P5-N114 |
| 8 | P5-N118 | Each improvement confirmed against its figure | service | P5-N116, P5-N117 |
| 9 | P5-N119 | The improvement loop in the process pages | this repo | P5-N117 |
| 10 | P5-N120 | Improvement entries routed between projects | service | P5-N115 |
| 11 | P5-N121 | Lead time read against a node's complexity and the value it delivered | service | P5-N114 |

Children 6 and 7 carry P5-N117 and P5-N116 because child 7 was entered
between child 6's refused writes: the numbers run against the build
order where the dependencies do not.

Children 1 to 10 are `specified`, offering `execute`. Child 11 is
**`identified`**, offering `plan`: nothing here settles how complexity
or delivered value is estimated, so a planner decides it, and the
owner's answer says the two may wait — which holds nothing else, since
no child depends on it. Each child's criteria are this document's,
split as the [specification](../specs/p5-n101-continual-improvement.md)
splits them; each child's note names its slot and what its slice adds,
and child 11's plan step writes its own.

## Criteria

1. The state file may carry an optional top-level `improvements`, absent
   until the first write, each entry `id` (`IE-<n>`), `at`, `source`
   (`owner`, `session` or `service`), `by`, `place` (exactly one of a
   node, decision, task, view page or tool) and `text` (1 to 240
   characters), and nothing else in child 1; a file without it validates.
2. `improvement_add` writes one entry and commits, needing no open task
   and no `ownerInstruction`, and writes nothing else: it adds and
   changes no node, task or decision.
3. The view writes one entry from a control on a node in one action, the
   place attached from the page and not typed, the answer shown on the
   page (P5-N087); child 2 carries it on the decision panel and every
   page.
4. `task_close` carries `faults`, at most five entries of a kind and 200
   characters; the service writes each as an entry with `source: session`
   and the task's node as its place, and a close with none is accepted
   and counted as none.
5. One view page lists the open entries, newest first, each with its
   place as a link, its source and text.
6. The service writes an entry for each of its own symptoms — a fire
   whose session opened no task, an unhandled error answered to a caller,
   a refused `task_close`, a task closed `stale` — naming the node, step
   and time it saw.
7. The list holds open entries only: a closed entry is dropped from the
   state file in the commit that closes it, its record standing in the
   journal; the check warns, never errors, at 200 open entries, and no
   entry is refused for want of room.
8. The triager groups open entries by `cause` with a one-line reason,
   leaving one it cannot place ungrouped rather than guessing.
9. A cause with two or more entries, or one entry whose place stopped a
   task, gets exactly one proposed node, added by the service with
   `start: approve`, its entries naming it, and named in the triager's
   batch.
10. `measures_read` answers the seven measures part 3 tables, D605's
    answer, over five windows — the last 7 days and each of the 4 weeks
    before — each naming the value it returns, its unit, its direction
    and its source; the view shows each as a trend, a window with no
    line answering null with its reason (RU-019).
11. Every measure rests on a field of the state file or a named journal
    event and none on a text match of a note. Two events are new,
    `step-offered` and `close-refused`; decision wait and lead time take
    fields instead, `opened` on the decision and `added` on the node
    (the specification's refinements 1 and 2). A measure that overlaps a
    P6-N011 figure cites it, and `run_read` is unchanged.
12. A review is due 7 days after the last one closed, or at once on a
    cause that stopped a task; when due the service adds one review node
    under `improve.reviewParent`, `specified` with `nextStep: execute`,
    and absent that setting adds none and warns.
13. A review reads the open entries, the measures and the whole tree and
    proposes at most five improvements, each with its evidence and the
    figure it should move with that figure's value then; the proposals
    are the asks of its first close, and the accepted ones are added as
    nodes under a second task on the same node.
14. `flow_set` records a flow's name, ordered steps and bounds
    (`maxSteps`, `maxMinutes`, `needsAtHand`), the flows first defined
    being part 5's four, D606's answer; the service answers per flow the
    share of runs inside the bounds and the median steps and minutes
    against them, counting only the steps it can see — its own calls and
    the view's actions, that limit named in the answer — counts the
    flow's entries against its adherence, and shows a run against its
    bounds while it is still going.
15. The next review records, for each improvement accepted and done
    since the review before, the figure it named then and now and
    whether it moved, whichever way it falls (RU-019); one that moved a
    measure the right way while reducing adherence, or the reverse,
    opens one decision naming both figures, with amending the defined
    ideal among its options.
16. An entry about the orchestrator written in a hosted project's own
    file is copied into this project's list, naming the project and the
    entry it came from; one about the project's own product stays there,
    and absent `about` reads as the project's own.
17. The process pages carry the loop: how-we-work gains a section; the
    state model gains `improvements` and `flows`; the task loop names
    `improvement_add`, `flow_set` and `measures_read` and says the first
    needs no task; docs/vocabulary.md gains a row for the two ratified
    terms and each term here the owner ratifies; the review's criteria
    stand in one page.
18. No pull request of this node edits a file the service owns, and `npm
    run check`, `npm test`, `npm run lint` and `npm run format` pass at
    each pull request's head here, with the service repository's own
    checks passing at its.

## Not this node's work

Measuring what the service cannot see: a session's reading and the
owner's searching are recorded by the actor, never inferred.

Replacing docs/open-risks.md: D607 moves **a session's fault at close**
to the list and leaves the register its standing risks (R7, R10 and the
rest). The owner's refinement draws the line: a simple fault is an
entry, and so is a **mitigation** of a known risk; an **unmitigated
open risk** is not, and stays in the register. Until child 1 lands
there is no list, so a fault raised before then still goes there.

## Terms introduced

All five **ratified as written** by D608, answered 2026-12-07, joining
the owner's own two in the node's note — an improvement entry and an
improvement review — for seven terms in all, which child 9 gives rows
in docs/vocabulary.md.

- **ideal flow**: a named record of a process's ordered steps and its
  bounds, against which the service measures the real flow.
- **adherence**: the share of a flow's runs inside its bounds, with the
  entries attached to that flow counted against it.
- **departure**: one run's excess over a flow's bounds, or one recorded
  instance of searching, delay or distraction within it.
- **value measure**: one of the project's fixed measures, each naming the
  value it returns, its unit and its direction.
- **bare fire**: a fire whose session opened no task.
