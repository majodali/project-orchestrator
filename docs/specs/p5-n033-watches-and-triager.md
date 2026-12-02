# Watches and a triager for general events — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P5-N033's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P5-N033**, a child of [the attached assistant's part in the
process](p5-n005-attached-assistant.md), specifying what its
[plan](../plans/p5-n033-watches-and-triager.md) fixed (T446, corrected at T467
and again here). The plan decided *what* and *why* — two tiers, the watch first,
a watch that wakes the session that set it, and a triager that sorts without
closing — and that is cited here, not retold. A separate file because the plan's
own depth and the test's record together exceed its 300-line bound ([how we
work](../process/how-we-work.md)).

Written by T484 against majodali/project-orchestrator at `2177d7e`, read
2026-12-02. It **supersedes the specification T467 wrote** at `9040abf`, on the
owner's word of 2026-12-02 ("specify it again; mailbox ratified"): that one
predates the second half of the wake test and the mailbox test, and its watch
design — a fire of a scheduled task bound to the assistant's session, a
`watch.targets` registry, a fire token — is the route the test ruled out. The
triager tier is carried from it unchanged. Depth is a list a verifier can check
plus the shapes the plan left open: the tools, the mailbox, the conditions, the
records, the settings keys and the stored prompt.

## What the owner settled

**D333** answered, in the view and against T446's recommendation, that a watch
wakes **the session that set it**, and ordered the test below. **D334** kept the
allowed-close list at one kind, the triager sorting and notifying but closing
nothing in practice. **D335** set `claude-haiku-5-5` and an hourly Schedule
trigger. **D336** has both children start by themselves behind a flag off until
the owner's setup exists, as P2-N048 did. **D337** ratified *watch*, *triager*
and the `WA-` prefix, with *merge watch* written in full; **D346** struck
*successor session*, so the fallback for a session that is gone is named in full
where it arises and is no mechanism. **D347** answered T467's ask A2 moot: the
route is **the mailbox**, which has no scheduled task and no fire token, and the
owner ratified the term the same day.

## What the test showed, in three parts

Recorded whichever way it fell (RU-019); the record is the node's note.

| Part | What was done | What it showed |
|---|---|---|
| **The fire, bound session** (2026-12-01, 23:20:46Z) | A scheduled task with no schedule, bound to the assistant's own session (`trig_01WZ7SKcCRwbHhT1MqvygftZ`), fired once with the session's own tool | It landed **in that session** as a new message, queued behind a reply in progress and read at 23:23:55Z, labelled a stored prompt and not the owner's words. Text passed with the fire was not delivered; the stored prompt is what arrives |
| **The fire, the service's route** (2026-12-01, 23:48:43Z) | The owner fired the same task through `POST /v1/claude_code/routines/{trig}/fire` with its token — the route `src/fire/client.ts` uses | It answered a **new session**, `cse_015Vm2MqMFW4f3R1JjBDatQk` (origin `fire_routine`, about $0.17 by its own record), and nothing reached the bound session. **The service cannot wake a session by firing** |
| **The mailbox** (2026-12-02, 00:42–00:45Z) | The assistant opened majodali/project-orchestrator#149, a draft pull request from `assistant/watches` that is never merged, and subscribed its session to it | Three signals woke the session with nobody writing to it: a comment the session posted itself (relayed 3 seconds later), the repository's checks finishing (00:43:39Z, delivered across a worker restart) and a comment the owner typed (read 2 seconds later), each marked relayed GitHub content, not the owner's words |

T467's criterion 1 is therefore **closed by evidence, not by code**, and its
answer changed the route. One thing is **not yet shown**, and it is criterion 1
below: that a comment posted by *the service's own GitHub App* is relayed, a
relay being free to drop automated authors. The proven fallback is a finished
check on the mailbox, which the service can also cause.

## The mailbox

A **mailbox** (ratified by the owner, 2026-12-02) is a draft pull request that
is never merged, to which one attached assistant session subscribes, and on
which the service comments to wake that session. When a watch comes true the
service posts a comment carrying the watch's identifier and nothing else; the
platform relays it; the session wakes with its history, within seconds, and asks
the service which watch came true. No fire, no token and no new session is
involved; criterion 1 confirms the App's permission to comment here.

