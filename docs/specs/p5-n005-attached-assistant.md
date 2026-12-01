# The attached assistant's part in the process, specified (P5-N005)

Status: specified (T333, 2026-12-01). The node's
[plan](../plans/p5-n005-attached-assistant.md) holds items 3, 4 and 5
and this node's 18 criteria; this document holds the six changes of
its path at the depth each needs to be executed and judged, and its C
rows become this node's children at the break down step. Reader: the
owner and the sessions that work this node and its children, who know
[how we work](../process/how-we-work.md) and nothing else. It changes
no page and no code itself: every change is a child.

## The answers this is written to

The plan's five asks were answered on 2026-12-01 as D227 to D231, and
D233 was raised on P5-N003 and answered for this node — all six in an
attached assistant session. Where the owner's words go beyond an
option text, the words bind, not the option text.

| Answer | What it settles here |
|---|---|
| D227 | The view keeps a way to answer a decision as the fallback, and it is not the tree's business: "keep it as a fallback, perhaps in a separate page or panel." C1 writes the fallback; the panel is already P5-N003's X1 (below, *One conflict that is not one*) |
| D228 | C4 waits on P2-N050: the child enters with `after: ["P2-N050"]` |
| D229 | A task worked by the assistant is costed from the claim; every other task keeps the window of 2026-11-16. C5 is no longer gated by an ask, and the window it implements is settled |
| D230 | C6 drafts now and completes at the artifact (RU-001, RU-003); it is not gated. D230 governs only when the owner carries the proposal: after P4-N026's batch, as P3-N012 does under D214 |
| D231 | *Attached assistant* is ratified. *Way A*, *way B* and *way C* are struck. The three are named by what they are: **a task run by the service**, **a task worked by the assistant**, **a task delegated by the assistant**. The plan document is corrected in this task's pull request |
| D233 | How a decision is **put** to the owner is this node's subject, and C1 carries it. How **often** a decision is asked at all, and whether a default taken most of the time should be an ask, stays with P2-N051 and fault F1 of P5-N003 (D209) |

## What was re-measured

Every number below is over `orchestration/state.json` and
`orchestration/journal.jsonl` in majodali/project-orchestrator at
commit `e13e335` — 193 nodes, 136 of them not check nodes, 317 tasks,
218 decisions of which 1 is open, 811,231 bytes of state file, 1,914
journal entries. The method for each row is the count stated with it.
The plan's numbers were taken at `19d772c`; where they differ, both
are right at their own commit.

| What | Measured at `e13e335` |
|---|---|
| Where a decision was answered | 175 journal `state-written` entries whose note begins `decision_close`: 152 by session "the owner, in the view", 21 by `session_015Vm2MuBeQZve9M2xraAqcj` (the attached assistant), 1 by `session_015Vm2MtSDEdBQi7taAvyCef`, 1 by "claude-code" |
| What the owner chose, by where | Matching each closed decision to the session on its last `decision_close` entry: of the 152 closed from the view, `chosen` equals `default` exactly in 140 (92%); of the 21 closed in the assistant session, in 8, and `chosen` is one of the `options` exactly in 9 — so 12 of 21 are neither the default nor any option as written. 44 closed decisions predate the journal and match nothing |
| What a decision record keeps | `id`, `node`, `question`, `options`, `default`, `chosen`, `decided`, `rationale`, `standing`, `source`. No field says who answered. The journal's `session` does, on every entry since 2026-11-11 |
| What a task record keeps | `id`, `node`, `step`, `status`, `role`, `model`, `tokens`, `opened`, `closed`, `base`, `ref`, `pr`, `summary`, `notes`. No field says how the task was taken |
| Whether the record can tell how a task was taken | No. 212 of 317 tasks have a `task_open` entry in the journal, carrying 154 distinct `session` strings: session identifiers, four role names (`planner-P4-N008`, `claude-sonnet-5-5 planner`, `planner-p4-n008-breakdown`, `scheduled-implementer-run`), five `claude.ai/code` URLs, and one literal `"null"`. The 65 `fired-session` events carry `sessionId` values beginning `cse_`; **no** `task_open` entry carries one. Nothing joins a fired session to the task it opened |
| What the assistant session has taken | 9 of the 212 were opened by `session_015Vm2MuBeQZve9M2xraAqcj` |
| What work costs | 194 of 317 tasks carry measured `tokens`. Median total (`in`+`out`+`cacheRead`+`cacheWrite`) by step: `execute` 7,357,505 (n=87), `plan` 5,838,415 (n=17), `break down` 4,568,329 (n=7), `specify` 4,159,482 (n=16), `verify` 2,508,461 (n=67) |
| The window a cost is measured over | `plugin/scripts/lib/task-cost.ts`, header: "from the close of the session's previous task, or from the start of the session when there is none, to the end of the transcript", and "Not from the task's claim (owner, 2026-11-16)" |
| What an unknown field costs the checks | With `answeredBy` added to one decision and `taken` to one task, `plan-state check` over the same tree reports one extra finding: `WARNING invariant 1 orchestration/state.json is not in the canonical format`. A warning, not a violation; the same file re-serialised without the fields reports no such warning. Method: `node node_modules/project-orchestrator-service/dist/model/cli.js check --repo <root>` over a copy of `orchestration/`, pin `7022a99` |

