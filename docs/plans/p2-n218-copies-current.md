# The plan always checked by the version that wrote it (P2-N218)

Status: broken-down (T856, 2026-12-05); specified by T839 and T851
and planned by T825 the same day. The four children A to D below were
entered as P2-N228, P2-N229, P2-N230 and P2-N231; the specification's
table maps the letters to them.
The criteria that bind the work are in
[the specification](p2-n218-copies-current-spec.md), which amends
criteria 4 and 10 below, adds three, and enters child B `specified`
now that D530 has answered the means. This document keeps the fault's
history and the pricing of the three means. Child of
[Orchestration service](orchestration-service.md), added at the owner's
instruction on 2026-12-05 (D515, answered beyond its options: "1 to 5
all as recommended; rule and term ratified"). Reader: the session that
specifies, breaks down or executes this node, and the owner at its
gate. Written from this repository at `60c95f0` and the service at the
commit it reports it runs, `eae58e6`.

**Outcome.** No session, check or address works from a copy older than
its source: an installed service package behind the pin, a pin behind
the deployed service, or a retired service address each correct
themselves or stop and name both.

## The fault, in one sentence

Three incidents in two days are one fault: a copy that lags its source
and says nothing. The copies are the installed service package, this
repository's pin of it, and the service address a running session
holds.

## What is true today, observed and not assumed

Every reading below was taken in this task's session on 2026-12-05.

- **A stale install passes.** `plugin/scripts/lib/cloud-install.ts`'s
  `needsInstall` is true only when
  `node_modules/project-orchestrator-service/dist/model/check.js` is
  **missing**. A package that is present but older than the pin is
  "not-needed", so `plugin/scripts/session_start.ts` installs nothing.
- **This session is in that state.** `package-lock.json` pins
  `eae58e6b06b321eb4c38d3a08ec346abe2c16be1`;
  `node_modules/.package-lock.json` records
  `eed3469633d88b4d943fc5fcfe7ce0ddedb2845f` as installed. The session
  start hook reported no install. `npm run check` printed `WARNING
  invariant 1 orchestration/state.json is not in the canonical format;
  rewrite it with plan-state render --write` — the spurious warning of
  D515 and T779, and the warning whose remedy, `npm run render`, is
  what silently stripped `fence` from a working tree there.
- **The installed commit is readable with no network.** Both the pin
  and the installed commit are exact shas, in `package-lock.json` and
  in `node_modules/.package-lock.json`, under the same key
  (`packages["node_modules/project-orchestrator-service"].resolved`).
  So the comparison costs two file reads.
- **The deployed commit is readable, but only with the token.**
  `service_identity` answers `commit`
  `eae58e6b06b321eb4c38d3a08ec346abe2c16be1`. `GET /health` on the
  same host answers 200 unauthenticated with `status`, `service`,
  `version` and `githubRateLimit`, and **no commit**.
- **The check has no way to skip the renderings.** `plan-state`'s CLI
  (`dist/model/cli.js`) takes `--repo`, `--project`, `--overrides`,
  `--accepted` and `--write`, and nothing that narrows `check` to the
  schema and the invariants.
- **A pull request cannot touch the renderings anyway.** The Checks
  workflow's "Service-owned files untouched" step runs
  `plugin/scripts/check_service_owned_files.ts` over a pull request's
  own diff, and the service's allowlist covers
  `orchestration/state.json`, the journal, `docs/plan.md`,
  `docs/plan-register.md` and `docs/backlog.md`.
- **Checks already clones the service, anonymously.** Two steps clone
  `majodali/project-orchestrator-service` at depth 1 for the cost-hook
  drift check. Its `main` head is therefore free to read in CI.
- **The retired address refuses without redirecting.** P2-N059 removed
  the `/mcp` route with no project segment, on purpose: a repository
  left on the bare path read and wrote the first project's plan. The
  refusal names that a project path is required; it does not name the
  address the caller should now use, and no role page tells a session
  what to do with such a refusal. T717's session, started before
  `majodali/project-orchestrator#186` merged, finished its work and
  could not close its task.

## The shape: four children, in two repositories

This is **not** one node. The three parts have different repositories,
different risk and no dependency between them, and the service offers
and fires a node's work in the node's own repository. Child D exists
so that the one page describing all three copies is written after all
three are built, not before.

| Child | What it fixes | Repository |
|---|---|---|
| A | The installed package behind the pin | majodali/project-orchestrator |
| B | The check run by an older version than the writer | majodali/project-orchestrator, and one small change in majodali/project-orchestrator-service |
| C | The retired address that does not redirect | majodali/project-orchestrator-service, and one line in majodali/project-orchestrator |
| D | The three copies named on the one page | majodali/project-orchestrator |

A leads: it is the smallest, it runs end to end in one repository, and
it is the fault that has already cost a working tree. A, B and C are
independent of each other; D waits for all three. Both repositories
are in this project's standing scope (RU-016), so no child is the
owner's to start (D204).

## Child B: the means, and what each costs

Criterion 2 names three means. All three were priced against what the
check is actually for. The renderings comparison in this repository's
CI can only ever fail on the service's own writes, because a pull
request may not change those files at all (observed above), and the
service runs the same check before every write.

- **B1 — the check installs the commit the service reports it runs.**
  `GET /health` gains `commit`, as `service_identity` already answers
  it; the Checks workflow reads it from the host named in `.mcp.json`,
  installs that commit, and runs `npm run check` against it. Cost: one
  small service change; a public build commit, which is public already
  because the repository is public; one extra git install per CI run;
  and CI running renderer code that the lockfile does not pin, with a
  fallback to the pin, named in the log, when `/health` cannot be
  reached. Removes no check and widens no allowlist. **Recommended.**
- **B2 — the service's deploy moves the pin by a pull request of its
  own.** The deploy workflow opens a pull request here bumping
  `package.json` and `package-lock.json` to the deployed commit. Cost:
  a write credential for this repository in the service's workflow; a
  pull request per deploy, several a day; and `main` stays red between
  the deploy and that merge, so the fault is shortened, not ended.
  `package.json` is not a service-owned path, so a deploy workflow
  writing it is not the service writing outside its allowlist — the
  service's own process doing it would be.
- **B3 — the rendering comparison left to the service.** Cost: it
  narrows a check, so it is the owner's decision; and it needs a
  service change too, a flag `plan-state check` does not have. What it
  would lose is small but real: a commit pushed straight to `main` that
  edits a rendering would no longer fail, because the service-owned
  files guard runs only on pull requests.

B1 is recommended because it is the node's title: the plan is checked
by the version that wrote it, whichever way the pin and the deploy
sit. It leaves the pin as the version a person's own scripts use, which
is what child A keeps honest, and it reports pin lag without failing on
it. The ask at this node's close puts the choice to the owner, because
the owner reserved the means (criterion 2), with B1 as the default.

## Child C: why a redirect and not a grace period

Criterion 3 allows either. The plan picks the redirect.

A retired address that keeps answering for a stated time is exactly
what P2-N059 removed. The bare `/mcp` path served the first project in
the list, so a session holding it wrote the wrong project's plan; a
grace period reinstates that risk for its whole length, and the
sessions it would help are the ones most likely to be pointed at the
wrong project. A refusal that names the current address costs one
message, loses nothing, and is read by the one reader who needs it.

The redirect has two halves, because a running session cannot reload
its own MCP configuration:

1. **At the call.** The refusal names the address the caller should use
   (`/mcp/<owner>/<repo>`, the scheme D225 fixed for the whole
   service), says the address called is retired, and says to stop and
   tell the person. The role pages and `docs/process/how-we-work.md`
   say what a session does with it: stop, report the new address, do
   not retry, and do not edit the plan by hand (D014). The task is left
   open and `task_next` closes it as stale within 24 hours, so the work
   is re-offered rather than lost.
2. **At session start.** When the hook's fast-forward of `main` changes
   `.mcp.json`, the session already loaded the old address, so the hook
   says on screen and in the brief that the address changed and the
   person should restart the session. This is the half that would have
   caught T717 before its work was done.

## Criteria

Superseded by [the specification](p2-n218-copies-current-spec.md)
where the two differ: criterion 4's means is settled (B1, D530),
criterion 10 is amended because a stale install fails the check rather
than only warning, and criteria 15 to 17 are added there. A reviewer
can check each of these.

1. A session whose installed service package differs from the pin does
   not run a script against it: in a cloud session the session start
   hook reinstalls, and where it does not install it says so on screen,
   naming the installed commit and the pinned commit (RU-013).
2. The comparison uses the exact commits recorded in
   `package-lock.json` and `node_modules/.package-lock.json` and makes
   no network call; a missing or unreadable record is reported, not
   assumed to match.
3. No per-script guard is added to `npm run check`, `npm run render` or
   any other script for the case the hook covers.
4. The Checks workflow on `main` and on pull requests does not fail
   because the deployed service is newer than the pin, by the means the
   owner's answer to the ask below picks; the default is B1 above.
5. When the means needs the deployed commit and it cannot be read, the
   check says which commit it fell back to and why, and still runs
   (RU-013: it never degrades quietly).
6. Checks reports, without failing, when the pin is not the head of the
   service repository's `main`, read from the anonymous clone the
   workflow already makes, naming both commits.
7. A call to a retired service address is refused with a message that
   names the current address, says the called address is retired, and
   says to stop and tell the person.
8. `.claude/agents/planner.md`, `implementer.md` and `reviewer.md`, and
   `docs/process/how-we-work.md`, say what a session does on that
   refusal: stop, report the new address, do not retry.
9. The session start hook says, on screen and in the brief, when its
   update of `main` changed `.mcp.json`, and says the person should
   restart the session.
10. Shown with its run, not asserted: a session started with an
    installed package behind the pin runs `npm run check` with no
    canonical-format warning.
11. Shown with its run, not asserted: a service merge that changes a
    renderer, made after child B lands, leaves Checks on `main` passing
    with no pin moved by hand. The run, its commit and the result are
    recorded on the node, whichever way it falls (RU-019).
12. `docs/process/how-we-work.md` says in three sentences what keeps
    the three copies current.
13. No assertion in an existing test is removed or weakened. An
    expectation a new behaviour forces may be updated, each one named
    in the pull request that updates it.
14. Tests, typecheck, lint, format and `npm run check` pass in each
    repository touched, and `node plugin/scripts/sync_agents.ts
    --check` passes where a role page changed.

## The children, as the break down step will enter them

Each child's repository is given. The specification enters all four
`specified`, child B included, and gives each child's criteria; the
list below is this plan step's own reading, kept for its reasons.

**A. The installed package checked against the pin.** Repository
majodali/project-orchestrator. Outcome: no session runs a script
against a service package that is not the pinned commit without being
told. Criteria: this node's 1, 2, 3, 10, 13 and 14. Entered
`specified`: those criteria need no further depth.

**B. The plan checked by the version that wrote it.** Repository
majodali/project-orchestrator; names in its own plan the one change it
needs in majodali/project-orchestrator-service (`/health` carrying
`commit`, under B1). Outcome: the check of this repository's plan uses
the service version that wrote the renderings, and pin lag is reported
rather than fatal. Criteria: this node's 4, 5, 6, 11, 13 and 14.
Entered `identified`: its criteria depend on the owner's answer to the
means ask.

**C. A retired address that says where to go.** Repository
majodali/project-orchestrator-service; its companion change to the role
pages and `docs/process/how-we-work.md` is in
majodali/project-orchestrator and merges first, as P2-N059's criterion
1 did. Outcome: a session that calls a retired address learns the
current one and what to do, and a session whose address changed under
it is told at its next start. Criteria: this node's 7, 8, 9, 13 and 14.
Entered `specified`.

**D. The three copies named on the one page.** Repository
majodali/project-orchestrator. `after`: A, B, C. Outcome:
`docs/process/how-we-work.md` says what keeps the installed package,
the pin and the address current. Criteria: this node's 12, 13 and 14.
Entered `specified`.

## Criterion 11, recorded

`Checks` run `47712495855`, on `main`, installed the deployed commit
`44edf3f21ce3268bfd54f74b76e2e13e84006ccc` over the pin
`c6c946a74f315b0eb1362bda3fb345336d56c305`: 0 violations, the pin lag
reported without failing. Between those two commits `render.ts` is
identical — no renderer-changing deploy had landed since
majodali/project-orchestrator-service#221 merged — so the run proves
the drift case child B built, not the renderer-change case criterion
11 named. D585 (2026-12-07, on P2-N253) accepts it as criterion 11's
record anyway: by RU-019, a measurement criterion is met by the
number, the method and the conclusion being recorded, whichever way
it falls, and the response to an unfavourable one is a plan change,
not a failed node. No plan change follows here; the record stands as
is.

## Risks

- **Criterion 11's run is recorded above, unfavourably.** No
  renderer-changing deploy had landed by the time this node was
  verified, so the run proves the drift case, not the renderer-change
  case; D585 accepts it as the record anyway (RU-019).
- **B1 makes CI depend on the deployed service being reachable.**
  Criterion 5 is the whole answer: the fallback is the pin, named in
  the log. A check that cannot reach the service is not a check that
  silently passes.
- **A reinstall lengthens session start.** `npm ci` in a cloud session
  already runs under the hook's own timeout (240s in
  `cloud-install.ts`, under the hook timeout in
  `.claude/settings.json`); a reinstall uses the same path and the same
  limit, and a slow one ends with a message, not a cancelled hook.