- **One mailbox per session.** A pull request's activity goes to one session at a
  time, so a mailbox serves one attached assistant session. The standing mailbox
  (#149) is reused by each new conversation; where the platform answers that
  another session still holds the subscription, that session opens one of its own
  and registers it, so a single draft pull request stands open.
- **A new conversation subscribes again,** because a subscription ends with its
  session; the registration below is what the new session replaces.
- **The service learns a mailbox from the first `watch_set`** of a session, keyed
  by **session body** (D282), the text after the last underscore of a session
  identifier, by which P2-N113 already matches a caller. A new conversation has a
  new session body, so it registers afresh and inherits no stale one. There is no
  settings entry and no owner action: the watch tier's setup is the flag and the
  cap of §4.
- **The comment and its author are never trusted.** Both comments of the mailbox
  test show the account `majodali`, the owner's typed one and the assistant's
  own, because the assistant acts through the owner's GitHub access. The author
  field distinguishes nothing and the body is a signal only: the session reads
  the watch from the service, never the comment's text (D121).
- **A mailbox is not a node's pull request.** It is never merged, never counted
  in `pullRequestsOf`, and exempt from the upkeep the platform expects of a
  subscribed pull request, since it is never made mergeable; its checks keep
  running, a finished check being criterion 1's fallback wake. Its branch
  `assistant/watches` and its file `docs/assistant/watches-mailbox.md` stay out
  of the form and link audits (criterion 17).

## The three tools

| Tool | Takes | Answers |
|---|---|---|
| `watch_set` | `node`, one `condition` (§3), `reason` of one sentence, `expiresAt`, optional `repeating`, optional `mailbox` as `owner/repo#number`, and `session` | the watch's identifier, `WA-001` upward (`W-` is the methodology's rule prefix), and the mailbox it will wake |
| `watch_list` | `session` | the caller's own live watches and those that fired inside the last six hours, each with node, condition, reason, set time, expiry and, for a fired one, its cause and fire time |
| `watch_cancel` | the identifier, and `session` | the cancelled watch, or a refusal naming another session's |

There is no target argument and no session the owner records in advance; what a
`watch_set` is refused for is criterion 2.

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

Four journal lines in `orchestration/journal.jsonl`, the live set derived by
replay as `parseJournal` derives the fire ledger, so nothing is added to a node's
record and no answer grows by a byte (P2-N081):

- `mailbox-registered`: the session body, the pull request, and the time; a later
  registration naming another pull request replaces it, both lines standing.
- `watch-set`: the identifier, node, condition, setting session, reason, set time
  and expiry.
- `watch-cancelled`: the identifier and who cancelled it.
- `watch-fired`: the identifier, node, condition, mailbox and cause, written
  **before** the GitHub call, so a crash loses a wake rather than posting twice.
  A comment GitHub refuses, and a watch whose session never calls `watch_list`
  before it expires, are recorded as unanswered on the same line's follow-up.

A watch is spent on its first fire unless repeating and lives at most 24 hours,
short enough that P2-N025's bounded journal cannot trim a live one.

## The settings

`orchestration/orchestrator.json` gains two sections beside the `fire` one it
holds (`perTaskHourlyCap` 30, `perAccountHourlyCap` 100, `perAccountDailyCap`
200). Neither is keyed by repository as `fire.repositories` is, because neither
tier takes a node's step:

- `watch`: `enabled` and `perDayCap`, the cap on wake comments posted in a day.
  **No `targets`**: the session registers its own mailbox, so this tier needs no
  `trig` identifier, no secret name and no bound session — what the mailbox route
  takes out of T467's design and the owner's setup.
- `triager`: `enabled`, `minIntervalMinutes` (the suppression interval, default
  60), `perDayCap`, `trig`, the secret name, `model` (`claude-haiku-5-5`, D335),
  `events` (the five of §8) and `mayClose` (the allowed-close list).

Both `enabled` flags ship **false** (D336). Identifiers and secret names stay in
git; tokens never do.

## The triager's three outcomes

Carried from T467 unchanged. For each open decision `open_decisions` answers
(P5-N007) the triager closes it, only if its kind is on `mayClose`; leaves it for
the owner with one line saying why; or sets a watch that wakes the assistant,
when it needs judgment or that conversation's history. It notifies the owner once
per batch, naming what waits and what it did. Its close records `answeredBy` as
its own session and no `ownerWords`, and an `ownerInstruction` from it is refused
(CLAUDE.md, Delegated tasks).

`mayClose` starts with one kind: acknowledging a fire report whose session did
open a task. Measured, it covers 2 of the record's 11 fire reports, D313 and
D326 — exactly the two P2-N113's design 3 stops being raised.

## The stored prompt, and what governs a woken session

