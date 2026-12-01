# Watches and a triager for general events (P5-N033)

Status: specified (T467, 2026-12-01), planned at T446 the same day. Child of
[P5-N005](p5-n005-attached-assistant.md), added at the owner's instruction.
Reader: the owner and the sessions that take the two children, who know [how we
work](../process/how-we-work.md) and nothing else. The shapes, the criteria and
the open asks are in [the specification](../specs/p5-n033-watches-and-triager.md).

Provenance. The counts below were read at commit `9670ec4` of this repository by
the method named with each; the wake test's result is the node's note at commit
`9040abf`, written by the attached assistant at the owner's word ("Test it");
the product facts were read 2026-12-01 at [the fire
endpoint](https://platform.claude.com/docs/en/api/claude-code/routines-fire) and
[scheduled tasks](https://code.claude.com/docs/en/routines), both experimental.

## Outcome

A watch a session sets on a node wakes that session when its condition comes
true, and a triager on a small model sorts the general events, closing only what
a recorded list allows.

## Why

The attached assistant sees the plan only when the owner writes to it. On
2026-12-01 it told the owner three times that it would look at something "when
you next write", and two pull requests sat blocked for hours before anyone
looked. The same day 105 decisions were raised and 103 closed, each read by the
assistant in a long and costly session; of the 22 the node's note counted, it
put about 15 at housekeeping.

## What the owner settled

| | Settled |
|---|---|
| D333 | A watch wakes **the session that set it**, not a fresh one. The owner answered in the view, against T446's recommendation, and ordered the test below |
| D334 | Keep the one allowed-close kind: the triager sorts and notifies, closing nothing in practice |
| D335 | The triager runs on `claude-haiku-5-5`, its Schedule trigger hourly |
| D336 | Both children start by themselves and land behind a setting that is off until the owner's setup exists, as P2-N048 did |
| D337 | *watch*, *triager* and the `WA-` prefix are ratified, with *merge watch* always written in full. *successor session* is held, pending the specification's ask A1 |

## What the wake test showed

T446 planned a fresh session, reading the documentation as saying every fire
"creates a new session". The test the owner ordered contradicts that, and the
test governs (RU-019). Its record is the node's note at `9040abf`: a scheduled
task with no schedule, bound to the assistant's own session
(`trig_01WZ7SKcCRwbHhT1MqvygftZ`), fired once at 23:20:46Z, landed **in that
session** as a new message; the wake queued behind a reply in progress and was
read at 23:23:55Z; it arrived labelled as a stored prompt and not as the owner's
words; and text passed with the fire was not delivered, the stored prompt being
what arrives.

A fire therefore does not always start a new session, T446's reading having come
from the documentation of the other kind of task. Two things follow for the
design. A watch wakes the session that set it, through a scheduled task bound to
it. And because the wake's text is fixed when the task is created and cannot
name the watch that came true, the woken session must ask the service, which is
the only channel it has. **Not yet shown:** the test fired through the
assistant's own tool, not the service's route (`src/fire/client.ts`, `POST
/v1/claude_code/routines/{trig}/fire` with the token the owner stored as
`agent/project-orchestrator/assistant`). The specification's criterion 1 is the
test's second half, before any code.

## What was read and measured

| What | Measured |
|---|---|
| **What waiting costs** | For the 61 decisions decided on or after 2026-11-24 whose raising task's `task_close` line and own `decision_close` line are both in the journal: median 6.38 hours from raised to answered, longest 18.4 |
| **The triager's load** | On 2026-12-01 the events the journal shows — a fire report, a `blocked` close, a `needs-judgment` close — number 39, over 12 distinct hours, at most 8 in one hour |
| **Fire reports** | 11 stand in the record, 9 of them on 2026-12-01. Of the last two fires behind each, a session that went on to open a task appears in 2 — D313 and D326 — and in none of the other 9 |
| **Room in the pages** | `docs/process/how-we-work.md` 200 lines against a bound of 200 (`docs/outcome-and-edge-form.md:171`); `docs/process/task-loop.md` 300 against 300; `docs/vocabulary.md` 181 |
| **The service has no clock** | Its stack declares no scheduled rule (P2-N025's plan, at `a28139c` of the service), and P2-N048 criterion 1 fires "only after a write of its own commits, never on a timer or a poll" |

The node's note says "22 decisions reached the owner in one sitting"; the record
reads 105 raised and 103 closed on 2026-12-01, all 103 in a session on the
owner's words — the difference being in the counting, not the answers.

## 1. The watch

A **watch** is a record the service keeps: a node, a condition, and the
scheduled task to wake when the condition comes true. A session sets one, lists
its own and cancels its own; there is no target argument, the service matching
the caller against the sessions the settings file records and waking the task
bound to that session. A call from a session no entry names is refused, naming
it: that is what a stale binding looks like.

**The conditions** are five, no more: the node reaches a stage; a task opens or
closes on it, optionally only with a named status; a decision opens or closes on
it; one of the node's pull requests merges or its checks finish; or nothing is
written on it for a stated time. The first four are evaluated at the end of a
write the service already makes, over the live watches on the node it touched.
The last cannot be, coming true while nothing happens, so the triager's hourly
run evaluates it — the owner's clock, not the service's. No timer and no poll is
added (P2-N048, criterion 1).

**The fire** reuses P2-N048's path whole, its journal line written before the
HTTP call so that a crash loses a fire rather than making two, and its caps
bounding how many wakes a day. **What the woken session is told** comes only
from the service, never from the wake's text, which D121 bars from deciding
anything; the session is already itself and holds the context it had, so nothing
needs re-sending, and what it may do is prepare, not decide (§5). **When the
session is gone** a wake is lost without a trace, the service seeing only the
endpoint's answer, so an unanswered watch is recorded and reported rather than
retried.

**Where a watch lives** is `orchestration/journal.jsonl`, the live set derived
by replay as the fire ledger is. Nothing is added to the node's record, so no
answer grows by a byte (P2-N081), and a watch lives at most 24 hours: short
enough that P2-N025's bounded journal cannot trim a live one.

## 2. The triager

A scheduled task of its own on `claude-haiku-5-5` (D335), with a short saved
prompt and no history, carrying two triggers: an API trigger the service fires
on a general event, at most once in the interval the settings file states, and
an hourly Schedule trigger, the backstop for a suppressed event and the only
evaluator of the quiet condition. **Its events** are five: a decision opened for
the owner; a second failed verification on one node; a failed check after a
merge the service made (P2-N080); a fire report; work remaining with nothing on
offer and no task open.

**With each open decision**, read through `open_decisions` (P5-N007), it does
one of three things: closes it, only if its kind is on the allowed list; leaves
it for the owner, with one line saying why; or sets a watch that wakes the
assistant, when it needs judgment or that conversation's history. It notifies
the owner once per batch.

**What it may close** is one kind, kept at D334: acknowledging a fire report
whose session did open a task. Measured, that kind covers 2 of the record's 11
fire reports, D313 and D326 — exactly the two P2-N113's design 3 stops being
raised. The list is therefore empty in practice, which D334 accepted: the
triager's worth is its sorting and its one notification, not its closing, and
only the owner widens it. It may never close a decision as the owner's words.

## 3. The budget, and what it is measured against

The settings file gains a cap on wakes a day, the triager's suppression interval
(default 60 minutes) and its own daily cap, beside the fire caps it holds. Both
capabilities ship behind a flag that is **off** (D336): the code lands and is
tested without the owner's scheduled tasks, and nothing fires until the settings
file names them. All caps stay under the documented limits — 30 API fires an
hour for one task, 100 an hour for the account, no overage. At 60 minutes,
2026-12-01's 39 events over 12 hours would have made at most 12 triager fires:
the caps are the fault bound, not the expected load.

**What the wakes cost** is not on the task record, these sessions taking no
task, so the cost hook never charges them. The measure is the journal's count of
watch and triager fires with each session's model, against the 6.38-hour median
wait (RU-019).

## 4. How this sits with the nodes around it

**P2-N113** specifies the session-body match §1 reuses; a watch fire names a
node, no step, and opens no task, so it must not count as a bare attempt.
**P2-N080**'s report of a failed check after the service's own merge becomes one
of §2's events, and its merge watch is where the pull-request condition reads a
check's end. **P2-N025** bounds the journal, where watches live until its store
lands. **P2-N081** bounds every answer. **P2-N051** holds the economics of
asking (D209), which this node does not widen.

## 5. The owner's actions

- **O1. Two scheduled tasks**, created on the web: the assistant's, bound to the
  assistant's own session, and the triager's, each with its repositories, model,
  saved prompt and an API trigger whose token is generated once and put straight
  into AWS Secrets Manager, never committed, pasted or logged. Their secret
  names, `trig_` identifiers and bound session go into the settings file.
- **O2.** The triager's hourly Schedule trigger (D335). **O3.** §3's caps and
  the two flags, which turn the capability on. **O4.** Widening the allowed-close
  list, ever. **O5.** Keeping the assistant's binding current, as the
  specification's ask A2 settles.

Editing a stored prompt is the owner's alone (D238), so no child closes on one;
what the two prompts say in substance is in the specification.

## The path

Two changes, as the node's note directs, the watch first; each one node,
shippable and judged alone, in majodali/project-orchestrator-service, which
RU-016 holds in this project's approved scope and D204 no longer reserves to the
owner. Both start by themselves behind their off flags (D336), and the pages
here ride with C2 as a second execute task in this repository, as D240 settled
P5-N008's pin and T408 carried it.

| Change | What changes | Repository | Judged by | Order |
|---|---|---|---|---|
| **C1. The watch** | Criterion 1's evidence, then the three tools, the five conditions, the journal records, the evaluation inside the write path, the session match against the settings file, the fire through P2-N048's ledger and caps, the unanswered-wake record, and the view's list on a node. | the service | Tests; the measured bytes of a `task_open` answer with and without live watches; and criterion 1's record whichever way it falls. | First |
| **C2. The triager** | The five events, the suppression interval and its hourly backstop, the allowed-close list, the three outcomes per decision, the owner's one notification, and — in a second execute task here — how-we-work.md, task-loop.md, the role pages and `docs/vocabulary.md`. | the service, then this one | Tests; the fires and events measured over seven days; the measured reach of the allowed-close list; and both process pages' line counts. | After C1 |

## Criteria

The fourteen criteria, and the two asks this plan's own asks became, are in
[the specification](../specs/p5-n033-watches-and-triager.md), which supersedes
the twelve T446 wrote here: the test of what a wake reaches changed five of
them, and the owner's answers at D333 to D337 changed three more.

## Risks

- **An experimental surface.** Both pages say request and response shapes, rate
  limits and token semantics might change, and the test already contradicted one
  of them. The fire call stays in the one place P2-N048 put it, the identifiers
  in the settings file, and criterion 1 re-reads both pages before C1's code.
- **A wake is lost without a trace**, the session having moved on or ended, or a
  stale binding wakes the wrong session. The unanswered record and the triager's
  notification are the only detection, the 24-hour lifetime bounds how long one
  sits unanswered, and the specification's ask A2 settles the binding's upkeep.
- **The triager closes something it should not.** The allowed-close list is the
  only gate; a refused `ownerInstruction` and the `answeredBy` field are what let
  a later reader tell a triager's close from the owner's answer. Nothing here
  replaces the four-part report (CLAUDE.md, cached from W-008), which P5-N005's
  C6 carries.

## Terms

- **Watch**: a record the service keeps of a node, a condition and the scheduled
  task to wake when the condition comes true. Ratified 2026-12-01 (D337), and
  distinct from *merge watch* (`docs/vocabulary.md:115`), written in full.
- **Triager**: a session on a small model, fired on §2's events, that sorts what
  needs the owner, closes only what the allowed list permits and sets a watch
  when judgment is needed. Ratified 2026-12-01 (D337).
- **Successor session**: the fresh session a watch's fire would start where the
  session that set it is gone. Held by D337; the specification's ask A1 asks for
  it to be struck.
