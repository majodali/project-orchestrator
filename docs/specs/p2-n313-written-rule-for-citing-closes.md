# The written rule for closing a decision by citing a standing one — specification (P2-N313)

Status: specified (T1307, 2026-12-22), `nextStep: execute`. Reader: the
session that executes this node, and the reviewer at its gate. Read
with the node's [plan](../plans/p2-n313-written-rule-for-citing-closes.md),
which holds the gap, the two meanings of `approvedBy`, the decisions
the rule rests on and the pin's source; this page does not repeat them.

The plan's ten criteria stand. This specification settles the five
things the plan left for the execute session to decide, and refines
criteria 4, 5, 7 and 9 and adds criterion 11 accordingly. Nothing here
widens the node: the same four files, the same rule, the same pin.

## 1. The places in each file

Nine edits, each at a named place. The execute task touches no other
file inside the fence.

| File | Place | What goes there |
|---|---|---|
| `docs/process/task-loop.md` | `### A session's write needs a task` | the fourth authority, its checks, the exclusions, the attestation, the pause (c1, c2, c3) |
| `docs/process/task-loop.md` | `### fence_add` (today's line 765) | says the `approvedBy` there is the **fence record's**, and names the decision sense (c5) |
| `docs/process/state-model.md` | The data model, the decision bullets near `opened`, `standing`/`replacedBy` and `parked` | `approvedBy` as the decision record's own field (c4) |
| `docs/process/state-model.md` | `## Fences`, the root-fence bullet (today's line 318) | says that `approvedBy` is the **fence record's**, and names the decision sense (c5) |
| `docs/process/how-we-work.md` | The owner's decisions, the Decisions bullet | the citing close, at most two sentences, linking the task-loop section (c6) |
| `.claude/agents/planner.md` | its "You ask, never decide" block | what a session under a task does (c7) |
| `.claude/agents/implementer.md` | its "You ask, never decide" block | the same (c7) |
| `.claude/agents/reviewer.md` | its "You ask, never decide" block | the same (c7) |
| `package.json`, `package-lock.json` | the `project-orchestrator-service` dependency | the pin (c9) |

`plugin/agents/` changes only as `sync_agents.ts` writes it; the
consumer's copy is never edited by hand (RU-012).

## 2. `answeredBy` and `ownerWords` have no antecedent yet

Criterion 4 asks the state model to record `approvedBy` "beside
`answeredBy`, with the decision's `ownerWords` null". The page's
decision bullets name neither field today: `ownerWords` appears once in
`docs/process/task-loop.md`, in the blind-review withholding list, and
`answeredBy` appears in neither page, though 485 of the state file's 771
decision records carry both.

So the `approvedBy` bullet gives each of them one clause, no more —
`answeredBy`, the session that recorded the answer, and `ownerWords`,
the owner's own words where the close carried them — and then says
`approvedBy` sits beside the first with the second null. One clause
each is the bound: this node documents the field it is for, not the
whole record.

## 3. Which role pages, and which not

Criterion 7's "the role pages under `.claude/agents/`" is three pages,
not five.

- **`planner.md`, `implementer.md`, `reviewer.md`** each gain the
  sentence, inside that page's own "You ask, never decide" block,
  where the page already tells a session what is the owner's.
- **`devops.md`** is not edited. It is not a role: a session reading it
  claims and closes under the implementer role (D658), so
  `implementer.md`'s sentence already reaches it.
- **`orchestrator.md`** is not edited. The orchestrator takes no task
  (docs/process/how-we-work.md, The roles), so a rule about a session
  under a task does not describe it, and putting it there would read as
  a licence the orchestrator does not have.

`sync_agents.ts` mirrors every `.md` under `.claude/agents/`, so the
three changed copies under `plugin/agents/` move with them and
`--check` covers all five.

## 4. D789 may still be open, and what the task writes then

Ask A1 of the plan is open as **D789**, parked. Parked means three
things here, and the execute session needs all three
(docs/process/runs.md, The parked decision):

1. It stops no step. `task_next` and `task_open` ignore it, so the
   execute step is offered and claimed normally.
2. It blocks the done move. A verification closed `closed` while D789
   is open merges nothing and holds the check node `gated`, naming
   D789; the node stays `verifying`.
3. The owner's answer finishes the node. When D789 closes, the service
   does the whole done move in that commit, with no new task.

So the execute task does not wait. Where D789 is still open at its
claim, it writes **the default**: the licence stays where D423 put it,
and the three pages say a session under a task raises a decision and
never closes one, naming `approvedBy` as the path it does not take and
why. Nothing in the pages may assert that a session under a task may
close a decision. Where the owner has answered B or C by then, the task
writes that answer instead. Either way the pull request says which
option it wrote and what D789's state was at the claim (c11).

## 5. How the task knows the deployed commit carries P2-N300

Criterion 9's pin must name a commit that both is deployed and carries
P2-N300. The execute task reads it this way, inside the task:

1. Call `service_identity` for the deployed build's commit.
2. Load `decision_close`'s own schema and read its description: the
   build carries P2-N300 when that description names `approvedBy` as a
   close's own authority beside neither `task` nor `ownerInstruction`.
   The build deployed on 2026-12-22 does; the plan read it as
   `40aa0ace`, which the task re-reads rather than trusts, because the
   deployed commit moves.
3. Pin that commit in `package.json` **and** regenerate
   `package-lock.json` with `npm ci` — not `package.json` alone: a
   stale lock fails `npm ci` with EUSAGE, which is what forced the
   widening of `p2-n262-devops-page` to admit the lock (D755, 2026-12-14,
   raised on P2-N269). This node's fence admits both files, so no
   widening is needed here.
4. Run `npm run check` at the new pin.

If the deployed build's description does not name the field, that is a
finding, not a pin to force: the task closes `blocked` saying which
commit was deployed and what its description carried.

## 6. The fence

`p6-n006-pages-and-copies`, an existing derived fence off
`orchestrator-repo`, selecting `docs/`, `.claude/`, `plugin/agents/`,
`package.json` and `package-lock.json` — exactly the nine places above
and nothing more. A fence may serve several nodes
(docs/process/how-we-work.md, The plan and its one writer), and this one
is the shape this node needs, so no new registry key is minted for a
name that would mean the same thing. No widening is asked of the owner.

`test/` stays outside it, which is the second reason criterion 10 is
expected to pass without touching a test: no test in this repository
asserts the prose of a process page or a role page, and the pin's own
test, `test/service-pin.test.ts`, reads a fixture lock rather than this
repository's. If an expectation does turn out to be forced, the task
raises it rather than editing a test outside its fence.

## 7. No acceptance check

The node carries none. Every oracle this work could have — `node
plugin/scripts/sync_agents.ts --check`, `npm run check` — reads paths
inside the fence (`.claude/agents/`, `plugin/agents/`, `package.json`,
`package-lock.json`), so no pair is provably disjoint from it and the
service would refuse the pair (docs/process/state-model.md, The
disjointness rule). The sync check is carried on criterion 7 as its
`test` instead, where the criteria table shows its last result.

## 8. Tools and estimate

The node names no custom tools: the project default fills all three
tool points. The plan's `estimateMinutes` of 90 stands — nine small
prose edits, one pin bump with a lock regeneration, one sync, four
checks — and this specification does not move it.

## Criteria

The plan's list, with 4, 5, 7 and 9 refined by the sections above and
11 added. The node's own record carries the delivered text (P5-N126,
D582); this list is here to be read beside the reasoning.

1. Unchanged from the plan, except that the null-`default` sentence is
   stated as a consequence of the character-identity check, not as a
   separate check the service makes.
2. Unchanged.
3. Unchanged.
4. Refined by §2: the same bullet gives `answeredBy` and `ownerWords`
   one clause each, so "beside `answeredBy`" has an antecedent.
5. Refined by §1: the four places are named — `fence_add` and the
   fourth authority in `task-loop.md`, Fences and the decision bullets
   in `state-model.md`.
6. Unchanged.
7. Refined by §3: the three pages are named, `devops.md` and
   `orchestrator.md` are named as untouched and why.
8. Unchanged.
9. Refined by §5: both manifest files move together, and the task
   proves the deployed commit carries P2-N300 from `decision_close`'s
   own description.
10. Unchanged.
11. New: the pull request says which option of D789 the role pages were
    written to and whether D789 was open at the execute claim.

## Asks

No asks. D789, the plan's one ask, is open and parked; this step adds
none. Answering D789 both settles criterion 7's option and finishes the
node, because it is the only parked decision on it (§4).

## Terms introduced

No terms introduced. `approvedBy`, the citable set, the pause, the
parked decision and the fence are all carried by D430, D749, D750,
P6-N010's specification and the fence vocabulary.