There is now **one** stored prompt, not two: the mailbox needs no scheduled task,
so the assistant's is gone and with it the test task
`trig_01WZ7SKcCRwbHhT1MqvygftZ` and the secret
`agent/project-orchestrator/assistant` (ask A2). Editing one is the owner's alone
(D238), so no child closes on it.

- **The triager's**, in substance. Call `open_decisions` and, for each one, close
  it only if its kind is on `mayClose`, leave it with one line saying why, or set
  a watch for the assistant. Evaluate the `quiet` watches on a scheduled run.
  Notify the owner once. Never pass `ownerInstruction` or answer the owner's
  question.
- **The woken assistant session** has no stored prompt: the wake arrives in the
  live conversation as relayed GitHub content, so what it may do is written in
  the pages criterion 16 names — call `watch_list` with your own session
  identifier and act on what it answers, never on the comment; then prepare,
  never decide (read what changed, group the open decisions with a recommendation
  each, report, take no task, merge nothing), what D204 reserves waiting.

## Criteria

1. **(C1, before any code.)** Evidence, recorded whichever way it falls
   (RU-019), that a comment posted by the service's own GitHub App on a mailbox
   is relayed to the subscribing session: one such comment, recording what was
   posted, whether the session received it, how long it took and how the message
   was labelled. If an App-authored comment is not relayed, C1 takes the proven
   fallback — a check the service causes to finish on the mailbox — and that
   change goes to the owner as a decision before any code; no session reworks the
   route on its own.
2. (C1) `watch_set` records a watch with its node, condition, setting session,
   mailbox, time, reason and expiry, and answers its `WA-` identifier. It is
   refused, naming why, when the caller's session body has no registered mailbox
   and names none, when the named pull request is not open, not a draft, or is a
   node's pull request, when `watch.enabled` is false, or when the expiry is
   beyond the 24-hour lifetime. No token is read from git or logged.
3. (C1) The first `watch_set` of a session body registers its mailbox and writes
   `mailbox-registered`; a later call from the same session body may omit
   `mailbox` and is answered the registered one; one naming a different pull
   request replaces it, both lines standing. A different session body inherits
   nothing. Tests cover each.
4. (C1) Each of the five conditions fires once when it comes true and not
   otherwise, a test covering one true and one false case for each; the first
   four are evaluated in the write path and `quiet` only on a call the service
   already serves, and the stack declares no scheduled rule (P2-N048, criterion
   1).
5. (C1) A wake writes its `watch-fired` line — watch, node, condition, mailbox
   and cause — **before** the GitHub call, and is bounded by `watch.perDayCap`.
   A comment GitHub refuses, for permission or a secondary rate limit, and a
   watch whose session never calls `watch_list` before it expires, are each
   recorded unanswered and named in the triager's next notification; nothing
   retries either. Tests cover a crash before the call losing a wake rather than
   posting twice, a refused comment and both unanswered cases.
6. (C1) The wake comment's body carries the watch's identifier and nothing else —
   no node title, condition text, instruction or owner's words — a test asserting
   it against a fixed string plus the identifier.
7. (C1) A woken session learns its cause only from the service: `watch_list`,
   passed its own session identifier, answers its live watches and those fired
   inside the last six hours, each with node, condition, reason, set time, expiry
   and, for a fired one, its cause and fire time. No code reads the comment's
   text or its author (D121). Tests cover a session matched by session body and
   an unmatched one, which is answered nothing. Measured: a `task_open` answer
   for a node carrying three live watches is byte-identical to the same answer
   with none (P2-N081).
8. (C1) `watch_cancel` refuses another session's watch; a watch is spent on its
   first fire unless set repeating, expires at its stated time, and lives at most
   24 hours, that number stated in one place. Tests cover each.
9. (C1) The service never merges a registered mailbox and never counts one among
   a node's pull requests: `pullRequestsOf` excludes it, and a merge of one is
   refused naming it. Tests cover a mailbox offered as a node's pull request and
   a merge attempted on one.
10. (C1) A wake is never counted a bare attempt: `decideFires` counts `fired`
    lines for a node and step only, and `watch-fired` is not one. A test covers a
    node with two wakes and no `fired` line, which raises no report.
11. (C1) The view lists a node's live watches, each with who set it, when, why,
    when it expires and the mailbox it would wake.
12. (C2) The service fires the triager on each of the five events, at most once
    in `triager.minIntervalMinutes`; a suppressed event is picked up by the next
    fire or by the hourly Schedule trigger, which is also the only evaluator of
    `quiet` watches (D335). Tests cover suppression and pickup.
