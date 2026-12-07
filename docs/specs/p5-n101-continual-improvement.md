# Specification of P5-N101, Continual improvement built into the orchestrator

Reader: the session that breaks this node down, the sessions that
execute its ten children, and the reviewer of their check nodes and of
this node's own. Node P5-N101, child of P5-N001, the view and the
owner's experience. Written by the specify step T969, 2026-12-07, from
[the plan](../plans/p5-n101-continual-improvement.md) (T947), the
node's note, and a read of the two repositories below.

The plan's prose stands except where this document replaces it, and
each replacement is named where it is made. This document adds what
the plan could not settle without reading the code: six refinements,
the fence, why nothing here carries an acceptance check, and the ten
children as they are to be entered, each with its outcome and its own
criteria. The node offers **break down**, not execute: the work is ten
children, each writing to one repository (the planner's page, the
break down step).

The four decisions the plan opened — D605 the measure set, D606 the
first ideal flows, D607 where a session's fault is recorded, D608 the
five terms — are **parked**: they stop no step and block only this
node's done move (runs.md). Nothing below changes what they ask; the
children are built on each one's default, the plan's drafted answer.

## What was read, and what it confirmed

In `majodali/project-orchestrator-service` at commit
`531acca442e083b6315f883fa0a241ad39e17b8f` — the deployed build, which
`service_identity` reports and this clone's HEAD equals:

- `src/model/schema.ts:574` is `stateSchema`: `fences` (585),
  `highWater` (591) and `highlights` (594) are each `.optional()` with
  no default, the pattern `improvements` copies, and `orderBySchema`
  (647) writes a section where the schema puts it.
- `src/stateTools.ts:3602` registers `highlights_set`, described as
  needing "no open task and no ownerInstruction, and changes nothing
  else". It **is** the precedent for `improvement_add`, which writes
  only its own section; P5-N099's specification ruled it *not* the
  precedent for `line_set`, which changes the plan's shape.
- `decisionSchema` (`schema.ts:424`) carries `decided` but **no time
  the decision was opened**. That absence, not a missing event, is why
  the plan's decision wait had to be a text match.
- The journal's event names are fixed in the source: 34 `event: "…"`
  values, none of them `decision-opened`, `decision-closed`,
  `step-offered` or `close-refused`. This repository's journal bears
  it out — 2026-12 holds 3,284 `state-written` lines and 32 event
  kinds, none of the four. `"decision-opened"` exists only as a
  **triager** event name (`src/triager/settings.ts:28`,
  `src/triager/decide.ts:237`), computed from state, never a line.
- `fire-no-session` (`src/fire/run.ts:149`) is **not** a bare fire: it
  is written when the fire call failed or answered with no session
  identifier (P2-N154). A bare fire has a `fired-session` line and no
  task. `answeredFires` (`src/fire/ledger.ts:598`) with `sessionBody`
  (566) already computes it, reading task opens through
  `parseTaskOpens` (531); `src/model/runMeasures.ts` calls them (21,
  394–409).
- `WriteEventKind` (`src/model/store.ts:76`) is a closed union of four
  — `decision-close`, `approve-start`, `lift-hold`, `accept-review` —
  the owner's own view actions, set on a `state-written` line and on
  no line written any other way.
- The owner's writes are the view's own POST routes — the node action
  at `src/view/routes.ts:2210`, the operation at 2379 — and an
  operation's answer is JSON at 484, shown by
  `src/view/appScript.ts:1740` (P5-N087, an operation's answer shown
  on the page).
- The invariant numbers raised anywhere in `src` are 1–7 and 10–16.

In this repository at `a33efa3` on `main`: `orchestrator.json` carries
`fire.repositories` for both `majodali/project-orchestrator` and
`majodali/project-orchestrator-service` (implementer and reviewer), so
the service-side children are fired with no owner action; it carries
no `fenceRequired`, so a child may be entered `specified` with no
fence; and the registry holds one root fence, `orchestrator-repo`,
over this repository only — **none** over the service repository.

