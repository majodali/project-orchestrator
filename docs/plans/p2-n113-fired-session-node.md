# The node a fired session is offered (P2-N113)

Reader: the session that specifies, breaks down or executes this node,
and the owner at its gate. Node P2-N113, C3 of P2-N071
([its plan](p2-n071-break-down-and-repository.md),
[its specification](../specs/p2-n071-break-down-and-repository.md)),
added by that node's specify step (T374) for the third gap the owner's
note of 2026-12-01 recorded ("Note the cause."). Written by the plan
step, T380, 2026-12-01, from the service's source at `e7a5db6` of
majodali/project-orchestrator-service and from
`orchestration/journal.jsonl` at `e9080f8` of this repository, which
pins the service at `7022a99`.

## Outcome

A session the service fired learns from the service, not from the
fire's text, the node and step it was fired for; and a fire whose
session claimed another node is not counted a bare attempt against it.

## The gap

The fire names a node and a step in its text. The session cannot act
on that text: the harness delivers it wrapped as data, and D121
(standing on P2-N046) settled that correctness must not depend on it,
because anyone holding the token can send text. So the stored prompt
takes the first candidate `task_next` answers, which may be another
node. The node fired for can be passed over and is then reported
unclaimed as a bare attempt, which gates it with a decision the owner
must answer: D235 on P2-N080, D260 on P2-N071.

The note asks four questions. This plan settles the first three. The
fourth — the order `task_next` gives when nothing was fired, a new
field being scope — is the ask T374 opens at its close, and this plan
takes that ask's stated default: no order field is added, tree order
stands, and this node does not widen to carry one.

## What exists today

Read in the service's source at `e7a5db6`, not taken from the note.

- **The fire names the node as text only.** `fireText`
  (`src/fire/run.ts:73`) is exactly
  `Node <id>, step <step>, repository <repo>, commit <sha>.` This
  task's own run received it wrapped as data.
- **The service already records the session a fire started.** After a
  successful fire call it appends a `fired-session` line carrying
  `sessionId` and `sessionUrl` from the endpoint's response
  (`run.ts:199`), tied to the `fired` line before it by `ts`, `node`,
  `step` and `task`. `parseJournal` (`src/fire/ledger.ts`) already
  parses those lines into `firedSession`; nothing reads them.
- **`task_next` never looks at the journal.** It reads the state,
  closes stale tasks, and answers `candidates(state, role, repository)`
  in tree order, first candidate as `next`
  (`src/stateTools.ts:1017`). It takes `session` and records it in the
  journal; nothing else uses it.
- **The bare-attempt count counts fires, not sessions.**
  `decideFires` counts the `fired` lines matching the candidate's node
  and step since the node's last close and reports `too-many-attempts`
  at two (`src/fire/decide.ts:231`). Nothing reconciles that count
  against the `fired-session` line or against who opened a task.
- **A task_open leaves a journal line naming its session.** Every
  write appends a `state-written` line carrying `task`, `node` and
  `session`; a claim's note begins `task_open <task> on <node>, <step>`.

## What was measured

Over all 2191 lines of `orchestration/journal.jsonl` at `e9080f8`, by
matching each `fired-session` line's `sessionId` against the `session`
of every later `task_open` line on the **session body** — the text
after the last `_`, where that text matches `/^[A-Za-z0-9]{16,}$/`.

- **M1.** 123 `fired` lines; 114 of them have a `fired-session` line.
  Nine fires produced none, the fire call having failed with something
  other than a 429 (no `fire-429` line exists in the journal).
- **M2.** The session body parses for all 114 `fired-session`
  identifiers — every one is `cse_` followed by a 24-character body.
- **M3.** 91 of the 114 match a later `task_open`: 89 on the node
  fired for, 2 on another node (2026-11-27T11:45:49Z, P2-N082
  `execute`, whose session opened T272 on P2-N083; 2026-11-30T10:52:55Z,
  P5-N001 `plan`, whose session opened T318 on P5-N003). This widens
  the specification's F6, which measured three of four fires: the key
  holds across the whole journal wherever a session passes its own
  identifier. Sessions pass it in three forms — `session_<body>`,
  `claude-code-session_<body>`, and the body alone — all of which the
  session body normalises. T371 on P2-N104 passed the label
  `scheduled-implementer-2026-12-01-p2n104`, which has no session body
  and matches nothing: the match holds only as far as a session passes
  its own identifier.
- **M4.** 23 of the 114 match no `task_open` at all — their sessions
  claimed nothing, anywhere. Both fires behind D260 are among them
  (P2-N071 `specify` at 2026-12-01T08:45:29Z and 08:45:35Z), and so is
  the P2-N080 `specify` fire of 00:19:34Z behind D235. **So neither
  report would have been prevented by the rule the note's question 3
  asks for.** This plan does not establish the cause of those 23.
  Design 1 narrows one mechanism that could produce them — a fired
  session racing another session for the same first candidate, its
  claim refused, and the run ending on D272's bound of zero — and
  criterion 19 measures the share again afterwards.

