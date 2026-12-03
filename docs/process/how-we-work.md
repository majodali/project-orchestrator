# How we work

Reader: a fresh session in an orchestrator-managed repository, and the owner.
It assumes only this repository's README; it is the one page on the process —
the code enforces the rest.

## The plan and its one writer

A project's plan is one file, `orchestration/state.json`: nodes, tasks and
decisions, written only by the service, one commit per change on `main`. It
also writes the journal (`orchestration/journal.jsonl`, or, once the monthly
bound ships, `orchestration/journal/`), `docs/plan.md`,
`docs/plan-register.md` and `docs/backlog.md` — renderings of the state file,
never hand-edited: a pull request changing one fails the checks. Git is the
only source of truth; the service holds no state of its own.

A node is a piece of work: a title, a one-sentence outcome, a stage, the nodes
it waits for, and the documents that plan it.
[The state model](state-model.md) gives the fields and the invariants.

## The task loop

Work on a node goes through a task, whoever asked for it.

1. **Find.** `task_next` with your role answers the first node offering a
   step; `plan_read` shows one you were pointed at. A fired session takes that
   node first (`firedFor`) while offered; otherwise `next`, naming the fired
   node and `detail` given (P2-N113).
2. **Claim.** `task_open` claims the node for one step first: it answers the
   node, its documents, the decisions on and above it, and the standing
   decisions binding every task. A refusal names why; tell the person and
   stop.
3. **Work.** On a new branch from `main`, named for the task (e.g.
   `t153-p4-n038-one-branch`), never one another pull request used; a rework
   or re-offered step keeps its own. Open a pull request, never merge it;
   commit only while the task is open.
4. **Close.** `task_close` records the status, a summary of at most sixty
   words, the pull request, and the owner's questions as `asks`. A hook
   measures cost; give no token counts.
5. **Stop.** On `stop`, or no answer from `task_next`, return to the person.

The status says what happens next:

- `closed`: every criterion is met; never close `closed` otherwise.
- `needs-judgment` with asks: the owner answers first; once answered, the node
  offers the step again, on the same pull request.
- `blocked`: something outside the session stops the work; the node is held
  for the owner, or gated by the asks when there are any.

A node's stage decides the step on offer:

| Stage | Step | Role | A `closed` close moves it to |
|---|---|---|---|
| `identified` | `plan` | planner | `planned` |
| `planned` | `specify` | planner | `specified` |
| `specified` | `execute`, or `break down` when `nextStep` says so | implementer, planner | `verifying`, or `broken-down` |
| `executing` | `execute`, continued | implementer | `verifying` |
| `verifying` | `verify`, on its check node | reviewer | `done` |
| `verifying`, verification failed | `execute`, the rework | implementer | `verifying`, a new round |

