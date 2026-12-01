# The view's target form, specified (P5-N003)

Status: specified (T328, 2026-12-01). The node's
[plan](../plans/p5-n003-view-faults.md) holds the faults, their
pricing and the disposition of V1 to V6; this document holds the
target form and the path there, and its X rows become this node's
children at the break down step. Reader: the owner and the sessions
that work this node and its children, who know
[how we work](../process/how-we-work.md) and nothing else. It does not
design the service's own store, which D221 leaves to P2-N025; it
states only what the view needs from it.

## The answers this is written to

The stage was set back from `specified` to `planned` on 2026-12-01 so
this step could run again over the owner's nine items (P5-N001's note)
and the six decisions answered that day — all six in an assistant
session, four in the owner's own words rather than an offered option,
so the words bind and the option texts do not.

| Answer | What it settles here |
|---|---|
| D220, D221 | The browser never causes a read of GitHub, and each call names where its answer comes from; the present delay of an action is accepted for now, a call that returns at once being P2-N025's |
| D222, D224 | "Just finished" is a node's quasi-status in the hierarchy, not a section and not a page of its own; fold state lives in the browser's `localStorage`, one key per deployment, `?open=` kept as the shareable link |
| D223, D225 | The view requires its script, so one renderer is kept and no script-less fallback is carried; one path scheme runs across the whole service and the view's new calls are born under it |
| Items 1, 7, 8 | A node's detail is a panel beside the tree, in sections, actionable first and the note not first, listing the outcome and criteria and which are met; selecting a node highlights what it depends on and what depends on it, transitive ones lighter |
| Items 2, 3, 6 | Most decisions are answered in an assistant session and the view keeps reviews and approvals; an owner's action is a node, which replaces V6; the view marks nodes worked on unattended, and pause-and-rework waits on line P3 |

## One page, and the calls it makes

Sizes are of the JSON an answer carries, computed from the fields
named over `orchestration/state.json` at commit `31562c4` (787,750
bytes, 192 nodes, 135 work nodes, 209 decisions, 4 open, 312 tasks).
Each row says where the answer comes from, as D221 requires.

| Call | Answers | Where from | Measured |
|---|---|---|---|
| `GET /view/<owner>/<repo>` | the shell and the tree, server-rendered | the state file at the default branch's head | 131,650 bytes at `5580329` (T323) |
| `GET /view/<owner>/<repo>/api/tree` | the skeleton: each node's id, title, stage, kind, parent, start, hold kind, its status and the count beneath it per status | state the service holds, refreshed when the plan changes (X5); the state file until then | 33,350 bytes for 192 nodes, 4.2% of the state file |
| `GET /view/<owner>/<repo>/api/node/<id>` | one node's panel: the node, its tasks, its decisions | the same | median 2,067 bytes, 90th percentile 7,358, largest 39,290 (P2-N073) |
| `GET /view/<owner>/<repo>/api/version` | the default branch's SHA | the same; a GitHub ref read only until X5 | unchanged from P5-N002 |
| `POST /view/<owner>/<repo>/decision/<id>/close` | the changed node's panel and the changed counts, in place of a 303 to a whole page | the write just made | one panel, as above |
| `POST /view/<owner>/<repo>/node/<id>/action` | the same | the same | one panel, as above |

The largest ordinary answer is one node's panel, and the only call
carrying the whole plan is the page load: the bound P2-N081 wants on
the view's side, taken at X3 and X4. **The attention set is gone** —
T323's form had `GET /view/api/attention`, and D222 and the owner's
direction make attention a status on a node, which the skeleton
already carries, so no second call is needed. At `31562c4` the whole
open-decision payload is 2,827 bytes for 4 decisions, riding in the
panels of the nodes that carry them.

## One path scheme across the service

D225's rule, in the owner's words: "if this is about redesigning REST
paths, then we should make them consistent across the whole service."
It is about paths, so the rule applies. The scheme, stated once:
`/<surface>/<owner>/<repo>/<resource>[/<id>][/<verb>]`, `<surface>`
being `mcp` or `view`; a path that exists before a project is chosen
carries none. Every path served today, at commit `a28139c` of
majodali/project-orchestrator-service:

