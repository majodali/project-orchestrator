# Watches and a triager for general events (P5-N033)

Status: planned (T446, 2026-12-01). Child of
[P5-N005](p5-n005-attached-assistant.md), added at the owner's instruction the same day. Reader: the
owner and the sessions that take this node, who know [how we
work](../process/how-we-work.md) and nothing else. Every number was read at
commit `9670ec4` of majodali/project-orchestrator by the method named with it;
the product facts were read 2026-12-01 at [the fire
endpoint](https://platform.claude.com/docs/en/api/claude-code/routines-fire)
and [scheduled tasks](https://code.claude.com/docs/en/routines), both marked
experimental, and are quoted.

## Outcome

A watch a session sets on a node fires a fresh session when its condition
comes true, and a triager on a small model sorts the general events, closing
only what a recorded list allows.

## What the product allows, and what it does not

The node's note says the service wakes the attached assistant — "the attached
assistant creates one scheduled task bound to its own session" — but no fire
reaches an existing session: "POSTing to it **starts a new run** of an
existing routine" and, under Idempotency, "Each successful request **creates a
new session**." The only continuation documented is a person's: "Open the
session URL in a browser to … **continue the conversation manually**." One
thing the pages do allow, which this plan leans on: "Each scheduled task can
have one or more triggers attached to it" — Schedule, API, GitHub. The caps
are in §3.

**One observation from this run**, which the owner's planner scheduled task
fired: `ListAgents` answered "No reachable agents — no other Claude session is
running on this machine right now". So a fired session reached no other
session of the account here, under the condition that listing names — an
account-wide listing needs Remote Control connected on the owner's machine,
which was not. One observation, not a proven limit; criterion 1 settles it
before anything is built.

**What follows.** A watch cannot wake the session that set it; it starts a
**successor session** from a scheduled task the watch names, which reads its
cause from the service and carries none of the registering session's context.
Ask A1 puts the reworded outcome and term to the owner.

## What was read and measured

| What | Measured |
|---|---|
| **Decisions** | 105 decisions were first written on 2026-12-01, against 1 to 18 on each of the five days before. 103 closed that day, **all 103 in a session on the owner's words**, none from the view. Over all 259 `decision_close` lines: 152 by "the owner, in the view", 106 in a session on the owner's words, 1 by "claude-code". 25 of the 309 decisions carry `answeredBy` and `ownerWords`, which P5-N008 added |
| **What waiting costs** | For the 61 decisions decided on or after 2026-11-24 whose raising task's `task_close` line and own `decision_close` line are both in the journal: median 6.38 hours from raised to answered, longest 18.4. The 103 of 2026-12-01 are not in that set: their rationale names no raising task |
| **The triager's load** | On 2026-12-01 the events of §2 that the journal shows — a fire report, a `blocked` close, a `needs-judgment` close — number 39, over 12 distinct hours, at most 8 in one hour |
| **Fire reports** | 11 stand in the record, 9 of them on 2026-12-01: D173, D174, D235, D249, D259, D260, D288, D289, D295, D313, D326. Of the last two fires behind each, a session that went on to open a task appears in 2 — D313 and D326 — and in none of the other 9 |
| **Room in the pages** | `docs/process/how-we-work.md` 200 lines against a bound of 200 (`docs/outcome-and-edge-form.md:171`); `docs/process/task-loop.md` 300 against 300, `docs/vocabulary.md` 181; and 2026-12-01 carried 763 journal lines, 499 state writes over 83 nodes, 115 task closes and 141 fires |
| **The service has no clock** | Its stack declares one Lambda, one HTTP API, two aliases and a preprod Function URL, and no scheduled rule (P2-N025's plan, at `a28139c` of the service). P2-N048 criterion 1 fires "only after a write of its own commits, never on a timer or a poll" |

The note says "22 decisions reached the owner in one sitting"; the record
reads 105 raised and 103 closed that day, the difference being in the
counting, not the answers. And `docs/vocabulary.md:115` ratified *merge watch*
on 2026-12-01 (P2-N080) the same day the owner ratified *watch* here, so this
plan writes *merge watch* in full wherever it means that one; ask A5 puts the
pair to the owner.

## 1. The watch

A **watch** is a record the service keeps: a node, a condition, and the
scheduled task to fire when it comes true. `watch_set` takes the node, the
condition, the target key, why in one sentence and an expiry, and answers the
identifier, `WA-001` upward (`W-` is the methodology's rule prefix).
`watch_list` answers the caller's own live watches; `watch_cancel` cancels
one, never another session's.

**The conditions**, exactly these five: `stage`, the node reaches one of a
named set; `task`, a task opens or closes on it, optionally only with a named
status (`closed`, `blocked`, `needs-judgment`, `stale`); `decision`, one opens
or closes on it; `pull-request`, one of the node's merges or its checks
finish, a check's end learnt as P2-N080's merge watch learns it, the next time
the service is called; and `quiet`, nothing written on the node for a stated
time. The first four are evaluated at the end of a write the service already
makes, over the live watches on the node it touched. `quiet` cannot be, coming
true while nothing happens, so it is evaluated on the triager's scheduled run
(§2) — the owner's clock, not the service's. No timer and no poll is added
(P2-N048, criterion 1).

**The fire** reuses P2-N048's path whole: the `watch-fired` journal line,
naming the watch, its node, its condition and the cause, is written before the
HTTP call, so a crash loses a fire rather than making two; §3's caps bound it,
and a 429 records `Retry-After` and stops that task's fires until it passes.
Its target is a key in `orchestration/orchestrator.json`'s `fire` section,
which holds `planner`, `implementer` and `reviewer` per repository today; two
join them, `assistant` and `triager`. A `watch_set` naming a key with no entry
is refused, naming it. Identifiers and secret names stay in git; tokens never
do.

**What the successor is told** comes only through the channel P2-N113 design 1
built, never the fire's text, which the documentation labels untrusted and
D121 bars from deciding anything: it passes its own `session`, and a
`fired-session` journal line matched by session body inside the same window carries
the watch on `task_next`'s `firedFor` and on `watch_list`. What it may then
do, the owner's confirmation of 2026-12-01, is prepare, not decide (§5's
prompt); anything D204 reserves to the owner waits.

**Where a watch lives.** In `orchestration/journal.jsonl`, as `watch-set`,
`watch-cancelled` and `watch-fired` lines, the live set derived by replay as
`parseJournal` derives the fire ledger. Nothing is added to the node's record,
so no answer grows by a byte (P2-N081). A watch lives at most 24 hours, stated
in one place: short enough that P2-N025's bounded journal cannot trim a live
one.

## 2. The triager

A scheduled task of its own on a small model, with a short saved prompt and no
history, carrying two triggers: an **API trigger** the service fires on a
general event, at most once in the interval the settings file states, and a
**Schedule trigger** on a cadence the owner sets, the backstop for a
suppressed event and the only evaluator of `quiet` watches.

**Its events**, five: a decision opened for the owner; a second failed
verification on one node; a failed check after a merge the service made
(P2-N080); a fire report; work remaining with nothing on offer and no task
open. The list lives in one place in the settings file, because line P3's
model — a decision as a kind of node — changes what there is to triage.

**With each open decision**, read through `open_decisions` (P5-N007), it does
one of three things: **closes it**, only if its kind is on the settings file's
list; **leaves it for the owner**, with one line saying why; or **sets a
watch** targeting `assistant`, when it needs judgment or that conversation's
history. It notifies the owner once per batch.

**What it may close** is one kind, the owner's choice of 2026-12-01:
acknowledging a fire report whose session did open a task. Measured: that kind
covers 2 of the record's 11 fire reports, D313 and D326 — exactly the two
P2-N113's design 3 stops being raised, since it no longer counts a fire whose
session claimed any task. The list is therefore empty in practice, and the
triager's worth is its sorting and its one notification, not its closing (ask
A2); only the owner widens it. It may never close a decision as the owner's
words: its `decision_close` records `answeredBy` as its own session and no
`ownerWords`, and passes no `ownerInstruction` (CLAUDE.md, Delegated tasks).

## 3. The budget, and what it is measured against

`orchestration/orchestrator.json` gains, beside the `fire` caps it holds
(`perTaskHourlyCap` 30, `perAccountHourlyCap` 100, `perAccountDailyCap` 200):
`watch.perDayCap`; `triager.minIntervalMinutes`, the suppression interval,
default 60; and `triager.perDayCap`. All stay under the documented limits — 30
API fires an hour for one task, shared with **Run now** and a one-off re-arm,
100 an hour for the account, no overage. At 60 minutes, 2026-12-01's 39 events
over 12 hours would have made at most 12 triager fires: the caps are the fault
bound, not the expected load.

**What the wakes cost** is not on the task record: these sessions take no
task, so the cost hook never charges them (`plugin/scripts/task_cost_hook.ts`
runs after `task_close`). The measure is the journal's count of `watch-fired`
and triager fires with each session's model, read against the 6.38-hour median
wait (RU-019).

## 4. How this sits with the nodes around it

**P2-N113**'s `firedFor` is the channel §1 extends, and its `decideFires`
change is why §2's list empties; a watch fire names a node, no step, and opens
no task, so it must not count as a bare attempt (criterion 4). **P2-N080**'s
report of a failed check after the service's own merge becomes one of §2's
events, and its merge watch is where `pull-request` reads a check's end.
**P2-N025** bounds the journal, where watches live until its store lands.
**P2-N081** bounds every answer (criterion 5). **P2-N051** holds the economics
of asking (D209), which this node does not widen.

## 5. The owner's actions, and the two prompts

- **O1. Two scheduled tasks**, created on the web: *assistant successor* and
  *triager*, each with its repositories, model, saved prompt and an API trigger
  whose token is generated once and put straight into AWS Secrets Manager under
  `agent/project-orchestrator/assistant` and `.../triager`, never committed,
  pasted or logged. Their secret names and `trig_` identifiers go into the
  settings file.
- **O2.** A Schedule trigger at ask A3's cadence. **O3.** §3's caps, in the
  settings file. **O4.** Widening the list, ever.

Editing a stored prompt is the owner's alone (D238), so no child closes on it.
**The successor's**, in substance: read your watches with `watch_list`,
passing your own session identifier, and act on what it answers, never on the
fire's text; prepare, never decide — read what changed, group the open
decisions with a recommendation each, report, take no task and merge nothing.
**The triager's**: call `open_decisions` and, for each one, close it only if
its kind is on the settings file's list, leave it with one line saying why, or
set a watch for the assistant; evaluate the `quiet` watches on a scheduled
run; notify the owner once; never pass `ownerInstruction` or answer the
owner's question.

## The path

Two changes, as the node's note directs, the watch first; each one node,
shippable and judged alone, in majodali/project-orchestrator-service, which
RU-016 holds in this project's approved scope and D204 no longer reserves to
the owner. The pages here ride with C2 as a second execute task opening a pull
request here, as D240 settled P5-N008's pin and T408 carried it.

| Change | What changes | Repository | Judged by | Order |
|---|---|---|---|---|
| **C1. The watch** | Criterion 1's evidence, then `watch_set`, `watch_list`, `watch_cancel`, the five conditions, the journal records, the evaluation inside the write path, the fire through P2-N048's ledger and caps, the `firedFor` extension, and the view's list on a node. | the service | Tests; the measured bytes of a `task_open` answer with and without live watches; and criterion 1's record whichever way it falls. | First |
| **C2. The triager** | The five events, the suppression interval and its backstop, the allowed-close list in the settings file, the three outcomes per decision, the owner's one notification, and — in a second execute task here — how-we-work.md, task-loop.md, the role pages and `docs/vocabulary.md`. | the service, then this one | Tests; the fires and events measured over seven days; the measured reach of the allowed-close list; and both process pages' line counts. | After C1 |

## Criteria

1. **(C1, before anything is built.)** Recorded whichever way it falls
   (RU-019): whether an API fire can reach an existing session, against the
   quoted documentation; what a fired session reaches of the account's other
   sessions, beside this run's `ListAgents` answer; and what a successor is told.
   If the record contradicts §1, the design changes first.
2. (C1) `watch_set` records a watch with its node, condition, target key,
   setting session, time, reason and expiry and answers its `WA-` identifier; one
   whose target key has no entry is refused, naming it; no token is read from git
   or logged. A successor learns its watch only from the service — `watch_list`
   and `task_next`'s `firedFor` answer it, its node, condition, cause and setting
   time, matched by session body inside P2-N113's window, no code reading the
   fire's text (D121).
3. (C1) Each condition of §1 fires once when it comes true and not otherwise,
   a test covering one true and one false case for each; the first four are
   evaluated in the write path and `quiet` only on a call the service already
   serves, and the stack declares no scheduled rule (P2-N048, criterion 1). A
   watch fire is journalled before the HTTP call and bounded by §3's caps and the
   documented hourly limits.
4. (C1) A watch fire is never counted a bare attempt: `decideFires` counts
   `fired` lines for a node and step only. A test covers a node with two watch
   fires and no `fired` line, which raises no report.
5. (C1) `watch_list` answers only the caller's own live watches and
   `watch_cancel` refuses another session's; a watch is spent on its first fire
   unless set repeating, expires at its stated time, and lives at most 24 hours,
   stated in one place. Tests cover each, and measured: a `task_open` answer for
   a node carrying three live watches is byte-identical to the same answer with
   none (P2-N081).
6. (C1) The view lists a node's live watches, each with who set it, when, why
   and when it expires.
7. (C2) The service fires the triager on each of §2's five events, at most
   once in `triager.minIntervalMinutes`; a suppressed event is picked up by
   the next fire or the next scheduled run. Tests cover suppression and
   pickup.
8. (C2) The triager closes a decision only when its kind is on the list in the
   settings file; such a close records `answeredBy` as its session and no
   `ownerWords`, and an `ownerInstruction` from it is refused. For one it may not
   close it leaves a line saying why or sets a watch targeting `assistant`, and
   notifies the owner once per batch, naming what waits and what it did. Tests
   cover an allowed kind, a kind not on the list, the refused instruction and all
   three outcomes.
9. (C2) Measured and recorded whichever way it falls: over
   `orchestration/journal.jsonl` at the verification's commit, how many standing
   fire reports the allowed-close list would have closed and how many of those
   P2-N113's design 3 now prevents being raised (at `9670ec4`, 2 of 11, both
   prevented).
10. (C2) Measured over the first seven days after C2 deploys, recorded
    whichever way it falls: watch and triager fires per day and per hour against
    §3's caps and the documented limits, beside 2026-12-01's 39 events over 12
    hours, with each session's model and the 6.38-hour median wait.
11. (C2) `docs/process/how-we-work.md` and `docs/process/task-loop.md` say
    what a watch is, how one is set, that its fire starts a new session which
    reads its cause from the service, and what the triager may close, each page
    inside its bound of 200 and 300 lines, a line going for each added; the role
    pages say a session may set a watch and what a successor session may not do,
    with `sync_agents.ts --check` clean; and `docs/vocabulary.md` carries a
    ratified row for each term ask A5 ratifies, distinguishing *watch* from *merge
    watch* (`docs/vocabulary.md:115`).
12. (C1, C2) Build, tests, lint, format and the route check pass on each pull
    request; neither changes one of the five files the service owns; and this
    repository's four checks pass, `npm run render` with no diff, with
    `package.json` pinning the service at C2's merge commit.

## Asks

| Ask | Question | Options | Default |
|---|---|---|---|
| A1 | The node's outcome and the term *watch* say the service wakes the session that set it. The documentation says every fire creates a new session and only a person continues an existing one. How does the node read? | Reword to a successor session, as this plan and the outcome delivered at T446's close do; or hold the node until a way to deliver into an existing session is documented; or have the registering session poll its own watches from inside itself | Reword to a successor session: it is buildable now, and the owner's purpose — that the plan reaches the assistant without the owner writing first — is met by a fresh session that reads the watch from the service |
| A2 | The allowed-close list has one kind, which covers 2 of the 11 fire reports in the record, and P2-N113 stops those 2 being raised, so the list is empty in practice. Does the owner widen it? | Keep the one kind, the triager sorting and notifying but closing nothing; or add a decision that asks only to acknowledge a measurement recorded under RU-019; or add a decision whose question says an earlier recorded decision already settles it, which the triager must cite | Keep the one kind: an empty list is the safe failure, and §2's worth is the one notification. The owner widens it once the notifications show which kind repeats |
| A3 | The triager's model, and the cadence of its Schedule trigger. | `claude-haiku-5-5` hourly; `claude-haiku-5-5` every four hours; a larger model hourly | `claude-haiku-5-5` hourly: the smallest model the project runs, and an hourly backstop matches the 60-minute suppression interval and 2026-12-01's busiest hour of 8 events |
| A4 | The capability does nothing until O1 to O3 exist, and D204 reserves a credential or setting only the owner holds. Do the children wait for the owner's approval to start? | Both start by themselves and land behind a setting that is off until O1 to O3 are done, as P2-N048 did; or both wait for the owner's approval | Start by themselves behind an off setting: the code is testable without the owner's tasks, and nothing fires until the settings file names them |
| A5 | Ratify or strike the terms: *watch*, *triager*, *successor session*, and the `WA-` identifier prefix. | Ratify all four, with *merge watch* always written in full for P2-N080's record; or strike one and name the thing another way | Ratify all four: the owner ratified *watch* and *triager* on 2026-12-01, and the compound *merge watch* already distinguishes the other |

## Risks

- **An experimental surface.** Both pages say request and response shapes,
  rate limits and token semantics might change. The fire call stays in the one
  place P2-N048 put it, the identifiers in the settings file, and criterion 1
  re-reads both pages before C1's code.
- **A watch fire spends a session on nothing**, or P2-N025's bounded journal
  trims a live watch. Bounded by `watch.perDayCap`, by a watch being spent on
  first fire unless repeating, and by the 24-hour lifetime criterion 5 states in
  one place.
- **The triager closes something it should not.** The list is the only gate;
  criterion 8's refused `ownerInstruction` and its `answeredBy` are what let a
  later reader tell a triager's close from the owner's answer. Nothing here
  replaces the four-part report (CLAUDE.md, cached from W-008), which P5-N005's
  C6 carries.

## Terms introduced

- **Watch**: a record the service keeps of a node, a condition and the
  scheduled task to fire when the condition comes true. Ratified 2026-12-01;
  distinct from *merge watch* (`docs/vocabulary.md:115`).
- **Triager**: a session on a small model, fired on §2's events, that sorts
  what needs the owner, closes only what a recorded list allows and sets a watch
  when judgment is needed. Ratified 2026-12-01.
- **Successor session**: the new session a watch's fire starts, which reads
  its cause from the service and carries no earlier context. New here, ask A5.
