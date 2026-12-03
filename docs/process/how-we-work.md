# How we work

Reader: a fresh session in a repository the orchestrator manages, and the owner. It assumes nothing but this repository's README. It is the one page on the process; the code enforces the rest.

## The plan and its one writer

A project's plan is one file, `orchestration/state.json`: nodes, tasks and decisions. The orchestration service is its only writer, one commit per change on `main`. It also writes the journal (`orchestration/journal.jsonl`, or, once the monthly bound ships, the files under `orchestration/journal/`), `docs/plan.md`, `docs/plan-register.md` and `docs/backlog.md`; the last three are renderings of the state file. Nobody edits these by hand, and a pull request that changes one fails the checks. Git is the only source of truth: the service holds no state of its own.

A node is a piece of work with a title, an outcome of one sentence, a stage, the nodes it waits for, and the documents that plan it. The [state model](state-model.md) gives the fields and the invariants.

## The task loop

Work on a node goes through a task, whoever asked for it.

1. **Find.** `task_next` with your role answers the first node that
   offers a step. `plan_read` shows a node you were pointed at. A
   session the service fired is answered that node first, as
   `firedFor`, while it is on offer; otherwise it takes the answer's
   `next` and names in its report the node it was fired for and the
   `detail` given (P2-N113).
2. **Claim.** `task_open` claims the node for one step before any
   work. It answers the node, its documents, the decisions on it and
   above it, and the standing decisions, which bind every task. If it
   refuses, the reason is the answer: tell the person and stop.
3. **Work.** On a new branch from `main`, named for the task (such
   as `t153-p4-n038-one-branch`), never one another pull request
   used; a rework or a step offered again stays on its own. Open a
   pull request, never merge it, and commit only while your task is open.
4. **Close.** `task_close` records the status, a summary of at most
   sixty words, the pull request, and questions for the owner as
   `asks`. A hook measures the cost; a session gives no token counts.
5. **Stop.** When the answer carries `stop`, or `task_next` answers
   nothing, return to the person.

The status says what happens next:

- `closed`: every criterion is met. Never close `closed` otherwise.
- `needs-judgment` with asks: the owner must answer first. The
  questions gate the node; once answered it offers the same step
  again, and a new task continues on the same pull request.
- `blocked`: something outside the session stops the work. The node
  is held for the owner, or gated by the asks when there are any.

A node's stage decides the step on offer:

| Stage | Step | Role | A `closed` close moves it to |
|---|---|---|---|
| `identified` | `plan` | planner | `planned` |
| `planned` | `specify` | planner | `specified` |
| `specified` | `execute`, or `break down` when `nextStep` says so | implementer, planner | `verifying`, or `broken-down` |
| `executing` | `execute`, continued | implementer | `verifying` |
| `verifying` | `verify`, on its check node | reviewer | `done` |
| `verifying`, verification failed | `execute`, the rework | implementer | `verifying`, a new round |

