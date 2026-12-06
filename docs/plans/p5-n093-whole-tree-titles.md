# The review of the entire tree's titles and when it recurs (P5-N093)

Plan of P5-N093, by task T924 (plan step), 2026-12-06. The node was
added at the owner's instruction the same day. The owner's words, on
the node's note:

> Node names are still not descriptive or distinct enough to make the
> project comprehensible or allow intuitive navigation. I don't think
> this can be fixed at an individual node level, we need to
> occasionally review the entire tree and get a sense that the node
> titles form a cohesive comprehensible picture.

P5-N049, Node titles that read as the plan, set the rule for **one**
title and the planner's role page carries it. This node is about the
tree: the titles read together, the renames that make them cohere, and
the condition that starts the next round.

## What this step settles, and what the execute step does

The note says the plan step "decides how the review is done (who reads
the tree, what they judge it against, how renames are proposed to the
owner and applied), does it once, and says what makes it recur". This
plan reads that as a split, because renames are the owner's to approve
and a round therefore takes two tasks:

- **This plan step** reads the tree once at the level a plan can
  settle — the shape, the naming forms, the collisions — records what
  it found below, names the tests a round judges against, and states
  the recurrence condition.
- **The execute step** does the per-title read of every node, builds
  the rename table, and puts it to the owner as one decision. A second
  task on this node applies the answer with `node_update`, titles
  only. That is the path P5-N049 took (T592 proposed, D435 answered,
  T616 applied), and the one the owner found thin: six renames of 147
  titles read. This round's scope is the whole tree, 275 work-node
  titles, done nodes included, because the owner's instruction is the
  entire tree.

## What the first read found

Method, so the numbers can be taken again: the titles, their
identifiers and their indentation were extracted from `docs/plan.md`
at commit 5387172 with `^\s*- \*\*(.+)\*\* \((P\d+-N\d+)` and counted
with a Node one-liner. `docs/plan.md` is the one artifact holding every
title in tree order.

1. **275 work-node titles**: 105 roots, 137 at depth 1, 33 at depth 2.
   The state file holds 478 nodes; the difference is the hidden check
   nodes, whose titles derive from their parents' as
   "Verification of \<title\>".
2. **The top level is one flat list of 105 roots** under the single
   heading "The plan": 9 in P1, 13 in P6, 19 in P5, 4 in P3, 21 in P4,
   39 in P2. A plan line has no title and no purpose sentence —
   not in the state file, not in `docs/plan.md`, not in the view. A
   reader going down the list passes from "Process specification
   maintenance" to "The fence on a node" to "A responsive view" to
   "Common risk catalogue" to "Freeze and declare" with nothing saying
   these belong to six separate threads. **No title can fix this**, so
   it is asked of the owner at this close rather than planned here.
3. **Two naming eras, split roughly in half.** 118 of the 275 titles
   begin with no article or determiner — bare noun stubs in project
   jargon: "Freeze and declare", "Minimal task loop", "State file and
   checker", "Plan state read", "Sequence mode", "Pruned document
   set". The other 157 are the definite noun phrases the one-title
   rule asks for: "The merge rule in the process pages", "A preview
   that takes the smoke test's settings from the ref it deploys".
   Read together the tree looks like two projects. P5-N049's pass
   could not close this: its criterion 4 left done nodes under done
   parents alone, and 430 of the 478 nodes are done.
4. **8 titles carry a version, an identifier or a prefix label**:
   P1-N003, P1-N004, P1-N005 and P2-N021 ("v1"), P1-N008
   ("Proposal:"), P3-N012 ("Article 8"), P3-N016 ("W-001"), P6-N003
   ("C2"). Two stand for a reason: P6-N003 delivers the classification
   tier, so "C2" names the thing; P3-N012 was left to its own plan
   step by D449.
5. **14 title pairs share at least half their content words** (method:
   Jaccard over content words, stop-words dropped, threshold 0.5).
   Nine are a parent with its own child or two siblings under one
   parent — "What a run measures" (P6-N011) above "What a run
   measures, in the service" (P6-N030) — and those read correctly in
   the tree. Five cross parents or lines and cannot be told apart in a
   search result or a flat list:
   - P5-N058 "The role pages on a decision's summary and a task's
     showcase" and P2-N175 "The role pages on resending a write and on
     a task's showcase"
   - P2-N198 "The reviewer's page and the process pages on the
     reservation" and P2-N128 "The reviewer's page and the process
     pages on a reading"
   - P5-N024 "The session on the task" and P4-N012 "Task required for
     session writes"
   - P4-N003 "State file and checker" and P4-N004 "View on the state
     file"
   - P1-N003 "Process specification v1" and P1-N016 "Process
     specification maintenance"
6. **The repeated formula is not itself a fault.** Nine titles end "in
   the process pages" and the P6 line pairs each subject with "in the
   service"; 24 titles carry "view", 27 "check", 12 "preview", 10
   "fire". Under their parents these read as a plan. The execute step
   judges them by the Distinct test below, not by the formula.
7. **What the checker already decides.** `plan-state check`'s
   invariant 4 holds a title to two words, refuses an identifier, a
   child letter or a chunk number, and warns on the
   "\<noun phrase\>, \<verb\>" idiom — one warning stands today, on
   P2-N249. Everything in the tests below is outside what it can
   decide; this review is the judgment the checker cannot make.

