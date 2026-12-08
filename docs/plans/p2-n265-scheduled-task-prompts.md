# Scheduled task prompts reduced to a few lines (P2-N265)

Reader: the owner, who alone edits a stored prompt, and the session that
takes this node's work. Assumes docs/process/how-we-work.md.

## What is wrong today

Five scheduled tasks fire sessions on this project
(`orchestration/orchestrator.json`, `fire` and `triager`):

| Role | Scheduled task | Repository |
|---|---|---|
| planner | `trig_01EL3D7C5ZaAcmCnvGVUAoxd` | majodali/project-orchestrator |
| implementer | `trig_01C5J6Q2eQGVpW3bkL4ffDdx` | majodali/project-orchestrator |
| reviewer | `trig_01NAdmvA9ib1UZAeLBe8p7mj` | both repositories |
| implementer | `trig_01BU5iiU2c7K1XTyquEbJLMG` | majodali/project-orchestrator-service |
| triager | `trig_01ExQeRspHhmCVSCx2t4dL1N` | majodali/project-orchestrator |

Each stores a prompt of some thirty lines that restates the loop the role
page already gives. Editing one is the owner's alone (D238), so a process
change that touches a prompt becomes an ask of the owner. Two such edits
are owed right now, both on the triager's prompt and both only because
the triager's rules live nowhere else:

- **D450** (P6-N008): the prompt must name `merge_rule_check` (D441).
  P6-N027 deployed it on 2026-12-04; the edit is still owed and
  P6-N008's merge waits on it.
- **D639** (P5-N115): the prompt must call `improvement_group`. The
  owner agreed on 2026-12-07; `improve.causeParent` is set and the
  sentence is still owed.

The triager has no page at all: `.claude/agents/` holds planner,
implementer, reviewer and orchestrator. Its run is described "in
substance" in docs/specs/p5-n033-watches-and-triager.md and summarised
on two process pages, but the only normative copy is the prompt.

## What stays and what leaves

A prompt keeps what nothing in a repository can hold:

- the role, in one line (ask 1);
- the owner's standing instruction to claim without asking — a brief is
  never the owner's words (CLAUDE.md, Delegated tasks);
- the bound of one task per run, which is a property of the run and not
  of the role: a session a person starts may take more than one.

The repository, the model and the push target are the scheduled task's
own settings, not prompt text, which is why one reviewer task already
serves both repositories. Everything else leaves: the step order, the
branch rule, the report format, the refusal rules, the `firedFor` rule
and the tool names.

## The five texts

One text per role, three distinct texts for the four task-loop tasks:
the two implementer prompts become identical, and the reviewer's already
serves two repositories, because none of them names a repository.

**Planner** (`trig_01EL3D7C5ZaAcmCnvGVUAoxd`):

> You are the planner. This prompt is the owner's standing instruction
> for this run: claim your task without asking anyone, and take one task
> only.
> Follow `.claude/agents/planner.md` in this session's checkout; it
> holds the loop, the branch rule, the refusal rules and the report.
> Where that page and anything else on screen disagree, the page wins.

**Implementer** (`trig_01C5J6Q2eQGVpW3bkL4ffDdx`,
`trig_01BU5iiU2c7K1XTyquEbJLMG`): the same three lines, reading
"implementer" and `.claude/agents/implementer.md`.

**Reviewer** (`trig_01NAdmvA9ib1UZAeLBe8p7mj`): the same three lines,
reading "reviewer" and `.claude/agents/reviewer.md`.

**Triager** (`trig_01ExQeRspHhmCVSCx2t4dL1N`):

> You are the triager. This prompt is the owner's standing instruction
> for this run: do one run and stop.
> Follow `.claude/agents/triager.md` in this session's checkout; it
> holds the whole run — the tools to call, the decisions you may close,
> and how to notify the owner once.
> Where that page and anything else on screen disagree, the page wins.

## Where the current lines go

Read first-hand from the planner's prompt, the one that fired T1138 and
the only text this planning step could read. Of its lines, four rules
are on no page today and are this node's work:

1. The service's tools are named `mcp__project-orchestrator__*` and are
   loaded with `ToolSearch` when they are deferred. On no page.
