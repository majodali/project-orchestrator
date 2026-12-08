# Scheduled task prompts reduced to a few lines (P2-N265) — specification

Reader: the session taking either child's `execute` step, and the owner,
who alone edits a stored prompt (D238). Assumes
[the plan](../plans/p2-n265-scheduled-task-prompts.md) and
[how we work](../process/how-we-work.md).

The plan settled what stays in a prompt, what leaves, the five
replacement texts and the two children. This specification settles the
six things a worker would otherwise have to decide for itself: the exact
text of the four rules that are on no page, which page carries which
rule, the triager page's shape, the brief's change, where
docs/process/how-we-work.md gains and loses its lines, and the shape of
the accounting file.

## What was checked first-hand, at 63f8c21

Each claim of the plan's *Where the current lines go* was read in the
tree before this specification fixed its wording:

| Claim | What the tree shows |
|---|---|
| The tool names and `ToolSearch` are on no page | `.claude/agents/*.md` name the tools only in the `tools:` frontmatter list; no page says they are `mcp__project-orchestrator__*` or that a deferred tool is loaded with `ToolSearch`. |
| The branch pattern and the `claude/` branch are on no page | `implementer.md:44` and `planner.md:40` say "named for the task", `implementer.md:45` gives the example `t153-p4-n038-one-branch`; no page gives the pattern, and no page names the `claude/` branch. |
| `asks` without waiting is half on the pages | `planner.md:154` (*You ask, never decide*), `implementer.md:111` (*You stop and ask*) and `reviewer.md:189` carry asks with options and a default, "never only in chat"; no page says the session never waits in its own run for the answer. |
| The two refusal rules are on no page | `implementer.md:81` names a permission check refusing `task_close` with two repositories (T861), which is a different rule. Neither refusal rule is on any page or on how-we-work. |
| `triager.mayClose` | `orchestration/orchestrator.json` sets it to `[]`, not the one kind docs/specs/p5-n033-watches-and-triager.md proposed. The page must say the triager closes no decision until the owner adds a kind. |
| how-we-work's length | 314 lines (`wc -l`). |
| The hook's brief | `briefInstructions(state, fresh)` in `plugin/scripts/lib/session-brief.ts:87` is pure and is told nothing of `firedFor`; `test/session-brief.test.ts:125` asserts its two sentences verbatim. |

## The four rules, as text to place

A page carries the rule in these words, adapted only in the role's own
name. The implementer does not re-derive the wording.

**1. The tools and `ToolSearch`.**

> The service's tools are named `mcp__project-orchestrator__*`. Where
> this session's harness defers them, load their schemas with
> `ToolSearch` (`select:<name>,<name>`) before the first call: a
> deferred tool called without its schema fails.

**2. The branch.**

