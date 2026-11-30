# The view's faults, its target form and the path there (P5-N003)

Status: specified (T323, 2026-11-30), revising T318's plan for the
owner's direction of 2026-11-30, recorded on P5-N001 and on this node.
The criteria below are this node's; the changes under "The path to the
target form" become its children at the break down step. Reader: the
owner, and the sessions that work this node and its children, who know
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
- **The plan.** `orchestration/state.json` at `5580329`: 758,022
  bytes, 189 nodes, 133 of them work nodes, 204 decisions, 12 of them
  open, 308 tasks.
- **The record of use.** `orchestration/journal.jsonl` at `772b45b`,
  1,771 entries, where the owner's own writes carry the session name
  "the owner, in the view": 187 all time, 73 since 2026-11-24. The
  counts under "The faults" are T318's readings at that commit.

## The faults, in order of cost to the owner

The order is the owner's recorded occasions multiplied by what one
occasion costs them: a fault met on every page load outranks one met
once a week, and one that takes the owner out of the view outranks one
that only makes a page longer.

| Fault | Where | How often the record shows it |
|---|---|---|
| **F1. The owner is the gate, and most answers are the default** | not a page: the process | 51 decisions answered since 2026-11-24, 47 with exactly their own default (all time 142 of 161 that carried one, 88%); median 4.2 h from raised to answered, 90th percentile 16.3 h, longest 23.5 h over 35 decisions raised since 2026-11-20; 24 of 72 task closes `needs-judgment` or `blocked` (journal at `772b45b`) |
| **F2. Answering takes the owner off the list** | `src/view/routes.ts:819`, the redirect to `nodePagePath(node)` after the commit | all 50 decisions answered from the view since 2026-11-24; 20 runs of two or more owner writes inside five minutes (approximate, by timestamp) |
| **F3. What needs the owner is three screens of forms in a narrow column** | `renderLandingSections`, `src/view/landing.ts`; measured below | every load of `/view` |
| **F4. The owner's jobs outside the view are carried in prose** | no page holds them | about 18 of the 51 answers since 2026-11-24 instruct an action the view cannot do (approximate, by text match) |
| **F5. A decision row does not say what answering will start** | `decisionForm`, `src/view/actions.ts:56`, against `nodeActionSentence`, `src/view/actions.ts:112` | all 51 answers since 2026-11-24 were given without one |
| **F6. The owner cannot reach the session doing the work** | `taskSchema`, `src/model/schema.ts`: no session field | 48 `fired-session` journal entries have carried `sessionUrl` since 2026-11-27; no page shows it |
| **F7. The criteria have no place of their own** | `src/view/nodePage.ts:213`, the note as one block | 23 of 37 live work nodes carry no document, 57 name criteria in their note (state file at `772b45b`) |

F1 is the largest in the record and no change here reduces it. D209
placed it with P2-N051 and D204, where it stays.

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
grows with the plan.

## What integration between sessions and the view means

The owner's words name "integration between assistant sessions and the
view" without saying what it is. This plan fixes it to three things.

| Part | Where it is settled |
|---|---|
| From the view to the session: every task names the session that ran it, and the view links it. The service already records this for a fired session (F6); a session that opens a task by hand supplies `session`, which every tool call takes. | V4 |
| From the session to the view: a decision row names the task and the session that raised it, so the owner can read what was found before answering. | W1 |
| What a session says in chat that the view should say: which decision to answer first, what an answer will start (F5), which runs failed. | W1 for the first two; P2-N080 for the third |

## The view's target form

The owner's direction, recorded on P5-N001 and on this node: one page,
background calls rather than refreshes, no whole state document per
action, persistent folds, organised around the node hierarchy.

**The calls the page makes.** Sizes are of the JSON an answer would
carry, computed over `orchestration/state.json` at `5580329` from the
fields named.