## Six refinements to the plan

1. **The four events the measures need do not exist.** The plan's part
   3 reads as though they were already written here. Plan criterion 11
   is amended: the events are new, and the slice that reads a measure
   writes its event.
2. **Decision wait reads a field, not an event.** Child 4 adds
   `opened` to the decision record — `.optional()`, no default,
   written only by `decision_open` — and the figure reads it against
   `decided`, answering null with its reason for a decision opened
   before the field existed (RU-019). A field, because a decision is
   never dropped from the state file. So the new journal events are
   **two**, `step-offered` and `close-refused`. This removes the text
   match that found both ends of only 237 of 530 closed decisions.
3. **Bare fires reuse the function the service has.** The measure runs
   `answeredFires` over a window where P6-N011 runs it over a run: no
   new source, no new event, no hand match. The plan's suffix match
   stands as that figure's provenance, not as the implementation.
4. **A notice is not a hand action.** The notice route sets no `kind`.
   The four kinds are the owner's plan actions and the hand-actions
   measure counts them; a notice counted there would read as work the
   orchestrator left to the owner, the opposite of what it is.
5. **The 200-entry warning's number** is the lowest above every number
   the service raises when the slice lands: 16 today, 17 claimed by
   P5-N099's `lines`, so 18 if P5-N099 has landed and 17 if not. The
   pull request names the number it took and adds that row to the
   state model's invariant list, which stands at 16.
6. **`improve` is a settings section** of
   `orchestration/orchestrator.json`, beside `fire`, `watch`,
   `triager` and `measure`, read the way `src/measure/settings.ts`
   reads its own: absent, malformed and wrongly typed all parse to the
   defaults. The review interval defaults to 7 days; `reviewParent`
   has no default, and absent it the service adds no review node and
   the check warns, naming the project.

## The fence, and why nothing carries an acceptance check

This node and its documents child are fenced by **`p5-n101-pages`**,
added by this task: derived from `orchestrator-repo`, `select`
`docs/`, `.claude/` and `plugin/agents/` — this repository's
documents, the role pages and their generated copies (D580); the
inherited `exclude` keeps the three rendered files out.

Children 1 to 8 and 10 write to the service repository, over which the
registry holds no root fence. A root fence is the owner's (the
planner's page, Fences), and **D609 on P5-N096 already asks for one**:
this document opens no second ask. Those children are entered with no
fence, which `fenceRequired: false` admits, and each gains one by
`node_update` once D609 is answered, before its execute task opens.

No child carries an acceptance check. Such a check is an oracle
outside the node's fence (state-model.md, The disjointness rule): for
the documents child every oracle sits inside `docs/`, and for a child
with no fence the rule is vacuous, so the check would protect nothing.
Each service-side child gains one in the same `node_update` as its
fence.

## The children, as they are to be entered

Ten `node_add` calls under the break down task, each naming that task.
Children 1 to 8 and 10 must pass
`repository: "majodali/project-orchestrator-service"`; a child
otherwise takes P5-N101's own, this repository. Each enters
`specified` with `nextStep: execute`, and each `after` names the
identifiers the earlier calls answered, in this table's order. The
build order is the owner's, in the node's note: each slice is used on
this project before the next is built.

**The plan's criteria list is the children's**, split by the last
column and amended only where this document says. Plan criterion 18 —
no pull request edits a file the service owns, and `npm run check`,
`npm test`, `npm run lint` and `npm run format` pass at its head in
the repository it writes to — binds every child.

