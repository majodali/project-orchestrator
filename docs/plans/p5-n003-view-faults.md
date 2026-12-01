# The view's faults and what they cost the owner (P5-N003)

Status: specified (T328, 2026-12-01), revising T323's plan for the
owner's nine items (P5-N001's note) and the six decisions answered on
2026-12-01. This document holds the faults, their pricing and the
disposition of V1 to V6. The target form, the calls, the path scheme
and the path there are in the
[specification](../specs/p5-n003-view-target-form.md), whose X rows
become this node's children at the break down step. Reader: the owner,
and the sessions that work this node and its children, who know
[how we work](../process/how-we-work.md) and nothing else.

## Outcome

A plan names the view's main faults for the owner, in order of cost to
them, gives the view's target form as one page organised around the
node tree, and a path there in changes judged one at a time.

## What was read and measured

Everything below is a count or a measurement, repeatable by the method
named here. Two figures are text matches over the journal and are
marked approximate where they appear.

- **The view as it runs.** majodali/project-orchestrator-service at
  commit `a28139c` (its `main`, 2026-11-30, after pull request #75
  merged P5-N002), served by `npm run dev` with `VIEW_FIXTURE_DIR` set
  to a directory holding this repository's `orchestration/state.json`
  from commit `5580329` and `VIEW_FIXTURE_SHA` set to it. Pages were
  loaded in Chromium at 1440 × 900, device scale 1, measured in page.
- **The plan.** `orchestration/state.json` at `31562c4`: 787,750
  bytes, 192 nodes, 135 of them work nodes, 38 of those live, 209
  decisions, 4 of them open, 312 tasks. T318 and T323 read `772b45b`
  and `5580329`; where a figure is theirs it says so.
- **The record of use.** `orchestration/journal.jsonl` at `22a74a2`,
  1,866 entries, where the owner's own writes carry the session name
  "the owner, in the view": 204 all time.

## The faults, in order of cost to the owner

The order is the owner's recorded occasions multiplied by what one
occasion costs them: a fault met on every page load outranks one met
once a week, and one that takes the owner out of the view outranks one
that only makes a page longer. The last column is this task's
re-pricing, which the owner's item 3 forces (below).

| Fault | Where | How often the record shows it | Re-priced |
|---|---|---|---|
| **F1. The owner is the gate, and most answers are the default** | not a page: the process | 155 of the 179 answered decisions carrying a default took exactly that default (87%); 60 of the 69 answered since 2026-11-24; 24 of 82 task closes since then `needs-judgment` or `blocked` | **up**, and for a new reason |
| **F3. What needs the owner is three screens of forms in a narrow column** | `renderLandingSections`, `src/view/landing.ts`; measured below | every load of `/view` | stands |
| **F7. The criteria have no place of their own** | `src/view/nodePage.ts:213`, the note as one block | 18 of 38 live work nodes carry no document; 64 nodes name criteria in their note | **up**: item 1 asks for them by name |
| **F6. The owner cannot reach the session doing the work** | `taskSchema`, `src/model/schema.ts`: no session field | 57 `fired-session` journal entries carry `sessionUrl`; no page shows it | stands |
| **F2. Answering takes the owner off the list** | `src/view/routes.ts:819`, the redirect to `nodePagePath(node)` after the commit | T318 at `772b45b`: all 50 decisions answered from the view since 2026-11-24; 20 runs of two or more owner writes inside five minutes (approximate, by timestamp) | **down**: item 3 moves most answering out of the view |
| **F5. A decision row does not say what answering will start** | `decisionForm`, `src/view/actions.ts:56`, against `nodeActionSentence`, `src/view/actions.ts:112` | T318 at `772b45b`: all 51 answers since 2026-11-24 were given without one | **down**, and restated: what the view must show is a decision's state and its answer |
| **F4. The owner's jobs outside the view are carried in prose** | no page holds them | T318 at `772b45b`: about 18 of the 51 answers since 2026-11-24 instruct an action the view cannot do (approximate, by text match) | **moves**: item 2 makes an owner's action a node, which is line P3's |

### What item 3 changes, measured

The owner's item 3: "Most user decisions should be handled in an
assistant session rather than in the view. This already happens today
and closing decisions in the view is just redundant signaling. User
reviews and approvals (i.e. process steps) can be completed in the
view."