| Call | Answers | Measured |
|---|---|---|
| `GET /view` | the shell and the whole tree, server-rendered as today | 131,650 bytes today |
| `GET /view/api/tree` | the skeleton: each node's id, title, stage, class, parent, start and hold kind, with the counts beneath it | 23,680 bytes for 189 nodes |
| `GET /view/api/attention` | the attention set: open decisions with their options and defaults, and the nodes whose start waits | 8,008 bytes for 12 open decisions |
| `GET /view/api/node/<id>` | one node's panel: the node with its note, its tasks and its decisions | median 2,052 bytes, 90th percentile 7,343, largest 39,275 (P2-N073) |
| `GET /view/version` | the default branch's SHA, unchanged from P5-N002 | unchanged |
| `POST /view/decision/<id>/close`, `POST /view/node/<id>/action` | the changed node's panel and the changed counts, in place of a 303 to a whole page | one panel, as above |

Skeleton and attention set together are 31,688 bytes, 4.2% of the
state file. The largest ordinary answer is one node's panel, and the
only call carrying the whole plan is `GET /view`, which a caller asks
for by loading the page: the bound P2-N081 wants on the view's side,
taken at W4 and W5.

**Where state lives.** In the browser, under one key per deployment in
`localStorage`: which nodes are folded, which unfold mode is chosen,
the scroll position. Nothing about the plan is stored there, so a
cleared store loses only the folds, and `?open=` stays as the
shareable link and the no-script default. Today the fold state is the
server's and is lost on every reload, and folding changes what is
served by at most 72 bytes: `/view` answers 131,609 bytes at
`?open=roots` and 131,681 at `?open=all`. The whole tree is served
however it is folded. Ask A3.

P5-N002's poll stays: `GET /view/version` every `POLL_MS` (3,000 ms,
`src/view/appScript.ts`) against `VERSION_CACHE_MS` (2,000 ms,
`src/view/routes.ts`), so a commit shows within about five seconds.
What changes is what the page fetches when the SHA differs: the
skeleton, the attention set and the panels it has open, not the whole
page. P5-N002's click feedback, its typed-text guard and its
fold-keeping body replacement are kept; the replacement narrows to the
parts that changed.

## The tree as the organising form

`NodeClass` in `src/model/check.ts` already gives nine classes, with
labels in `NODE_CLASS_LABELS`. The three lists the direction removes
are projections of them: "Needs you" is `gated` plus any node carrying
an open decision, "Ready" is `actionable`, "Running" is `in-flight`.
Nothing new has to be computed. `countBelow` in `src/view/treePage.ts`
already sums owner, in-flight and decision counts over a subtree, and
`flags` renders two of them: at `5580329` the page carries 11
`data-below-owner` flags and 13 `attention` marks. Three things are
missing. First, `actionable` is counted nowhere and `needsAttention`
ignores `in-flight`, so a ready or running branch gets no flag: each
ancestor row carries a count for each of the three statuses. Second,
the flag is prose at the end of a row, and it has to read at a glance
down a tree 8,107 px tall. Third, nothing moves the owner to the next
node that needs them: a control moves the selection to the next such
node in tree order, unfolds the path to it and opens its panel,
without leaving the page.

**A hard ordering constraint.** At `5580329` all 12 answer forms are in
"Needs you" and the tree carries none: `form.decide` matches 12 times
on `/view` and 0 times inside `ul.tree`, which holds 12 decision lines
with an "answer" link only. Remove the lists before the form is in the
tree and the owner loses one-click answering. W1 comes before W3.

## What is kept for a reader without scripts

`GET /view` keeps rendering the whole tree server-side; the script
replaces that tree in place and fetches panels, and never creates it.
The two write paths stay real HTML forms with real `action` attributes,
as `src/view/appScript.ts` requires to take a submit over, so a submit
without scripts is an ordinary navigation. The
Content-Security-Policy is unchanged (`VIEW_SECURITY_HEADERS`,
`src/view/html.ts`): `default-src 'none'`, `script-src 'self'`,
`style-src 'sha256-…'`, `connect-src 'self'`, `form-action 'self'`,
`frame-ancestors 'none'`, `base-uri 'none'`. Every call above is
same-origin, so `connect-src 'self'` already allows it; no inline
script, no third-party code. Sign-in is unchanged:
`POST /view/sign-in` exchanges the token for the cookie, sent with
`Path=/view`, so every `/view/api/…` call carries it. One thing is new:
a background call whose cookie has expired must answer `401` with no
body, not the `303` a document request gets, so the page can say
"signed out" instead of swallowing a sign-in form. Ask A2.

