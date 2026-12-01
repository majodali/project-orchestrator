# The attached assistant's part in the process (P5-N005)

Status: specified (T333, 2026-12-01); planned by T329 the same day,
from items 3, 4 and 5 of the owner's nine, recorded verbatim on
P5-N001's note. The criteria below are this node's; the changes under
"The path" are carried at the depth they need by
[the specification](../specs/p5-n005-attached-assistant.md) and become
this node's children at the break down step. The five asks were
answered as D227 to D231, and D231 struck the names *way A*, *way B*
and *way C*: the three are named below by what they are. Reader: the
owner, and the sessions that work this node and its children, who know
[how we work](../process/how-we-work.md) and nothing else.

## Outcome

The process pages say what an assistant session attached to a project
decides with the owner, what it reports, and how it gets work done,
and an amendment to the methodology's reporting rule is ready for the
owner to carry.

## What was read and measured

Every number is a count over committed files, repeatable by the method
named with it. Source: `orchestration/state.json` and
`orchestration/journal.jsonl` in majodali/project-orchestrator at
`main`, commit `19d772c` — 193 nodes, 136 of them work nodes, 313
tasks, 209 decisions of which one is open, 794,028 bytes of state
file, 1,875 journal entries. Pull requests were read with
`gh api repos/majodali/project-orchestrator/pulls?state=closed`.

