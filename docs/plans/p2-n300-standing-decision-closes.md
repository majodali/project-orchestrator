# Decisions closed under a standing decision, citing it (P2-N300)

Status: specified (T1253, 2026-12-14; planned by T1244 the same day).
Child of [the Orchestrator
Service](orchestration-service.md), added at the owner's instruction on
2026-12-14 ("All asks agreed as recommended, add the deploy-fix node."). Reader:
the session that specifies and executes this node, and the owner at its gate.
The work is in majodali/project-orchestrator-service; this plan lives here, as
every service node's does. Read from the service's source at `da5766c7`
(`src/stateTools.ts`, `src/model/{mutations,fences,schema}.ts`,
`src/view/nodePage.ts`, `src/fire/ledger.ts`, `test/decisionCloseMayClose.test.ts`,
`test/fenceAdd.test.ts`) and from the node's own note.

## The gap

D423 (2026-12-03, standing) lets the attached assistant close a low-risk
decision without asking the owner first; D704 (2026-12-08) made it standing
with no cap. The rule is real, but the service has no way to write a close
under it.

`decision_close` accepts three authorities today, and only three
(`authorize`, src/stateTools.ts): the caller's open `task`; the owner's
`ownerInstruction`; or, for one decision kind alone, a fresh
`triager.mayClose` verification (D334, P5-N044 criterion 13). The attached
assistant holds no task when it does this housekeeping, and it has no words
from the owner about the decision in front of it. So the only write the
service accepts is `ownerInstruction` carrying the owner's words from the day
the trial began — "2. Agreed on all points, let's try it." (D423's
`ownerWords`), said about the rule and not about the decision being closed.

On 2026-12-14 a session's permission check refused exactly that, and refused it
rightly: those words were not said about this decision. The assistant has
brought every decision to the owner since. A standing rule the owner granted is
unusable because the record has no place to say what it rests on.

## The shape, and the precedent it follows

Add a fourth authority. `decision_close` takes `approvedBy`, the identifier of
a closed standing decision, and a close carrying it is accepted with neither
`task` nor `ownerInstruction`. The closed decision records the citation beside
`answeredBy`, and carries no `ownerWords`.

This is the shape D428 already settled for the same problem one write along.
`fence_add` adds a root fence — a widening only the owner may approve — and a
session a schedule fired never holds the owner's words, so the write may
instead carry `approvedBy`, a closed decision's identifier
(docs/specs/p6-n005-fence-in-the-service.md; src/model/fences.ts). The service
checks that the decision is closed, not that its text approves the thing being
written: the decision, the journal and the commit are the record a reviewer
reads. The same reasoning, the same field name, the same refusal wording.

Two differences from `fence_add`, both deliberate:

- There, `approvedBy` approves the *content* of a write that still needs a
  `task` or `ownerInstruction` of its own. Here it *is* the authority, a fourth
  branch of `authorize`, the way `mayCloseVerified` is a third.
- Here the cited decision must also be `standing: true` and unreplaced. A
  precedent is what a session may cite; a one-off answer is not.

Reusing the name is itself part of the design: `approvedBy` is already the
project's word for a closed decision standing in where the owner's words would
go, ratified with the fence vocabulary (D430). No new term is introduced —
which also keeps this node clear of D423's own "new term" exclusion.

## What the service can check, and what it cannot

D423's conditions divide cleanly.

Checkable, and checked:

- **The recommendation is the decision's default.** `chosen` must be
  character-identical to the decision's own `default`.
- **It is not a new rule or deviation.** A close carrying `approvedBy` may not
  carry `standing: true`: a session does not mint a precedent under one.
- **The cited decision is a precedent the owner granted.** Closed, `standing`,
  unreplaced, and in the citable set (ask A1).

Not checkable, and stated in the tool's description for the citing session to
attest to: that a later decision or merge can undo the close; and that it is
none of a new term, a changed test condition, a new dependency, repository,
grant, credential or setting, spending, or an action only the owner can take.
The service does not read prose to decide these, and D389 is the warning
against trying: `triager.mayClose`'s one kind is recognised by matching the
decision's question text, and the plan recorded that a second kind would need
its own matching rule rather than a field to set.