## The path to the target form

Each row is one node, a child of P5-N003, shippable and judged alone.
Each writes to majodali/project-orchestrator-service (standing scope,
RU-016) and starts by itself (D204). No step is a rewrite of the view
in one act, and every judgement is met by the recorded result whichever
way it falls (RU-019). W1 is the thin slice that runs end to end: one
renderer, one test, one deploy. W1 to W5 are a chain; V4 and V6 sit
beside it, and nothing else runs in parallel.

| Change | What changes | Judged by | Order |
|---|---|---|---|
| **W1. The answer form on the node, in the tree** | Every open decision's form renders on its node's row in the tree, with the sentence naming what each option will start (V2, built from `offerOn` as `nodeActionSentence` is) and the task and session that raised it. The four sections stay. | A test; and the count of `form.decide` inside `ul.tree`, and the distance to the first answerable row, before and after. | First, alone |
| **W2. One node's panel, fetched** | `GET /view/api/node/<id>` answers one node's panel; a click on a row opens it in place instead of navigating to `/view/node/<id>`, which keeps answering as it does. The panel gives the criteria their own heading, from the note where the note holds them (V5, and P2-N040's surviving half, D206). | A test; the panel's bytes against the 131,650-byte page; and the distance from the top of P2-N073's panel to its first criterion, against the 46,006-byte node page. | After W1 |
| **W3. The lists replaced by statuses in the tree** | "Needs you", "Ready" and "Running" go. Each ancestor row carries the count beneath it for each of the three statuses, and a control moves to the next node that needs the owner. | At 1440 × 900 over the state file at the commit the pull request names: the page's bytes and height, the nodes needing the owner reachable without scrolling, and the distance to the first tree row, before and after. | After W2 |
| **W4. The tree served as data, and the folds kept** | `GET /view/api/tree` answers the skeleton; on a changed SHA the page replaces the tree from it instead of re-fetching the whole page; folds and the unfold mode live in `localStorage` and survive a reload. | The bytes fetched on one update, before and after; and a test that a reload keeps the folds. | After W3 |
| **W5. An action answers a fragment** | The two write paths answer the changed node's panel and the changed counts instead of a 303 to a whole page, and a no-script submit still works. | The bytes of an action's answer, before and after; and a test of both paths with the script and without. | After W4 |
| **V4. The session on the task** | The task record gains `session`; `task_open` records it; the fire writes what it already journals; the panel and the task page show it, linked when it names a Claude session. | A test; and the share of tasks opened after the deploy that show a link. | Alone, at any time: it changes the schema and this repository's pin, which is P2-N042 |
| **V6. The owner's jobs, listed and ticked off** | A decision whose answer asks the owner to act outside the view leaves a job on the node, shown until the owner marks it done (F4). The largest of the set and the least settled: it needs its own specify step before it is cut. | The count of answers carrying an outside-the-view instruction in the four weeks after it ships, counted as F4 counts them. | After W3 |

## V1 to V6 against the direction

| Change | Stands, changes or is replaced |
|---|---|
| V1, the answer stays where it was given | **Changes.** On one page an answer never navigates, so V1 is a property of W1 and W5, not a node of its own. |
| V2, a decision row says what answering will start | **Stands**, folded into W1's row. |
| V3, what needs the owner fits a screen | **Replaced** by W3: V3 kept the sections and reflowed them, and the direction removes them. |
| V4, the session on the task | **Stands** as written, as its own node. |
| V5, the criteria in their own place | **Changes**: it becomes part of the node panel, W2. |
| V6, the owner's jobs | **Stands**, untouched by the direction. |

## The earlier view nodes

P2-N039 to P2-N042 stay under P2-N028: the service cannot move a node
to another parent. The owner answered A1 to A4 at T318's close, and
**none of the four answers is carried into the state file yet**, read
at `5580329`. The break down step applies all four in one act, because
D208 points P2-N042 at V4, which is not a node until then.

| Node | The answer, and what is left to do |
|---|---|
| P2-N039 | D205: remove it. V4 carries the session, W2 the criteria. Still present and `specified`. |
| P2-N040 | D206: strike the feedback half, keep it for the node panel, which is W2. Its note is not yet amended. |
| P2-N041 | D207: remove it. P5-N002 recorded the same two numbers. Still present and `specified`. |
| P2-N042 | D208: keep it, waiting on V4 instead of P2-N039. Still has `after: ["P2-N039"]`; cannot be rewired until V4 exists. |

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
4. "Integration between assistant sessions and the view" is fixed in
   parts, each either a change here or a named node elsewhere.
5. The target form names each call the page makes, what it answers and
   its measured size, and names the largest ordinary answer and the one
   call that carries the whole plan (P2-N081).
6. The target form says where the view's own state lives, what it holds
   and what is lost when it is gone, and how a page stays current
   without a reload and what of P5-N002 it keeps.
7. The statuses a node shows are named against the `NodeClass` values
   of `src/model/check.ts`, and each of "Needs you", "Ready" and
   "Running" is mapped to one of them. The document says how an
   ancestor reflects the statuses beneath it, what is already there,
   what is missing, and how the owner reaches the next node that needs
   them without leaving the tree.
8. The document says what a reader without scripts gets, names the
   Content-Security-Policy directives the target form works within, and
   says what sign-in answers to a background call.
9. The path is a chain of at most eight changes, each one node, each
   shippable and judged alone, with what it may run beside; no step is
   a rewrite of the view in one act; and it names at least one hard
   ordering constraint with the measurement that establishes it.
10. The first change in the path runs end to end and touches one
    renderer and its test.
11. Each change's judgement names what is measured before and after, or
    the test that shows it, and is met by the recorded result whichever
    way it falls (RU-019).
12. For each of V1 to V6: whether it stands, changes or is replaced,
    and where it now sits.
13. For each of P2-N039 to P2-N042: the decision that answered it, and
    whether that answer is carried into the state file.
14. No change writes to a repository outside this project's approved
    scope (RU-016), and the repository each writes to is named.
15. The document is at most 300 lines and cites every identifier by
    name.
16. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass on the pull request that carries it.

## Asks

Carried to the owner at T323's close. They gate this node, so the
break down step waits on them.

| Ask | Question | Default |
|---|---|---|
| A1 | What happens to "Just finished", which the direction does not name? | A page of its own, reached from the header: the tree is the landing, and nothing is lost. |
| A2 | Does the view keep working without scripts, for every page and every action? | Yes, keep it: the forms are already real forms, so the cost is the server-side tree renderer alone. |
| A3 | Where does the view's own state live, so that folds persist? | The browser's `localStorage`, one key per deployment, with `?open=` kept as the shareable link. |
| A4 | Are the new paths designed under P2-N057's project prefix now, or added flat and moved later? | Under the prefix now: P2-N057 is specified and already has to widen `acceptsPost`'s regexes. |

## Risks

- **A change ships to production on its own merge.** Every change here
  writes to majodali/project-orchestrator-service, where a merge
  deploys, and under D204 these nodes start without the owner. A failed
  deploy after the service's own merge is still unreported: that is
  P2-N080, held for the owner's approval to start.
- **D220 and D221 are open on P5-N002 and bear on this path.** D220
  accepts the 16 GitHub round trips an action costs; W5 reduces what is
  served, not how many round trips the write takes. D221 leaves the
  poll's GitHub cost unbounded; W4 adds a skeleton fetch per change on
  top of it.

## Terms introduced

- **Skeleton**: the tree without its text — each node's id, title,
  stage, class, parent, start and hold kind, with the counts beneath
  it — the answer of `GET /view/api/tree`.
- **Panel**: one node's detail, fetched and shown inside the tree page,
  in place of navigating to its node page.
- **Attention set**: the open decisions and the nodes whose start waits
  for the owner, the answer of `GET /view/api/attention`.
- **Job**: a thing the owner must do outside the view, left on a node
  by the answer that asked for it, shown until they mark it done (V6).
