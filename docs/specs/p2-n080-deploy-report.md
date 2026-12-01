# Report of a failed deploy after the service's own merge — specification

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N080's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N080**, child of
[the orchestration service](../plans/orchestration-service.md),
specifying the outcome its [plan](../plans/p2-n080-deploy-report.md) fixed
(T321). The plan
decided *what* and *why* — one merge watch per merge the service
makes, the verdict read by the check that already runs after a write
and on a view load, one decision on the node that merge completed,
three children — and that is cited here, not retold. This is a
separate file because the plan stands at exactly 300 lines, its bound
([how we work](../process/how-we-work.md)). Depth is the C1 profile's:
a list a verifier can check. Written against
majodali/project-orchestrator-service at `a28139c`, its `main` read
2026-12-01; the plan read `49d5f77`, and this repository pins
`7022a99`. The owner's three answers changed nothing in the design.

D217, D218 and D219 each took the plan's own default on 2026-12-01:
the widened outcome stands, the lazy check stands with option B kept
as a node of its own if the latency proves too slow, and *merge watch*
and *post-merge check* are ratified — so this task moves those two
rows of `docs/vocabulary.md` out of its proposed section, whose
heading still says the owner is being asked.

## Five further findings, beside the plan's F1 to F4

**F5 — `EnsureMergedResult` takes the sha additively.** `merged` is a
`string[]` of refs, and all three callers pass it into an answer
(`src/stateTools.ts:600`, `:1150`, `src/view/routes.ts:876`);
`WriteRefusedError` carries it too. Changing its element type would
change a tool's answer for every merge, so the result gains
`mergeCommits: Array<{ ref, sha }>`.

**F6 — the merge runs inside the write; the watch line is appended
after it.** `ensureMerged` runs as `store.write`'s *step*, inside the
conditional commit, while `appendJournalLine` is a commit of its own.
So each call site carries the merge commits out of the step and
appends the watch lines once the write committed, before the fire
check.

**F7 — the watch check cannot sit behind the fire settings.**
`runFireCheck` returns early when `settings.enabled` is false, and
that flag governs *firing sessions*. A watch must report with firing
switched off, so the watch check is its own exported function, called
at the same two places and guarded on its own.

**F8 — the view's `CheckSummary` keeps names, not URLs, and a test
asserts its exact shape.** `summarizeCheckRuns` drops `details_url`,
which criterion 9 needs, and `test/loopFixes.test.ts:888` asserts the
whole object with `toEqual`, so adding a field would change an
existing test, which criterion 20 forbids without an ask. Avoided
rather than asked: the watch reads the raw runs through a second,
additive interface in the same module, leaving `CheckSummary`,
`summarizeCheckRuns` and the view's header untouched.

**F9 — "still the default branch's head" is one more read.**
`CommitReader.resolveRef()` with no ref answers the default branch's
commit (`src/planRegister/registerFetcher.ts:55`) and
`getDefaultCommitReader(owner, repo)` builds one per repository; read
only on the failing path.

## The three numbers the plan left open

The plan's criteria 11 and 12 say "at a stated bound" and state none.
Here they are, each with its reason, as three constants in one place
in the watch module.

