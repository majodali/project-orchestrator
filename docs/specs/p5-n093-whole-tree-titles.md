# The review of the entire tree's titles and when it recurs (P5-N093)

Specification of P5-N093, by task T932 (specify step), 2026-12-06. It
narrows [the plan](../plans/p5-n093-whole-tree-titles.md), written by
T924, to the depth the work needs. The plan's **six tests** (*What a
round judges against*) and its **first read's findings** (*What the
first read found*) stand unchanged and are not repeated here. The
criteria below are the list a reviewer checks; where one narrows the
plan's, it says so.

## What a title round is

A **title round** is one pass in which every work-node title in the
plan is read in tree order against the plan's six tests, the renames
that pass them are proposed to the owner as one decision, and the
answer is applied. A round is two tasks on this node, not one, because
the renames are the owner's to approve.

## Who takes the two tasks

The plan says "one planner session, in one task". The loop assigns the
`execute` step to the implementer ([how we
work](../process/how-we-work.md), *The task loop*), and that is who
the service fires for this node's offered step. This specification
settles the discrepancy in favour of the loop: **the round is read by
the session that takes the `execute` step, following the implementer's
page**, and no planner-only authority is needed, because the standard
it judges by is written down — the plan's six tests and the one-title
rule on the planner's page. The planner's page carries the recurrence
condition because a planner writes titles at plan time, which is where
the rule is applied one title at a time.

The two tasks:

1. **The proposing task.** Reads the tree, writes the round's record,
   opens the pull request, and closes **`needs-judgment`** with one
   ask carrying the rename table's decision. `needs-judgment` is the
   status, not a `closed` close with a parked ask: a parked decision
   blocks only the done move and, when it is answered, the service
   finishes the node in that commit **with no new task** ([the
   run](../process/runs.md), *The parked decision*) — which would
   leave the renames unapplied. A `needs-judgment` ask gates the node
   and the step is offered again once the owner answers, so there is a
   second task, on the same pull request.
2. **The applying task.** Takes the re-offered `execute` step, applies
   the owner's answer with `node_update`, records in the same pull
   request what was applied, enters the next round's node, and closes
   `closed`.

This is the path P5-N049 took (T592 proposed, D435 answered, T616
applied), with the status named.

## Where a round is recorded

Two paths, so the next round can find this one from the tree rather
than from a pull request's body:

