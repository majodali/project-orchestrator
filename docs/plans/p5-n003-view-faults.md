# The view's faults and a first set of changes (P5-N003)

Status: planned (T318, 2026-11-30). The criteria below are this
node's; the changes in "The first set of changes" become its children
at the break down step.

Reader: the owner, and the sessions that work this node and its
children. The reader knows [how we work](../process/how-we-work.md)
and nothing else.

## Outcome

A plan names the view's main faults for the owner, in order of cost to
them, with a first set of changes small enough to try and judge one at
a time.

## What was read and measured

Everything below is a count or a measurement, not taste. Each is
repeatable by the method named here.

- **The view as it runs.** majodali/project-orchestrator-service at
  its `main`, cloned 2026-11-30, served by `npm run dev` in preview
  mode (`VIEW_FIXTURE_DIR`) over this repository's
  `orchestration/state.json` at commit `772b45b`. Pages were loaded in
  Chromium at 1440 × 900, device scale 1, and measured in the page.
- **The plan.** `orchestration/state.json` at `772b45b`: 187 nodes,
  132 of them work nodes, 187 decisions, 303 tasks.
- **The record of use.** `orchestration/journal.jsonl` at `772b45b`,
  1,771 entries. The owner's own writes carry the session name "the
  owner, in the view": 187 all time, 73 since 2026-11-24.

Two figures below are text matches over the journal and are marked
approximate where they appear: the count of answers that send the
owner outside the view, and the count of runs of owner writes close
together in time.

## The faults, in order of cost to the owner

The order is the owner's recorded occasions multiplied by what one
occasion costs them: a fault met on every page load outranks one met
once a week, and a fault that takes the owner out of the view
outranks one that only makes a page longer. Each fault gives its own
count, so the order can be checked against the numbers.

### F1. The owner is the gate, and most answers are the default

Since 2026-11-24 the owner answered 51 decisions. 47 of the 51 were
answered with exactly the text of the decision's own default (all
time: 142 of 161 that carried one, 88%). The median time from a
decision being raised to its being answered is 4.2 hours; the 90th
percentile is 16.3 hours and the longest 23.5 hours (35 decisions
raised since 2026-11-20 whose journal entries give both times). 24 of
the 72 task closes since 2026-11-24 closed `needs-judgment` or
`blocked`, so a third of closes stop and wait.

This is the largest cost in the record, and no change in this
document reduces it: what to do about a decision that the default
already answers is the owner's call, and it belongs with P2-N051's
recorded direction (point 4, risk from observable signals) and D204.
It is ask A5, not a change proposed here.

### F2. Answering takes the owner off the list

Every decision answered from the Plan page lands the owner on a node
page. `src/view/routes.ts:819` sends the redirect to
`nodePagePath(node)` after the commit. The owner answered 50
decisions from the view since 2026-11-24, and the journal holds 20
runs of two or more owner writes inside five minutes (approximate,
by timestamp), so the owner walked back to `/view` by hand each time.

### F3. What needs the owner is three screens of forms in a narrow column

Measured on the Plan page at 1440 × 900:

| What | Measured |
|---|---|
| Whole page | 13,295 px tall, 102,904 bytes of HTML, 4,847 words |
| Content column | 1,100 px of the 1,440 px window |
| "Needs you" | 13 rows, 359 px wide, 3,358 px tall; rows 236–340 px each |
| "Ready", "Running" | 359 px wide, 3,358 px tall each, almost all empty |
| "Just finished" | starts at y = 3,603, 2,612 px tall, 359 px wide |
| First row of the tree | y = 6,300 |

Two of the thirteen rows that need the owner are on the first screen.
The tree begins seven screens down. The three sections are laid out
as equal columns, so "Ready" and "Running" hold a 3,358 px column
between them for one line and one row, and each 60-word task summary
under "Just finished" runs to fourteen wrapped lines with 740 px of
empty width beside it.

### F4. The owner's jobs outside the view are carried in prose

