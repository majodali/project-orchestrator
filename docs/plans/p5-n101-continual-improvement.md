# Continual improvement built into the orchestrator (P5-N101)

Status: planned (T947, 2026-12-07). Child of P5-N001, the view and the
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

**Settled here**: every design question the six parts below answer, and
the children and their order. **The owner's**, asked here as four
**parked** decisions — they stop no step and block only this node's done
move (runs.md, The parked decision), so the slices are built while the
words wait: the measure set, the first ideal flows, whether the list
replaces docs/open-risks.md for a session's fault (D529), and the terms
introduced. D529's rule that one occurrence gets no node stands either
way.

## What was measured

Read at commit `8ac1499`: both journal files under `orchestration/` and
the state file; each figure repeatable by the method named.

- **The plan today**: 491 nodes, 928 tasks, 579 decisions, 7 open; the
  state file 2,458,088 bytes; the journal 6,082 lines, 32 event kinds.
- **Bare fires**: of 606 `fired-session` lines, **81 (13.4%)** name a
  session that opened no task — 13 in November, 68 in December. Method:
  the suffix of `fired-session.sessionId` (`cse_…`) matched against the
  `session` field of every journal line carrying a `T` task, the prefixes
  differing. D597 asks the owner about this fault on one node; the figure
  says it is general.
- **Rework**: 216 execute tasks beyond the first on 106 of the 224 nodes
  that have had one; 12 tasks `stale`, 142 `blocked`, 73
  `needs-judgment`; `merge-refused` 34 times.
- **Decision wait, approximate**: over the last 60 closed decisions whose
  two ends can be found, the median wait is **1.9 hours**, the mean 3.9,
  the longest 18.4; **1 of the 60** was closed by the owner in the view,
  the rest by sessions under the D423 trial (D486, D547). Approximate
  because the open end is a text match, which finds both ends of only
  **237 of 530** closed decisions — the reason for criterion 11.

## 1. The list, and the three ways in

`improvements`, an optional top-level array of the state file beside
`nodes`, `tasks`, `decisions`, `fences`, `lines` and `highlights`, absent
until the first write as `highlights` is (P5-N052) and `lines` will be
(P5-N099): a file without it validates, so no hosted project's file is
invalidated. An entry holds six fields and, in child 1, nothing else:
`id`, `IE-1` upward, minted by the service; `at`, the service's clock;
`source`, one of `owner`, `session`, `service`; `by`, the writer's own
identifier or the service component that saw it; `place`, exactly one of
a node, a decision, a task, a view page path or a tool name, attached by
whatever writes the entry and never typed; and `text`, 1 to 240
characters, one line. Later slices add `cause` and the proposed node
(part 2), the flow a departure belongs to (part 5), and `about` (part 6).

`improvement_add(place, text, source, session, idempotencyKey)` writes
one entry and commits, one call one commit. It is the one write that
needs **no open task**: friction is met by a session holding no task, by
the view and by the service itself, and a notice that needs a claim is a
notice not taken. It is no route around the task rule, writing nothing
but an `improvements` entry — it adds and changes no node, task or
decision. The three ways in:

- **The owner**: one control on a node in the view — one action, a line
  of text, the place attached from the page, the answer shown as every
  other operation's is (P5-N087). Child 2 carries the same control on the
  decision panel and every page.
- **A session**: `task_close` gains `faults`, shaped as `findings`
  already is, each written as an entry on the task's node. D529's rule
  for when a fault gets a node stands; where a fault is *recorded* moves
  from docs/open-risks.md, by hand, to the list, by the service — the
  third ask.
- **The service**: its own symptoms, where it sees them — a bare fire, an
  unhandled error answered to a caller, a refused `task_close`, a task
  closed `stale`.

The list holds **open** entries only. An entry is closed when a review
has read it and either a node carries it or the review records that none
will; it is dropped from the state file in that commit, its record
standing in the journal (`improvement-recorded`, `improvement-closed`)
and in git. At 200 open entries the check warns, naming the count — a
long list is itself a finding — and nothing is refused for want of room:
a refused notice is a lost notice.

## 2. Sorted by cause

The hourly triager groups open entries by `cause`, a slug it sets with a
one-line reason, leaving one it cannot place ungrouped rather than
guessing. D529 applied to everything: one occurrence stays recorded; a
cause with two or more entries, or one entry whose place stopped a task,
gets one proposed node, added by the service with its entries naming it
and named in the batch the triager already notifies. Such a node is added
`start: approve`: an improvement the owner has not seen does not consume
the loop. A cause that stopped a task also makes a review due at once —
the early route the owner asked for.

## 3. The measures

`measures_read(project, from, to)` answers the project's fixed set over
five windows — the last 7 days and each of the 4 weeks before — and the
view shows each as a trend; a window with no line answers null with its
reason (RU-019). The set drafted, the owner's to approve:

| Measure | The value it returns | Unit, direction | Source |
|---|---|---|---|
| Decision wait | The owner's own time, while the loop stands still | Median and 90th-percentile hours, lower better | `decision-opened`, `decision-closed`, split by who closed |
| Offered-step wait | Ready work not being worked | Median hours, lower better | `step-offered`, a task's `opened` |
| Bare fires | Fires that bought nothing | Count and share of fires, lower better | `fired-session` against the tasks' sessions, as P6-N011 defines |
| Rework and refusals | Work done twice | Execute tasks after a `blocked` verify, per node and in all; refused closes and merges; lower better | The tasks, `close-refused`, `merge-refused` |
| Cost per node done | What a finished node costs | Tokens by type, per node and per role, no-cost tasks named | The tasks' `tokens` and `costSource` (P6-N011) |
| Hand actions | Work the orchestrator left to the owner | Count by `kind`, hand merges named as a gap, lower better | `state-written` whose session is the view's own (runs.md) |

