# The written rule for closing a decision by citing a standing one (P2-N313)

Status: specified (T1307, 2026-12-22); the
[specification](../specs/p2-n313-written-rule-for-citing-closes.md)
settles the places in each file, which role pages are edited, what is
written while D789 is open, how the pin's commit is proved, the fence
and the absence of an acceptance check. Child of [Decisions closed under a
standing decision, citing it](p2-n300-standing-decision-closes.md),
added at the owner's instruction (D765, 2026-12-17; "All approved.",
2026-12-22) as that node's criterion 14, moved out of it because the
work is in majodali/project-orchestrator. Reader: the session that
executes this node, and the owner at its gate.

Read from the parent's
[plan](p2-n300-standing-decision-closes.md) and
[specification](../specs/p2-n300-standing-decision-closes.md), from
`docs/process/task-loop.md`, `docs/process/state-model.md`,
`docs/process/how-we-work.md` and the role pages under
`.claude/agents/`, and from the deployed service's own
`decision_close` description.

## The gap

The service shipped the fourth authority. `decision_close` now takes
`approvedBy`, the identifier of a closed, standing, unreplaced decision
in the citable set, and a close carrying it is accepted with neither
`task` nor `ownerInstruction` (P2-N300, verified by T1305 on 2026-12-22;
`service_identity` answered commit `40aa0ace` on 2026-12-22, and that
build's `decision_close` description carries the field).

Nothing a session reads says so. `docs/process/task-loop.md` names
`approvedBy` once, under `fence_add`, where it approves a root fence's
patterns. `docs/process/state-model.md` names it once, in the fence
record. The decision record's own list of fields does not carry it.
`docs/process/how-we-work.md` still says, in The owner's decisions,
that an attached assistant session "closes the owner's answer with
`decision_close`, never its own ask" — true before P2-N300 and
incomplete after it. No role page under `.claude/agents/` mentions
D423 or D704 at all.

So the project has a standing rule the owner granted, a service that
accepts a write under it, and no page that tells a session when to use
it. This node writes that down and moves the pin.

## The two meanings of `approvedBy`

The field name is deliberately reused (the parent's plan, The shape,
and the precedent it follows), and that reuse is the one reading hazard
here. The same name does two different jobs:

- On a **fence record**, `approvedBy` approves the *content* of a write
  that still needs its own `task` or `ownerInstruction`: a root fence
  widens what a task may touch, so the patterns need the owner's
  approval even though the write has an authority already.
- On a **decision record**, `approvedBy` *is* the write's authority, a
  fourth branch beside `task`, `ownerInstruction` and the triager's
  `mayClose` verification.

Both pages carry the fence sense today. Neither may use the bare name
after this node without saying which record it sits on; criterion 5
holds them to it.

## Where the text goes

Four files, each at a named place.

1. **`docs/process/task-loop.md`**, in `### A session's write needs a
   task`, which today states the task rule and its one
   `ownerInstruction` exception. The citing close is the second
   exception and belongs beside the first: the four checks the service
   makes (closed, standing, unreplaced, in the citable set), `chosen`
   character-identical to the decision's own `default`, and no
   `standing: true` on the close itself. Then the exclusions the
   service does not check, and the attestation that the citing session
   makes instead. Then the pause and how the owner resumes.
2. **`docs/process/state-model.md`**, in The data model, among the
   decision bullets around `opened`, `standing`, `replacedBy` and
   `parked`: `approvedBy` as the decision record's own optional field,
   written only by `decision_close`, never after, beside `answeredBy`
   and with `ownerWords` null.
3. **`docs/process/how-we-work.md`**, The owner's decisions: the
   Decisions bullet gains the citing close in one sentence, with a link
   to the task-loop section. One page stays one page.
4. **The role pages under `.claude/agents/`**: what a session under a
   task does when it meets an open decision it could close. This turns
   on the ask below. Whichever way the owner answers, the pages are
   edited in `.claude/agents/` and mirrored with
   `node plugin/scripts/sync_agents.ts`, never by hand (RU-012:
   the consumer never edits its copy).

`docs/vocabulary.md` gains nothing. `approvedBy` is a field name the
project already carries, ratified with the fence vocabulary (D430), so
no term is minted and D423's own "new term" exclusion is not reached.
Criterion 8 makes that checkable: the pull request leaves the file
untouched.

`CLAUDE.md` is out of scope. Its Delegated tasks block says a brief
never justifies `ownerInstruction` or a decision that is the owner's,
which stays true: a citing close rests on a closed standing decision,
not on a brief.

## The decisions this rests on

- **D423** (2026-12-03, standing), **D704** (2026-12-08): the rule
  itself, standing with no cap, paused by any reversal until the owner
  resumes.
- **D749**: the citable set is the service's default, D423 and D704,
  which `standingCloses.citable` in `orchestration/orchestrator.json`
  replaces when present. That file carries no `standingCloses` section
  today, so the default stands.
- **D750**: the pause fails closed on replacement, lifted by
  `standingCloses.resumedAfter`.
- **D751**: a parked decision is closable this way on the same terms as
  any other.
- **D752**: D423's second limb — a repeat of a question the owner
  already answered — is not available through this path; `chosen` must
  equal the `default`.
- **D765**: this node exists so P2-N300 stayed scoped to one
  repository.

## The pin

`package.json` pins `project-orchestrator-service` at
`b90ee162` today. It moves to the deployed commit that carries
P2-N300 — `40aa0ace` as read on 2026-12-22. The execute task reads
`service_identity` itself and pins what it answers, because the
deployed commit moves; it pins only a deployed commit (the parent's
plan, Two repositories, one node). `npm ci && npm run check` at the new
pin is criterion 9.

## Criteria

1. `docs/process/task-loop.md`, in `A session's write needs a task`,
   states the fourth authority: a `decision_close` carrying
   `approvedBy` is accepted with neither `task` nor
   `ownerInstruction`, and names every check the service makes — the
   cited decision closed, `standing: true`, unreplaced and in the
   citable set; `chosen` character-identical to this decision's own
   `default`; no `standing: true` on the close itself. It cites D423,
   D704, D749 and D752, and says a decision whose own `default` is
   null can never be closed this way.
2. The same section states the exclusions the service does not check —
   a new term, a new rule or deviation, a changed test condition, a new
   dependency, repository, grant, credential or setting, spending, an
   action only the owner can take, and that a later decision or merge
   must be able to undo the close — and says the citing session attests
   to them itself.
3. The same section states the pause (D704, D750): while a decision
   closed this way has been replaced by a decision the owner closed,
   every citing close is refused, naming the reversed decision and its
   replacement, and the owner resumes by naming that replacement in
   `orchestration/orchestrator.json`'s `standingCloses.resumedAfter`.
4. `docs/process/state-model.md`, in The data model, carries
   `approvedBy` as a decision's own optional field: the cited
   identifier, written only by `decision_close` and never after,
   recorded beside `answeredBy`, with the decision's `ownerWords` null.
   It also records that a parked decision is closable this way (D751).
5. Neither page uses the bare name `approvedBy` without saying which
   record it sits on. Each of the two senses — the fence record's
   content approval beside a write that still needs its own authority,
   and the decision record's own authority — is stated once where that
   record is described, and each names the other.
6. `docs/process/how-we-work.md`, The owner's decisions, no longer
   reads as though `decision_close` under the owner's answer were the
   only close an assistant session makes: the Decisions bullet names
   the citing close in at most two sentences and links the task-loop
   section.
7. The role pages under `.claude/agents/` say what a session under a
   task does when it meets an open decision it could close, as the
   owner answers the ask below, and name `approvedBy` and D704 so a
   session can trace the rule. `node plugin/scripts/sync_agents.ts`
   has been run and `node plugin/scripts/sync_agents.ts --check` exits
   0.
8. `docs/vocabulary.md` is unchanged by the pull request: `approvedBy`
   is a field name already carried with the fence vocabulary (D430),
   so this node mints no term.
9. `package.json`'s `project-orchestrator-service` pin names the
   deployed commit that carries P2-N300, read from `service_identity`
   in the execute task itself, and `npm ci` then `npm run check` pass
   at that pin. The commit recorded in the pull request is the one
   `service_identity` answered, with the date it was read.
10. No assertion in an existing test is removed or weakened; an
    expectation this node's text forces may be updated, each one named
    in the pull request. `npm run check`, `npm test`, `npm run lint`
    and `npm run format` pass.

## Asks

One, parked: it stops no step, because the execute task writes the
default where it is unanswered, and blocks only this node's merge.

- **A1. Does D423 and D704's licence to close a decision without
  asking reach a session working under a task, or stay with the
  attached assistant and the triager?** D423 says "the attached
  assistant", and a fired role session is not that; but a fired session
  now meets open decisions that no attached assistant will see.
  - *Default:* it stays where D423 put it. The role pages say a
    session under a task raises a decision and never closes one,
    naming `approvedBy` as the path it does not take and why, so a
    session reading the page stops rather than inventing an authority.
  - *Alternative B:* it reaches a fired role session for a decision
    some earlier task raised, never the session's own ask (D227's
    rule), on every D423 condition.
  - *Alternative C:* it reaches a fired role session for any decision
    meeting D423's conditions, the session's own asks included.

  The default is the narrowest reading, and widening a standing rule
  is the owner's (`.claude/agents/planner.md`, You ask, never decide).
  B and C are each one page edit away later.

## Terms introduced

None. `approvedBy`, standing decision, citable set and the pause are
all carried by D430, D749 and D750 and the parent's specification.