About 18 of the 51 answers since 2026-11-24 tell the owner to do
something the view cannot do: dispatch a workflow, provision a
secret, install an app, merge by hand (approximate, by text match on
the answers). The view neither lists those jobs nor records that one
was done, so the next session asks again in a new decision, and the
answer is prose a later session must read.

### F5. A decision row does not say what answering will start

A node action carries a sentence that names what the click changes:
`nodeActionSentence` in `src/view/actions.ts:112`, rendered beside
every action button, for instance "P2-N081 then offers plan to the
planner next, starting without you". `decisionForm`
(`src/view/actions.ts:56`) carries no such sentence. All 51 answers
since 2026-11-24 were given without one.

### F6. The owner cannot reach the session doing the work

The task record has no session field (`taskSchema`,
`src/model/schema.ts`), so the task page shows the model, the token
counts, the times and the pull request, and nothing that reaches the
session. Meanwhile the journal has carried `sessionUrl` on all 48
`fired-session` entries since 2026-11-27. The service already holds
the link; no page shows it.

### F7. The criteria have no place of their own

Since D123 and D137 a node's criteria live in its note: 23 of the 37
live work nodes carry no plan and no specification document, and 57
work nodes name criteria in their note. The node page renders the
whole note as one block (`src/view/nodePage.ts:213`). P2-N073's note
is 17,035 characters; its node page is 6,655 px tall and 4,330 words,
with the criteria set in the same grey as the rest of the note.

## What integration between sessions and the view means

The owner's words name "integration between assistant sessions and
the view" without saying what it is. This plan fixes it to three
things, and only the first is in the first set of changes.

1. **From the view to the session.** Every task names the session that
   ran it, and the view links it. The service already records this for
   a fired session (F6); a session that opens a task by hand supplies
   it as `session`, which every tool call already takes.
2. **From the session to the view.** A session's report and its asks
   are already carried into the view as decisions with options and a
   default. What is missing is the return address: a decision row that
   names the task and the session that raised it, so the owner can
   read what was found before answering.
3. **What a session says in chat that the view should say.** Which
   decision to answer first; what an answer will start (F5); which
   runs failed. The third is P2-N080's subject and stays there.

## The first set of changes

Each is one node, a child of P5-N003, small enough to ship and judge
alone, in this order. Each writes to
majodali/project-orchestrator-service (standing scope, RU-016) unless
it says otherwise, and starts by itself (D204). V1 is the thin slice
that runs end to end: one route, one test, one shipped deploy.

- **V1. The answer stays where it was given.** A decision answered
  from `/view` returns to `/view`, with the answer and the new commit
  shown in place; one answered from a node page still returns there.
  Judged by: a test of both redirects, and the journal's next ten
  owner answers, counted the same way as F2 — the count of runs of
  owner writes inside five minutes, recorded whichever way it falls
  (RU-019).
- **V2. A decision row says what answering will start.** Each option
  of an open decision carries a sentence naming what the plan does
  next if it is chosen, built from `offerOn` as `nodeActionSentence`
  already is. Judged by: a test that every open decision row on
  `/view` and on the node page carries a sentence for each option.
- **V3. What needs the owner fits a screen.** The four sections stop
  being equal columns; a row that needs the owner is one line, with
  its form opened on demand; "Just finished" takes the full width.
  Judged by, at 1440 × 900 over this repository's state file at the
  commit named in the pull request: the number of rows that need the
  owner visible without scrolling, and the vertical distance to the
  first row of the tree, both before and after, recorded whichever
  way they fall (RU-019).
- **V4. The session on the task.** The task record gains `session`;
  `task_open` records it; the fire writes what it already journals;
  the "Running" row, the node page's task table and the task page show
  it, linked when it names a Claude session. Judged by: a test, and
  the share of tasks opened after the deploy that show a link. This is
  the session half of P2-N039 (ask A1) and this repository's pin then
  has to learn the field, which is P2-N042 (ask A4).