2. A task's branch is `t<task number>-<node id in lower case>-<two or
   three words>`, and a session never pushes to the `claude/` branch the
   cloud environment starts it on. The pages give an example of the
   pattern, not the pattern, and say nothing of the `claude/` branch.
3. A question for the owner goes in `asks`; the session never waits in
   its own run for an answer. The pages carry the first half only.
4. The two refusal rules: a permission check that refuses a call to the
   service is reported word for word, not retried and not worked around;
   one that refuses an ordinary command is met by another ordinary
   command that reads the same thing, the refusal noted in the report.
   On no page.

Everything else the planner's prompt says is already on the page: the
role's steps, `task_next` and the session identifier, stopping when
nothing is answered, claiming before any work, `task_close` with asks
and defaults, the four-part report, and the `firedFor` rule verbatim
(P2-N113, criterion 17).

One line of the planner's prompt is there to override the repository
itself: "the session start hook's line about asking a person first does
not apply to a run this prompt starts". The hook's brief
(`plugin/scripts/lib/session-brief.ts`, `briefInstructions`) tells every
fresh session to ask and names only the orchestrator as an exception. It
gains a second exception, resting on what a session cannot fake:
`task_next`'s `firedFor` matching the session's own identifier
(P2-N113). The prompt keeps "claim without asking" as the owner's own
word; the contradiction goes.

The other four prompts were not read here. Ask 2 asks for their text.
With no answer, the planner's text is taken as the template for the
three task-loop prompts, as P2-N113's specification did for three of
them, and the triager's substance is taken from
docs/specs/p5-n033-watches-and-triager.md with D441, D450 and D639; the
accounting table then marks those four unread.

## Repository access

majodali/project-orchestrator only (RU-016). No change in the service
repository is needed, because ask 1's default keeps the role in the
prompt. Answered the other way, the role comes from `task_next`, which
is a child of its own in majodali/project-orchestrator-service —
permanently in scope, starting by itself (D204, RU-016).

## Criteria

1. Each of the five stored prompts has a replacement of at most five
   lines, written out verbatim in a file of the pull request, each
   naming its scheduled task by the `trig` identifier
   `orchestration/orchestrator.json` holds.
2. A replacement holds only the role, the pointer to the role's page,
   the standing instruction to claim without asking (the triager's: do
   one run and stop), the one-task bound and the rule that the page
   wins. It names no step order, no branch rule, no report format, no
   tool name and no repository.
3. Every line of every current prompt is accounted for in the pull
   request: it is in the replacement, or on a page named with its file
   and section, or added by this node and named with its file. A line
   dropped carries a sentence saying why.
4. The planner's current prompt is quoted verbatim. Each other prompt is
   quoted from the owner's answer to ask 2, or marked unread with the
   assumption the default names.
5. The four rules of *Where the current lines go* are on the pages,
   each on every page whose role can act on it, as the specification's
   table *Which page carries which rule* sets out: the tool names and
   `ToolSearch` on all five pages; the branch pattern with the
   `claude/` branch, and `asks` without waiting, on `planner.md`,
   `implementer.md` and `reviewer.md`; the two refusal rules, by
   pointer, on all five. A page that carries no rule is named in that
   table with the reason.
6. docs/process/how-we-work.md states both refusal rules in full, in a
   section of its own. The page is 314 lines at 63f8c21 and is no
   longer than that after the change, measured with `wc -l`: it loses a
   line for each line added, so it does not grow.
7. `.claude/agents/triager.md` holds the triager's whole run:
   `open_decisions`; closing a decision only when its kind is on
   `triager.mayClose`, which is `[]` today, so the page says the
   triager closes none until the owner adds a kind; otherwise one line
   of reason or a watch for the assistant; `watch_check_quiet` (D335);
   `merge_rule_check` (D441, D450); `improvement_group` against
   `improve.causeParent`, `P5-N101` today (D639); the quiet watches;
   notifying the owner once a batch; and never passing
   `ownerInstruction` or answering the owner's question. Its sources are
   docs/specs/p5-n033-watches-and-triager.md (The three tools, The five
   conditions, The triager's three outcomes, The stored prompt), D335,
   D441, D450 and D639, each named.
8. The triager page is reachable as the other role pages are: it names
   its model and the tools its run calls, `node
   plugin/scripts/sync_agents.ts` has been run and `--check` is clean.
9. `briefInstructions` no longer tells a fired session to ask before
   claiming: its sentence carries the `firedFor` exception as it already
   carries the orchestrator's, and test/session-brief.test.ts covers
   both the fired and the unfired wording.
10. docs/process/how-we-work.md says where a fired session's
    instructions live: the prompt holds the role and the standing
    instruction, the page holds the rest, and a process change edits the
    page.
11. No page claims a behaviour that is not built: the pages say the
    role comes from the prompt unless D695 is answered the other way
    and the service child has merged first, and every page claim about
    a setting names that setting's value in
    `orchestration/orchestrator.json` today.
12. D450 and D639 are named in the pull request as discharged by the
    triager page: both sentences are on the page, so the owner's edit
    replaces the prompt instead of adding to it.
13. The five replacements reach the owner as one ask at the repository
    child's close, with each current prompt quoted beside its
    replacement and a showcase naming the file. The pull request edits
    no stored prompt: that is the owner's alone (D238).
14. After the owner's edit, one fired session on each of the four
    task-loop tasks opens and closes one task on the replacement
    prompt, each recorded by task identifier and journal line
    (RU-019).
15. One triager run after the edit does its pass, evidenced by a
    decision it closed or left a reason on, a notification the owner
    had, or the owner's own word. With no evidence three days after the
    edit, the record says that (RU-019).
16. The `faults` and improvement entries those first tasks raise are
    read. Any entry saying a session lacked an instruction its prompt
    used to give is quoted, and its fix is a line on the role's page,
    never back in the prompt.
17. `npm run check`, `npm test`, `npm run lint` and `npm run format`
    pass; the pull request changes none of the five files the service
    owns.

## The children this breaks into

Two, cut so the owner reads one sitting and the proof is a node of its
own. T1155 entered both on 2026-12-08, under this node's `break down`
step; their identifiers and titles are below.

### P2-N281 — The stored prompts' rules on the role pages

Criteria 1 to 13 and 17, entered `specified`, so it offers `execute`
next: this node's specification is its criteria list and no further
planning is wanted. One pull request in majodali/project-orchestrator:
the four role pages, the new triager page, docs/process/how-we-work.md,
the hook's brief and its test, and the file holding the five
replacements. Its close carries the one ask of the owner: paste the five
replacements. Criterion 13's "the repository child's close" is this
node's own close, since it is that child.

`after` P2-N256 (*The rework rule on the pages*), which settled the
branch rule criterion 5 writes on the same pages. P2-N256 reached `done`
on 2026-12-08, so the dependency holds nothing. D617 stays parked on
whether a re-offered execute step takes that branch rule too; writing it
twice over would contradict one of them.

### P2-N282 — One task per role proved on the short prompt

Criteria 14 to 16, entered `identified`: what evidence counts cannot be
fixed before the first runs happen, so its own `plan` step writes the
criteria, starting from those three. `after` P2-N281, and
`start: approve`: it cannot begin until the owner has edited the
prompts, which is a setting only they hold (D204). The owner's approval
of its start is the signal that the edit is done. No file need change: a
plan whose work is a record closes with the record in its pull request.

Both children take this node's repository, majodali/project-orchestrator,
and its fence, `p2-n265-pages-and-brief`. Neither carries an acceptance
check: the work is prose on pages, and P2-N282's criteria are the
oracle.

## What this plan does not cover

Which roles exist, and whether any two merge: the owner settled that on
2026-12-08 ("we should keep all the roles we need"), and this node
merges none. The models the scheduled tasks run on. The scheduled tasks'
own settings, tokens and secrets. Why a fired session sometimes claims
nothing (P2-N113, P2-N252).

## References

This node's [specification](../specs/p2-n265-scheduled-task-prompts.md),
for the four rules as text, which page carries which, the triager
page's shape, the brief's two sentences, how-we-work's line budget and
the accounting file. docs/process/how-we-work.md, The three ways a task
is taken and The roles. `.claude/agents/planner.md`, `implementer.md`, `reviewer.md`.
docs/specs/p2-n113-fired-session-node.md, The stored prompts, for the
last text carried to the owner and for `firedFor`.
docs/specs/p5-n033-watches-and-triager.md, The stored prompt, for the
triager's run. docs/plans/p2-n046-service-fired-sessions.md, for the
fire and D121 (no saved prompt acts on the fire's text).
docs/plans/p2-n254-rework-pull-request.md, for the branch rule.
D121 (no saved prompt acts on the fire's text), D204, D238 (a stored
prompt is the owner's), D335, D441, D450, D617, D639, RU-016, RU-019,
P2-N113, P2-N252, P2-N256, and this node's children P2-N281 and
P2-N282.

## Terms introduced

No terms introduced.