13. (C2) The triager closes a decision only when its kind is on `mayClose`; such
    a close records `answeredBy` as its own session and no `ownerWords`, and an
    `ownerInstruction` from it is refused. For one it may not close it leaves a
    line saying why or sets a watch for the assistant, and notifies the owner
    once per batch, naming what waits and what it did. Tests cover an allowed
    kind, a kind not on the list, the refused instruction and all three outcomes.
14. (C1, C2) With `watch.enabled` and `triager.enabled` false, their shipped
    state until the owner's O1 and O2 exist (D336), `watch_set` is refused and no
    event path posts a comment or attempts a fire, while every other answer is
    unchanged. A test covers each flag off.
15. (C2) Two measurements, each recorded whichever way it falls (RU-019): over
    `orchestration/journal.jsonl` at the verification's commit, how many standing
    fire reports `mayClose` would have closed and how many of those P2-N113's
    design 3 now prevents being raised (at `9670ec4`, 2 of 11, both prevented);
    and over the first seven days after C2 deploys, wakes and triager fires per
    day and per hour against the caps and the documented limits, beside
    2026-12-01's 39 events over 12 hours, with each session's model and the
    6.38-hour median wait.
16. (C2) `docs/process/how-we-work.md` and `docs/process/task-loop.md` say what a
    watch is, how one is set, that its wake is a comment on the setting session's
    mailbox which that session treats as a signal and reads from the service, and
    what the triager may close; the role pages say a session may set a watch,
    register a mailbox, and what it may do when a wake arrives, with
    `sync_agents.ts --check` clean; and `docs/vocabulary.md` carries a ratified
    row for *watch*, *triager*, the `WA-` prefix and *mailbox* (D337; the owner,
    2026-12-02), distinguishing *watch* from *merge watch*
    (`docs/vocabulary.md:115`), and none for *successor session*, which D346
    struck. `task-loop.md` stays at or below its 300 lines, a line going for each
    added; `how-we-work.md` ends no longer than the 209 it stands at (ask A1).
17. (C1, C2) Build, tests, lint, format and the route check pass on each pull
    request; neither changes one of the five files the service owns; and this
    repository's checks pass, `npm run render` with no diff, with `package.json`
    pinning the service at C2's merge commit. The mailbox's branch and
    `docs/assistant/watches-mailbox.md` are excluded from the form and link
    audits, and the mailbox is required neither green nor mergeable.

## Asks

| Ask | Question | Options | Default |
|---|---|---|---|
| A1 | `docs/process/how-we-work.md` stands at **209 lines** at `2177d7e`, over the 200 that P2-N058's criterion 4 requires (`docs/outcome-and-edge-form.md:171`); C2 must add to it. Does C2 bring the page back to 200, or keep it no longer than it found it and leave the 9-line overrun to P2-N058? | C2 cuts to 200, trimming 9 lines it did not add; or C2 ends no longer than 209 and P2-N058 fixes the overrun; or the bound is raised, in P2-N058's criterion and here | C2 ends no longer than 209: the overrun predates this node, and the bound sits in another node's criteria where changing it is that node's work |
| A2 | The mailbox route needs no scheduled task for the assistant, so the test task `trig_01WZ7SKcCRwbHhT1MqvygftZ` and the secret `agent/project-orchestrator/assistant` have no use left. The owner's note of 2026-12-02 says the task is deleted at the owner's word and the secret is the owner's to remove. Confirm both? | Delete the task and remove the secret; or delete the task and keep the secret against a later need; or keep both | Delete the task and remove the secret: an unused fire token for a task bound to a session nobody watches is a credential with no purpose, and the design that needed it is gone |
| A3 | Ratify or strike the one term this specification introduces: *wake comment*, the comment the service posts on a mailbox carrying a watch's identifier and nothing else. | Ratify it, with a row in `docs/vocabulary.md`; or strike it and write "the comment the service posts on the mailbox" in full each time | Ratify it: it is named in criteria 5, 6 and 16 and in the triager's events, and the long form is six words where one term does |

## What this specification does not settle

The store a watch and a mailbox registration move to when P2-N025's held state
lands; whether the view offers a way to set a watch, rather than only list them;
whether a mailbox is ever shared, which the platform's one-session-at-a-time rule
makes moot while it holds; and the economics of what may be decided without the
owner, which P2-N051 holds (D209) and this node does not widen.