- **V5. The criteria in their own place.** The node page shows the
  node's criteria under their own heading, taken from the note where
  the note holds them and from the named document where it does not.
  Judged by: a test over a node of each kind, and the vertical
  distance from the top of P2-N073's node page to its first criterion,
  before and after (RU-019).
- **V6. The owner's jobs, listed and ticked off.** A decision whose
  answer asks the owner to act outside the view leaves a job on the
  node, shown in the view until the owner marks it done. This is the
  largest of the six and the least settled; it needs its own specify
  step before it is cut. Judged by: the count of answers that carry an
  outside-the-view instruction in the four weeks after it ships,
  counted as F4 counts them (RU-019).

V1, V2 and V5 touch one file each and may run at the same time. V3
rewrites the landing layout and should not run beside V1 or V2. V4
changes the schema and this repository's pin, so it runs alone.

## The earlier view nodes

P2-N039, P2-N040, P2-N041 and P2-N042 stay under P2-N028, where they
are: the service cannot move a node to another parent. Each is now
partly overtaken, and what happens to each is an ask, A1 to A4.

| Node | What this plan finds |
|---|---|
| P2-N039 | Its session half is V4. Its criteria half (criterion 15: read the "Criteria" section of the node's document) was written before D123 and D137 and does not fit: 23 of 37 live work nodes have no document to read. |
| P2-N040 | Its feedback half overlaps V1 and V3. Its node-panel half is independent of everything here and untouched by any measurement in this document. |
| P2-N041 | Measures the delay P5-N002 now owns, with its own criteria 1 and 2. Running both would record the same number twice. |
| P2-N042 | Stands exactly as far as V4 does: it adopts the session field here. It cannot be done before V4. |

## Criteria

1. The document names at least five faults, each with where it is — a
   file and line, or a page and a measurement — and how often the
   record shows the owner meeting it.
2. The document states the rule its order of faults follows, and every
   fault carries the number that rule needs, so the order can be
   checked.
3. Every number in the document names its method and its source: the
   state file or the journal at a named commit, or a measurement with
   the browser and window size it was taken at. A figure that is a
   text match is marked approximate where it appears.
4. A reader with this repository and the service repository can repeat
   each measurement from what the document says, with no further
   instruction.
5. The document fixes what "integration between assistant sessions and
   the view" means, in parts that are each either a proposed change
   here or a named node elsewhere.
6. The first set of changes is at most six, each one node, each with
   what changes, how it is judged, and what it may run beside.
7. The first change in the set runs end to end and touches one route
   and its test.
8. Each change's judgement names what is measured before and after, or
   the test that shows it, and is met by the recorded result whichever
   way it falls (RU-019).
9. The document says, for each of P2-N039, P2-N040, P2-N041 and
   P2-N042, what this plan finds about it, and each finding is an ask
   with options and a default.
10. No change proposed here writes to a repository outside this
    project's approved scope (RU-016), and the document names the
    repository each writes to.
11. The document is at most 300 lines and cites every identifier it
    uses by name.
12. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request that carries it.

## Asks

A1 to A4 are the node's own question, "which of P2-N039 to P2-N042
stand, change or go". A5 names the largest fault and asks whose it is.
Each is carried to the owner at `task_close`.

## Risks

- **A change ships to production on its own merge.** Every change here
  writes to majodali/project-orchestrator-service, where a merge
  deploys, and under D204 these nodes start without the owner. A
  failed deploy after the service's own merge is still unreported;
  that is P2-N080, which is held for the owner's approval to start.
- **V3 is judged by a measurement whose target is the owner's taste.**
  Rows visible and pixels to the tree are counted, but whether the
  page reads better is the owner's. The measurement is recorded; the
  judgement stays theirs.
- **V6 may not be one node.** It is listed last and marked as needing
  its own specify step for that reason.

## Terms introduced

- **Job**: a thing the owner must do outside the view, left on a node
  by the answer that asked for it, and shown until the owner marks it
  done (V6).
- **Return address**: the task and session a decision came from, shown
  on the decision (integration, part 2).