## The design

### 1. The trusted channel: `firedFor` on `task_next`'s answer

`task_next` reads the journal once at the head it already read, takes
the `fired-session` lines, and compares the caller's `session` with
each line's `sessionId` by session body (M2). A line counts only when
its `ts` is within a six-hour window of now; the latest match wins. On
a match the answer carries

```
firedFor: { node, step, firedAt, status, detail? }
```

and omits it otherwise. `status` is `offered` when that node and step
is a candidate for the `role` and `repository` the call named — and
then it *is* the answer's `next` and first in `candidates`, ahead of
tree order; `claimed` when an open task holds the node; `not-offered`
otherwise, `detail` naming why.

The channel is trusted because the service reads only its own journal
line, written from the fire endpoint's own response, and the
identifier the caller passes. The fire's text is never read, so D121
stands. A caller asserting another session's identifier gains nothing:
it can be pointed only at a node the service itself fired, and
`task_open` still gates the claim by the offer.

Promoting the fired node to `next` is what makes the owner's stored
prompts work unchanged: each takes the first candidate of its kind.

### 2. When the node fired for is not on offer

The session takes the answer's `next` — the ordinary first candidate —
and its report names the node it was fired for and the `detail` the
answer gave. It does not stop, and it does not go looking for the node.
Where there is no `next` either, it returns to the person as today.
Whether a *refused claim* is retried is D272's question on P2-N046,
not this node's; nothing here changes that bound.

### 3. The bare-attempt count reconciled against the sessions

`decideFires` gains the `fired-session` lines and the `task_open`
lines. A `fired` line is **answered**, and not counted, when its tied
`fired-session` line's session body matches the `session` of a later
`task_open` — on any node. A fire with no `fired-session` line, and one
whose session opened no task, keep counting: those are the cases the
report exists for, and M4 says they are the ones that produced D235
and D260.

### 4. The order when nothing was fired

Unchanged: tree order, as `candidates` gives it. See *The gap*.

## The children, and the repository

The work falls in both repositories, so no single `repository` on this
node can be right, and the node keeps the field clear. Its children
carry it, as P2-N071's C1 and C2 do:

- **C1**, in **majodali/project-orchestrator-service** (RU-016,
  standing; starts by itself under D204): designs 1, 2's answer shape
  and 3 — criteria 1 to 13.
- **C2**, in **majodali/project-orchestrator**, the coordinating
  repository: the process pages, the role pages, the stored prompts'
  text and the vocabulary — criteria 14 to 19. After C1.

This also resolves a contradiction with a recorded decision. The
node's note and P2-N071's specification both say "its own plan step
sets the field". It cannot: **D156** on P2-N065 put `repository` into
`scopeOf` (`src/model/loop.ts:558`), and `task_close` compares the
node's scope against the task's base commit whoever changed it
(`loop.ts:736`), so a `node_update` setting it under this plan task
would make the close see a changed scope, refuse the result and hold
the node for the owner. A node's `repository` is therefore set by a
write under some *other* open task, or by the owner in the view. Ask 2
asks where that rule is recorded.

C1's work meets P2-N111's in `src/fire/decide.ts` and
`src/fire/ledger.ts`, so its pull request is expected after P2-N111's
merge and its session rebases. That is sequencing, not a dependency
(RU-018): neither child takes an `after` on it.

## Verification criteria

Each names the child that meets it.

1. (C1) `parseTaskOpens(text)` in `src/fire/ledger.ts` answers every
   `state-written` line whose `note` begins `task_open `, with its
   `ts`, `task`, `node` and `session`, and skips every other line. A
   test covers one of each.
2. (C1) `sessionBody(id)` answers the text after the last `_` when it
   matches `/^[A-Za-z0-9]{16,}$/`, and null otherwise. A test covers
   `cse_…`, `session_…`, `claude-code-session_…`, the bare body, and
   the label `scheduled-implementer-2026-12-01-p2n104`, which answers
   null (M3).
3. (C1) `task_next` answers `firedFor` when the caller's `session` has
   a session body equal to that of a `fired-session` line less than
   six hours old, the latest such line winning; and omits it when
   there is no such line or no `session` was passed. The window is
   named in one place.
4. (C1) `firedFor` carries `node`, `step`, `firedAt` and `status`, one
   of `offered`, `claimed` or `not-offered`, with a `detail` sentence
   for the latter two.