Verification runs on a check node, a hidden child added for the step. Closing
it `closed` merges the node's pull requests and marks it done, verified first
against a preview; closing it `blocked` sends the node back to offer `execute`
again, the rework, with no owner action — always a rework task after close.
[The task loop](task-loop.md#the-check-node) has the detail.

A node offers no step while it is held or parked, waits for a dependency or
for approval, has an open task or an open decision, or stands below a held
node. A task open for over 24 hours is closed `stale`.

Every other write to the plan (`node_update`, `node_add`, `node_remove`,
`decision_open`, `decision_close`) names its open task. The one exception: a
change the owner dictated in conversation, passed as `ownerInstruction`. An
obsolete node is removed, never parked. A linked document moves only as
[the state model](state-model.md#changing-and-moving-a-nodes-documents) says.
Full spec: [the task loop](task-loop.md).

## The roles

Four role agents live in `.claude/agents/`, each a page to follow:

- **Planner**: the `plan`, `specify` and `break down` steps, delivering a
  title, an outcome, a revised plan document with a criteria list of at most
  20 items, and asks with defaults.
- **Implementer**: the `execute` step, doing the work against the node's
  criteria and opening the pull request.
- **Reviewer**: the `verify` step, checking every criterion itself and
  reporting; it never fixes.
- **Orchestrator**: takes no task. The owner starts one session and names the
  role; a script says which to start or message, and a watcher wakes it on a
  new action or due check, returning it to the owner on a failed check, a
  scope change, an owner decision, or a close with asks — the fallback and
  only time-based nudge now the service fires an offered step (P2-N046);
  nothing here replaces `checkAfterMinutes`.

A session may take any role; each agent names its model, but runs on whichever
model started it. The orchestrator's script flags one on another model than
its role's; the cost hook records the one that ran. `plugin/agents/` is
generated: after editing a role, run `node plugin/scripts/sync_agents.ts`;
`--check` flags a stale copy.

## Enlisting a repository

A repository is enlisted when a session there can call the service: the
service serves it (owner deploys one, installs the GitHub App, per its
[runbook](https://github.com/majodali/project-orchestrator-service/blob/main/docs/runbook.md));
`.mcp.json` at its root names the instance — type `http`, endpoint `url`,
header `"Authorization": "Bearer ${MCP_AUTH_TOKEN}"`, `timeout` 30000, token
never committed, pasted or logged; `.claude/settings.json` sets
`enableAllProjectMcpServers` true, registers
`plugin/scripts/task_cost_hook.ts` after `task_close` and
`plugin/scripts/session_start.ts` at session start, carrying its own
`orchestration/state.json`; and `MCP_AUTH_TOKEN` is set where the session
starts — shell export locally, environment variables in a cloud session.

The state file first arrives by one pull request, written by `plan-state
import` from the project's Backlog. To confirm an enlistment, call
`service_identity`. If the service cannot be reached, stop and tell the
person: there is no git-only fallback (D014); do not retry or edit the state
file by hand.

## The three ways a task is taken

A session start hook fetches `origin/main`, fast-forwards a clean checkout,
installs dependencies in a cloud session, and gives the session the plan's
brief. In its first reply it names the task it would take and asks before
claiming it, unless a scheduled task fired it or the orchestrator started it
with a brief — one of the three ways a task is taken, never way A, B or C
(CLAUDE.md, Delegated tasks):

- **Run by the service**, the default: it fires a session for the offered step
  (P2-N046), claimed with `task_next` unasked, the fire being the owner's own
  instruction (the 2026-11-19 test).
- **Worked by the attached assistant**: it opens the task itself and does the
  step, when it already holds the context a fresh session would pay for again,
  or speed matters more than cost.
- **Delegated by the assistant**: it starts a session on a delegation brief,
  when the step wants a role page's discipline and a fresh context the service
  will not offer — a `break down`, until the planner's scheduled prompt takes
  one too (D238, P2-N071).

The same in all three: a node with a title, outcome and criteria
(state-model.md); a task before any write (above); a branch and pull request
the service merges, never the session; check-node verification; and a cost
record (task-loop.md). The attached assistant may not, unasked: merge a task's
pull request (the service does); remove a node except an obsolete one under an
open task; start a node D204 reserves to the owner; answer its own ask; edit
files the service owns; or pass anything but the owner's own words as
`ownerInstruction`.

## The checks

- `npm run check` runs `plan-state check` over the state file — schema,
  invariants, renderings — the one validity rule; the service runs the same
  check before every write.
- `npm test`, `npm run lint` and `npm run format` cover the scripts; CI runs
  all four on every pull request and on `main`, failing one that changes a
  file the service owns.
- The TypeScript scripts need Node 22.18.0 or later (23.6.0 on 23.x), checked
  by the tools run by hand, not the two hooks, which never fail a session.

## The owner's decisions

A question for the owner is an open decision on a node, with options and a
default; the node offers no step until answered.

- **Decisions.** An attached assistant session recommends, widens the options
  when none fit, takes the owner's answer and closes it with their words via
  `decision_close`; it may not answer its own ask — the view keeps this as
  fallback (D227): P5-N003's node panel.
- **Starts, holds and reviews.** Approving a start (D204), lifting a hold and
  accepting a review are each one action in the view; a standing decision is a
  precedent every task receives at `task_open`.

A report to the owner has four parts, in order: asks, what was settled, what
changed with a pointer to each place, and the terms introduced; an empty part
is stated, never dropped.

## Watches and the triager

A **watch** wakes the session that set it when a stated condition on a node
comes true — a stage, a task, a decision, a pull request, or quiet.
`watch_set` registers it against the caller's **mailbox**, a draft pull
request the session subscribes to; the service wakes it with a comment
carrying only the watch's identifier, read as a signal via `watch_list`, never
the comment's text. The hourly **triager** closes a decision only when its
kind is on `mayClose`; otherwise it leaves a reason or sets a watch for the
assistant, and notifies the owner once a batch.
[The task loop](task-loop.md#watches-the-mailbox-and-the-triager) has the
detail.

## A failed check after a merge

A post-merge check failing after the service's own merge leaves the node
`done`: nothing reopens it, no hold is set. One decision opens on it, naming
the repository, commit and failing check, marked on the landing page and the
node's own page. The owner reruns it, adds a node for the fix, or accepts the
commit isn't live — rerunning by default (P2-N080).

## Documents

- A node's criteria are a list of at most 20 items in its plan document; no
  node needs one for its own sake, and a new hand-written document is at most
  300 lines, moving with the work.
- A document that no longer describes what we do moves to `docs/archive/`,
  opening with a status line that says why and what replaced it. Archived
  files are records: nothing loads them.
- All sessions bill to the owner's Claude subscription, never to API credits.