Verification runs on a check node, a hidden child added for the step. Closing it `closed` merges the node's pull requests and marks it done (a criterion needing a running deployment is verified against a preview first, so no merge waits on the owner); a planning step's pull request merges at its own close instead. Closing it `blocked` names each unmet criterion and sends the node back to offer `execute` again, the rework, with no owner action; a fix after a close is always a rework task. [The task loop](task-loop.md#the-check-node) has the detail.

A node offers no step while it is held or parked, waits for a dependency
or for approval, has an open task or an open decision, or stands below a
held node. A task open for over 24 hours is closed `stale`.

Every other write to the plan (`node_update`, `node_add`,
`node_remove`, `decision_open`, `decision_close`) names the open task
it is part of. The one exception is a change the owner dictated in the
conversation, passed in their words as `ownerInstruction`. An obsolete
node is removed, never parked. A linked document moves only as
[the state model](state-model.md#changing-and-moving-a-nodes-documents) says.
The full specification is [the task loop](task-loop.md).

## The roles

Four role agents live in `.claude/agents/`, each a page to follow:

- **Planner**: the `plan`, `specify` and `break down` steps. Delivers
  a title, an outcome, a revised plan document with a criteria list of
  at most 20 items, and asks with defaults.
- **Implementer**: the `execute` step. Does the work against the
  node's criteria and opens the pull request.
- **Reviewer**: the `verify` step. Checks every criterion itself and
  reports; it never fixes.
- **Orchestrator**: takes no task. The owner starts one session and
  names the role; a script tells it which sessions to start or
  message, and a watcher wakes it on a new action or a due check. It
  returns to the owner on a failed check, a scope change, an owner
  decision, or a close with asks. It is the owner's fallback and the
  only time-based nudge now the service fires an offered step itself
  (P2-N046); nothing here replaces `checkAfterMinutes`.

A session may take any role. Each agent names its model, but a session
runs on the model it was started on: whoever starts it chooses the
role's model. The orchestrator's script reports a session on another
model than its role's; the cost hook records the one that ran.
`plugin/agents/` is a generated copy: after editing a role, run
`node plugin/scripts/sync_agents.ts`; `--check` tells a stale copy.

## Enlisting a repository

A repository is enlisted when a session started in it can call the
service. Four things make that true: an instance of the service
serves it (the owner deploys one and installs the GitHub App, per the
service's [runbook](https://github.com/majodali/project-orchestrator-service/blob/main/docs/runbook.md));
`.mcp.json` at its root names the instance (type `http`, the
endpoint's `url`, the header `"Authorization": "Bearer ${MCP_AUTH_TOKEN}"`
and a `timeout` of 30000, the token's value never committed, pasted or
logged); `.claude/settings.json` sets `enableAllProjectMcpServers` to
true and registers `plugin/scripts/task_cost_hook.ts` after
`task_close` and `plugin/scripts/session_start.ts` at session start
where it carries its own `orchestration/state.json`; and
`MCP_AUTH_TOKEN` is set where the session starts, a shell export
locally or the environment's variables in a cloud session.

The state file first arrives by one pull request, written by
`plan-state import` from the project's Backlog. To confirm an
enlistment, call `service_identity`. If the service cannot be
reached, stop and tell the person: there is no git-only fallback
(D014), so do not retry and do not edit the state file by hand.

## The three ways a task is taken

A session start hook fetches `origin/main`, fast-forwards a clean
checkout, installs dependencies in a cloud session, and gives the
session the plan's brief. In its first reply the session names the
task it would take and asks before claiming it, unless a scheduled
task fired it or the orchestrator started it with a brief — one of
the three ways a task is taken, never called way A, B or C
(CLAUDE.md, Delegated tasks):

- **Run by the service**, the default: it fires a session for the
  offered step (P2-N046), claimed with `task_next` unasked, the fire
  being the owner's own instruction (the 2026-11-19 test).
- **Worked by the attached assistant**: it opens the task itself and
  does the step, when it already holds the context a fresh session
  would pay for again, or speed matters more than cost.
- **Delegated by the assistant**: it starts a session on a
  delegation brief, when the step wants a role page's discipline and
  a fresh context the service will not offer — a `break down`, until
  the planner's scheduled prompt takes one too (D238, P2-N071).

The same in all three: a node with a title, an outcome and criteria
(state-model.md); a task before any write (The task loop, above); a branch
and a pull request the service merges, never the session, a verification
on the check node, and a cost record on the task (task-loop.md). What the
attached assistant may not do on its own judgement: merge a pull request a
task carries, which the service merges; remove a node except an obsolete
one under an open task; start a node D204 reserves to the owner; answer
its own ask; edit the files the service owns; or pass anything but
the owner's own words, given in that conversation, as `ownerInstruction`.

## The checks

- `npm run check` runs `plan-state check` over the state file (the
  schema, the invariants, the renderings), the one validity rule; the
  service runs the same check before every write.
- `npm test`, `npm run lint` and `npm run format` cover the scripts;
  CI runs all four on every pull request and on `main`, and fails a
  pull request that changes a file the service owns.
- The TypeScript scripts need Node 22.18.0 or later (23.6.0 on the
  23.x line), checked by the tools run by hand, not by the two hooks,
  which never fail a session.

## The owner's decisions

A question for the owner is an open decision on a node, with options
and a default; the node offers no step until it is answered.

- **Decisions.** Answered in an attached assistant session: it
  recommends, widens the options when none fit, takes the answer and
  closes it with the owner's words, by `decision_close`; it may not
  answer its own ask. The view keeps this as the fallback (D227):
  P5-N003's node panel.
- **Starts, holds and reviews.** Approving a start (D204), lifting a
  hold and accepting a review are each one action in the view, and a
  standing decision is a precedent every task receives at `task_open`.

A report to the owner has four parts, in order: the asks, what was
settled, what changed with a pointer to each place, and the terms
introduced. An empty part is stated, never dropped.

## Watches and the triager

A **watch** wakes the session that set it when a stated condition on
a node comes true — a stage, a task, a decision, a pull request, or
quiet. `watch_set` registers it against the caller's **mailbox**, a
draft pull request that session subscribes to; the service wakes it
with a comment carrying only the watch's identifier, which the
session treats as a signal and reads from `watch_list`, never the
comment's text. The hourly **triager** closes a decision only when its
kind is on `mayClose`, otherwise leaves it with a reason or sets a
watch for the assistant, and notifies the owner once a batch. [The
task loop](task-loop.md#watches-the-mailbox-and-the-triager) has the
detail.

## A failed check after a merge

A post-merge check failing after the service's own merge leaves the
node `done`: nothing reopens it and no hold is set. One decision opens
on it, naming the repository, the commit and the failing check. The
view marks it, on the landing page and the node's own page. The owner
reruns the failed run, adds a node for the fix, or accepts the commit
is not live — rerunning by default (P2-N080).

## Documents

- A node's criteria are a list of at most 20 items in its plan
  document; no node needs one for its own sake, and a new
  hand-written document is at most 300 lines, moving with the work.
- A document that no longer describes what we do moves to
  `docs/archive/`, opening with a status line that says why and what
  replaced it. Archived files are records: nothing loads them.
- All sessions bill to the owner's Claude subscription, never to API credits.
