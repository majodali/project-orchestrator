# How we work

Reader: a fresh session in a managed repository, and the owner, assuming
only this repository's README. The code enforces the process; this is
the one page on it.

## The plan and its one writer

A project's plan is one file, `orchestration/state.json`: nodes, tasks
and decisions, written only by the service, one commit per change on
`main`. It also writes the journal (`orchestration/journal.jsonl`, or,
once the monthly bound ships, `orchestration/journal/`), `docs/plan.md`,
`docs/plan-register.md` and `docs/backlog.md` — renderings of the state
file, never hand-edited: a pull request changing one fails the checks.
Git is the only source of truth.

A node is a piece of work: a title, a one-sentence outcome, a stage, the
nodes it waits for, the documents that plan it, a fence, a merge
rule, an acceptance check, and its custom tools at three points in its
life. A fence has a name in the project's registry and may serve
several nodes; a merge rule of `on-green` (most nodes) lets a passing
verification finish the node itself. An acceptance check, where a node
carries one, is paths plus a command, provably disjoint from the
fence, that a `closed` verify close must run and record ([the state
model](state-model.md), Field rules and The disjointness rule). Under
`owner-approves` the `verify` close finishes the node the same way
when its pull requests are already merged and no parked decision is
open, and otherwise leaves it for the owner's accept, a noticed hand
merge or the owner's instruction instead ([the merge
rule](merging.md)). A node's tools are workflows in its own repository
that the service starts before an execute close, at verification and
after the merge, reading each one's pass or fail, with a project
default filling any point the node leaves unnamed and no tool ever
refusing or undoing a merge ([the task loop](task-loop.md#the-tool-points)).
[The state model](state-model.md) gives the fields and the
invariants.

## The task loop

Work on a node goes through a task, whoever asked for it.

1. **Find.** `task_next` with your role answers the first node offering
   a step; `plan_read` shows one you were pointed at. A fired session
   takes that node first (`firedFor`) while offered; otherwise `next`,
   naming the fired node and `detail` given (P2-N113).
2. **Claim.** `task_open` claims the node for one step first: it answers
   the node, its documents, the decisions on it, above it and standing,
   binding every task. A refusal names why; tell the person and stop.
3. **Work.** On a new branch from `main`, named for the task (e.g.
   `t153-p4-n038-one-branch`), never one another pull request used; a
   rework or re-offered step keeps its own. Open a pull request, never
   merge it; commit only while the task is open. A long step reports
   with `task_progress` — a note of what is happening and, when it
   will outrun its window, an ETA — which moves the task's deadline.
4. **Close.** `task_close` records the status, a summary of at most
   sixty words, the pull request, and the owner's questions as `asks`. A
   hook measures cost; give no token counts.
5. **Stop.** On `stop`, or no answer from `task_next`, return to the person.

The status says what happens next:

- `closed`: every criterion is met; never close `closed` otherwise.
- `needs-judgment` with asks: the owner answers first; once answered,
  the node offers the step again, on the same pull request. An
  `execute` step is the exception (D617): it is offered again as a
  rework, on a pull request of its own.
- `blocked`: something outside the session stops the work; the node is
  held for the owner, or gated by the asks when there are any.

A node's stage decides the step on offer:

| Stage | Step | Role | A `closed` close moves it to |
|---|---|---|---|
| `identified` | `plan` | planner | `planned` |
| `planned` | `specify` | planner | `specified` |
| `specified` | `execute`, or `break down` when `nextStep` says so | implementer, planner | `verifying`, or `broken-down` |
| `executing` | `execute`, continued | implementer | `verifying` |
| `verifying` | `verify`, on its check node | reviewer | `done` |
| `verifying`, verification failed | `execute`, the rework | implementer | `verifying`, a new round |

Verification runs on a check node, a hidden child added for the step.
Closing it `closed` merges the node's pull requests and marks it done;
closing it `blocked` sends the node back to offer `execute` again, the
rework. [The task loop](task-loop.md#the-check-node) has the detail.

A node offers no step while it is held or parked, waits for a dependency
or for approval, has an open task or an open decision, or stands below a
held node. An open task carries a **deadline** — last activity plus the
node's estimate times the factor, or a reported ETA plus its grace,
whichever is later, capped at 24 hours from the task's open — and the
service closes a task past it `stale`, its step offered again ([the
task loop](task-loop.md#the-deadline)).

A review's claim can be a **blind review claim**: a `review` setting
gives it the diff and the node's documents and withholds the pull
request's description and the worker's close summaries ([the task
loop](task-loop.md#the-blind-review-claim)). The same setting makes
`plan_read` and `open_decisions` blind reads for a session naming
itself as the node's verifying reviewer, withholding the same
worker-raised account there too ([the task
loop](task-loop.md#the-blind-review-claim)). `task_open` of `verify`
refuses the session that closed the check node's previous round
([the task loop](task-loop.md#the-verify-refusal)). A parent with
work children gets a **higher review**, verified against its
specification's `questions` rather than criteria ([the task
loop](task-loop.md#the-higher-review)). Every round is kept as a
**review report**, a file under `orchestration/reviews/` ([the task
loop](task-loop.md#the-review-report)).

A decision can be `parked` instead, stopping no step and blocking
only its node's merge until closed; a node's `budget` stops the
service's fire, not its open tasks, and opens one decision when
reached. [The run](runs.md) has both, and what it measures: the
owner's attention, pull-request and review counts, findings by kind,
and usage by role, each traced to its source.

Every other write to the plan (`node_update`, `node_add`, `node_remove`,
`decision_open`, `decision_close`) names its open task. The one
exception: a change the owner dictated in conversation, passed as
`ownerInstruction`. An obsolete node is removed, never parked. A linked
document moves only as [the state
model](state-model.md#changing-and-moving-a-nodes-documents) says. Full
spec: [the task loop](task-loop.md).

## The roles

Four role agents live in `.claude/agents/`, each a page to follow:

- **Planner**: the `plan`, `specify` and `break down` steps, delivering
  a title, an outcome, a revised plan document with a criteria list of
  at most 20 items, and asks with defaults.
- **Implementer**: the `execute` step, doing the work against the node's
  criteria and opening the pull request.
- **Reviewer**: the `verify` step, checking every criterion itself and
  reporting; it never fixes. One verification holds the preview stack
  at a time, and the stack deploys only when a session calls it, with
  `preview_reserve`.
- **Orchestrator**: takes no task. The owner starts one session and
  names the role; a script says which to start or message, and a
  watcher wakes it on a new action or due check, returning it to the
  owner on a failed check, a scope change, an owner decision, or a
  close with asks — the fallback and only time-based nudge now the
  service fires an offered step itself (P2-N046).

A session may take any role; each agent names its model, but runs on
whichever model started it. The orchestrator's script flags one on
another model than its role's; the cost hook records the one that ran.
`plugin/agents/` is generated: after editing a role, run `node
plugin/scripts/sync_agents.ts`; `--check` flags a stale copy.

## Enlisting a repository

A repository is enlisted when a session there can call the service:
the service serves it (owner deploys one, installs the GitHub App,
per its [runbook](https://github.com/majodali/project-orchestrator-service/blob/main/docs/runbook.md));
`.mcp.json` at its root names its own project path, `/mcp/<owner>/<repo>`
— type `http`, header `"Authorization": "Bearer ${MCP_AUTH_TOKEN}"`,
`timeout` 30000, the token never committed, pasted or logged;
`.claude/settings.json` sets `enableAllProjectMcpServers` true,
registers `plugin/scripts/task_cost_hook.ts` after `task_close` and
`plugin/scripts/session_start.ts` at session start, carrying its own
`orchestration/state.json`; and `MCP_AUTH_TOKEN` is set where the
session starts.

The state file first arrives by one pull request, written by
`plan-state import` from the project's Backlog. To confirm an
enlistment, call `service_identity`. If the service cannot be
reached, stop and tell the person: there is no git-only fallback
(D014); do not retry or edit the state file by hand. A call to a
retired address, such as the bare `/mcp` path (P2-N059), is refused
naming the current one (`/mcp/<owner>/<repo>`) and that the called
one is retired: stop, report that address to the person, and do not
retry the call (P2-N230). When the session start hook's fast-forward
of `main` changes `.mcp.json`, it says so on screen and in the brief
and says the person should restart the session, because a running
session cannot reload its own MCP configuration.

## The three ways a task is taken

A session start hook gives the session the plan's brief. In its first
reply it names the task it would take and asks before claiming it,
unless a scheduled task fired it or the orchestrator started it with a
brief — one of the three ways a task is taken, never way A, B or C
(CLAUDE.md, Delegated tasks):

- **Run by the service**, the default: it fires a session for the
  offered step (P2-N046), claimed with `task_next` unasked, the fire
  being the owner's own instruction.
- **Worked by the attached assistant**: it opens the task itself and
  does the step, when it already holds context a fresh session would pay
  for again, or speed matters more than cost.
- **Delegated by the assistant**: it starts a session on a delegation
  brief, when the step wants a role page's discipline and a fresh
  context the service will not offer — a `break down`, until the
  planner's scheduled prompt takes one too (D238, P2-N071).

The same in all three: a node with a title, outcome and criteria
(state-model.md); a task before any write (above); a branch and pull
request the service merges, never the session; check-node verification;
and a cost record (task-loop.md). The attached assistant may not,
unasked: merge a task's pull request; remove a node except an obsolete
one under an open task; start a node D204 reserves to the owner; answer
its own ask; edit files the service owns; or pass anything but the
owner's own words as `ownerInstruction`.

## The checks

- `npm run check` runs `plan-state check` over the state file — schema,
  invariants, renderings — the one validity rule; the service runs the
  same check before every write.
- `npm test`, `npm run lint` and `npm run format` cover the scripts; CI
  runs all four on every pull request and on `main`, failing one that
  changes a file the service owns (the Node version CLAUDE.md states
  is checked by the tools run by hand, not by either hook).

A cloud session's start hook compares the service package actually
installed against the pin, from the two lockfiles alone with no network
call, reinstalls on a mismatch, and otherwise names both commits on
screen (P2-N228). The Checks workflow checks this repository's plan
with the commit the deployed service's own `/health` reports, installed
outside the checked tree, falls back to the pin naming why when it
cannot, and reports without failing when the pin lags the service's own
`main`; the session start hook reports that same drift on screen, so it
is never mistaken for a plan fault (P2-N229). A call to a retired
service address is refused naming the current one, and the session
start hook says on screen when its own update of `main` changed the
address, so a session is never left calling one that moved (P2-N230).

A service error is logged as one line and listed on the deployed
service's own errors page; a session diagnoses one through a
read-only tool that holds no AWS credential, never by calling AWS
itself (docs/open-risks.md, R27; `.claude/agents/devops.md`).

## The owner's decisions

A question for the owner is an open decision on a node, with options and
a default; the node offers no step until answered.

- **Decisions.** An attached assistant session recommends, widens the
  options when none fit, and closes the owner's answer with
  `decision_close`, never its own ask (D227 fallback; P5-N003's panel).
  A `decision_close` carrying `approvedBy` instead closes a decision by
  citing a closed, standing one, with neither `task` nor
  `ownerInstruction` ([the task loop](task-loop.md#a-sessions-write-needs-a-task)).
- **Starts, holds and reviews.** Approving a start (D204), lifting a
  hold, accepting a review, and accepting an `owner-approves` node's
  pass are each one action in the view; a standing decision is a
  precedent every task receives at `task_open`.

A report to the owner has the four parts CLAUDE.md fixes (Reporting and writing).

## The improvement loop

Friction reaches one list, `improvements` in the state file, three
ways: the owner's one-action notice on a node, a decision, a task or
any page of the view; a session's `faults` at `task_close`, at most
five short entries of a kind; and the service's own symptoms — a bare
fire, an unhandled error answered to a caller, a refused `task_close`,
a task closed `stale`. `improvement_add` writes one entry and
commits, needing no open task and no `ownerInstruction`, as
`highlights_set` does: friction is met by a session holding none. A
session's fault at close moves there too (D607, narrowing D529): a
mitigation of a known risk is also an improvement entry; an
unmitigated open risk is not, and stays in [the risk
register](../open-risks.md). One view page lists every open entry.

The hourly triager groups open entries by `cause`, leaving one it
cannot place ungrouped rather than guessing; a repeat, or one whose
place stopped a task, gets exactly one proposed node, `start: approve`
so an improvement the owner has not seen never consumes the loop by
itself, and a cause that stopped a task makes a review due at once.

`measures_read(project, from, to)` answers the project's fixed value
measures — decision wait, offered-step wait, bare fires, rework and
refusals, cost per node done, hand actions, and lead time — over five
windows, the last 7 days and each of the 4 weeks before, each naming
its unit, direction and source; the view shows each as a trend.

A review is due 7 days after the last one closed, or at once on a
cause that stopped a task: the service adds one review node under the
project's `improve.reviewParent` setting, specified with
`nextStep: execute`, warning and adding none when the setting is
absent. The implementer's existing scheduled task takes it like any
other offered step, so no new schedule is asked of the owner. It reads
the open entries, the measures and the whole tree, proposing at most
five improvements as the asks of its first close, each with its
evidence and the figure it should move with that figure's value then;
the accepted ones are added as nodes under a second task on the same
node. The next review records, for each improvement accepted and done
since, whether that figure moved, whichever way it falls (RU-019) — one
that did not move is a plan change, not a failed node — under the
owner's two-sided rule: an improvement must move the measures or a
flow's adherence and not harm the other.

`flow_set` records an **ideal flow**'s name, ordered steps and bounds
(`maxSteps`, `maxMinutes`, `needsAtHand`, what the actor must have at
hand without searching for it). The service measures **adherence**,
the share of runs inside the bounds, counting only the steps it can
see — its own calls and the view's actions; what it cannot see is
recorded as a **departure**, an improvement entry attached to the flow
and counted against its adherence.

An entry about the orchestrator written in a hosted project's own list
is copied into this project's, naming both; one about a project's own
product stays there, and absent `about` reads as the project's own.
[The state model](state-model.md#improvements) has the fields and the
200-entry warning; [the task loop](task-loop.md#improvement_add-flow_set-and-measures_read)
has the tools.

## Watches and the triager

A **watch** wakes the session that set it when a stated condition on a
node comes true — a stage, a task, a decision, a pull request, or
quiet — with a comment on the caller's **mailbox**, a draft pull
request it subscribes to, carrying only the watch's identifier. The
hourly **triager** closes a decision only when its kind is on
`mayClose`; otherwise it leaves a reason or sets a watch for the
assistant, and notifies the owner once a batch. Its hourly run also
calls `merge_rule_check`, finishing a node held for [the merge
rule](merging.md) once a hand merge is noticed. [The task
loop](task-loop.md#watches-the-mailbox-and-the-triager) has the detail.

## A failed check after a merge

A post-merge check failing after the service's own merge leaves the node
`done`: nothing reopens it, no hold is set. One decision opens on it,
naming the repository, commit and failing check, marked on the landing
page and the node's own page. The owner reruns it, adds a node for the
fix, or accepts the commit isn't live — rerunning by default (P2-N080).

## Documents

- A node's criteria are a field of the node's own record, at most 20
  entries (P5-N126, D582); the plan document carries the node's design
  and its reasoning instead. No node needs a plan document for its own
  sake, and a new hand-written document is at most 300 lines, moving
  with the work.
- A document that no longer describes what we do moves to
  `docs/archive/`, opening with a status line that says why and what
  replaced it. Archived files are records: nothing loads them.
- All sessions bill to the owner's Claude subscription, never to API credits.