## One conflict that is not one

P5-N005's note says P5-N003's specification "moves the form onto the
node's row", which would sit against D227's words. It does not.
`docs/specs/p5-n003-view-target-form.md` puts the open decisions and
their forms in section 1 of **the node panel beside the tree** (its X1
row, and the panel's section list), and X2 removes the three standing
lists only after X1 has the forms. A panel beside the tree is the
"separate page or panel" D227 asks for, so X1 stands and C1 cites it
rather than changing it. The note's sentence is the inaccuracy;
nothing in P5-N003 needs rework for D227.

## The two fields that are missing, exactly

C3 and C5 each add one field. Both are additive, both are written only
by the service, and both are read by the view.

**On a decision** (C3), for the gap the measurement above names — the
record keeps no answerer, so a reader of the state file alone cannot
tell the owner's answer from a session's reading of one:

- `answeredBy`: `"view"` when the owner answered in the view, or the
  `session` string of the session that closed it. Null on an open
  decision and on the 44 that predate the journal.
- `ownerWords`: the owner's words as given, verbatim, when a session
  closed the decision on them; null otherwise. Today those words
  reach only the journal note, or are paraphrased into `chosen`
  (D217, D218, D219, D224 of 2026-12-01).
- `chosen` keeps its meaning: what was decided, in the project's
  words. `rationale` keeps recording who asked.

**On a task** (C5), for the gap that nothing marks how a task was
taken:

- `taken`: one of `"service"` (the service fired the session),
  `"assistant"` (the attached assistant opened it in its own
  session), `"delegated"` (a session the assistant started on a
  delegation brief). Set at `task_open` from the caller, defaulting
  to `"service"` when the node's step was fired and the claim follows
  it; null on the 317 tasks already recorded.
- The cost window follows D229: a task with `taken: "assistant"` is
  measured from its claim; every other task keeps the 2026-11-16
  window quoted above.
- P5-N003's X7 adds the session that ran a task to the same record.
  C5 adds `taken` and nothing else, so the two do not collide; the
  child that runs second rebases.

## The six changes

Each row is one child of P5-N005 and names the node it became. Each
writes within this project's approved scope (RU-016) and starts by
itself (D204): none needs a repository or grant new to the project.

### C1. The place each owner decision is answered (P5-N006)

*Outcome:* The process pages and the three role pages say, action by
action, what the owner answers in an attached assistant session and
what they do in the view, and what a session raising an ask does
differently. *Repository:* this one. *Waits for:* nothing. *Stage:*
specified.

1. `docs/process/how-we-work.md`, section "The owner's decisions",
   states for each owner action — answering a decision, approving a
   start (D204), lifting a hold, accepting a review — where it is
   done, and names the call or the view action that carries it.
2. It states that answering in the view is the fallback, kept and not
   removed (D227), and that the fallback is a page or panel of its
   own, citing P5-N003's node panel.
3. It states what the assistant does with an ask: recommend, widen
   the options when the owner's answer is none of them, take the
   answer, close it with the owner's words; and may not answer its own.
4. The three role pages state the two rules a session raising an ask
   follows: the default says what the session will do if nobody
   answers, and the ask says an answer outside the options is
   expected and will be recorded verbatim.
5. No page states, or implies, how many asks a session should raise:
   that question stays with P2-N051 and F1 (D209, D233).
6. `wc -l` on every page the change touches, before and after, each
   inside its bound: how-we-work.md 200, a role page 150.

### C2. The open decisions on demand (P5-N007)

*Outcome:* A session can read every open decision in one call, with
the node, the task and session that raised it, the options and the
default, without reading the state file. *Repository:*
majodali/project-orchestrator-service. *Waits for:* C1. *Stage:*
specified.

1. One call answers every open decision. Each answer carries the
   decision's `id`, `node`, the node's title, `question`, `options`,
   `default`, `rationale`, and the task and session that raised it.
2. It answers the same for one node when given one, so the assistant
   can read a single node's asks.
3. A test covers: no open decision, one, several across nodes, and a
   decision on a held node.
4. The bytes of the answer over the state file at the commit the pull
   request names, against 811,231 bytes, recorded whichever way it
   falls (RU-019).
5. The call is reachable by a session in a repository the service
   serves, and `docs/process/task-loop.md` names it in the list of
   what the service answers.

### C3. The answerer and the owner's words on a decision (P5-N008)

*Outcome:* A decision records who answered it and, when a session
closed it on the owner's words, those words as given, and the view
shows both. *Repository:* majodali/project-orchestrator-service.
*Waits for:* C2. *Stage:* specified.

1. `answeredBy` and `ownerWords` are on the decision record with the
   values and the null cases set out above, written only by
   `decision_close`.
2. `decision_close` refuses to record `ownerWords` without
   `ownerInstruction`, and records `answeredBy: "view"` for a close
   made in the view.
3. A closed decision is never edited (the state model): both fields
   are set at the close and not after, and the view shows, on a
   closed decision, who answered and the owner's words if any.
4. A test covers: a close in the view, a close by a session with the
   owner's words, a close by a session without them, and a decision
   closed before the fields existed.
5. Over every decision closed after the deploy, whether a reader can
   name the answerer from the state file alone, recorded with the
   count (RU-019).
6. `npm run check` in this repository over the first state file
   carrying the new fields: the violations and warnings it reports,
   recorded whichever way they fall. The pin
   `project-orchestrator-service#7022a99` in `package.json` here
   renders the canonical format, so a second execute task on this
   same child bumps it to the deployed commit in a pull request
   here, once the service change is deployed (ask A6).

### C4. The three ways a task is taken (P5-N009)

*Outcome:* The process pages and both CLAUDE.md files say who takes a
task in each of the three ways, what is the same in all three, and
what an attached assistant may not do on its own judgement; no page
still describes delegation as it was before the service fired
sessions. *Repository:* this one, and
majodali/project-orchestrator-service. *Waits for:* C1, and P2-N050
(D228). *Stage:* specified.

1. `docs/process/how-we-work.md` and `docs/process/task-loop.md` name
   the three ways by the names D231 ratifies — a task run by the
   service, a task worked by the assistant, a task delegated by the
   assistant — and never as way A, B or C.
2. Each way states who takes the task and when it is chosen: the
   service fired is the default, the assistant works one when it
   already holds the context a fresh session would pay for again or
   when speed matters more than cost, and it delegates one when the
   step wants a role page's discipline and a fresh context and the
   service will not offer it.
3. The pages state what is the same in all three: a node with a
   title, an outcome and criteria; a task opened before any write; a
   branch and a pull request the service merges; a verification on
   the check node; a cost record on the task. Each is named with the
   rule that makes it so.
4. The pages state what an attached assistant may not do on its own
   judgement, each with what reserves it: merge a pull request a task
   carries (CLAUDE.md), remove a node outside an open task, start a
   node D204 reserves to the owner, answer its own ask, edit the five
   files the service owns, or pass anything but the owner's own words
   as `ownerInstruction`.
5. CLAUDE.md here and in the service repository carry the same rule
   in place of "Delegated tasks" as it stands after P2-N050's
   criterion 1, which this child does not re-do.
6. `wc -l` on each page before and after, inside its bound:
   how-we-work.md 200, task-loop.md 300, CLAUDE.md as it stands.

### C5. The way a task was taken on its record (P5-N010)

*Outcome:* Every task opened after the change records which of the
three ways took it, its cost is measured over the window D229 sets,
and the cost of the three ways can be compared from the record alone.
*Repository:* majodali/project-orchestrator-service. *Waits for:* C3.
*Stage:* specified.

1. `taken` is on the task record with the three values above, set at
   `task_open` and never after.
2. A task opened without a way given records `"service"` only when a
   `fired` or `fired-session` event for that node and step precedes
   the claim; otherwise the call names the way.
3. The cost hook measures a task with `taken: "assistant"` from its
   claim and every other task over the window of 2026-11-16, and its
   header states both (D229).
4. A test covers each of the three values, the default, and the two
   cost windows.
5. Over the tasks opened after the deploy: the share carrying a way,
   and the median total tokens by way beside the medians by step
   above, recorded whichever way the numbers fall (RU-019).
6. `npm run check` and the pin bump in this repository, as in C3,
   criterion 6 (ask A6).

### C6. The W-008 amendment proposal (P5-N011)

*Outcome:* A proposal is ready for the owner to carry that asks the
methodology to let a report drop the parts the reader's own surface
already shows, in the delivery form this project uses. *Repository:*
this one. *Waits for:* C1. It drafts now and completes at the artifact
(RU-001, RU-003), so D230 governs when the owner carries it, not when
it is drafted; proposal-class, so it gates at verifying (RU-005).
*Stage:* specified.

1. A proposal under `docs/proposals/` with its intermediate
   representation written first (RU-022), prose rendered from it.
2. The normative text asks what the plan's §2 asks: W-008's four
   parts bind a report whose reader has no surface of their own;
   where the reader has one showing the asks, what is covered and what
   changed, the report carries what that surface does not, and the
   surface holds the rest.
3. RU-015's delivery form: the final normative text, the current
   upstream text of W-008 quoted verbatim beside it, and a provenance
   line naming the version, the commit and the date the quote was
   taken, with the instruction to re-verify before carrying.
4. `mtool ir check` over the proposal reports no violation.
5. The batch's cover note names it and the order to carry it, behind
   P4-N026's batch and alongside P3-N012 (D230, D214).
6. No file under this change edits CLAUDE.md's cached W-008 block:
   the four-part report stands until the amendment is accepted,
   released, this project's pin migrated and the cache replaced.

## The order, and what holds each child

C1 first and alone — one page, one rule, no code — and C2, C4 and C6
all read it. C2 then C3 then C5 are a chain through the record. C4
waits on C1 and on P2-N050 (D228); C6 on C1 alone. Nothing here waits
on P5-N003, and its X1 and X7 need nothing here.

## Risks this step adds to the plan's four

- **The way a task was taken is self-reported.** C5 records what the
  caller says, and the measurement above shows the `session` string
  already drifting to 154 spellings including `"null"`. A session that
  names the wrong way makes the cost comparison wrong, and nothing
  detects it. The default from the `fired` events is the only check,
  and whether the service constrains `session` itself is ask A7.
- **C3 and C5 both change the canonical format this repository
  renders.** Until the pin moves, `npm run check` here warns under
  invariant 1 on every state file carrying the new fields: a warning,
  so no check fails, but `npm run render --write` run from this
  repository would drop the fields. No session runs it while the pin
  is behind.
- **C6 cannot take its own quote.** majodali/methodology is not
  readable from a session here. C6 runs where it can be read, or asks
  the owner for W-008's text with its commit.

## Terms introduced

No terms introduced. *Attached assistant* is ratified by D231 and
belongs in `docs/vocabulary.md`; C1 writes the row with the page that
uses it. The three ways are D231's words, which describe, not coin.