- **`docs/title-rounds.md`**, the index. What a round judges (a
  pointer to this node's plan), the recurrence condition with both its
  numbers, and one row per round: date, the commit read, the number of
  work-node titles read, the state file's node count there, and a link
  to the round's own file.
- **`docs/title-rounds/2026-12-06.md`**, the round, named for its
  date. The rename table, the per-line counts, the titles that stand,
  the nodes deferred, the tree-level findings, and the highest node
  identifier in each plan line at that date.

Each stays a hand-written document under 300 lines ([how we
work](../process/how-we-work.md), *Documents*). A round whose file
would exceed that splits by plan line, `docs/title-rounds/2026-12-06-p2.md`
and so on, each split named in the index.

## How the tree is read

The method, so the numbers can be taken again:

- Tree order and the titles come from `docs/plan.md` at one named
  commit, the only artifact holding every title in tree order; T924
  extracted them with `^\s*- \*\*(.+)\*\* \((P\d+-N\d+)`.
- The count is cross-checked against `plan_read`'s node index at the
  same commit, and the difference accounted for as the hidden check
  nodes, whose titles derive from their parents' as
  "Verification of \<title\>".
- Done nodes are read. Most of the tree is done — 436 of 485 nodes on
  2026-12-06, where the plan counted 430 of 478 at commit 5387172 —
  and the owner's instruction is the entire tree.

## Applying the answer

- One `node_update` per node, **titles only**: no outcome, stage,
  note, parent, dependency, document, fence, repository or budget in
  those calls. Each names the open task, the session, a one-sentence
  reason and an idempotency key.
- The applying task reads the open tasks (`plan_read`, `openTasks`)
  immediately before its first call, and skips any node holding one: a
  title change under another session's open task is a changed scope
  and closes that task as `needs-judgment`. Skipped nodes are listed
  as deferred to the next round.
- An answer outside the options is the owner's instruction and is
  applied as written, recorded verbatim in the round's file.

## The next round

The plan says a due round "becomes a node of its own under P5-N001,
added when the condition is met". This specification narrows *when*:
the node is entered by the **applying task**, at its close, as
`identified` with `start: approve`, its note naming this round's date
and the highest node identifier in each plan line at that date. The
condition — 100 nodes added, or 30 days passed — is then one line the
owner reads in the view beside a start to approve, instead of
something a future session has to remember. This node is not reopened.

## The fence and the acceptance check

- **Fence: `p6-n006-pages-and-copies`**. Its resolved include is
  `docs/`, `.claude/`, `plugin/agents/`, `package.json`,
  `package-lock.json`, excluding the three renderings the service
  owns. That is exactly this node's work — the round's files under
  `docs/`, the planner's page under `.claude/agents/`, and the
  generated copy under `plugin/agents/` the sync rewrites. It is a
  derived fence already in the registry (D580) and a fence may serve
  several nodes ([the vocabulary](../vocabulary.md), *fence*), so this
  node adds none: no new fence, and no widening to ask the owner for.
- **No acceptance check**, per **D532**: this project's nodes carry
  none yet, Allegro being the first user. Four of the six tests are
  judgments, not patterns, and the one mechanical gate this node has
  is a criterion below.

## Criteria

1. The read covers every work node in the state file at one named
   commit, done or not, every plan line's roots included, by the
   method in *How the tree is read*. The round's file records the
   commit, the number of work-node titles read, the state file's node
   count there, and that check nodes are read as their parents'
   derived titles (RU-019: the recorded numbers meet this whichever
   way they fall).
2. `docs/title-rounds.md` holds the index described in *Where a round
   is recorded*: the pointer to this node's plan, the recurrence
   condition with both numbers, and one row for this round.
3. `docs/title-rounds/2026-12-06.md` holds this round, and no
   hand-written file of this node exceeds 300 lines; a split round
   file is named in the index.
4. The round's file carries one rename table: identifier, old title,
   new title, and which of the plan's six tests the old title failed.
5. For each plan line the round's file gives the count of titles read,
   proposed for rename, and left.
6. Every title left that a reader might question is named with its
   reason, and each of the 118 titles beginning with no article or
   determiner (the plan's finding 3) is either in the rename table or
   in that list.
7. The plan's other tree-level findings are each answered by a
   proposal or named as not a title's to fix with where it belongs:
   the five cross-parent near-duplicate pairs, the eight
   label-bearing titles (P3-N012 stands under D449; P6-N003's "C2"
   names the thing it delivers), and the flat top level, which points
   at D583.
8. Every proposed title meets the one-title rule as the planner's page
   states it — a noun phrase of at least two words, in the owner's
   plain words, no identifier, decision number or internal label,
   understood beside its siblings without the note — and a check
   node's keeps the form "Verification of \<title\>".
9. No proposed title has a comma followed by a past participle, and
   after the renames `plan-state check` reports no invariant-4 title
   warning, or each one standing at the read is named as left with its
   reason. One stands on 2026-12-06, on P2-N252; the plan named
   P2-N249, whose warning is gone.
10. For every parent whose children are renamed, the round's file
    records that the parent's list of child titles now says what will
    deliver the parent (the plan's test 5), parent by parent.
11. The proposing task closes `needs-judgment` with one ask: apply the
    table as shown (the default), apply some, naming which, or apply
    none. Its close names the round's file in `showcase`.
12. That ask's summary is one plain sentence of at most 200
    characters, readable without the node's note, and says how many
    renames are proposed.
13. The renames are applied by a second `execute` task on this node,
    continuing the same pull request, with `node_update` calls that
    change titles only, as *Applying the answer* states.
14. An answer outside the options is applied as the owner wrote it and
    recorded verbatim in the round's file.
15. A node holding an open task when the renames are applied is
    skipped and listed in the round's file as deferred to the next
    round, with the reason; the open tasks are read immediately before
    the first `node_update`.
16. The planner's role page gains the whole-tree review in at most ten
    lines: what it judges, who reads, how renames reach the owner, the
    condition that starts the next round with both numbers, and that
    rounds are recorded in `docs/title-rounds.md`.
17. The recurrence condition is decidable from the state file and a
    date alone, and the round's file records this round's date and the
    highest node identifier in each plan line at that date.
18. The next round's node is entered under P5-N001 at the applying
    task's close, `identified`, `start: approve`, its note naming this
    round's date and those per-line identifiers.
19. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copies of the role pages level with `.claude/agents/`.
20. No pull request of this node edits a file the service owns —
    `orchestration/state.json`, the journal, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md` — and `npm run check`,
    `npm test`, `npm run lint` and `npm run format` pass at the pull
    request's head.

## Not this node's work

Unchanged from the plan: naming the plan lines (D583's question), a
checker for the six tests, and the nodes' outcomes and notes, which
this review does not read. Added here: **automating the due check**.
Nothing watches for a round falling due; criterion 18 makes the next
round visible in the view instead. A trigger in the service is a node
of its own under D148 (what is hard to automate goes into the
service), not asked now.