| Path | Method | Where | Under the scheme | Brought into line by |
|---|---|---|---|---|
| `/health` | GET | `src/httpApp.ts:96` | yes, service-wide | — |
| `/mcp/<owner>/<repo>` | ALL | `src/httpApp.ts:168` | yes | — |
| `/mcp` | ALL | `src/httpApp.ts:172` | no, carries no project | P2-N059 |
| `/view`, `/view/node/<id>`, `/view/task/<id>`, `/view/version` | GET | `src/view/routes.ts:649`, `:665`, `:908`, `:540` | no, carry no project | P2-N057 |
| `/view/decision/<id>/close`, `/view/node/<id>/action` | POST | `routes.ts:787`, `:829` | no, carry no project | P2-N057 |
| `/view/sign-in` | GET, POST | `SIGN_IN_PATH`, `routes.ts:147` | yes, before a project is chosen | — |
| `/view/app.js` | GET | `VIEW_APP_SCRIPT_PATH`, `src/view/html.ts:290` | yes, one asset for the service | — |

Four paths conform and `/view/*` (`routes.ts:930`) is the catch-all
404, which follows the scheme; seven depart, in two groups, each with
a node. The calls this document adds are born under
the scheme, so P2-N057 has nothing of theirs to move. `acceptsPost`
(`routes.ts:155`) matches `SIGN_IN_PATH` and the regexes
`DECISION_CLOSE` and `NODE_ACTION`; both widen at the new depth, as
P2-N057's criterion 2 already requires.

## Getting the browser off GitHub

D221, in the owner's words: "we shouldn't poll Github. Rather we
should get notifications from Github and synchronize with project
state in the service. If we decide to keep having the view poll the
service it could be content stored in S3 (via API gateway) rather than
a Lambda request. At some point we could consider a websocket
connection rather than polling."

What polling costs today, read in the service's source at `a28139c`.
`GET /view/version` answers from `versionCache` while it is younger
than `VERSION_CACHE_MS` (2,000 ms, `routes.ts:322`) and otherwise
calls `resolveRef(undefined)`, which makes two GitHub API requests —
`GET /repos/<owner>/<repo>` (`fetchDefaultBranch`,
`src/planRegister/registerFetcher.ts:189`) and
`GET /repos/<owner>/<repo>/commits/<ref>` (`resolveCommitSha`,
`registerFetcher.ts:208`) — plus whatever `getInstallationToken`
costs. `POLL_MS` is 3,000 ms (`src/view/appScript.ts:50`), longer than
the cache, so every poll of one visible tab misses: **1,200 polls and
about 2,400 GitHub API requests per hour of one open tab**, the cache
capping the GitHub side at 1,800 misses an hour however many tabs.

Three steps, in order. (1) **Now**: the page keeps P5-N002's poll, at
that cost; the interim, not the target form. (2) **X5**: the service
holds project state, refreshed when the plan changes, and the view's
reads come from it without a GitHub read and without a Lambda call per
read — content in S3 behind API Gateway, as the owner names — so the
browser never causes a GitHub read; the service side is P2-N025. (3)
**Later**: a push connection in place of polling, an option recorded
and not specified here.

**Where the view's own state lives.** In the browser, under one key per deployment in `localStorage` (D224):
which nodes are folded, which unfold mode is chosen, the scroll
position, which node is selected, and the SHA the owner last had open
(used by item 6, below). Nothing about the plan is stored there, so a
cleared store loses only those, and `?open=` stays as the shareable
link. Today the fold state is the server's and is lost on every
reload, and the whole tree is served however it is folded: `/view`
answers 131,609 bytes at `?open=roots` and 131,681 at `?open=all`, a
difference of 72 bytes (T323 at `5580329`).

## The tree as the organising form

`NodeClass` in `src/model/check.ts` gives nine classes, with labels in
`NODE_CLASS_LABELS`. The three lists the direction removes are
projections of them: "Needs you" is `gated` plus any node carrying an
open decision, "Ready" is `actionable`, "Running" is `in-flight`, so
nothing new has to be computed for those three. D222 adds a fourth, a
**quasi-status**: a node whose own task closed, or which reached
`done`, within a bounded recency carries a mark for that long and then
stops. It is not a stage — it is derived from a task's `closed`
timestamp and gates nothing. At `31562c4`, 10 tasks closed in the last
24 hours, on 7 nodes with 6 distinct ancestors, so the mark is sparse
enough to read.

**How an ancestor reflects what is beneath it.** `countBelow` in
`src/view/treePage.ts` already sums owner, in-flight and decision
counts over a subtree, and `flags` renders two of them. Three things
are missing. `actionable` is counted nowhere and `needsAttention`
ignores `in-flight`, so a ready or running branch gets no flag: each
ancestor row carries a count for each of the four statuses, the
quasi-status included. The flag is prose at the end of a row, and it
has to read at a glance down a tree whose first row sat 13,884 px down
at `5580329`. And nothing moves the owner on: a control selects the
next node that needs them in tree order, unfolds the path to it and
opens its panel, without leaving the page.

