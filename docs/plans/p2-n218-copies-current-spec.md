# Specification: the plan always checked by the version that wrote it (P2-N218)

Status: broken-down (T856, 2026-12-05); specified by T839 and closed
by T851 the same day. Specification of node P2-N218,
child of [Orchestration service](orchestration-service.md). Reader: the
planner that breaks this node down, the implementer of each child, and
the reviewer at each child's gate. The plan, with the fault's history
and the pricing of criterion 2's three means, is
[the plan document](p2-n218-copies-current.md); this document carries
the criteria from the specify gate onward and supersedes the plan's
list where the two differ. Written from this repository at `cd218d0`
and the deployed service at the commit it reports it runs, `1f124a2`.

**Outcome** (unchanged). No session, check or address works from a copy
older than its source: an installed service package behind the pin, a
pin behind the deployed service, or a retired service address each
correct themselves or stop and name both.

## What this gate settles

1. **The means of criterion 2 is B1** (D530, 2026-12-05): "/health
   carries the build commit, Checks installs that commit and checks
   with it, falling back to the pin and saying so." Criterion 4 below
   states it as the implementer will build it. Child B was entered
   `identified` only because its criteria waited on this answer, so it
   is entered `specified` here.
2. **The stale install fails the check; it does not only warn.** The
   plan called it a spurious warning. Observed below: it is two
   violations and a non-zero exit.
3. **The three faults are four.** Pin drift recurred during this task
   and `main` is red for it now, the second time. D546 (open on
   P2-N197) asks whether to bump the pin by hand again; this node is
   what removes the need to.
4. **No child carries a fence, and why.** Below, under Fences.

## Observed in this task, 2026-12-05, 09:27–09:34Z

Each line is a reading taken in this session, not an assumption.

- **Pin drift is live.** `service_identity` answers commit
  `1f124a29e2143cd9fe362e98bf576ba5a2bb211d`. `package.json` and
  `package-lock.json` pin
  `eae58e6b06b321eb4c38d3a08ec346abe2c16be1`.
- **`main` is red for it.** `Checks` run 47504423528, on `main` at
  `526992a`, failed at 09:29:28Z at the step `State check`, with
  `VIOLATION invariant 9 docs/plan.md differs from the rendering of
  orchestration/state.json` and the same for `docs/backlog.md`. Six
  later pushes were still running at that minute, and every pull
  request in this repository fails the same step until the pin moves.
- **A failed `State check` hides the rest.** In that run, `Lint and
  format`, `Service-owned files untouched` and both `Cost hook drift`
  steps were skipped: the job stops at the first failing step. Pin
  drift therefore costs more than a red mark — it suspends the checks
  that follow it.
- **`main` is not branch-protected**, so a red `Checks` does not block
  the service's own merges. What pin drift destroys is the signal, not
  the gate.
- **`GET /health` still carries no commit.** It answers `status`,
  `service`, `version` and `githubRateLimit`, unauthenticated. B1's one
  service change is unbuilt.
- **This session is itself behind its pin.** `node_modules/.package-lock.json`
  records `eed3469633d88b4d943fc5fcfe7ce0ddedb2845f` installed against
  the pin above, and the session start hook installed nothing
  (`needsInstall` in `plugin/scripts/lib/cloud-install.ts` is true only
  when the package is *missing*).
- **What that stale install does to the check.** Running the installed
  CLI over a clean `origin/main` worktree gives `2 violation(s), 2
  warning(s)`: the two invariant 9 violations above, which CI's own
  fresh install also reports, **and** `WARNING invariant 1
  orchestration/state.json is not in the canonical format; rewrite it
  with plan-state render --write`. So a session with a stale install
  cannot tell its own error from its install's age, and the remedy that
  warning names, `npm run render`, is what stripped `fence` from a
  working tree (D515, T779).
- **Both commits are readable with no network**, under the same key in
  the two lock files (`packages["node_modules/project-orchestrator-service"].resolved`).

## Observed again at the break down step, 2026-12-05, 20:14Z

The break down session (T856) was itself behind the pin, the fourth
instance of the fault and the second session to carry it. Readings
taken in that session, on a worktree of `origin/main` with the
documents of this pull request the only change:

- `package-lock.json` pinned `1f124a2`;
  `node_modules/.package-lock.json` recorded `eed3469` installed; the
  session start hook installed nothing.
- `npm run check` against that stale install: `2 violation(s), 2
  warning(s)` — `VIOLATION invariant 9` on `docs/plan.md` and on
  `docs/backlog.md`, `WARNING invariant 1` (not in the canonical
  format), and `WARNING invariant 5` on P3-N008.