## What a round judges against

Six tests. Each is decidable by a reader holding the rendered tree and
nothing else; a proposed rename names the test the old title failed.

1. **Thread** — a reader can tell which of the project's threads a row
   belongs to, from the row and its ancestors.
2. **One voice** — the title is a definite noun phrase naming what the
   node delivers, as the one-title rule asks. A bare jargon stub fails.
3. **Distinct** — two titles seen side by side without their parents
   can be told apart. A parent and its own child may share words; two
   nodes under different parents may not.
4. **Plain words** — no version, identifier, decision number or
   internal label, unless the label is the thing delivered.
5. **The parent's plan** — a parent's list of child titles says,
   accurately and simply, what will deliver the parent (P5-N049's
   outcome), judged parent by parent.
6. **Self-standing** — the title is understood beside its siblings
   without the note (P5-N049's rule), judged title by title.

## How a round is done

- **Who reads**: one planner session, in one task, reading the whole
  tree in tree order — every node, done or not. Check nodes are read
  as their parents' derived titles and not counted separately.
- **What it produces**: one pull request in this repository holding the
  rename table (identifier, old title, new title, the test failed), the
  per-line counts of titles read, proposed and left, and the titles a
  reader might question that stand, each with its reason.
- **How renames reach the owner**: one decision at the execute close,
  default to apply the table as shown, with options to apply some
  (naming which) or none. Renames are the owner's to approve.
- **How they are applied**: a second task on the node, `node_update`,
  titles only. A check node's title follows its parent's.
- **What is skipped**: a node with an open task when the renames are
  applied. A title change under another session's open task is a
  changed scope and closes that task as `needs-judgment`. Such a node
  is listed and goes to the next round.

## When it recurs

A round is due when either condition holds: **100 nodes have been
added** since the last round, or **30 days have passed** since it. At
this project's pace — 478 nodes in four months, and line P5 alone
reaching N093 in the week after it opened — either arrives at roughly
monthly spacing, which is what "occasionally" asks for and what one
reading of 275-plus titles can be afforded at.

Both halves are decidable from the state file and a date: the round's
pull request records its date and the highest node identifier in each
plan line at that date, and node identifiers only climb. A due round
becomes a node of its own under P5-N001, added when the condition is
met; this node is not reopened. The planner's role page carries the
condition, beside the one-title rule it already states.

## Criteria

1. This document states the tests a round judges against, each
   decidable by a reader holding the rendered tree and nothing else.
2. The read covers every node in the state file at a named commit,
   done or not, roots of every plan line included. The pull request
   records the commit, the number of work-node titles read and the
   state file's node count there, and says check nodes are read as
   their parents' derived titles (RU-019: the recorded numbers meet
   this whichever way they fall).
3. The pull request carries one rename table: identifier, old title,
   new title, and the test the old title failed.
4. The pull request carries, for each plan line, the count of titles
   read, proposed for rename and left; and names each title a reader
   might question that stands, with its reason (P3-N012 stands under
   D449).
5. Every proposed title meets the one-title rule as the planner's role
   page states it, and a check node's keeps the form
   "Verification of \<title\>".
6. No proposed title has a comma followed by a past participle. After
   the renames `plan-state check` reports no invariant-4 title
   warning, or the one standing today (P2-N249) is named as left with
   its reason.
7. The proposals go to the owner as one decision at the execute close:
   options to apply all, apply some (naming which) or apply none,
   default to apply the table as shown.
8. The renames are applied under a second task on this node with
   `node_update`, titles only — no outcome, stage, note, parent,
   dependency, document, fence or repository changes in those calls.
9. A node with an open task when the renames are applied is left and
   listed in the pull request as deferred to the next round, with the
   reason (a title change under another session's open task closes
   that task as a changed scope).
10. The planner's role page gains the whole-tree review in at most ten
    lines: what it judges, who reads, how renames reach the owner, and
    the condition that starts the next round.
11. `node plugin/scripts/sync_agents.ts --check` reports the plugin's
    copy of the role pages level with `.claude/agents/`.
12. The recurrence condition on the role page is decidable from the
    state file and a date alone, with both numbers named, and says a
    due round becomes a node of its own under P5-N001.
13. The pull request records this round's date and the highest node
    identifier in each plan line at that date.
14. Each tree-level finding this plan records — the flat top level, the
    two naming eras, the five cross-parent near-duplicate pairs, the
    eight label-bearing titles — is either answered by a proposed
    rename or named in the pull request as not a title's to fix, with
    where it belongs.
15. No pull request of this node edits a file the service owns:
    `orchestration/state.json`, the journal, `docs/plan.md`,
    `docs/plan-register.md`, `docs/backlog.md`.
16. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass at the pull request's head.

## Not this node's work

- **Naming the plan lines.** Finding 2 is the largest navigation fault
  the first read found and no title can answer it. It is the ask at
  this close.
- **A checker for the tests.** Four of the six tests are judgments, not
  patterns; mechanising any of them would be a node in the service
  repository and is not proposed here.
- **Outcomes and notes.** This review touches titles only. The outcome
  sentences, which the view shows beside each title, are not read
  against these tests.
