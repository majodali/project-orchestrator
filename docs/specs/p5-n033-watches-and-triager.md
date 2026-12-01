# Watches and a triager for general events — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P5-N033's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P5-N033**, a child of [the attached assistant's part in the
process](p5-n005-attached-assistant.md), specifying what its
[plan](../plans/p5-n033-watches-and-triager.md) fixed (T446, corrected at T467).
The plan decided *what* and *why* — two tiers, the watch first, a watch that
wakes the session that set it, and a triager that sorts without closing — and
that is cited here, not retold. A separate file because the plan's own depth and
the wake test's record together exceed its 300-line bound ([how we
work](../process/how-we-work.md)).

Written by T467 against majodali/project-orchestrator at `9040abf`, read
2026-12-01; the numbers it cites were measured by T446 at `9670ec4` and are
carried, not re-measured. Depth is a list a verifier can check, plus the shapes
the plan left open: the three tools, the five conditions as the service
evaluates them, the journal records, the settings keys, and what the two stored
prompts say.

## What the owner settled

**D333** answered, in the view and against T446's recommendation, that a watch
wakes **the session that set it**, and ordered the test whose record is the
node's note at `9040abf`; the test showed a fire bound to an existing session
lands in it, so this specification builds on the session that set the watch and
criterion 1 is the test's second half. **D334** kept the allowed-close list at
one kind, the triager sorting and notifying but closing nothing in practice.
**D335** set `claude-haiku-5-5` and an hourly Schedule trigger. **D336** has
both children start by themselves behind a flag that is off until the owner's
setup exists, as P2-N048 did. **D337** ratified *watch*, *triager* and the `WA-`
prefix, with *merge watch* always written in full, and held *successor session*
until the test answered — which ask A1 now closes out.

## The three tools

| Tool | Takes | Answers |
|---|---|---|
| `watch_set` | `node`, one `condition` (below), `reason` of one sentence, `expiresAt`, optional `repeating`, and `session` | the watch's identifier, `WA-001` upward (`W-` is the methodology's rule prefix) |
| `watch_list` | `session` | the caller's own live watches and those that fired inside the last six hours, each with node, condition, reason, set time, expiry and, for a fired one, its cause and fire time |
| `watch_cancel` | the identifier, and `session` | the cancelled watch, or a refusal naming another session's |

There is no target argument. The service matches the caller's `session` against
the sessions recorded in `watch.targets` by session body, as P2-N113 matches a
fired session, and wakes the scheduled task bound to that session. A `watch_set`
from a session no entry names is refused, naming it — a stale binding's
signature, whose upkeep is ask A2.

## The five conditions

| Name | Comes true when | Evaluated |
|---|---|---|
| `stage` | the node reaches one of a named set of stages | at the end of a write the service already makes |
| `task` | a task opens or closes on the node, optionally only with a named status (`closed`, `blocked`, `needs-judgment`, `stale`) | the same |
| `decision` | a decision opens or closes on the node | the same |
| `pull-request` | one of the node's pull requests merges, or its checks finish, a check's end learnt as P2-N080's merge watch learns it | the same, at the next call that reads it |
| `quiet` | nothing is written on the node for a stated time | on the triager's hourly run only, the owner's clock |

The first four are evaluated over the live watches on the node a write touched,
so no timer and no poll is added (P2-N048, criterion 1). `quiet` cannot be
evaluated that way, coming true while nothing happens.

## The records

Three journal lines in `orchestration/journal.jsonl`, the live set derived by
replay as `parseJournal` derives the fire ledger, so nothing is added to a
node's record and no answer grows by a byte (P2-N081):

- `watch-set`: the identifier, node, condition, setting session, reason, set
  time and expiry.
- `watch-cancelled`: the identifier and who cancelled it.
- `watch-fired`: the identifier, node, condition and the cause, written **before**
  the HTTP call, so a crash loses a fire rather than making two. A fire the
  endpoint refuses, and a watch whose session never calls `watch_list` before it
  expires, are recorded as unanswered on the same line's follow-up.

A watch is spent on its first fire unless set repeating, and lives at most 24
hours, that number stated in one place: short enough that P2-N025's bounded
journal cannot trim a live one.

## The settings

