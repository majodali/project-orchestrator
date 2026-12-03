# The merge rule on a node — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P6-N008's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P6-N008**, slot C4 of [adoption by
Allegro](p6-n001-adoption-by-allegro.md), specifying what its
[plan](../plans/p6-n008-merge-rule-on-a-node.md) fixed (T587): the
`mergeRule` field and project setting, the deferred done move under
owner approves, and the three paths that finish such a node, cited
here and not retold. A separate file because the plan stands at 300
lines. Written by T598, 2026-12-03, against
majodali/project-orchestrator-service at `c4a143f` — its `main` and
the merge commit of its #115, so P6-N014's deferred done move,
`parked` and `budget` are merged, which the plan read as unmerged —
and this repository's pages at `17af4f0`. Depth is the C1 profile's:
the shapes the plan left open, and a list a verifier can check.

## What the owner settled

**D433** answers the plan's ask 1, and not with its default: a node's
`mergeRule` may be set to `owner-approves` by **any session** under an
open task and to `on-green` by **the owner alone**, so a session may
only raise the bar. **D434** answers ask 2: the process text is **a
new page, `docs/process/merging.md`**, linked from [the task
loop](../process/task-loop.md), as D418 placed P6-N010's mechanisms on
`docs/process/runs.md`. Gate 3's settlement (the owner, 2026-12-02,
"Agreed") and the **merge rule** [row](../vocabulary.md) stand.

## Findings in the service, read at `c4a143f`

**F1 — `fenceRequired` does not exist; a write-time settings read
does.** No `fenceRequired` appears in `src` (P6-N005 has not landed).
`readTriagerSettingsAt` (`src/stateTools.ts:625`) does read
`orchestration/orchestrator.json` at a sha inside the MCP write path,
for `decision_close`'s `mayClose`, and `loadProjectList`
(`src/projects.ts:37`) is RU-013's refusal. But that reader answers
null on any failure and the settings parsers read absent and malformed
alike as off (`src/fire/settings.ts:7`); for the merge rule a fallback
**merges without the owner**, so RU-013's refusal is required and
departs from that shape.

**F2 — the three paths are two mutations.** The view's accept is
`nodeActionInput` returning `{ stage: "done" }`
(`src/model/mutations.ts:457`), applied by `updateNode` from the view
route (`src/view/routes.ts:1578`), through neither `guardedWrite` nor
`authorize`; the owner's `node_update` to `done` is the same
`updateNode` through them. `NodeUpdateInput` carries no `task`, so "a
`node_update` to `done` naming a task is refused" belongs in
`node_update`'s handler (`src/stateTools.ts:955`), not in `updateNode`,
which the view also reaches.

**F3 — `updateNode`'s done move does not climb.** It marks the node
and its open check nodes `done`, lifts the hold and applies
`docsOnMerge` (`src/model/mutations.ts:126` to `145`) but never calls
`climb`, which `completeNode` (`src/model/loop.ts:425`) does. So
`updateNode`'s done branch calls `completeNode`, one function for all
three paths.

**F4 — `closeDecision` would finish an owner-approves node.** It
finishes the node when the last parked decision closes and **any**
check node held `gated` exists (`src/model/mutations.ts:315` to
`334`), never reading why. `mergesAtClose` (`src/model/loop.ts:1263`),
`closeOut` (`:1040`), `updateNode`'s two guards (`mutations.ts:73`,
`:87`) and `nodeActions` (`:428`) all read `openParkedDecisions`
alone: six conditions to change.

**F5 — a gated check node does not count as waiting on the owner.**
`classifyNode` (`src/model/check.ts:87`) gives a `verifying` node whose
check node is held `gated` the class `in-progress` — only a `blocked`
one is read there — and `countsOf` (`src/view/indexPage.ts:41`) counts
work nodes only. The panel's reason line reads `node.hold` or
`attentionReason(node)` (`src/view/nodePanel.ts:85`), both of the node,
while the hold is on its child, and `attentionReason`
(`check.ts:142`) takes no state. The plan's "the view counts the node
as waiting on the owner" is not what the code does.

**F6 — there is no hourly pass in the service.** `runTriagerCheck`
runs after every committed write, never on a timer; the hourly trigger
fires the triager **session**, which that module "has no part in"
(`src/triager/run.ts:1` to `13`). Work belonging to that run is a tool
the session calls: `watch_check_quiet` (`src/watch/tools.ts:414`) over
`runQuietWatchCheck` (`src/watch/run.ts:302`), D335 naming it its
condition's only evaluator. Ask 2.

**F7 — noticing a merge needs no new client.** `ensureMerged`
(`src/planRegister/pullRequests.ts:257`) answers `already` for a merged
ref and throws for one closed unmerged, which must stay held rather
than throw: the notice reads `prs.get(ref).merged` per ref.

## The shapes

