# The service's state store, a bounded journal and a deploy write test (P2-N025)

Status: planned (T334, 2026-12-01). Child of
[the orchestration service](orchestration-service.md), P2-N001.
Reader: the owner, and the sessions that specify, break down, build
and verify it. It assumes [how we work](../process/how-we-work.md).
Every number below was read at commit `4c20de0` here and `a28139c` of
majodali/project-orchestrator-service, not assumed.

## Outcome

The service answers and writes from state it holds, mirrors every
change to GitHub with retries and reports divergence, keeps the
journal bounded, serves the view without a GitHub read, and proves a
write in the deploy check.

## Why this node, and what it now carries

Two things, of different size. **D068** (2026-11-12) opened it for
three findings of the review:
write speed, the journal's size, and a write test in the deploy
check. None of the three is fixed.

**The owner's direction of 2026-12-01**, answering D220 and D221 on
P5-N002 and quoted in full in this node's note, reverses the
architecture those findings sit in: "service calls manage
orchestration state with Github eventually consistent... return
immediately without a round trip to Github, but could various
failures through retries and other corrective actions. We don't need
the Github only fallback"; "we shouldn't poll Github. Rather we
should get notifications from Github and synchronize with project
state in the service"; "it needs some planning and prioritization
against everything else"; and "polling is a bad architecture, so we
should plan to change it sooner rather than later". Then: "Plan
P2-N025 now".

This plan covers both, and asks the owner to place the large part.

## What is true today, measured

The stack has no store: `template.yaml` declares one Lambda, one HTTP
API, two aliases and a preprod Function URL, and the rebuild's
milestone 3 removed the lease table. Git is the only state (D006).

- **The five owned files, in bytes**: `orchestration/state.json`
  812,564; `orchestration/journal.jsonl` 882,582; `docs/plan.md`
  324,845; `docs/backlog.md` 23,365; `docs/plan-register.md` 13,892.
- **A write reads 1,695,146 bytes and commits 2,057,248** of them
  (`src/model/store.ts`, `write`): the state file and the whole
  journal in, five files out, every time.
- **The journal has 1,916 lines from 2026-08-25**, growing about
  9,006 bytes a day, and every write pays its full size twice.
- **Round trips, counted by `test/viewActionLatency.test.ts`**: 16 to
  GitHub for an action that fires a task, 8 for closing a decision, 2
  for the redirected page (3 in production). At the warm per-call
  latency `docs/runbook.md` Step 8 recorded, 0.35 to 0.60 s, 16 trips
  are 5.6 to 9.6 s — the owner's own ~10 s.
- **The view's poll**: `GET /view/version` answers from a 2,000 ms
  memory (`VERSION_CACHE_MS`) and `POLL_MS` is 3,000 ms, so one open
  tab makes 1,200 polls and about 2,400 GitHub requests an hour, the
  cache capping the GitHub side at 1,800 however many tabs, against an
  installation token's 5,000 an hour shared with the service's own
  writes (D221).
- **The deploy check never writes.** `scripts/smoke-test.sh`'s four
  checks are `/health`, `tools/list`, `plan_read` and a `/view` read;
  its header says "the smoke test never writes". A broken write path
  reaches `live` and is found by the first session that writes.

## The target form

The service holds the plan. Git holds **the record**. Five rules:

1. **Accept, then answer.** A write validates with the same
   `checkState`, takes a version in the store, and answers. No GitHub
   round trip is in the answer path.
2. **Mirror in order, with retries.** A worker commits each accepted
   version to GitHub as one commit — the state file, the three
   renderings, the journal lines — in version order, with backoff.
3. **Nothing irreversible against an unmirrored version.** Merging or
   opening a pull request, and any answer that cites a commit, waits
   for that version's mirror or refuses naming it.
4. **Divergence is detected and reported, never resolved silently.**
5. **No git-only path.** D014 stands: a git-only fallback is not
   built. `plan_read` at a `ref` stays a read of the record.

## Where the held state lives, and what it costs (ask A2)

Recommended: **one object per project in S3 for the held state and
the journal, and one DynamoDB item per project as the version
authority**, written with a conditional expression — the
compare-and-set GitHub's ref update performs today. The same bucket
serves C3's version marker, so C3 and C4 share one resource. Why not
DynamoDB alone: `orchestration/state.json` is 812,564 bytes, 182,549
compressed (`gzip -9`), against DynamoDB's 400 KB item ceiling — a
factor of 2.2 today, with no measured growth rate to say for how
long. Either way a resource is created, which is spending: D204 makes
the start the owner's, so C3 and C4 carry `start: approve`.

## What is authoritative when the two differ (ask A3), and R10