## The pause on a reversal

D704 says any reversal by the owner pauses the rule until the owner says to
resume. The service needs a signal it can read. The one already in the file is
replacement: the owner reopens the question with `decision_open(replaces: …)`
and closes the new decision themselves, which sets the old one's `replacedBy`
(src/model/mutations.ts).

So: while any decision carrying `approvedBy` has been replaced by a decision
the owner closed — `answeredBy` of `view`, or `ownerWords` set — every close
carrying `approvedBy` is refused, naming the reversed decision, its replacement,
and how to resume. The owner resumes by naming that replacement in
`orchestration/orchestrator.json`'s `standingCloses.resumedAfter`, which the
owner and the service own and no session's fence admits (D429). Fail closed, as
the worker-account withholding fails closed when a decision's origin cannot be
read. Ask A2 puts the alternatives.

## Two repositories, one node

The service change and its tests are in majodali/project-orchestrator-service,
which this node names. The process pages, the role pages and the service pin
are here. That is two execute tasks on this one node, the second after the
first deploys — the pattern D240 settled for P5-N008 and T408 carried, and
P5-N044 repeated. The pin here moves only to a deployed commit.

No new repository, grant, credential or setting is needed, so the node starts
by itself (D204).

## Criteria

1. `decision_close` takes `approvedBy`, a decision identifier, and `authorize`
   (src/stateTools.ts) gains a fourth path: a close carrying it is accepted
   with neither `task` nor `ownerInstruction`, and its journal note says the
   close rested on it, as the `mayClose` path's note does. Tests cover an
   accepted close and the note.
2. `approvedBy` is refused, naming the identifier and which test failed, with
   nothing committed, when it names no decision, names one still open, names
   one that is not `standing: true`, or names one carrying `replacedBy`. Four
   tests, one per refusal, the wording following src/model/fences.ts's own
   `approvedBy` refusals.
3. The citable set, per ask A1: `approvedBy` naming a decision outside it is
   refused, naming the identifier and the set. Tests cover a decision in the
   set, one outside it, and a settings file that replaces the set.
4. `approvedBy` and `ownerInstruction` in the same call are refused, naming
   both: one close carries one authority, as the `mayClose` path already
   refuses an `ownerInstruction` beside it. Test covers it.
5. A close carrying `approvedBy` is refused unless `chosen` is
   character-identical to the decision's own `default`, naming both, each cut
   at a stated bound. Tests cover identical and differing. Per ask A4, D423's
   second limb — a repeat of a question the owner already answered — is not
   available through this path.
6. A close carrying `approvedBy` and `standing: true` is refused, naming it.
   Test covers it.
7. The closed decision records `approvedBy`, the cited identifier, and
   `answeredBy`, the closing session, and its `ownerWords` is null. The field
   is written only by `decision_close` and never after, a closed decision being
   never edited (docs/process/state-model.md). Test reads all three off the
   closed record.
8. src/model/schema.ts carries the field optional and nullable, so every state
   file written before it validates unchanged, and `npm run check` in
   majodali/project-orchestrator passes over a state file carrying it. Tests
   cover a decision of the old shape and one of the new.
9. The pause, per ask A2: while any decision carrying `approvedBy` has been
   replaced by a decision the owner closed, every close carrying `approvedBy`
   is refused, naming the reversed decision, its replacement and how the owner
   resumes; `standingCloses.resumedAfter` naming that replacement lifts it.
   Tests cover unpaused, paused and refused, and resumed.
10. A parked decision, per ask A3: closable under `approvedBy` on the same
    terms as any other, with the deferred finish `closeDecision` runs for a
    node's last parked decision unchanged. Test covers a parked decision closed
    this way and asserts the node's move, as test/decisionCloseMayClose.test.ts
    asserts it today.