**The dependencies of the selected node** (item 7). Selecting a node
highlights, in one colour, the nodes whose outcomes it requires, and
in a second the nodes that require its own; transitive ones in lighter
shades of the same two. Today the edges are the `after` lists: at
`31562c4` there are 63 edges over 47 nodes, 45 nodes have at least one
node depending on them, and the largest transitive sets are 12
upstream (P3-N016) and 12 downstream (P2-N054) — small enough to
highlight without a legend. C2 (P3-N027) replaces `after` with
labelled edges; the highlighting then reads those, unchanged
otherwise.

**A hard ordering constraint.** At `5580329` all 12 answer forms were
in "Needs you" and the tree carried none: `form.decide` matched 12
times on `/view` and 0 inside `ul.tree`, which held 12 decision lines
with an "answer" link only. Remove the lists before the panel carries
the forms and the owner loses one-click answering. **X1 comes before
X2.**

## The node panel

One panel, beside the tree, opened when a node is selected (item 1),
in sections that open and close with what is actionable first and the
long note last (item 8): (1) **what this node needs from you** — its
open decisions with their forms and its approval action where its
start waits, which is what item 3 leaves the view; (2) **outcome and
criteria**; (3) **tasks**, each with its step, status, model, pull
request and the session that ran it (X7); (4) **dependencies**, each a
link that selects that node; (5) **the note**, folded shut.

**Which criteria are met, today and later.** No field records it. A
node carries `id, kind, title, outcome, stage, parent, repository,
after, hold, start, docs, done, note`; a task carries `id, node, step,
status, role, model, tokens, opened, closed, base, ref, pr, summary,
notes`. Neither names a criterion. So section 2 shows, from what
exists: the `outcome` field, which is a record; the criteria as the
text where they live, the note or a link to the node's plan or
specification document — at `31562c4`, 18 of 38 live work nodes carry
no document and 64 nodes name criteria in their note, so the panel
reads the note, cannot parse it, and shows the text with its source
and never a tick; and one met-or-not judgement for the whole node from
its check child's verify task, `closed` meaning every criterion was
met and `blocked` meaning one was not, with the unmet ones in that
task's summary (69 verify tasks have run, 49 `closed`, 15 `blocked`).
Once C2 (P3-N027) puts an evidence kind on each criterion, section 2
shows one row per criterion with what shows it met, and it is built so
section 2 is the only part that changes then.

**What folding the note buys.** At `31562c4` the largest panel is
P2-N073's at 39,290 bytes, of which its note is 17,035; without the
note the largest is 22,154 and the median 1,532 rather than 2,067.

## Nodes worked on unattended, and rework

Item 6 has four parts; two are the view's at **X2** and two wait.
Marking nodes worked on unattended is the view's, but nothing records
when the owner last looked: the SHA they last had open is kept in
`localStorage` (D224) and the skeleton's changed nodes are marked
against it. Highlighting what deserves a look is the view's too: a
node whose task closed `needs-judgment` or `blocked`, or whose
verification closed `blocked`, is marked more strongly than one that
simply advanced. Pausing work from a questioned decision is not the
view's alone — the service must stop offering steps under a node — and
waits on P2-N025 and line P3. Which nodes may need rework is C3
(P3-N028): the view renders what C3 answers and cannot compute it.

## The script is required

D223, in the owner's words: "we don't need the no script fallback for
now." So the view requires its script and one renderer is kept.
`src/view/appScript.ts`'s promise that "without this script every page
still works exactly as it did before node P2-N037" is retired: X1 to
X4 need not preserve script-less operation, no server-side tree
renderer is carried for that reader, and a page served where no script
runs says so plainly rather than showing something half-rendered. The
two write paths stay real HTML forms anyway, because `appScript.ts`
takes a submit over and `form-action 'self'` is already the policy;
what is dropped is the obligation to work without the takeover.

The Content-Security-Policy is unchanged (`VIEW_SECURITY_HEADERS`,
`src/view/html.ts`): `default-src 'none'`, `script-src 'self'`,
`style-src 'sha256-…'`, `connect-src 'self'`, `form-action 'self'`,
`frame-ancestors 'none'`, `base-uri 'none'`. Every call above is
same-origin, so `connect-src 'self'` already allows it; no inline
script and no third-party code. Sign-in stays a plain form:
`POST /view/sign-in` exchanges the token for the cookie, sent with
`Path=/view`, so every `/view/<o>/<r>/api/…` call carries it. One
thing is new: a background call whose cookie expired answers `401`
with no body, not the `303` a document request gets.