R10 ("the service becomes a second source of truth") was answered by
prohibition: the service answers nothing from its own store, so no
projection can diverge. That answer goes. R10 becomes this design's
central risk and its mitigation becomes detection:

- The held state is authoritative for the plan.
- Before writing, the mirror compares git's content of the five owned
  files with the version it last mirrored. A mismatch is a
  **divergence report**, not an overwrite; it names the commit, the
  paths and the version, shows in the view, and is resolved by the
  owner, not by the service.
- The 2026-09-07 exercise stands in R10's entry; C4 adds its own, a
  hand-made commit on the fixture repository, detected and reported.

## When the mirror lags, and how the record stays true

A write that has answered cannot be told anything, so: every answer
names its version and whether it is mirrored; a version that cannot
be mirrored after the stated retries becomes a divergence report in
the view, naming the version, the error and the time, and every later
answer names the same pending state; and by rule 3 nothing that needs
the record proceeds while the record is behind — the session is told
which version is pending and stops, as it stops today when the
service cannot be reached.

Each mirror commit carries the state file and its three renderings
together, so `plan-state check` passes at every commit CI reads: never
a stale rendering, only a valid earlier version. The mirror appends
the journal in version order, so it stays the record of what was
written and when.

## The parts, in order

| Part | Delivers | Needs | After |
|---|---|---|---|
| **C1 A bounded journal** | the journal rotates by period; a write reads and writes only the current file | nothing | — |
| **C2 A write check in the deploy** | `deploy.yml` writes the fixture project before `live` moves | O-N025-2 | — |
| **C3 The view off GitHub** | a version marker served from storage; no GitHub read and no Lambda call per poll | O-N025-1 | — |
| **C4 The held state** | the store, the immediate answer, the mirror, divergence | O-N025-1 | C3 |
| **C5 GitHub's notifications** | a signed webhook route; the safety poll removed | O-N025-3 | C4 |
| **C6 The records** | this repository's records brought into line | — | C4 |

C1 and C2 are independent of each other and of everything else and
need no new resource. C3 is the smaller half of the owner's direction,
wanted "sooner rather than later"; it is the service side of P5-N003's
step X5, which waits on it, not the reverse. C4 is the largest single
change the service has had. C6 is this repository's documents; the
service repository's own `CLAUDE.md` and `README.md` ride in C4's pull
request, with the code they describe. C1 to C5 name
majodali/project-orchestrator-service as their `repository` at break
down; C6 is this repository.

**The order against everything else** (ask A4), proposed: C1 and C2
now; C3 next; C4, C5 and C6 placed by the owner after P5-N003's view
work, since C4 changes every read and write path the view uses and
should not land under an unfinished view change.