The record of 2026-12-01 is the first day that holds. Six decisions
were answered (D220 to D225) and the owner made **no writes in the
view at all**; on 2026-11-30 they made 21 view writes against 17
decisions answered. So F2 and F5, which price the cost of answering
inside the view, lose most of their occasions, and what the view must
do well is show a decision's state and its answer and carry the
process steps — reviews and approvals.

**A second finding, which the plan did not have.** Of those six
answers, only two took the offered default; four were the owner's own
words, and three of the four widened or replaced the options the
decision had offered. Against 155 of 179 all time, that is a different
rate, and the difference is where the question was put: a decision put
as options-with-a-default in the view was answered with its default
87% of the time, and the same owner asked in conversation answered in
their own words two thirds of the time. **The form of the question was
shaping the answer.** This does not move F1 — D209 placed it with
P2-N051 and D204, where it stays — but it is evidence F1 did not have,
and ask A6 puts it to the owner.

### F3, measured at 1440 × 900 over `5580329`

| What | Measured |
|---|---|
| Whole page | 22,241 px tall, 131,650 bytes of HTML, 7,207 words |
| Content column | 1,100 px of the 1,440 px window |
| "Needs you" | top 234 px, 10,851 px tall, 359 px wide, 24 rows |
| "Ready", "Running" | top 234 px, the same 10,851 px band, 359 px wide each |
| "Just finished" | top 11,097 px, 2,702 px tall, 359 px wide |
| First row of the tree | top 13,884 px, 15.4 screens of 900 px down |
| On the first screen | 1 of the 24 rows needing the owner; 0 of the 133 tree rows served, of which 95 render open |

T318 read the same page at `772b45b` as 13,295 px and 102,904 bytes,
with the tree at 6,300 px: 67% taller in six days. The layout is what
grows with the plan, and the state file has grown again since, from
758,022 bytes to 787,750.

## What integration between sessions and the view means

The owner's words name "integration between assistant sessions and the
view" without saying what it is. T318 fixed it to three things; items
3, 4 and 5 change two of them and add a fourth.

| Part | Where it is settled |
|---|---|
| From the view to the session: every task names the session that ran it, and the view links it. The service already records this for a fired session (F6); a session that opens a task by hand supplies `session`, which every tool call takes. | X7 |
| From the session to the view: a decision names the task and the session that raised it, so the owner can read what was found before answering. Item 3 moves this into the panel rather than a list row. | X1 |
| What a session says in chat that the view should say: which decision to answer first, which runs failed. Item 4 reverses the third item T318 had here — what an answer will start is said where the answer is given, which item 3 makes the session. | X1 for the first; P2-N080 for the second |
| What the view need not say, because the session does: item 4 — "asks", "what is already covered" and "what changed" are handled in the view for an attached assistant and need not appear in its responses unless asked for. | Not settled here: items 3, 4 and 5 are the process, and ask A5 opens a node for them |

Items 3, 4 and 5 change docs/process/how-we-work.md, the role pages
and CLAUDE.md, whose reporting block caches majodali/methodology
W-008 and is amended upstream. P5-N001's note says they need a node of
their own and are not this line's to decide alone. Ask A5.

## V1 to V6 against the direction and the items

| Change | Stands, changes or is replaced |
|---|---|
| V1, the answer stays where it was given | **Changes, and is worth less.** On one page an answer never navigates, so V1 is a property of X1 and X4, not a node; item 3 moves most answering out of the view, so what is left is reviews and approvals. |
| V2, a decision row says what answering will start | **Changes, and is worth less**, for the same reason: the session says it where the answer is given. What the view keeps is the decision's state and its answer, in the panel (X1). |
| V3, what needs the owner fits a screen | **Replaced** by X2: V3 kept the sections and reflowed them, and the direction removes them. |
| V4, the session on the task | **Stands** as written, as X7. |
| V5, the criteria in their own place | **Changes**: it becomes section 2 of the node panel, X1, which item 1 asks for by name. |
| V6, the owner's jobs listed and ticked off | **Replaced** by item 2: an owner's action is a node, so dependencies are tracked and it is checked against criteria. The view's part waits on line P3 to say how; no child here. |

T323's W1 to W5 are superseded by X1 to X7 in the specification. W1
(the answer form on the node row) is folded into X1's panel, because
item 3 makes the panel, not the row, where a decision is read.

## The earlier view nodes