| What | Measured |
|---|---|
| **Where decisions are answered** | 165 `decision_close` journal entries: 152 by session "the owner, in the view"; 12 by `session_015Vm2MuBeQZve9M2xraAqcj`, the attached assistant, each quoting the owner's words in its note (D137, D148, D204, and D217 to D225 of 2026-12-01); one, D062 of 2026-11-11, by "claude-code", quoting nothing |
| **What the owner chooses** | 72 decisions carry a `decided` date on or after 2026-11-24: 62 closed from the view, 10 in the assistant session. Of the 62, `chosen` equals the decision's own `default` in 57 (92%) and one of the `options` exactly in 32. Median option count over the 72 is 2; 47 carry two options or fewer |
| **The nine of 2026-12-01** | Five took the default's substance (D217, D218, D219, D220, D224); one an option that was not the default (D223); three an answer outside the options as written (D221, D222, D225), two of which set direction for the service's design — D221 (notifications from GitHub in place of polling, content from S3 via API Gateway, a websocket later) and D225 (REST paths made consistent across the whole service) |
| **What a decision record keeps** | Its fields are `id`, `node`, `question`, `options`, `default`, `chosen`, `decided`, `rationale`, `standing`, `source`. None says who answered. `rationale` records who asked: 60 of the 72 begin "Asked by T…". D217, D218, D219 and D224 overwrote it with a sentence that the owner answered in the session, and their `chosen` holds the session's paraphrase; the owner's one instruction covering all four ("D217, D218, D219, D224 - as recommended") is in the journal note alone. D221 and D222 put the owner's words in `chosen` itself |
| **What work costs** | 192 of 313 tasks carry a measured cost in `tokens` (`in`, `out`, `cacheRead`, `cacheWrite`) with the model. Median total tokens by step: `execute` 7,357,505 (n=87), `plan` 6,170,384 (n=16), `break down` 4,568,329 (n=7), `specify` 2,830,749 (n=15), `verify` 2,508,461 (n=67) |
| **The window a cost is measured over** | "From the close of the session's previous task, or from the start of the session when there is none, to the end of the transcript" (`plugin/scripts/lib/task-cost.ts`, header; the owner chose that window over the claim, 2026-11-16) |
| **Work already done outside the loop** | 115 pull requests have merged here (#1 to #115). 68 numbers are named by a task; 47 by none, of which 15 merged after the loop's first real use on 2026-11-11: #40, #46, #47, #48, #54, #55, #56, #57, #75, #82, #83, #97, #104, #105, #108. Two are the ones P5-N005's note names (#105, #108) |
| **What fires work** | 62 `fired` journal events, the first on 2026-11-27, and 59 `fired-session`. Nothing in the record marks a task the attached assistant took itself, or one it delegated |
| **Room left in the pages** | `docs/process/how-we-work.md` 199 lines against a bound of 200 (`docs/outcome-and-edge-form.md:171`; P2-N050 criterion 6); `docs/process/task-loop.md` 300 against 300; `CLAUDE.md` 143; the four role pages 119 to 129. Both process pages are full: a change to either removes as much as it adds |

P5-N005's note reads the nine of 2026-12-01 as "four as recommended,
and five with an answer no option offered". The record at `19d772c`,
by the method above, reads five, one and three. The difference is in
the counting, not in the answers.
majodali/project-orchestrator-service#65, which the note also cites,
could not be read: `gh` answered "GitHub access to this repository is
not enabled for this session."

## 1. Decisions: what is answered where (item 3)

| What the owner does | Where | Carried by |
|---|---|---|
| Answers a decision — a question with options | the attached assistant session, in conversation; the session records it with `decision_close`, the owner's words quoted as `ownerInstruction` | C1, C3 |
| Approves a start (D204), lifts a hold, accepts a review, marks a job done (V6 of P5-N003) | the view, one action on the node: these are process steps, not questions | C1 |
| Answers a decision when no assistant session is open | the view, as today; the form stays and moves onto the node's row (W1 of P5-N003) | unchanged |

Closing a decision in the view stops being the expected path and
becomes the fallback. Nothing is taken out of the view: 62 of the last
72 answers came through it.

**How an ask reaches the owner.** A fired session's ask becomes an
open decision, as now. The record shows two gaps. The attached
assistant learns of an ask only at session start, from the hook's
brief, which lists what waits on the owner; an ask raised while the
session is open reaches nobody. And the assistant has no call that
answers the open decisions — `plan_read` answers nodes and counts, and
reading the state file costs 794,028 bytes. C2 closes both.

**What the assistant does with one.** It reads the node and the
raising task's summary; states its own recommendation; widens the
options when the owner's answer is none of them; takes the answer in
the owner's words; closes with `chosen` carrying the answer and
`ownerInstruction` the words verbatim. It may not answer its own ask,
and a delegation brief or a scheduled prompt is never the owner's
words (CLAUDE.md, Delegated tasks).

**What the record must keep**, so a later reader can tell the owner's
answer from a session's reading of one: the decision says who answered
— the view, or the session named — and, when a session closed it,
holds the owner's words as given, in the state file and not only in
the journal. C3 carries it.

**What a session raising an ask changes**, which costs nothing and the
record supports: the default says what the session will do if nobody
answers, and the ask states that an answer outside the options is
expected and will be recorded verbatim. Three of the last ten answers
were outside the options and two of those set direction. The
economics of asking — how many asks, and whether a default taken 92%
of the time should be an ask at all — is **not settled here**: D209
placed fault F1 of P5-N003 with P2-N051 and D204, and it stays there.

## 2. Reports: what the session says (item 4)

**Today** every report to the owner carries four parts — asks, what is
already covered, what changed, terms introduced — under CLAUDE.md's
cached block, which is majodali/methodology W-008 and says to amend
upstream, never there.

**After the amendment** a reply in the session carries what only the
session can say: what it did and what shows it, what it could not do,
and what it recommends. Asks, what is already covered and what changed
are read in the view. `task_close` is unchanged: its `summary` and
`asks` are what the view renders, so dropping those three parts from
the chat reply loses no record.

**When.** The four parts stay until the amendment is accepted
upstream, released, this project's pin migrated and the cache replaced
from it (the owner, 2026-12-01: "No need to drop the four-part report
yet, but we should be thinking about the amendment"). No child here
edits the cache.

**The amendment, in substance**, for C6 to draft: W-008's four parts
bind a report whose reader has no surface of their own; where the
reader has one that shows the asks, what is covered and what changed —
a project's view — the report in conversation carries what that
surface does not, and the surface holds the rest. C6 writes it as a
proposal under `docs/proposals/`, the IR first (RU-022), in RU-015's
delivery form: final normative text, the upstream text quoted
verbatim, and a provenance line naming version, commit and date. D214
holds one upstream batch in flight at a time, so it joins the batch
after P4-N026's, as P3-N012 does (D230).

## 3. Getting work done: the three ways (item 5)

The three ways the owner names are three answers to one question —
**who takes the task**. The task is not optional in any of them.

| Way | Who takes the task | When it is chosen |
|---|---|---|
| **Run by the service** | the service fires a session for the offered step (P2-N046); 62 `fired` events since 2026-11-27 | the default: the orchestrator's own agents and process are preferred and improved (item 5) |
| **Worked by the assistant** | the attached assistant opens the task in its own session and does the step | when it already holds the context a fresh session would pay for again, or when speed matters more than cost (item 5) |
| **Delegated by the assistant** | the assistant starts an agent session whose first message is a delegation brief (how-we-work.md, Delegating a task) | when the step wants a role page's discipline and a fresh context, and the service will not offer it — a `break down`, until the planner's scheduled prompt takes one too (D238, P2-N071) |

**The same in all three.** A node with a title, an outcome and
criteria. A task opened before any write: the service refuses a node
or decision write that names no open task, `ownerInstruction` aside. A
branch and a pull request, merged by the service and never by the
session. A verification by a reviewer on the check node. A cost record
on the task.

**What must be recorded, and is not.** Nothing marks a task as B or C;
the `fired` event marks A. Without that mark the owner's goal — to
compare what each way costs in tokens and in time — cannot be met from
the record. C5 adds the mark.

**A measurement defect an assistant-worked task exposes.** The hook charges a task
everything in the transcript since the session's previous close. In an
attached session that has been reading and talking for hours, a task
claimed late charges that whole conversation to the step. The medians
above are what the comparison would be read against, so the window
has to be settled before an assistant-worked task's cost means
anything (D229: from the claim).

**The exceptions.** Item 5 allows expedience and work outside the
orchestrator's reach. Work with no node is work the plan would not
carry: answering a question, reading, and a change the owner dictates
in the conversation, recorded with `ownerInstruction`. Everything that
changes this project's files is a node. The 15 pull requests since
2026-11-11 that no task names are what the rule renames: each would
now be a node the assistant works itself.

**What the assistant may not do on its own judgement.** Merge a pull
request a task carries, which the service merges (CLAUDE.md). Remove a
node, except an obsolete one under an open task. Start a node D204
reserves to the owner: a repository or grant new to the project, a
credential or setting only the owner holds, or spending. Answer its
own ask. Edit the five files the service owns. Pass anything but the
owner's own words in that conversation as `ownerInstruction`.

## The path

Each row is one node, a child of P5-N005, shippable and judged alone.
C1 is the thin slice: one page, one rule, no code. Each writes within
this project's approved scope (RU-016) and starts by itself (D204).

| Change | What changes | Repository | Judged by | Order |
|---|---|---|---|---|
| **C1. Where a decision is answered** | §1's division, the fallback and the rule for a session raising an ask go into how-we-work.md ("The owner's decisions") and the three role pages, with what each page gives up to stay inside its bound. | this one | A reader of the two pages can say, for each owner action, where it is done; and the line count of each page before and after, inside its bound. | First, alone |
| **C2. The open decisions, answered to a session** | The service answers, on demand, the open decisions with their node, the task and session that raised each, the options and the default, so an attached assistant does not read the state file for them. | the service | A test; and the bytes of the answer against the 794,028-byte state file. | After C1 |
| **C3. Who answered, and in whose words** | A decision records who answered — the view, or the session named — and, when a session closed it, the owner's words as given; the view shows both. | the service | A test; and, over every decision closed after the deploy, whether a reader can name the answerer from the state file alone. | After C2 |
| **C4. The three ways, written** | §3 goes into how-we-work.md, task-loop.md and CLAUDE.md here, and CLAUDE.md in the service repository, replacing "Delegated tasks". Both process pages are at their bound. | this one, and the service | A reader can say who takes the task in each way and what is the same in all three; no page still describes delegation as it was before the service fired sessions; line counts inside the bounds. | After C1, and after P2-N050 (D228) |
| **C5. How a task was taken, and what it cost** | The task record gains the way it was taken — fired, attached or delegated — set at `task_open`; the cost hook's window follows D229: from the claim for a task worked by the assistant. | the service, and this one | A test; and, over the tasks opened after the deploy, the share carrying the way, with cost by way beside the medians above (RU-019). | After C3 |
| **C6. The W-008 amendment, drafted** | A proposal under `docs/proposals/`, IR first (RU-022), in RU-015's form, asking for the report rule of §2, for the owner to carry. | this one | `mtool ir check` with no violation; the provenance line names version, commit and date; the normative text matches §2. | Last; waits on the batch (D230) |

C2 and C3 are a chain. C4 and C6 each wait on something outside this
node. C5 needs C3's record shape and nothing of C4 or C6.

## Criteria

1. For each of items 3, 4 and 5 of P5-N001, the document says where it
   is settled: a section here, a child of P5-N005, or a named node.
2. Every number names its source and method: a file at a named commit,
   or the command that reads it.
3. The document divides what the owner answers in the assistant
   session from what they do in the view, action by action, naming for
   each the tool call or the view action that carries it.
4. It says how an open decision reaches the assistant session and the
   owner, naming both gaps the record shows, and what the assistant
   does with an ask: recommend, widen the options, take the answer,
   close it.
5. It names the field each part of an answer lands in today, what is
   missing for a reader to tell the owner's answer from a session's
   reading of one, and the measurement showing the form is not
   uniform.
6. It states what a session raising an ask does differently, and does
   not settle the economics of asking, which D209 placed with P2-N051
   and fault F1 of P5-N003.
7. It says what a session's reply carries once the view holds the
   asks, what is already covered and what changed, and that
   `task_close`'s summary and asks are unchanged.
8. It says what must land before the four-part report stops being
   required, and that no child edits CLAUDE.md's cached block.
9. It gives the substance of the W-008 amendment and requires it as a
   proposal under `docs/proposals/`, IR first (RU-022), in RU-015's
   delivery form with a provenance line, in a batch named against
   D214.
10. Each of the three ways names who takes the task, when it is
    chosen and what the service does; and the document names what is
    true of all three — node, outcome, criteria, a task before any
    write, a pull request the service merges, a verification, a cost
    record — with the rule that makes each so.
11. It says what is recorded today about how a task was taken, what is
    missing for the cost of the three ways to be compared, and the
    median cost per step the comparison reads against.
12. It names the cost-attribution defect an attached task exposes,
    quoting the window the hook measures, and leaves the choice of
    window to an ask with a default.
13. It names what an attached assistant may not do on its own
    judgement, each with the decision, rule or page that reserves it.
14. It counts the work already done outside the task loop, by merged
    pull requests against the tasks that name them, with the method
    and the numbers listed.
15. The path is at most six changes, each one node, each shippable and
    judged alone, naming its repository (RU-016) and what it waits
    for; no change rewrites a process page in one act.
16. Each change's judgement names what a reviewer reads or measures,
    and is met by the recorded result whichever way it falls (RU-019).
17. For every page the path changes — how-we-work.md, task-loop.md,
    the role pages, CLAUDE.md here and in the service repository — the
    document names the child that carries it and its line bound, and
    says that P2-N050 already carries the "Delegated tasks" change.
18. No change edits one of the five files the service owns; the
    document is at most 300 lines and cites every identifier by name.

## Asks

Carried to the owner at T329's close, and all five answered on
2026-12-01 in an attached assistant session. The answer column holds
what was decided; where the owner's words go beyond an option text,
the words bind. The specification reads each answer into the child it
governs.

| Ask | Question | Options | Default | Answered |
|---|---|---|---|---|
| A1 | Does the view keep the answer form on an open decision once decisions are answered in the session? | Keep it as the fallback, with the open decisions still listed; or remove it and make the session the only path | Keep it: an assistant session is not always open, 62 of the last 72 answers came through the view, and W1 of P5-N003 is already moving the form onto the node's row | **D227**: kept as the fallback, and the owner: "keep it as a fallback, perhaps in a separate page or panel" |
| A2 | C4 rewrites CLAUDE.md's "Delegated tasks", which P2-N050's criterion 1 also rewrites. Which carries it? | C4 waits on P2-N050; or C4's CLAUDE.md change folds into P2-N050 and C4 keeps the process pages; or C4 writes it and P2-N050 rebases | C4 waits on P2-N050, which is specified and holds the 2026-11-19 finding | **D228**: C4 waits on P2-N050 |
| A3 | How is the cost of a task taken in an attached session measured, given the hook charges everything since the session's previous close? | From the claim for a task marked attached, the 2026-11-16 window kept for every other task; or recorded with `source: "reported"` and a stated window; or kept as it is and read as an upper bound | From the claim for an attached task only: it is the one case where the session's earlier work is not the task's | **D229**: from the claim for a task worked by the assistant; every other task keeps the 2026-11-16 window |
| A4 | Does the W-008 amendment join the next upstream batch behind P4-N026's, as P3-N012 does under D214, or go now as its own? | Join the next batch; or go now as its own | Join the next batch: D214 keeps one batch in flight, and the report rule is not urgent while the four parts stay | **D230**: join the next batch |
| A5 | Ratify or strike the term *attached assistant*. | Ratify; or strike it and name the thing another way | Ratify: the owner's items say "an assistant attached to a project", and the term is used across these pages | **D231**: *attached assistant* ratified; *way A*, *way B* and *way C* struck |

## Risks

- **The amendment's quote cannot be taken from here.** RU-015 requires
  W-008's current text quoted verbatim with a provenance line, and
  majodali/methodology is not readable from a session in this
  repository: `gh` answered "GitHub access to this repository is not
  enabled for this session." C6 runs where it can be read, or the
  owner supplies the text with its commit. The 2026-11-17 batch was
  written from read-only clones for the same reason.
- **Both process pages are at their bound.** C1 and C4 each remove as
  much as they add to how-we-work.md (199 of 200) and task-loop.md
  (300 of 300), and P2-N050 and P2-N063's child D are editing the same
  two pages against the same bound.
- **C3 changes a record every task reads.** A decision's shape reaches
  every `task_open` answer and the view; a change to it deploys on its
  own merge, and a failed deploy after the service's own merge is
  still unreported (P2-N080).
- **A task the assistant works weakens the loop's one protection
  against itself.** The
  service refuses a write outside an open task, and the 15 pull
  requests named by no task show the practice drifting past that. C4's
  page change is the whole defence; nothing enforces it.

## Terms introduced

- **Attached assistant**: the assistant session a person works in
  alongside a project, which talks to the owner, raises and closes
  decisions on their words, and may take a task itself or delegate
  one. Ratified by D231, 2026-12-01.
- *Way A*, *way B* and *way C* were struck by D231. The three ways
  are named by what they are: a task run by the service, a task
  worked by the assistant, a task delegated by the assistant.