| # | Title | Repository | Waits for | Plan criteria |
|---|---|---|---|---|
| 1 | The improvement list, the owner's notice and a session's fault | service | — | 1, 2, 3 (on a node), 4, 5, 7 (the 200-entry warning) |
| 2 | The notice control on every page of the view | service | 1 | 3 (the rest) |
| 3 | The service's own symptoms as improvement entries | service | 1 | 6 |
| 4 | The project's measures and their trend in the view | service | 1 | 10, 11 |
| 5 | Entries grouped by cause and the node a repeat gets | service | 1 | 8, 9 |
| 6 | The weekly improvement review | service | 4, 5 | 12, 13, 7 (closing an entry) |
| 7 | A process's ideal flow and its departures | service | 4 | 14 |
| 8 | Each improvement confirmed against its figure | service | 6, 7 | 15 |
| 9 | The improvement loop in the process pages | this repo | 6 | 17 |
| 10 | Improvement entries routed between projects | service | 5 | 16 |

Title 7 uses *ideal flow* and *departure*, two of the five terms D608
asks the owner to ratify or strike. Struck, the title is renamed in
the act that answers it; nothing else here depends on the words.

### The outcome of each child

1. Friction reaches one list three ways — the owner's notice on a
   node, a session's fault at close, the service's own write — and one
   view page shows what is open.
2. The owner records friction wherever they meet it: on a decision, on
   a task, on every page of the view, not only on a node.
3. The service records its own faults where it sees them, without a
   person noticing first.
4. The project's measures are computed from fields and named events
   alone, over five windows, and the view shows each as a trend.
5. The triager sorts the list by cause, and a repeat or a
   task-stopping entry becomes one proposed node without the owner
   asking for it.
6. A review runs at least weekly, reads the list, the measures and the
   whole tree, and puts at most five proposals to the owner.
7. A process can have its ideal flow recorded, and the service reports
   how far the real flow departs from it, saying what it cannot see.
8. No improvement is believed on its own account: the next review
   records whether the figure it named moved, and a trade-off goes
   back to the owner.
9. A fresh session reads the whole loop in this repository's process
   pages, and every term it uses has a row.
10. An entry about the orchestrator reaches this project's list
    wherever it was written, and one about a project's own product
    stays where it was.

### What each child adds to its plan criteria

- **1**: `improvement_add` is declared as `highlights_set` is (needs
  no open task and no `ownerInstruction`, changes nothing else);
  `faults` is shaped as `findings` is, at most five entries of a kind
  and 200 characters; the notice route sets no `kind` (refinement 4);
  the warning takes refinement 5's number.
- **2**: every control writes through `improvement_add` with no second
  code path, and none sets a `state-written` `kind`.
- **3**: a bare fire is read with `answeredFires` (refinement 3), and
  the entry's text distinguishes it from `fire-no-session`, a fire
  that started no session at all.
- **4**: the decision record gains `opened` and decision wait reads it
  against `decided` (refinement 2); `step-offered` and `close-refused`
  are written as journal events of their own (refinements 1 and 2);
  bare fires reuse `answeredFires` (refinement 3); hand actions count
  the four `WriteEventKind` values, a hand merge named in the answer
  as a gap rather than counted (refinement 4); `run_read` and
  P6-N011's own figures are unchanged.
- **5**: a cause that stopped a task also makes a review due at once.
- **6**: `improve.reviewParent` and the seven-day interval are
  settings read as `measure`'s are (refinement 6); no new scheduled
  task is added, the implementer's existing one taking the review like
  any other offered step (P2-N046); the review writes
  `docs/reviews/<date>-improvement-review.md`.
- **7**: the answer names the limit that the service counts only the
  steps it can see — its own calls and the view's actions.
- **9**: the invariant row carries the number refinement 5 gives, and
  the role pages change with the pages, `node
  plugin/scripts/sync_agents.ts --check` passing.
- **8** and **10** add nothing to the plan's criteria.

## Not this node's work

Unchanged from the plan: measuring what the service cannot see, and
replacing the risk register. D607 asks only where a session's fault at
close is recorded; the register keeps the standing risks either way.

## Terms introduced

No terms introduced. The five the plan introduced are D608's to ratify
or strike, and the owner's own two are ratified in the node's note.