P2-N039 to P2-N042 stay under P2-N028: the service cannot move a node
to another parent. The owner answered A1 to A4 at T318's close as
D205 to D208, and **none of the four answers is carried into the state
file yet**, read at `31562c4`. The break down step applies all four in
one act, because D208 points P2-N042 at V4, which is not a node until
X7 exists.

| Node | The answer, and what is left to do |
|---|---|
| P2-N039 | D205: remove it. X7 carries the session, X1 the criteria. Still present and `specified`. |
| P2-N040 | D206: strike the feedback half, keep it for the node panel, which is X1. Its note is not yet amended. |
| P2-N041 | D207: remove it. P5-N002 is `done` and recorded the same two numbers (T320, verified by T322). Still present and `specified`. |
| P2-N042 | D208: keep it, waiting on X7 instead of P2-N039. Still has `after: ["P2-N039"]`; cannot be rewired until X7 exists. |

## Criteria

1. At least five faults, each with where it is — a file and line, or a
   page and a measurement — and how often the record shows the owner
   meeting it; and the rule the order follows, with the number each
   fault needs for it.
2. Every number names its method and its source: the state file or the
   journal at a named commit, or a measurement with its browser and
   window size. A text match is marked approximate where it appears.
3. A reader with this repository and the service repository can repeat
   each measurement from what the document says alone.
4. Each fault is re-priced against the owner's item 3, with the
   measurement that moves it, and the re-pricing changes the order or
   says why it does not.
5. "Integration between assistant sessions and the view" is fixed in
   parts, each either a change in the specification or a named node
   elsewhere.
6. For each of V1 to V6: whether it stands, changes or is replaced,
   where it now sits, and whether the owner's items changed what it is
   worth.
7. For each of P2-N039 to P2-N042: the decision that answered it, and
   whether that answer is carried into the state file.
8. Each of the owner's items 1 to 9 is placed: a change in the
   specification's path, a named node it waits for, or an ask.
9. The target form, the calls, the path scheme and the path are
   specified at the depth the work needs, in a document this one names.
10. No change writes to a repository outside this project's approved
    scope (RU-016), and the repository each writes to is named.
11. This document is at most 300 lines and cites every identifier by
    name.
12. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request that carries it.

## Asks

A1 to A4 were carried at T323's close and answered as D222 to D225 on
2026-12-01. These three are new, and none of them gates this node: the
specify step is finished without them.

| Ask | Question | Default |
|---|---|---|
| A5 | Items 3, 4 and 5 are the process, not the view: who answers what and where, what an attached assistant reports, and how it gets work done. Where does the node for them go? | A node under P5-N001, because the owner's words make the view and the session one surface. The CLAUDE.md reporting block's amendment goes upstream to majodali/methodology as its own ask when that node reaches it. |
| A6 | A decision put as options-with-a-default in the view took its default 87% of the time (155 of 179); the same owner asked in conversation answered in their own words in 4 of 6 cases on 2026-12-01. Does that change where F1 belongs? | It stays with P2-N051 and D204 (D209), with this measurement recorded on P2-N051 so its review-regime comparison carries it. |
| A7 | X5 (the view's reads served without a GitHub read) waits on P2-N025, which is `identified` and waits on P4-N008, so it cannot start soon. Is that acceptable? | Yes: X1 to X4 do not need it, and the poll's cost — about 2,400 GitHub API requests per hour of one open tab — is the accepted interim under D220. |

## Risks

- **A change ships to production on its own merge.** Every change in
  the specification writes to majodali/project-orchestrator-service,
  where a merge deploys, and under D204 these nodes start without the
  owner. A failed deploy after the service's own merge is still
  unreported: that is P2-N080, whose own D217, D218 and D219 are open.
- **D204 and the planner's page disagree, and D204 wins.** The role
  page says a child writing to another repository carries
  `start: approve`; D204, a standing decision, says writing to the
  service repository is no longer a reason to wait for the owner. The
  children are entered `start: auto`. If the owner wants the role page
  brought into line, that is a line in the node A5 opens.
- **The owner's items 6 and 9 and the panel's criteria all wait on
  line P3.** X1's criteria section, item 6's rework marking and item
  2's owner-action-as-a-node each need C2 (P3-N027) or C3 (P3-N028),
  both `identified`. The view ships what it can show today and is
  built so only that part changes later.

## Terms introduced

The specification introduces **skeleton**, **panel** and
**quasi-status**, each defined there. This document introduces none:
**job**, which T323 defined for V6, is struck, because item 2 replaces
V6 with an owner's action as a node.