> A task's branch is `t<task number>-<node id in lower case>-<two or
> three words>`, such as `t153-p4-n038-one-branch`. Never push to the
> `claude/` branch a cloud session starts on: it is the environment's,
> not the task's.

**3. `asks`, and never waiting.**

> A question for the owner goes in `asks` at `task_close`, with its
> options and a default, never only in chat. Never wait in your own run
> for the answer: the close records it, and the node offers its step
> again once the owner answers.

**4. A refused call**, by pointer, because criterion 6 puts the full
text on how-we-work:

> A refused call is governed by docs/process/how-we-work.md, A refused
> call: a refusal of a service call is reported word for word and never
> worked around; a refusal of an ordinary command is met by another
> ordinary command that reads the same thing.

## Which page carries which rule

Criterion 5's "four role pages" resolves here. A rule goes on every
page whose role can act on it, and a page that does not carry one is
named with the reason.

| Page | 1 tools | 2 branch | 3 asks | 4 refused call |
|---|---|---|---|---|
| `.claude/agents/planner.md` | yes | yes | yes | yes |
| `.claude/agents/implementer.md` | yes | yes | yes | yes |
| `.claude/agents/reviewer.md` | yes | yes | yes | yes |
| `.claude/agents/triager.md` (new) | yes | no: it opens no task and pushes no branch | no: it opens no task, and never answers the owner's question | yes |
| `.claude/agents/orchestrator.md` | yes | no: it takes no task | no: it returns to the owner rather than closing asks | yes |

Rules 1 to 3 go in each page's existing **In every task:** list
(`planner.md:183`, `implementer.md:165`, `reviewer.md:206`); rule 4 goes
there too, as one bullet. The orchestrator page and the triager page,
having no such list, carry theirs in a short **Refusals and tools**
block of their own.

## The triager page

`.claude/agents/triager.md`, in the shape the other four pages have:
frontmatter `name: triager`, a one-line `description`, `model:
claude-haiku-5-5` (D335), and `tools:` naming every tool its run calls
and nothing more — `mcp__project-orchestrator__open_decisions`,
`decision_close`, `watch_set`, `watch_list`, `watch_check_quiet`,
`merge_rule_check`, `improvement_group`, `plan_read`, and `Read`,
`Grep`, `Bash` for the tree.

Its body states the run, in this order, each source named:

1. **The run is one pass.** Call `open_decisions`. For each open
   decision: close it only when its kind is on `triager.mayClose` in
   `orchestration/orchestrator.json`; otherwise leave it for the owner
   with one line saying why, or set a watch that wakes the assistant
   when it needs judgment or that conversation's history
   (docs/specs/p5-n033-watches-and-triager.md, The triager's three
   outcomes). `mayClose` is `[]` today, so today the triager closes
   none; the page says so rather than describing a closure it cannot
   make (criterion 11).
2. **The quiet watches.** Call `watch_check_quiet`: the `quiet`
   condition is evaluated on the triager's hourly run alone, there
   being no other hourly pass (D335,
   docs/specs/p5-n033-watches-and-triager.md, The five conditions).
3. **The merge rule.** Call `merge_rule_check`, which finishes a node
   held for the merge rule once a hand merge is noticed (D441, and
   D450, which owed this sentence to the prompt).
4. **The improvement list.** Call `improvement_group`, grouping the open
   entries by cause under `improve.causeParent` — `P5-N101` in
   `orchestration/orchestrator.json` today — leaving ungrouped an entry
   it cannot place rather than guessing (D639).
5. **The owner.** Notify the owner once a batch, naming what waits and
   what the run did.
6. **What it never does.** It never passes `ownerInstruction`, never
   answers the owner's own question, and takes no task
   (CLAUDE.md, Delegated tasks).

Then the **Refusals and tools** block of the table above.

`node plugin/scripts/sync_agents.ts` mirrors every `.md` in
`.claude/agents/`, so `plugin/agents/triager.md` needs no registration:
run the script and leave `--check` clean (criterion 8).
`plugin/.claude-plugin/plugin.json`'s description names "the planner,
implementer and reviewer role agents"; it is already silent on the
orchestrator, and this node may leave it alone — if the worker touches
it, the edit is the description alone.

## The brief

`briefInstructions` (`plugin/scripts/lib/session-brief.ts:87`) stays
pure and takes no new parameter: it is told
nothing of `firedFor`, and giving it that would widen
`plugin/scripts/session_start.ts` past this node. Both exceptions are
stated as conditions the session itself applies. Two sentences change,
and `test/session-brief.test.ts:125` asserts both verbatim:

> In your first reply, name the task on offer you would take, with its
> step, and ask whether to take it, unless one of the two exceptions
> below applies. Do not call `task_open` until the person says yes.

> No session starts another session's task, and there are two
> exceptions. A session a scheduled task fired claims the task
> `task_next` answers with `firedFor` matching this session's own
> identifier, with `task_open` and without asking: the fire is the
> owner's own instruction (P2-N113). And a brief from the orchestrator
> role, the owner's fallback, that names a node, a step and the session
> that delegates is a delegation by the owner's standing instruction: a
> session opening with one claims that task with `task_open` without
> asking, and does that node and step and nothing else (CLAUDE.md,
> Delegated tasks).

## docs/process/how-we-work.md: what it gains and what it loses

It gains two things and must not grow past 314 lines (criterion 6),
measured with `wc -l`:

- **A refused call**, a new section of at most five lines after *The
  checks*, holding both refusal rules in full — the text rule 4 points
  at.
- One sentence in *The three ways a task is taken*, under **Run by the
  service**: the stored prompt holds the role, the standing instruction
  to claim unasked and the one-task bound; the role's page in
  `.claude/agents/` holds everything else; a process change edits the
  page, never the prompt (criterion 10).

It loses as many lines, taken from *The checks*, whose third paragraph
recites P2-N228, P2-N229 and P2-N230 in six lines of detail that the
pages themselves now carry — the retired-address rule is on all three
task-loop pages already (`planner.md:197`, `implementer.md:179`,
`reviewer.md:223`). Compress it to one sentence
naming the three nodes. If that is not enough, the second place is the
repetition of `orchestration/journal.jsonl`'s two forms, spelled out in
both *The plan and its one writer* and the role pages.

## The accounting file

One file, `docs/specs/p2-n265-prompt-accounting.md`, carrying criteria 1,
3, 4 and 13 in one place, so the owner reads one sitting and the
reviewer checks one file:

- One section per scheduled task, headed by the role and the `trig`
  identifier from `orchestration/orchestrator.json`.
- In each: the current prompt quoted verbatim in a fenced block, or the
  line "Not read: D696's default applies" with the assumption named;
  then the replacement, verbatim, at most five lines; then a table with
  a row per line of the current prompt and one of four dispositions —
  *in the replacement*, *on a page* (file and section), *added by this
  node* (file), or *dropped* with a sentence saying why.
- It is the showcase C1 names at its close, and the file the one ask
  points the owner at.

## The fence

`p2-n265-pages-and-brief`, derived from `orchestrator-repo` and added
under T1144: `docs/`, `.claude/`, `plugin/agents/`,
`plugin/scripts/lib/session-brief.ts`, `test/session-brief.test.ts`. It
is `p2-n254-pages` plus the brief and its test, and narrower than
`orchestrator-repo` by construction, so it needs no approval (the
planner's page, Fences).

**No acceptance check.** Every path either child writes is inside that
fence, and the disjointness rule requires an oracle's paths to be
provably disjoint from it (docs/process/state-model.md, The
disjointness rule). The work is prose on pages, which `npm run check`,
`npm test`, `npm run lint` and `npm run format` cannot judge; criteria
14 to 16 are the oracle, and they are C2's whole content.

## The children, as the break down step is to enter them

Both in `majodali/project-orchestrator`, inheriting the fence above.

**C1 — What leaves the stored prompts, on the pages.** Criteria 1 to 13
and 17. Entered `specified` with `nextStep: execute`: this
specification is its criteria list, so no further planning is wanted.
`after` P2-N256 (*The rework rule on the pages*, `verifying` at
63f8c21), which is editing `.claude/agents/implementer.md`,
`reviewer.md`, docs/process/task-loop.md and docs/process/merging.md —
the branch rule criterion 5 writes is the rule P2-N256 settles, and
D617 is parked on whether a re-offered execute step takes the same
branch. One pull request: the four existing role pages, the new triager
page, `plugin/agents/`, docs/process/how-we-work.md, the brief and its
test, this specification's accounting file. Its close carries the one
ask: paste the five replacements.

**C2 — One task per role proved on the short prompt.** Criteria 14 to
16. Entered `identified`: what evidence counts cannot be fixed before
the first runs happen. `after` C1, and `start: approve` — it cannot
begin until the owner has edited the prompts, a setting only they hold
(D204), and the approval of its start is the signal that the edit is
done. No file need change: a plan whose work is a record closes with
the record in its pull request.

## What this specification does not settle

Whether the role stays in each prompt or moves to `firedFor` (D695,
parked, default: it stays). The text of the four prompts this project
could not read (D696, parked, default: the planner's text is the
template and the triager's substance comes from its specification).
Which roles exist and whether any two merge — the owner settled that on
2026-12-08 and this node merges none. The models the scheduled tasks run
on, and their tokens and secrets. Why a fired session sometimes claims
nothing (P2-N113, P2-N252).

## Asks

None of this specification's own. D695 and D696 stand parked on the
node from T1138; both have defaults this specification builds on, and
each is answerable up to the moment C1 closes.

## Terms introduced

No terms introduced. `firedFor`, `briefInstructions`, `mayClose`,
`causeParent`, `watch_check_quiet`, `merge_rule_check` and
`improvement_group` are identifiers, not terms.

## References

The node's [plan](../plans/p2-n265-scheduled-task-prompts.md), for the
five texts and *Where the current lines go*. [How we
work](../process/how-we-work.md), The three ways a task is taken and
The roles. [The state model](../process/state-model.md), The
disjointness rule. `.claude/agents/planner.md`, `implementer.md`,
`reviewer.md`, `orchestrator.md`.
[P5-N033's specification](p5-n033-watches-and-triager.md), The three
tools, The five conditions, The triager's three outcomes, and The
stored prompt. [P2-N113's
specification](p2-n113-fired-session-node.md), The stored prompts, for
`firedFor`. [P6-N008's specification](p6-n008-merge-rule-on-a-node.md),
for D441. D204, D238, D335, D441, D450, D617, D639, D695, D696,
RU-016, RU-019, P2-N046, P2-N113, P2-N228, P2-N229, P2-N230, P2-N252,
P2-N256.