**No measure rests on a text match of a note**: such a match found
both ends of only 237 of 530 closed decisions. Each rests on a field
of the state file or a named journal event, and the events this set
needs — `decision-opened`, `decision-closed`, `step-offered`,
`close-refused` — are written by the service here. These are the
project's measures over time; P6-N011's stay one run's own, and where
the two overlap the definition is P6-N011's.

## 4. The review

A review is due 7 days after the last one closed — weekly at the least,
as the owner asked — or at once on a cause that stopped a task. When due,
the service adds one review node under the project's
`improve.reviewParent`, `specified` with `nextStep: execute`; absent that
setting it adds none and the check warns, naming the project. Nothing new
fires it: the implementer's scheduled task takes it like any other
offered step. The review reads the open entries, the measures and the
whole tree — P5-N093's whole-tree read is one part of it — and writes
`docs/reviews/<date>-improvement-review.md`, proposing **at most five**
improvements, each with its evidence and the figure it should move, with
that figure's value now. The proposals go to the owner as the asks of the
review's first close, and the accepted ones are added as nodes under a
second task on the same node — the two-task shape P5-N093 uses for its
renames.

## 5. Ideal flows, and confirming an improvement

A flow record, set by `flow_set` in a `flows` section of the state
file: a name, the ordered steps, and the bounds — `maxSteps`,
`maxMinutes` and `needsAtHand`, what the actor must have without
searching for it. The service answers, per flow, the share of runs
inside the bounds and the median steps and minutes against them,
**counting only the steps it can see**: its own calls and the view's
actions. It cannot see a session's reading or the owner's searching, so
a departure it cannot see is recorded as an entry attached to the
flow, counted against its adherence. The three flows drafted, the
owner's to approve: the owner answering an open decision in the view;
a fired session taking its task; the owner accepting a verified node.

Each improvement names the figure it should move and that figure's value
when proposed, and the next review records whether it moved — whichever
way it falls (RU-019): one that did not move is a plan change, not a
failed node. The owner's two-sided rule binds the review: an improvement
must improve the measures or a flow's adherence and not harm the other,
and one that moved a measure the right way while reducing adherence, or
the reverse, opens one decision naming both figures, with amending the
defined ideal among its options.

## 6. Between projects

An entry about a hosted project's own product stays in that project's
list; one about the orchestrator is copied into this project's list,
naming both. Absent `about` reads as the project's own, so no earlier
entry is re-routed by this slice.

## How the work splits

Ten children, in the owner's build order, each writing to one repository;
"this repo" is the coordinating repository. Child 1 is the thin slice and
runs end to end: friction is noticed three ways, lands in one list, and
is read on one page. Each slice is used on this project before the next
is built — the dogfooding the owner asked for.

| # | Child | Repository | After |
|---|---|---|---|
| 1 | The improvement list, the owner's control on a node, and a session's fault at close | service | — |
| 2 | The notice control on every decision and page of the view | service | 1 |
| 3 | The service's own symptoms as entries | service | 1 |
| 4 | The project's measures and their trend in the view | service | 1 |
| 5 | Entries grouped by cause, and the node a repeat gets | service | 1 |
| 6 | The improvement review, due weekly at the least | service | 4, 5 |
| 7 | An ideal flow, its bounds and the departures measured | service | 4 |
| 8 | Each improvement confirmed against the figure it named | service | 6, 7 |
| 9 | The improvement loop in the process pages | this repo | 6 |
| 10 | Entries routed between projects | service | 5 |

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
10. `measures_read` answers the measure set — this document's, or the
    owner's answer to the decision this plan opens — over five windows,
    the last 7 days and each of the 4 weeks before, each figure naming
    the value it returns, its unit, its direction and its source; the
    view shows each as a trend, a window with no line answering null with
    its reason (RU-019).
11. Every measure rests on a field of the state file or a named journal
    event and none on a text match of a note; the service writes the
    events the set needs — `decision-opened`, `decision-closed`,
    `step-offered`, `close-refused`. A measure that overlaps a P6-N011
    figure cites it, and `run_read` is unchanged.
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
    being this document's or the owner's answer to the decision this plan
    opens; the service answers per flow the share of runs inside the
    bounds and the median steps and minutes against them, counting only
    the steps it can see — its own calls and the view's actions, that
    limit named in the answer — and counts the flow's entries against its
    adherence.
15. The next review records, for each improvement accepted and done since
    the review before, the figure it named then and now and whether it
    moved, whichever way it falls (RU-019); and one that moved a measure
    the right way while reducing adherence, or the reverse, opens one
    decision naming both figures, with amending the defined ideal among
    its options.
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
owner's searching are recorded by the actor, never inferred. Replacing
docs/open-risks.md: the register keeps standing risks (R7, R10 and the
rest), and only where a session's fault at close is recorded is in
question — the third ask.

## Terms introduced

Each asked for ratification or striking at this close, the fourth ask;
the owner's own two terms are ratified already, in the node's note.

- **ideal flow**: a named record of a process's ordered steps and its
  bounds, against which the service measures the real flow.
- **adherence**: the share of a flow's runs inside its bounds, with the
  entries attached to that flow counted against it.
- **departure**: one run's excess over a flow's bounds, or one recorded
  instance of searching, delay or distraction within it.
- **value measure**: one of the project's fixed measures, each naming the
  value it returns, its unit and its direction.
- **bare fire**: a fire whose session opened no task.