- `npm ci` then installed `1f124a2`, and `npm run check` against it:
  `0 violation(s), 1 warning(s)` — only the P3-N008 warning, which is
  older than this node and unrelated to it.

So the two invariant 9 violations and the canonical-format warning were
the install's age, not the plan's state, on a tree whose plan was
clean. This is the measurement criterion 10 asks child A's implementer
to record from the hook's side, taken here from the session's side; it
is not criterion 10 met.

## Criteria

The numbers continue the plan document's: 1–14 are its, **4** and **10**
amended here, **15–17** new. The letter is the child that carries each.
A reviewer can check every one.

1. **(A)** A session whose installed service package differs from the
   pin does not run a script against it: in a cloud session the session
   start hook reinstalls, and where it does not install it says so on
   screen, naming the installed commit and the pinned commit (RU-013).
2. **(A)** The comparison uses the exact commits recorded in
   `package-lock.json` and `node_modules/.package-lock.json` and makes
   no network call; a missing or unreadable record is reported, not
   assumed to match.
3. **(A)** No per-script guard is added to `npm run check`, `npm run
   render` or any other script for the case the hook covers.
4. **(B)** On `main` and on pull requests, the `State check` step runs
   `plan-state check` with the service commit `/health` reports: the
   workflow reads the host from `.mcp.json`'s
   `mcpServers.project-orchestrator.url`, fetches `/health`
   unauthenticated, takes `commit`, installs that commit of the service
   package outside the checked tree, and runs that copy's CLI over the
   workspace. The step does not fail because the reported commit
   differs from the pin.
5. **(B)** When `/health` cannot be reached, answers no `commit`, or
   that commit will not install, the step names in the log the commit
   it fell back to (the pin) and why in one line, and still runs the
   check: it never skips the check it exists to perform (RU-013).
6. **(B)** `Checks` reports, without failing, when the pin is not the
   head of the service repository's `main`, read from the anonymous
   depth-1 clone the workflow already makes, naming both commits.
7. **(C)** A call to a retired service address is refused with a
   message that names the current address, says the called address is
   retired, and says to stop and tell the person.
8. **(C)** `.claude/agents/planner.md`, `implementer.md` and
   `reviewer.md`, and `docs/process/how-we-work.md`, say what a session
   does on that refusal: stop, report the new address, do not retry.
9. **(C)** The session start hook says, on screen and in the brief,
   when its update of `main` changed `.mcp.json`, and says the person
   should restart the session.
10. **(A)** Shown with its run, not asserted: a session started with an
    installed package behind the pin runs `npm run check` and gets the
    result a fresh `npm ci` gives — no `invariant 1` canonical-format
    warning, and no invariant 9 difference that comes from the
    renderer's age. The run, the installed commit and the pinned commit
    are recorded on the node, whichever way it falls (RU-019).
11. **(B)** Shown with its run, not asserted: a service merge that
    changes a renderer, made after child B lands, leaves `Checks` on
    `main` passing with no pin moved by hand. The run, its commit and
    the result are recorded on the node, whichever way it falls
    (RU-019).
12. **(D)** `docs/process/how-we-work.md` says in three sentences what
    keeps the three copies current.
13. **(A, B, C, D)** No assertion in an existing test is removed or
    weakened. An expectation a new behaviour forces may be updated,
    each one named in the pull request that updates it.
14. **(A, B, C, D)** Tests, typecheck, lint, format and `npm run check`
    pass in each repository touched, and `node
    plugin/scripts/sync_agents.ts --check` passes where a role page
    changed.
15. **(B, in majodali/project-orchestrator-service)** `GET /health`
    answers `commit`, the build commit, the same value
    `service_identity` answers; it stays unauthenticated, carries no
    plan state, and its existing fields keep their names and meanings.
16. **(B)** The session start hook says on screen, when the pin and the
    deployed commit differ, both commits and that an invariant 9
    difference in `docs/plan.md` or `docs/backlog.md` is then pin drift
    rather than the session's own doing, and that `npm run render` must
    not be run to clear it. When the deployed commit cannot be read
    within the hook's own timeout, it says in one line that the
    comparison was not made, and the session start is not failed by it.
17. **(B)** B1 leaves the checked workspace alone: `package.json` and
    `package-lock.json` hold the pin they held, the install of the
    reported commit lands outside the workspace, and the `Tests`, `Type
    check`, `Lint and format`, `Service-owned files untouched` and both
    `Cost hook drift` steps are still in the job and still run.

## The children, as the break down step entered them