5. (C1) With status `offered`, that node and step is the answer's
   `next` and the first entry of `candidates`, and every other
   candidate keeps tree order. A node is `offered` only when it is a
   candidate for the `role` and `repository` the call named.
6. (C1) The status is `claimed` when an open task holds the node, and
   `not-offered` otherwise, `detail` naming the reason — done, held,
   gated, or another role's or repository's. A test covers all three
   statuses.
7. (C1) `task_next` reads the journal at most once per call and reads
   no fire text; the match rests only on journal lines and the
   caller's `session`.
8. (C1) For a call that passes no `session`, or one whose `session`
   matches nothing, the answer is what it is today, field for field. A
   test shows it.
9. (C1) `decideFires` takes the `fired-session` and `task_open` lines
   and does not count a `fired` line whose session went on to open a
   task on any node. Tests cover a fire counted with no session line,
   a fire counted whose session claimed nothing, and a fire not
   counted whose session claimed another node.
10. (C1) Measured over `orchestration/journal.jsonl` at `e9080f8`: the
    rule stops counting exactly the two `fired` lines M3 names and no
    others, and would not have prevented D235 or D260, whose fires are
    in M4's 23. Recorded whichever way it falls (RU-019).
11. (C1) The `too-many-attempts` report's detail says the node was
    fired twice with no task opened *by the sessions those fires
    started*, matching what is now counted.
12. (C1) End to end against the pull request's preview deployment, as
    P2-N063 requires: a call passing a `session` that matches a
    `fired-session` line is answered that node first with
    `firedFor.status` `offered`; one passing an unmatched identifier is
    answered tree order with no `firedFor`. Recorded whichever way it
    falls (RU-019).
13. (C1) Build, tests, lint, format and the route check pass on the
    pull request, and it changes none of the five files the service
    owns.
14. (C2) `docs/process/task-loop.md`'s `task_next` section says the
    answer carries `firedFor` for a session the service fired, how the
    match is made, and that the node fired for is answered first while
    it is on offer. The page is at its 300-line bound: a line goes for
    each added.
15. (C2) `docs/process/how-we-work.md` says what a fired session does
    when `firedFor` is not `offered`: it takes the answer's `next` and
    names in its report the node it was fired for and the `detail`
    given.
16. (C2) `.claude/agents/planner.md`, `implementer.md` and
    `reviewer.md` each say that a session passes its own session
    identifier as `session`, that the match rests on it, and what to do
    when `firedFor` is not `offered`.
    `node plugin/scripts/sync_agents.ts --check` is clean.
17. (C2) This plan quotes, for each of the owner's three stored
    prompts, the one sentence it needs added: pass your own session
    identifier as `session`; take the node `firedFor` names while its
    status is `offered`; otherwise take the first candidate and say in
    the report which node was fired for and why it was not taken.
    Editing them is the owner's, as D238 left the planner's prompt to
    them; this node does not close on it.
18. (C2) `docs/vocabulary.md` carries a ratified row for each term
    ask 3 ratifies; `package.json` pins project-orchestrator-service
    at C1's merge commit; `npm run check`, `npm run render` (no diff),
    `npm test`, `npm run lint` and `npm run format` pass.
19. (C2) The share of `fired-session` lines with no matching
    `task_open` is measured again, by the same method, over the fires
    between C1's deployment and this node's verification, and recorded
    beside M4's 23 of 114 (20.2%). Recorded whichever way it falls
    (RU-019).

## What this plan does not cover

- The order `task_next` gives when nothing was fired, and any field
  for the owner's stated order: the ask T374 opens, whose default this
  plan takes (*The gap*).
- Whether a refused claim is retried, and by how much: D272 on
  P2-N046.
- The cause of M4's 23 fires whose sessions claimed nothing, and the
  nine fires of M1 that produced no session at all. Criterion 19
  measures the first again; neither is diagnosed here.
- Editing the owner's stored prompts, which only they can do
  (criterion 17).

## References

[P2-N071's plan](p2-n071-break-down-and-repository.md) and
[specification](../specs/p2-n071-break-down-and-repository.md), for the
two earlier gaps, F1 to F10 and the `nextStep` design C1 carries.
[P2-N046's plan](p2-n046-service-fired-sessions.md), for the fire, the
permission-check test and D121. D235 on P2-N080 and D260 on P2-N071,
the two bare-attempt reports. D272 on P2-N046, the retry bound. D238,
for a stored prompt being the owner's to edit. D156 on P2-N065, which
put `repository` into `scopeOf`. D204, RU-016, RU-018, RU-019, RU-020. [P2-N063's plan](p2-n063-verify-before-deploy.md), whose
previews verify C1. Service source at `e7a5db6`: `src/fire/run.ts`,
`src/fire/decide.ts`, `src/fire/ledger.ts`, `src/model/loop.ts`,
`src/stateTools.ts`.