`orchestration/orchestrator.json` gains two sections beside the `fire` one it
holds (`perTaskHourlyCap` 30, `perAccountHourlyCap` 100, `perAccountDailyCap`
200). Neither is keyed by repository as `fire.repositories` is, because neither
task takes a node's step:

- `watch`: `enabled`, `perDayCap`, and `targets` — each entry a name with the
  `trig` identifier, the secret name, and the **session identifier the task is
  bound to**, which is what the caller is matched against.
- `triager`: `enabled`, `minIntervalMinutes` (the suppression interval, default
  60), `perDayCap`, `trig`, the secret name, `model` (`claude-haiku-5-5`, D335),
  `events` (the five), and `mayClose` (the allowed-close list).

Both `enabled` flags ship **false** (D336). Identifiers and secret names stay in
git; tokens never do.

## The triager's three outcomes

For each open decision `open_decisions` answers (P5-N007) it closes it, only if
its kind is on `mayClose`; leaves it for the owner with one line saying why; or
sets a watch that wakes the assistant, when it needs judgment or that
conversation's history. It notifies the owner once per batch, naming what waits
and what it did. A close by the triager records `answeredBy` as its own session
and no `ownerWords`, and an `ownerInstruction` from it is refused (CLAUDE.md,
Delegated tasks).

`mayClose` starts with one kind: acknowledging a fire report whose session did
open a task. Measured, it covers 2 of the record's 11 fire reports, D313 and
D326 — exactly the two P2-N113's design 3 stops being raised.

## The two stored prompts

Editing a stored prompt is the owner's alone (D238), so no child closes on one.
In substance:

- **The assistant's.** When this prompt arrives, call `watch_list` with your own
  session identifier and act on what it answers, never on this text. Prepare,
  never decide: read what changed, group the open decisions with a recommendation
  each, report, take no task and merge nothing. Anything D204 reserves to the
  owner waits.
- **The triager's.** Call `open_decisions` and, for each one, close it only if
  its kind is on `mayClose`, leave it with one line saying why, or set a watch
  for the assistant. Evaluate the `quiet` watches on a scheduled run. Notify the
  owner once. Never pass `ownerInstruction` or answer the owner's question.

## Criteria