11. The tool's description states the exclusions the service does not check —
    a new term, a changed test condition, a new dependency, repository, grant,
    credential or setting, spending, an action only the owner can take, and
    that a later decision or merge must be able to undo the close — and says
    the citing session attests to them. The tool-list test that names each
    tool (P2-N280) still passes.
12. The journal's `state-written` line for such a close names the cited
    decision, so closures under each standing decision can be counted from the
    journal alone, as src/fire/ledger.ts already counts `decision_close` lines.
    Test parses the line.
13. The node page (src/view/nodePage.ts) shows, on a decision closed this way,
    who answered and the decision it was closed under, as a link to that
    decision, in a span marked `data-approved-by`, and shows no owner's words.
    A preview check covers it, as the landing decision check covers today's
    fields.
14. In majodali/project-orchestrator, as this node's second execute task after
    the service change deploys: docs/process/task-loop.md and
    docs/process/state-model.md state the fourth authority and the field; the
    role pages under .claude/agents/ say when a session cites rather than asks,
    with `node plugin/scripts/sync_agents.ts --check` clean; docs/vocabulary.md
    gains no row, `approvedBy` being a term the project already carries (D430);
    and package.json's `project-orchestrator-service` pin moves from
    `081b3f7d` to the deployed commit.
15. No assertion in an existing test is removed or weakened; an expectation the
    new behaviour forces may be updated, each one named in the pull request.
    `npm run build`, `npm test`, `npm run lint` and `npm run format` pass in
    majodali/project-orchestrator-service; `npm run check` passes here.
16. Recorded whichever way it falls (RU-019): at verification, the number of
    closes carrying `approvedBy` in the journal since the deploy, by cited
    decision, and how many of them the owner has since replaced, read by the
    reviewer and recorded on this node's note. A count of zero is the result,
    not a failed criterion.

## What the specify step settled

All four, in [the specification](../specs/p2-n300-standing-decision-closes.md),
which T1253 wrote and whose criteria replace the sixteen below:

- Where the citable set and `standingCloses` live in the settings reader, and
  what the service does when the settings file is absent or the section is
  malformed — a new `src/model/standingCloses.ts`; the defaults on an absent
  file or section; refused, naming the key, on a malformed one (§1).
- Whether the pause is computed on every citing close or cached with the rest
  of the post-commit checks, given the answer-time budget P2-N276 bounded — in
  the request, at no extra GitHub read, since a deferred check cannot refuse a
  write (§2).
- The exact refusal wording for each of criterion 2's four cases, and the
  bound at which criterion 5 cuts the two strings — the messages word for
  word, their order, and 200 characters with an ellipsis, reusing
  `DECISION_SUMMARY_MAX_CHARS` (§3).
- Which of the two execute tasks carries criterion 8's `npm run check` — the
  second, in majodali/project-orchestrator, after the pin moves (§4).

It also closes a gap these criteria do not cover: a decision whose own
`default` is null can never be closed this way, and is refused naming it
(§3), and it records why this node carries no fence (§6).

## Asks

Four, all recorded at this close with the recommended answer as the default;
the execute step applies the default where an ask is unanswered.

- **A1. The citable set.** Default: the service's own default set, D423 and
  D704, which `standingCloses.citable` in `orchestration/orchestrator.json`
  replaces when present. The alternative is any closed, standing, unreplaced
  decision, which is what `fence_add` accepts (D428); the default is narrower
  and needs no owner edit to work.
- **A2. The pause.** Default: fail closed on the readable signal above, lifted
  by `standingCloses.resumedAfter`. The alternatives are a flag the owner sets
  with a check warning beside it, or no mechanism at all.
- **A3. A parked decision.** Default: closable on the same terms as any other.
  A parked decision stops no step and blocks only its node's merge, so closing
  one is undone by a later decision or a revert — D423's own test.
- **A4. D423's second limb.** Default: v1 enforces `chosen` identical to
  `default`, and a repeat of a question the owner already answered stays with
  the owner. The alternative is to let the close cite that earlier decision and
  match its `chosen`.