**The field.** `mergeRule: z.enum(["on-green","owner-approves"])
.optional()` in `nodeSchema`, written only when set and absent when
cleared, as `budget` is: no default, so it materialises on none of the
existing records (P6-N010's F5). The plan's "null on a node" is the
tool input's clear. Not in `scopeOf` (`src/model/loop.ts:621`), so
raising it closes no open task.

**The setting.** `"mergeRule": "on-green" | "owner-approves"` at the
top level of `orchestration/orchestrator.json`, beside `weeklyBudget`
— one scalar, not a section, because it has one value. Absent means
`on-green`; any other value, and a file that does not parse, are
refusals naming what was found, no read falling back (RU-013, F1). A
new store read, `readSettingsAt(sha)`, answers the text or null at a
404 only; `parseMergeRuleSetting(text | null)` answers it or throws.

**The effective rule** is `effectiveMergeRule(node, setting)` in
`src/model/loop.ts`: the node's value, else the setting, else
`on-green`. It is **pure**, taking the setting as a string, because
`mutations.ts` and `check.ts` are pure and synchronous; the only I/O
is reading that string once per request or write, at a seam that has a
sha. `classifyAll(state, setting?)` and `deferredCauses(state, node,
setting?)` take it the same way, reading `on-green` where a caller did
not resolve it — a read-only default that can only under-report a
deferral, never merge.

**`deferredCauses(state, node, setting)`**, one function, answers what
defers a node's done move, in order: each open parked decision, then
the merge rule when the effective rule is `owner-approves`. It
replaces `openParkedDecisions` at each of F4's six conditions. Its
reason text is stable, so a test and a refusal can name it: `held
for: parked decision(s) D500 open on P6-N008; the merge rule
owner-approves on P6-N008`.

**Who may write it** (D433). In `node_add` and `node_update`: setting
`owner-approves` is allowed under an open task, on the owner's
instruction, or from the view; setting `on-green`, and clearing the
field, are the owner's or the view's alone, a session's write refused
naming the effective rule that stands. Clearing is the owner's because
its effect depends on the setting — ask 1.

**What a pass does.** At `task_close` on a `verify` step closing
`closed` where `deferredCauses` is non-empty, `mergesAtClose` answers
no pull request and `closeOut` holds the check node `gated` with that
reason; the parent stays `verifying`. The close is never refused for
it, and answers `stop`: `P6-N008 is verified and waits for your accept
(merge rule owner-approves)`. The view already offers `accept-review`
on a `verifying` node (`mutations.ts:435`), so no action is added;
`lift-hold` on the gated check node is withheld and a posted one
refused, as the parked case already is.

**The journal line.** `merge-rule-finished`: `ts`, `event`, `node`,
`rule` and `path` (`accept`, `hand-merge` or `instruction`), appended
after the write as `merge-watch` lines are (`appendMergeWatchLines`).

**The notice.** `merge_rule_check`, one tool, no input, for the
triager's hourly run (F6, ask 2): for each node held for the merge
rule, oldest hold first and at most ten a pass (as
`MERGE_WATCH_READ_CAP` bounds its own), it reads that node's pull
requests and finishes it when every one answers merged.

**The claim's answer.** `mergeRule`, the effective rule, for the
`execute` and `verify` steps, in `task_open`'s and `task_next`'s
`fixedFields`, so P2-N081's 24 KB budget measures it
(`src/model/claimEnvelope.ts:139`). **The page**,
`docs/process/merging.md` (D434): a reader line and four sections —
the field and its resolution, what a pass does under owner approves,
the three paths, the composition with a parked decision.

## Criteria of child A (the service and the view)

These supersede the plan's thirteen: 2 splits out the settings read,
3 carries D433, 6 follows F2 and F3, 9 follows F4, 12 follows F5, and
13 is named separately. Every one below carries a test.

1. `nodeSchema` takes `mergeRule`, `"on-green"` or `"owner-approves"`,
   `.optional()` with no default, the tool input's `null` clearing it;
   any other value is refused naming it. A state file carrying it
   passes `plan-state check`, and no existing record gains the field.
2. The setting is read from `orchestration/orchestrator.json` at the
   commit, absent meaning `on-green`; any other value, and a file that
   does not parse, are refused naming what was found, no read falling
   back (RU-013). `effectiveMergeRule` answers the node's value, else
   the setting, else `on-green`, and is what every seam calls. Tests
   cover each value and each case.
3. `node_add` and `node_update` set `owner-approves` under an open
   task, on the owner's instruction, or from the view; setting
   `on-green` or clearing the field under a task alone is refused,
   naming the effective rule that stands, nothing committed. Tests
   show each of the four. (D433, ask 1.)
4. A change to `mergeRule` alone closes no open task as
   `needs-judgment`: a test shows an execute task closing `closed`
   across one, `mergeRule` absent from `scopeOf`.
5. A `verify` close `closed` on an `owner-approves` node merges no
   pull request, marks nothing `done`, records the task, holds the
   check node `gated` with `deferredCauses`' reason naming the rule,
   leaves the parent `verifying` with no invariant 11 finding, and
   answers `stop` naming the accept. Both seams: `mergesAtClose`
   answers no pull request, `closeOut` holds.
6. The accept in the view merges the node's pull requests, lifts the
   hold, marks the check node and the node `done` with the date **and
   climbs**, in one commit with no new task, through `completeNode`
   (F3); a `node_update` to `done` naming a task is refused naming the
   rule, and with `ownerInstruction` does the same whole move. The view
   offers no lift of that `gated` hold and refuses one posted
   (P4-N033). Tests show each, the climb included.
7. `merge_rule_check` finishes a held node whose every pull request is
   merged on GitHub, reads only nodes held for the merge rule, oldest
   first, at most ten a pass, and is a no-op where none is held. A
   held node with no pull request, one with some unmerged, and one
   whose pull request was closed unmerged stay held with the reason
   unchanged. Tests show each. (F6, F7.)
8. A `verify` close `closed` whose pull requests are all merged
   already does the done move in that commit. A test shows it.
9. `deferredCauses` is the one predicate at `mergesAtClose`,
   `closeOut`, `closeDecision`, `updateNode`'s done and lift-hold
   guards and `nodeActions`. With a parked decision and the merge rule
   both outstanding the reason names both, the move runs only when
   neither remains, closing the last parked decision finishes nothing,
   and the accept and a `decision_close`'s done move stay refused
   while a parked decision is open. Tests show each. (F4.)
10. `task_open` and `task_next` answer the effective rule for the
    `execute` and `verify` steps as a fixed field; a test records the
    answer's bytes against P2-N081's budget.
11. A project and nodes carrying no `mergeRule` behave exactly as
    today: a `verify` close `closed` merges the node's pull requests
    and marks the node done. A test pins it.
12. A node whose check node is held `gated` classifies as `gated`, so
    the project's waiting-on-the-owner count includes it, and its
    panel says it waits for the owner's accept and names the cause.
    Tests show both, for the merge rule and for a parked decision,
    which the same change corrects (F5).
13. Each finish writes a `merge-rule-finished` journal line naming the
    effective rule and the path. A test shows one per path.
14. The service's build, tests, lint, format and browser checks pass,
    and `plan-state check` passes over a state file carrying
    `mergeRule`.

## Criteria of child B (the process pages)

The plan's six stand, amended: criterion 2's "the page ask 2 names"
reads `docs/process/merging.md`, with a reader line and the four
sections above (D434); criterion 1 adds who may write the field (D433)
to the state model's field rules; criterion 4 adds to
`.claude/agents/implementer.md` that a session may only raise the rule;
and criterion 5's vocabulary clause becomes its own requirement — the
**merge rule** [row](../vocabulary.md) is amended to name the project
default as well as the node field.

## Criteria of P6-N008

The plan's six stand, with criterion 2 reading "an accept that
finished it **and climbed**" (F3), and criterion 5 reading "the pages"
as child B's criteria 1 to 3.

## Entered by the break down step

Two children, one per repository, each `specified` with this document
as `docs.spec` and the plan as `docs.plan`, so each offers `execute`.
Both repositories are in the approved scope (RU-016).

**A. The merge rule in the service and the view.** `repository`:
majodali/project-orchestrator-service. `after`: none. Title and
outcome as the plan's child A gives them.

**B. The merge rule in the process pages.** `repository`: null, this
repository. `after`: A, because it describes what A enforces. Title
and outcome as the plan's child B gives them.

## Asks

1. **Who may clear `mergeRule`.** D433 settled setting the two
   values, not clearing, which drops the node to the setting and so is
   not always a lowering. Options: the owner alone, by
   `ownerInstruction` or the view; any session under an open task,
   since the setting still applies; any session only where the setting
   is `owner-approves`. Default: the owner alone.
2. **Where the hand-merge notice runs.** There is no hourly pass in
   the service (F6): the hourly trigger fires the triager session.
   Options: `merge_rule_check`, a tool that session calls on its
   hourly run, as `watch_check_quiet` is (D335), which needs its
   instructions to name it; a branch of the post-write triager check,
   reading GitHub after every write; no notice, the accept and the
   owner's instruction being the only finishes. Default: the tool.

## Terms introduced

No term is new. **merge rule** has its [vocabulary](../vocabulary.md)
row, ratified 2026-12-02; `mergeRule` is that term as the field and
the setting name it, and `on-green` and `owner-approves` are the two
values that row already names. `deferredCauses`, `effectiveMergeRule`,
`readSettingsAt`, `parseMergeRuleSetting`, `merge_rule_check` and
`merge-rule-finished` are identifiers, not terms.

## References

The node's [plan](../plans/p6-n008-merge-rule-on-a-node.md) and its
note. P6-N001's [plan](../plans/p6-n001-adoption-by-allegro.md) and
[specification](p6-n001-adoption-by-allegro.md). [The task
loop](../process/task-loop.md), [the state
model](../process/state-model.md) and P6-N010's
[specification](p6-n010-parked-decisions-and-runs.md), for the
deferred done move and its F2 and F5. D121, D204, D335, D404, D410,
D418, D433, D434, P2-N057, P2-N081, P4-N033, P5-N033, P5-N044,
P6-N014, RU-013, RU-016, RU-018.