## The path

Each row is one node, a child of P5-N003, shippable and judged alone,
writing to majodali/project-orchestrator-service (standing scope,
RU-016) and starting by itself (D204). No step is a rewrite in one
act, and every judgement is met by its recorded result either way
(RU-019). **X1 is the thin slice that runs end to end**: one new
call, one renderer, one test, one deploy.

| Change | Outcome | Judged by | Waits for |
|---|---|---|---|
| **X1. The node panel beside the tree** | Selecting a node opens its detail beside the tree, in sections led by what the node needs from the owner, with its criteria in their own section and its note folded shut. | A test; the panel's bytes against the 131,650-byte page; the distance from the panel's top to its first action and to its first criterion, against the node page's | nothing |
| **X2. Statuses on the nodes and the lists removed** | The three lists are gone, every node row carries its status and a recently finished node its quasi-status, each ancestor carries a count per status, and a control moves the owner to the next node that needs them. | At 1440 × 900 over the state file at the commit the pull request names: the page's bytes and height, the nodes needing the owner reachable without scrolling, the distance to the first tree row, before and after; a test that an ancestor's counts match its subtree | X1 |
| **X3. The tree served as data, and the folds kept** | The page fetches the skeleton rather than a whole page when the plan changes, and the folds and the unfold mode survive a reload. | The bytes fetched on one update, before and after; a test that a reload keeps the folds | X2 |
| **X4. An action that answers a fragment** | Answering a decision or taking a node action replaces the changed node's panel and the changed counts in place, with no whole page served. | The bytes of an action's answer, before and after; a test of both write paths | X3 |
| **X5. The view's reads served without a GitHub read** | No read the browser causes reaches GitHub: the view's answers come from state the service holds and refreshes when the plan changes. | GitHub API requests per hour of one open tab, counted as above, before and after | P2-N025 |
| **X6. The selected node's dependencies in the tree** | Selecting a node highlights what it requires and what requires it in two colours, transitive ones lighter. | A test over a named subtree; and that the highlighting reads C2's edges where they exist and `after` where they do not | X1 |
| **X7. The session on the task** | A task records the session that ran it, and the panel and the task page show it, linked when it names a Claude session. | A test; the share of tasks opened after the deploy that show a link | nothing |

Two of the owner's items get no child yet: item 6's pause-and-rework
(P2-N025 and P3-N028), and item 2's owner-action-as-a-node, which
replaces V6 and waits on line P3 to say how an action becomes a node.

## Criteria

1. Every call the page makes is named with what it answers, where its
   answer comes from, and its measured size at a named commit.
2. The path scheme is stated once, and every path the service serves
   today is listed with whether it conforms and which node brings it
   into line.
3. What polling costs in GitHub API requests per hour is measured from
   the source, with the file and line of each constant; the steps off
   it are ordered; and where the view's own state lives is named, with
   what it holds and what is lost when it is gone.
4. The statuses a node shows are named against `NodeClass` in
   `src/model/check.ts`, each removed list mapped to one, D222's
   quasi-status defined by what derives it, and how an ancestor
   reflects what is beneath it stated with what is there, what is
   missing, and how the owner reaches the next node that needs them.
5. The panel's sections are given in order, actionable first and the
   note last; folding the note's saving is measured; and for the
   criteria it shows, what the model carries today, what the panel can
   therefore show and what changes once C2 (P3-N027) lands are each
   stated with the fields named.
6. Each of the owner's items 1, 2, 3, 6, 7 and 8 is placed as a change
   in the path or a named node it waits for; the path is at most eight
   changes, each one node, shippable and judged alone, with what it
   waits for and the repository it writes to, none outside approved
   scope (RU-016); the first runs end to end; the hard ordering
   constraint is named with its measurement; each judgement names what
   is measured before and after, or the test that shows it, met by its
   recorded result either way (RU-019); and this document is at most
   300 lines and cites every identifier by name.

## Terms introduced

- **Skeleton**: the tree without its prose — each node's id, title,
  stage, kind, parent, start, hold kind, status and the count beneath
  it per status — the answer of `GET /view/<o>/<r>/api/tree`.
- **Panel**: one node's detail, fetched and shown beside the tree.
- **Quasi-status**: a mark a node carries in the tree that is not a
  stage and gates nothing, derived from a timestamp rather than
  written — D222's recently finished node is the first.