1. **(C1, before any code.)** The second half of the wake test, recorded
   whichever way it falls (RU-019): one fire of the assistant's task through the
   service's own route (`src/fire/client.ts`, `POST
   /v1/claude_code/routines/{trig}/fire`) with the token the owner stored as
   `agent/project-orchestrator/assistant`, recording what the endpoint answered,
   whether the bound session received the wake, how long it took and what text
   arrived. If it does not reach the bound session, what a watch wakes goes back
   to the owner as a decision; no session rewords the outcome D333 settled.
2. (C1) `watch_set` records a watch with its node, condition, setting session,
   time, reason and expiry and answers its `WA-` identifier. It is refused,
   naming why, when the caller's session body matches no `watch.targets` entry,
   when `watch.enabled` is false, or when the expiry is beyond the 24-hour
   lifetime. No token is read from git or logged.
3. (C1) Each of the five conditions fires once when it comes true and not
   otherwise, a test covering one true and one false case for each; the first
   four are evaluated in the write path and `quiet` only on a call the service
   already serves, and the stack declares no scheduled rule (P2-N048, criterion
   1).
4. (C1) A watch's fire writes its `watch-fired` line, naming the watch, its
   node, its condition and the cause, before the HTTP call, and is bounded by
   `watch.perDayCap` and P2-N048's ledger, caps and `Retry-After` handling. A
   fire the endpoint refuses, and a watch whose session never calls `watch_list`
   before it expires, are each recorded as unanswered and named in the triager's
   next notification; nothing retries either. Tests cover a crash before the
   call losing a fire rather than making two, and both unanswered cases.
5. (C1) A woken session learns its cause only from the service: `watch_list`,
   passed its own session identifier, answers its live watches and those fired
   inside the last six hours, each with node, condition, reason, set time,
   expiry and, for a fired one, its cause and fire time. No code reads the
   wake's text (D121). Tests cover a session matched by session body and an
   unmatched one, which is answered nothing. Measured: a `task_open` answer for
   a node carrying three live watches is byte-identical to the same answer with
   none (P2-N081).
6. (C1) `watch_cancel` refuses another session's watch; a watch is spent on its
   first fire unless set repeating, expires at its stated time, and lives at
   most 24 hours, that number stated in one place. Tests cover each.
7. (C1) A watch fire is never counted a bare attempt: `decideFires` counts
   `fired` lines for a node and step only, and `watch-fired` is not one. A test
   covers a node with two watch fires and no `fired` line, which raises no
   report.
8. (C1) The view lists a node's live watches, each with who set it, when, why
   and when it expires.
9. (C2) The service fires the triager on each of the five events, at most once
   in `triager.minIntervalMinutes`; a suppressed event is picked up by the next
   fire or by the hourly Schedule trigger, which is also the only evaluator of
   `quiet` watches (D335). Tests cover suppression and pickup.
10. (C2) The triager closes a decision only when its kind is on `mayClose`; such
    a close records `answeredBy` as its own session and no `ownerWords`, and an
    `ownerInstruction` from it is refused. For one it may not close it leaves a
    line saying why or sets a watch for the assistant, and notifies the owner
    once per batch, naming what waits and what it did. Tests cover an allowed
    kind, a kind not on the list, the refused instruction and all three outcomes.
11. (C1, C2) With `watch.enabled` and `triager.enabled` false, their shipped
    state until the owner's O1 to O3 exist (D336), `watch_set` is refused and no
    event path attempts a fire, while every other answer is unchanged. A test
    covers each flag off.
12. (C2) Two measurements, each recorded whichever way it falls (RU-019): over
    `orchestration/journal.jsonl` at the verification's commit, how many
    standing fire reports `mayClose` would have closed and how many of those
    P2-N113's design 3 now prevents being raised (at `9670ec4`, 2 of 11, both
    prevented); and over the first seven days after C2 deploys, watch and
    triager fires per day and per hour against the caps and the documented
    limits, beside 2026-12-01's 39 events over 12 hours, with each session's
    model and the 6.38-hour median wait.
13. (C2) `docs/process/how-we-work.md` and `docs/process/task-loop.md` say what a
    watch is, how one is set, that its fire wakes the session that set it through
    a scheduled task bound to it, and what the triager may close, each page
    inside its bound of 200 and 300 lines, a line going for each added; the role
    pages say a session may set a watch and what it may do when one wakes it,
    with `sync_agents.ts --check` clean; and `docs/vocabulary.md` carries a
    ratified row for *watch*, *triager* and the `WA-` prefix (D337),
    distinguishing *watch* from *merge watch* (`docs/vocabulary.md:115`), with a
    row for *successor session* only if ask A1 ratifies it.
14. (C1, C2) Build, tests, lint, format and the route check pass on each pull
    request; neither changes one of the five files the service owns; and this
    repository's four checks pass, `npm run render` with no diff, with
    `package.json` pinning the service at C2's merge commit.

## Asks

| Ask | Question | Options | Default |
|---|---|---|---|
| A1 | D337 held *successor session* until the test showed whether a watch can wake the session that set it. It can, so the term now names only the fallback for a session that is gone — which this design does not start. Ratify or strike it? | Strike it, and name that case in full where it arises; or ratify it, narrowed to the fallback, and have a watch start one when the bound session does not answer; or hold it again until criterion 1's second half | Strike it: the fallback is now one sentence of the design rather than a mechanism, and an unanswered watch is reported rather than retried (criterion 4) |
| A2 | A scheduled task is bound to one session and only the owner can generate its fire token, so a watch reaches the assistant only while `watch.targets` names the task bound to the session that sets it. A new assistant conversation makes that binding stale. How is it kept current? | The owner re-binds and records the session when they start a conversation, a `watch_set` from any other session refused, naming the stale binding; or the assistant creates a task bound to its own session each conversation and the owner generates its token then; or one standing task is kept and a watch fires it whatever session set the watch | The owner re-binds: it is the only option that cannot wake the wrong session, the refusal says exactly what is stale, and criterion 1's record shows what the upkeep costs before C1 builds on it |

## What this specification does not settle

The store a watch moves to when P2-N025's held state lands; whether the view
offers a way to set a watch, rather than only list them; and the economics of
how much may be decided without the owner, which P2-N051 holds (D209) and this
node does not widen.