**No part waits on P4-N008.** D068 placed this node "after milestone
6"; the owner removed that wait on 2026-12-01, and nothing in C1 to C6
reads anything P4-N008's remaining children produce.
**Coordination, not dependency**: P2-N081 (bounded answers) and
P5-N003 (the view's target form) touch the same read paths; neither
blocks a part here, and where the held state lives does not change
what P2-N081 bounds.

## What this supersedes

Each named, and corrected in the same change that makes the store
authoritative (C6, criterion 19):

- **D006** (the rebuild plan's decision 2) — its "git is
  authoritative" clause goes; the path allowlist stays.
- **`docs/process/how-we-work.md`**, The plan and its one writer —
  "Git is the only source of truth: the service holds no state of its
  own."
- **`docs/plans/rebuild.md`**, Outcome — "Git stays the only source of
  truth."
- **R10's mitigation** in `docs/open-risks.md`, as above.
- **The service's `CLAUDE.md`**, Conventions — "nothing else holds
  state". This repository's "written only by the orchestration
  service" stays true and is unaffected.
- **D014** (no git-only fallback) is *not* superseded: it agrees.

## Repository access (RU-016)

majodali/project-orchestrator-service (permanently in scope) and this
repository. The fixture majodali/orchestrator-preview (D150) is
written by the deploy workflow, not by a session.

## Verification criteria

1. (C1) A write's journal bytes stop growing with the number of past
   events: bytes read and committed per write, counted by a test
   before and after, independent of how many periods exist. Recorded
   whichever way it falls (RU-019).
2. (C1) Every journal line written since 2026-08-25 is readable from
   git after the rotation, which is the service's own commit under the
   allowlist in `src/model/store.ts`, widened to the journal's
   directory only.
3. (C1) The fire ledger (`src/fire/ledger.ts`) reads the rotated
   journal and finds a line in an earlier period.
4. (C2) `deploy.yml` calls a write tool against
   majodali/orchestrator-preview after the preprod smoke test and
   before `live` moves, and a failure stops the promotion.
5. (C2) The check is proven to fail: on a deliberate run with the
   write path broken, the deploy fails naming the write and `live`
   does not move; across both runs this repository's
   `orchestration/state.json` is unchanged on its default branch.
6. (C3) An open page causes no GitHub API request while the plan does
   not change: requests per hour of one open tab, before and after, by
   the method of `docs/specs/p5-n003-view-target-form.md`, stated
   beside the 5,000 an hour limit.
7. (C3) A change the service writes shows on an open page within about
   five seconds (P5-N002's outcome), with no Lambda invocation per
   poll.
8. (C3) A change made in GitHub by hand still reaches an open page,
   and the bound is stated and measured.
9. (C4) A write tool answers with no GitHub round trip in the answer
   path: round trips per call counted before and after, by the method
   of `test/viewActionLatency.test.ts`.
10. (C4) The one validity rule still runs first: `checkState` refuses
    a violating write at the store, with no version taken and no
    commit made.
11. (C4) Two writes cannot both win: the store's compare-and-set
    refuses the second, which reads again and retries, as
    `GitConflictError` does today.
12. (C4) Every accepted version is mirrored as one commit in version
    order, with the retries, their backoff and their limit stated in
    the specification and proven by a test whose first attempts fail.
13. (C4) Merging or opening a pull request, and any answer citing a
    commit, waits for that version's mirror or refuses naming the
    pending version.
14. (C4) A pull request's checks never fail because the mirror lagged:
    `npm run check` passes at whatever commit CI reads.
15. (C4) A change to the five owned files that the service did not
    make is reported as a divergence naming the commit, the paths and
    the version, and is neither overwritten nor adopted silently.
16. (C4) Divergence is exercised, not argued: a hand-made commit to
    `orchestration/state.json` on the fixture repository is detected
    and reported, and recorded in R10's entry as 2026-09-07's is.
17. (C4) The cutover leaves no window in which neither copy is
    trustworthy: the first deployment mirrors before answering, the
    immediate answer is one setting turned on once the mirror is
    proven, and turning it off restores today's path.
18. (C5) A push to the default branch reaches the service's own route
    with its signature verified; an unsigned or wrongly signed
    delivery is refused; C3's safety poll goes with it.
19. (C6) Every record listed under "What this supersedes" is
    corrected in the change that makes the store authoritative, each
    named in the pull request.
20. (C4) The store's cost is recorded: the resources created, their
    monthly cost at the plan's present size, and the figure the owner
    approved. `plan_read` at a `ref` is documented as a read of the
    record, not a second truth.

## Owner actions

- **O-N025-1** — approve the store's resources and their cost (ask A2), for C3 and C4.
- **O-N025-2** — add `majodali/orchestrator-preview` to the
  deployment's `MCP_PROJECTS` repository variable, so C2's write check
  has a project to write.
- **O-N025-3** — create the GitHub App's webhook with its secret and
  point it at the service's route (C5). Only the owner holds it.

## Asks

1. **A1 — ratify the direction and the supersessions.** Default:
   ratify as this plan states them.
2. **A2 — where the held state lives.** Default: an object per project
   in S3 with a DynamoDB item as the version authority.
3. **A3 — what is authoritative when the two differ.** Default: the
   held state; a change made in git by hand is a divergence, reported
   and never adopted without the owner.
4. **A4 — the order against everything else.** Default: C1 and C2 now,
   C3 next, C4 to C6 placed by the owner after P5-N003's view work.
5. **A5 — the five terms below.** Default: ratify.

## Terms introduced

| Term | Meaning |
|---|---|
| held state | The plan state the service keeps in its own store and answers from, accepted before anything is committed to GitHub. |
| the record | The five owned files in git: the durable, readable copy of the held state, no longer the authority on it. |
| mirror | The commit the service makes to bring the record level with an accepted version of the held state. |
| version marker | The small stored object the browser reads to learn the held state changed, served without a Lambda call. |
| divergence report | The record and the view's notice that the record and the held state differ, naming the version, the commit and the paths. |

## References

- [orchestration-service](orchestration-service.md) — the parent plan
  and its standing constraints
- [p2-n063-verify-before-deploy](p2-n063-verify-before-deploy.md) —
  the preview stack and the fixture project D150 created, which C2
  writes to
- [p5-n003-view-target-form](../specs/p5-n003-view-target-form.md),
  "Getting the browser off GitHub" — C3's browser side
- [open-risks](../open-risks.md) — R10, recast here; and D068 (the
  three findings), D204 (which starts the owner approves), D014 (no
  git-only fallback), D150 (the fixture project), RU-016 (repository
  access), RU-019 (a measurement is met by its record)