Four, as the plan priced them. Each is `specified`: no child needs a
further planning step. A, B and C are independent; D waits for all
three. Both repositories are in this project's standing scope (RU-016),
so no child is the owner's to start (D204).

T856 entered them on 2026-12-05. The letters in the criteria list above
are these nodes:

| Letter | Node | Title as entered | Repository | Criteria |
|---|---|---|---|---|
| A | P2-N228 | The installed package checked against the pin | `majodali/project-orchestrator` | 1, 2, 3, 10, 13, 14 |
| B | P2-N229 | The check run by the deployed service's own version | `majodali/project-orchestrator` | 4, 5, 6, 11, 13, 14, 15, 16, 17 |
| C | P2-N230 | A retired address that says where to go | `majodali/project-orchestrator-service` | 7, 8, 9, 13, 14 |
| D | P2-N231 | The three copies named on the one page | `majodali/project-orchestrator` | 12, 13, 14 |

Child B's title changed at the break down step, from "the plan checked
by the version that wrote it" below to the one in the table, so that it
reads beside its siblings and not beside its parent, whose title it
otherwise repeated. Each child's note carries its own criteria numbers,
so an implementer reading one node needs this table only to read the
list from the other direction.

**A. The installed package checked against the pin (P2-N228).** Repository
`majodali/project-orchestrator`. Outcome: no session runs a script
against a service package that is not the pinned commit without being
told. Criteria 1, 2, 3, 10, 13, 14. Leads: smallest, one repository,
and the fault that has already cost a working tree.

**B. The plan checked by the version that wrote it (P2-N229, entered
as "The check run by the deployed service's own version").** Repository
`majodali/project-orchestrator`. Outcome: this repository's check runs
the service version that wrote the renderings, pin lag is reported
rather than fatal, and a session is told when its pin is behind.
Criteria 4, 5, 6, 11, 13, 14, 15, 16, 17. Criterion 15 is a companion
pull request in `majodali/project-orchestrator-service`, one node with
two pull requests as P2-N059 did it (T646: "fixed project-orchestrator's
.mcp.json in a companion PR"); it merges and deploys first, and until
it does criterion 5's fallback keeps `Checks` honest, so the ordering
is not a trap.

**C. A retired address that says where to go (P2-N230).** Repository
`majodali/project-orchestrator-service`. Outcome: a session that calls a
retired address learns the current one and what to do, and a session
whose address changed under it is told at its next start. Criteria 7, 8,
9, 13, 14. Criterion 8's change is the companion pull request in
`majodali/project-orchestrator` and merges first, as P2-N059's criterion
1 did.

**D. The three copies named on the one page (P2-N231).** Repository
`majodali/project-orchestrator`. `after`: P2-N228, P2-N229, P2-N230.
Outcome:
`docs/process/how-we-work.md` says what keeps the installed package, the
pin and the address current. Criteria 12, 13, 14.

## Fences

No child carries a fence, and none waits on one. `fenceRequired` is
absent from `orchestration/orchestrator.json`, so a node may be
specified without one, and only P6-N005 has ever carried one. The root
fence `orchestrator-repo` (D429) admits `docs/`, `.claude/`, `plugin/`,
`test/`, `package.json`, `package-lock.json`, `README.md` and
`CLAUDE.md`, excluding the three renderings. It does not admit
`.github/`, which child B must change, and the admission rule bars a
derived fence from adding a path its parent's include set does not
carry. A fence for child B therefore needs a root fence, which is the
owner's to approve. Recorded here rather than asked, so that no child
waits for an answer that changes nothing it builds: the question belongs
to whichever node turns `fenceRequired` on.

## Risks

- **Criterion 11's run is not ours to schedule.** It waits for a
  service deploy that changes a renderer. The node is not held for it:
  the criterion is met by the recorded run whenever it happens (RU-019).
- **B1 makes CI depend on the deployed service being reachable.**
  Criterion 5 is the whole answer: the fallback is the pin, named in the
  log. A check that cannot reach the service is not a check that
  silently passes.
- **Criterion 4 runs renderer code the lockfile does not pin.** That is
  the point of the node — the plan is checked by the version that wrote
  it — and it is bounded: the commit comes from this project's own
  service, over HTTPS, and the schema and invariant checks are
  unchanged. Nothing is removed and no allowlist is widened.
- **A reinstall lengthens session start.** The cloud install already
  runs under the hook's 240s limit in `cloud-install.ts`, itself under
  the hook timeout in `.claude/settings.json`; a reinstall uses the same
  path and limit, and a slow one ends with a message, not a cancelled
  hook. Criterion 16's `/health` read is one short-timeout request on
  the same budget.