- **The grace, 2 minutes after the merge.** Below it a watch closes
  only on `passing` or `failing`; `none` and `running` close nothing.
  A push-triggered run appears as a check run within seconds (the
  plan's *What exists today*, observed 2026-11-30) and the fire check
  following a merge runs seconds after it (F4), so with no grace the
  merge's own round would close every watch `merge-watch-none` and
  nothing would ever be reported.
- **The verdict bound, 60 minutes after the merge.** At or past it a
  watch still `running` closes `merge-watch-unread` with a report, and
  one with no check run at all closes `merge-watch-none` silently. The
  service's deploy finishes in minutes; an hour unfinished is itself
  worth the owner's attention.
- **The read cap, 10 watches per check**, oldest merge first, one
  GitHub call each. One the cap leaves unread stays open for the next
  check unless it is past the verdict bound, when it closes
  `merge-watch-unread` with no GitHub call — and **one** decision
  names how many closed that way, never one per watch (P2-N081).

## Where the code goes

- `src/fire/mergeWatch.ts`, new. The open watches derived from the
  journal, and `decideWatches` — pure, no I/O, in the shape of
  `src/fire/decide.ts` — answering, for each watch the cap admits,
  which closing line it takes and whether it reports.
- `src/fire/ledger.ts`. `MergeWatchLine` and the four closing lines,
  parsed beside `fired` and `fire-429`.
- `src/fire/run.ts`. `runMergeWatchCheck(store, runtime, trigger)`
  exported beside `runFireCheck`, reading the journal, making the
  GitHub reads and opening the decision through `store.write` as
  `reportToOwner` does. `FireRuntime` gains two optional factories by
  owner and repository — a check-runs reader and a commit reader,
  defaulting to `getDefaultCommitChecks` and `getDefaultCommitReader`
  — so a test injects both.
- `src/planRegister/commitChecks.ts`. `CheckRun` (name, status,
  conclusion, `detailsUrl`) and `CheckRunsReader`, implemented by
  `GithubAppCommitChecks` on the fetch it already makes (F8).
- `src/planRegister/pullRequests.ts`. `EnsureMergedResult.mergeCommits` (F5).
- `src/stateTools.ts`, two sites, and `src/view/routes.ts`, one: the
  merge commits out of the write's step, the watch lines appended
  after it commits, the watch check beside `checkFire` (F6, F7).

## The journal lines

Every line carries `ts`, `event`, `repository` and `sha`, so it reads
on its own. `merge-watch` adds `pr`, `node`, `task` and `session`. The
closing lines are `merge-watch-passed`, `merge-watch-failed` (adding
`decision`), `merge-watch-none` and `merge-watch-unread` (adding
`reason: "running"` or `reason: "count"`). A watch is **open** when a
`merge-watch` line's repository and sha have no later closing line for
the pair. Nothing is added to `orchestration/state.json`.

## The decision the owner sees

One decision on the node that merge completed, opened the way
`reportToOwner` opens a fire report: a new identifier from
`nextDecisionId`, `standing: false`, `source: null`, a rationale
naming this node. Its question begins with the constant `Post-merge
check failed` and then names the repository, the commit, the pull
request merged, the node completed, each failing check with its
`details_url`, and whether that commit is still the default branch's
head. An unread watch's begins `Post-merge check unread` and names
what was read. Its three options are the plan's criterion 9 — rerun
the failed run; add a node for the fix; accept that the commit is not
live — and it defaults to rerunning the run. Two guards keep it to one
decision per watch: the closing line, since a closed watch is never
considered again, and `hasOpenReport`'s shape — none opens while an
open decision on that node has a question beginning with the prefix
and naming the same commit.

## C1 — the merge watch and the report

Repository `majodali/project-orchestrator-service`; `start: auto`
under D204; nothing before it. A failed deploy reaches the owner
through the view's decision list, which already exists.

1. `ensureMerged` answers each merge's commit sha in `mergeCommits`,
   `merged` and `already` unchanged, and all three call sites pass it
   on (F5).
2. Each merge the service makes appends one `merge-watch` line with
   the fields above, written by the tool call that merged, after its
   write committed and before the fire check (F6).
3. The open watches derive from the journal alone: no field is added
   to `orchestration/state.json`, so no pin of the service moves for a
   schema change.
4. `runMergeWatchCheck` runs in the two places `runFireCheck` runs and
   nowhere else — after a committing write, and on a view page load.
   No timer and no poll is added (P2-N048, criterion 1), and it is not
   gated by the fire settings' `enabled` (F7).
5. A watch's commit is read by
   `GET /repos/{owner}/{repo}/commits/{sha}/check-runs` through the
   App, needing nothing beyond the `Checks: Read-only` the view's
   header uses. The pull request states that, with F2's reading of
   D130 and D152.
6. `CheckSummary`, `summarizeCheckRuns` and the view's header are
   unchanged, and the watch reads the raw runs through the additive
   `CheckRunsReader` (F8).
7. No GitHub call is made for the watch when no watch is open. A test
   shows it.
8. All completed and none failed closes it `merge-watch-passed`,
   reporting nothing.
9. A completed, failed check closes the watch `merge-watch-failed` and
   opens one decision on the node that merge completed, naming the
   repository, the commit, each failing check's name, its run URL from
   `details_url`, and whether that commit is still the default
   branch's head, read with `resolveRef()` (F9).
10. That decision carries the three options above and defaults to
    rerunning the run.
11. At most one decision per watch, by both guards above: a second
    round of the same watch opens none.
12. Inside the grace, `none` and `running` close no watch.
13. At the verdict bound a watch still running closes
    `merge-watch-unread` with one decision naming what was read; one
    with no check run closes `merge-watch-none` silently.
14. At most the read cap is read per check, oldest merge first; a watch
    left unread that is past the verdict bound closes
    `merge-watch-unread` with no GitHub call, and one decision names
    how many closed that way in that check.
15. The grace, the verdict bound and the read cap are constants in one
    place, each with its reason, and each value appears nowhere else.
16. A failure to read GitHub never fails the tool call that triggered
    the check, closes no watch and opens no decision. A test shows it.
17. The node a failed watch names stays `done`: nothing reopens it and
    no hold is set on it.
18. No code in `src/` names a repository or a project for this (D067):
    every repository-shaped value comes from the merge the service
    made.
19. Tests cover a watch that passes; one that fails and opens exactly
    one decision; a second round of it that opens none; one inside the
    grace; one with no check run past the bound; one still running at
    the bound; the read cap with one decision for the count; and an
    unreadable GitHub.
20. Build, tests, lint and format pass, no existing test is changed
    beyond being added to, and no pull request changes one of the
    five files the service owns.

## C2 — the failed merge in the view

Repository `majodali/project-orchestrator-service`; `start: auto`;
`after`: C1.

1. The view's landing page names each open `merge-watch-failed` —
   repository, short commit, each failing check, and the node that
   merge completed — beside the commit-check line it already shows.
2. The node's own page says the same on that node.
3. A watch whose decision the owner answered appears on neither.
4. The watches come from the journal the page already reads, and a
   page load makes no GitHub call beyond C1's own.
5. A page whose watch lines cannot be read still renders without the
   line, as `checksOf` already does for the header.
6. Tests cover a landing page with a failed watch and one without, and
   a node page with one, added to the existing view tests without
   otherwise changing them.
7. Build, tests, lint and format pass, and no pull request changes one
   of the five files the service owns.

## C3 — the process rule

The coordinating repository, `majodali/project-orchestrator`;
`start: auto`; `after`: C1; independent of C2 (RU-018).

1. `docs/process/how-we-work.md` says what happens when a post-merge
   check fails after a merge the service made: the node stays `done`,
   a decision opens on it, the view marks it, and the owner's three
   options.
2. Nothing is added to `docs/process/task-loop.md`, at its 300-line
   bound, unless a line is removed.
3. The rule stands in one place, in at most six lines, repeated
   nowhere.
4. `npm run check`, `npm test`, `npm run lint` and `npm run format`
   pass, and no pull request changes one of the five files the service
   owns.

## P2-N080's own criteria

No single child establishes these; its `verifying` runs after C1 to C3.

1. One failed post-merge check after a merge the service made has
   reached the owner as an open decision on the node that merge
   completed, recorded with the repository, the commit, the failing
   check and the decision's identifier. Under RU-019 the record meets
   this whichever way the first case falls, and a fault injected
   against the preview (P2-N063) counts where no real one occurred.
2. Nothing recurs for the owner: no credential, no App permission, no
   setting and no per-merge action, said so in that record.

## Where each child's criteria live

In this document; each child's note names it and its section in one
line. That is the second way D123 on P2-N046 offered — a specification
document for several slices at once, each child pointed at it — and
P2-N081 is the reason to take it: 31 notes already run over 2,000
characters, and a note is what every claim on its node answers.

## Decisions for the gate

Two, in the view; this document is written to their defaults.

4. **Does C2 wait for P5-N003?** P5-N003 (*Analysis of the view's
   layout, comprehensibility and workflows*) is on offer now, and C2
   adds a line to the landing page it analyses. Options: A, C2 does
   not wait — it adds a line beside an existing one, not a section,
   and P5-N003 may re-site it; B, C2 waits on P5-N003, a new
   dependency and so the owner's. Default: A.
5. **The three terms below.** Ratify or strike *the grace*, *the
   verdict bound* and *the read cap*, proposed rows in
   `docs/vocabulary.md`. Default: ratify all three.

## Terms introduced

- **the grace** — the 2 minutes after a merge in which a watch closes
  only on a passing or failing answer.
- **the verdict bound** — the 60 minutes after a merge at which an
  unfinished watch closes anyway, reported if still running.
- **the read cap** — the 10 open watches one check reads, oldest
  merge first. *merge watch* and *post-merge check* are the plan's,
  ratified by D219.

## References

The [plan](../plans/p2-n080-deploy-report.md) — what and why — and
through it [orchestration-service](../plans/orchestration-service.md).
[P2-N063](p2-n063-verify-before-deploy.md), whose previews verify
before the merge where this node watches after it, and
[P2-N081](../plans/p2-n081-bounded-answers.md), whose bound the read
cap follows. Cited: D217 to D219 (this node's), D067, D123, D130,
D148, D152, D204, RU-016, RU-018, RU-019, P2-N048.
