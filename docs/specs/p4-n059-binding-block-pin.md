# methodology-tools' Binding block at the pinned version, specified (P4-N059)

Status: specified (T628, 2026-12-03). The node's plan is its note
(D137): eight criteria, planned by T620. This document is the
specification of record for the execute and verify steps. It restates
those criteria at the depth the work needs and adds four things the
plan's list left to the session to re-derive — the exact edit, how
`mtool` is run at all, what makes its version-lag line change, and the
route to push access. Reader: the sessions that execute and verify this
node, who know [how we work](../process/how-we-work.md) and nothing
else. It changes no file in methodology-tools itself: the execute step
does that.

## What the plan already settled

Read the node's note for these; they are not re-argued here.

- The Binding block is a pointer the project writes (K-002), not a
  cache like W-008's reporting block. Only the migration pull request
  refreshes it, and methodology-tools' migration to 1.6.0 (2026-10-28)
  left the version string behind. `mtool classify` never overwrites an
  existing `CLAUDE.md`. So the fix is a hand correction of the
  project's own text.
- The merge is the owner's, under P4-N027's plan, O4, and RU-009.
- The node completes at the artifact, not at the merge (RU-003).

## What was re-measured

Re-run in this task, independently of T620, over the same two commits:
methodology-tools at `3a6c276b490412c3f9d1954f7feaf64b71c7fa9a` and
majodali/methodology at `4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57`,
Node v22.23.5.

| What | Measured |
|---|---|
| The audit before the change | `1 violations, 0 warnings, 0 info`; `VIOLATION Article 4 (declaration accuracy); K-002 — Binding block says v1.5.0 but the Classification pins 1.6.0 [CLAUDE.md]`. Exit code 1 |
| The audit after the change | `no findings`. Exit code 0 |
| `links check`, before and after | `14 markdown files; 20 relative links checked; 8 external links skipped (not fetched)`; `all relative links and anchors resolve`. Exit code 0 |
| The rule header, both runs | `form audit (full) — C1 / S0 / component/library / package registry`; `in play: 22 rules`; one deviation, K-003 |
| The version-lag line, corpus **with** tags | `version lag: none (pinned 1.6.0 is latest)` |
| The version-lag line, corpus **without** tags | `version lag: undecidable (corpus checkout has no version tags)` |
| Required checks on a methodology-tools pull request | None. The repository has no `.github/workflows`, so nothing gates the owner's merge |
| The diff | `git diff --stat`: one file changed, one insertion, one deletion |

The last two rows of the version-lag pair are the finding the plan did
not record. A `git clone --depth 1` carries no tags, so an audit run
from a fresh shallow corpus checkout reports the lag undecidable rather
than none. Both outputs are honest records under RU-019 (a measurement
is met by its record, whichever way the number falls), but the execute
and verify steps must run comparable commands, so criterion 6 fixes the
tagged form and criterion 7 requires the record to say which it was.

## The edit, exactly

One token on one line of methodology-tools' `CLAUDE.md`, line 5:

```
-This project follows majodali/methodology v1.5.0 as declared in
+This project follows majodali/methodology v1.6.0 as declared in
```

The sentence the node's outcome quotes wraps across lines 5 and 6
(`docs/classification.md.` opens line 6), so it is not one line to
match on. `v1.5.0` and `v1.6.0` are the same width: nothing reflows,
and no other line of the block or the file is touched.

## How `mtool` is run

There is no `mtool` on the PATH and none to install: it is
methodology-tools' own CLI, run from a checkout of the repository being
changed.

1. `npm ci` in the methodology-tools checkout. It fetches
   `project-orchestrator-service` from GitHub as a dev dependency, so
   it needs network. `npm ci` reports one critical-severity advisory;
   leave it, and do not run `npm audit fix` — that would change
   `package-lock.json` against criterion 3.
2. `npm run mtool -- audit form --repo <methodology-tools> --corpus <methodology>`
   and `npm run mtool -- links check --repo <methodology-tools> --corpus <methodology>`.
   Both flags are confirmed in `src/cli.ts`; `--json` is available.
   `audit form` exits 1 when it reports a violation and 0 when it does
   not, so the exit code is a checkable signal beside the text.
3. The corpus is a checkout of majodali/methodology. Both repositories
   are public, and this session's git proxy serves anonymous reads, so
   no grant is needed to read either. Fetch the corpus tags —
   `git fetch --depth 1 origin 'refs/tags/*:refs/tags/*'` — before the
   audit, or the version-lag line reads undecidable.

## Reaching methodology-tools with push access

Write access is D065's grant for P4-N027 (RU-016); the repository is
not new to the project, so no owner approval is wanted for it. The
anonymous read lane cannot push. The route is `add_repo` for
`majodali/methodology-tools` with `access: "push"`, which runs the full
repository-access checks and may still refuse; an attached clone lives
at a different path from a read checkout, so clone fresh after
attaching. If it refuses, criterion 10's fallback applies.

## Where the work is claimed and where it lands

The node carries no `repository`, so its execute and verify steps are
offered and fired in majodali/project-orchestrator, the coordinating
repository, while the only file that changes is in methodology-tools.
That is the P4-N045 and P4-N047 pattern and is deliberate: passing
methodology-tools' pull request to `task_close` as `pr`, or its branch
as `branch` with `repo`, would hand the merge to the service at the
verification's close, against P4-N027's O4 and RU-009. The execute task
therefore opens that pull request itself and names it in its summary
only.

## Criteria

These supersede the note's eight as the list of record. Criteria 1, 2,
6, 7, 8, 9, 10 and 12 carry the note's 1, 2, 3, 4, 5, 6, 7 and 8; 3, 4,
5 and 11 are new.

1. methodology-tools' `CLAUDE.md` line 5 reads `This project follows
   majodali/methodology v1.6.0 as declared in`, so the block's sentence
   reads "This project follows majodali/methodology v1.6.0 as declared
   in docs/classification.md". Nothing else in that block, and no other
   line of the file, changes.
2. No other file in methodology-tools changes: no hook, no
   `.claude/settings.json`, no `.mcp.json`, no `package-lock.json`, and
   no write to its state file or journal (RU-017; adoption of the loop
   there is P2-N006).
3. The pull request's diff is exactly one file, one insertion and one
   deletion. The execute task records `git diff --stat` over it.
4. `npm ci` ran in the checkout the audit ran from, and the task
   records that it left `package-lock.json` unchanged (`git status
   --short` naming no lockfile).
5. The corpus checkout the audit ran against carried
   majodali/methodology's version tags, and the task records the
   command that fetched them.
6. `npm run mtool -- audit form --repo <methodology-tools> --corpus
   <methodology>` over the change reports zero violations and no
   finding naming the Binding block, and exits 0. The command, both
   commits it ran over, and its full output including the version-lag
   line are recorded in the pull request, whichever way they fall
   (RU-019).
7. The recorded output's version-lag line is quoted verbatim, and the
   record says whether the corpus checkout carried tags.
8. `npm run mtool -- links check` over methodology-tools reports no
   dangling link and exits 0.
9. The change is one pull request in majodali/methodology-tools, opened
   by the execute task and never merged by it; the owner merges it
   (P4-N027's plan, O4; RU-009).
10. The execute task closes with no pull request in this repository,
    passes neither `pr` nor `branch` for methodology-tools, and names
    methodology-tools' pull request in its summary. No file in this
    repository changes.
11. The close records how the session reached methodology-tools with
    write access, whichever way it fell. If push access cannot be had,
    the task closes `blocked` and delivers the change in RU-015's form
    in this repository instead — final normative text, the current
    upstream text quoted verbatim beside it, and a provenance line
    naming the version, the commit and the date — for the owner to
    carry.
12. The verification runs criterion 6's command itself over the pull
    request's head, with a tagged corpus checkout, and records its own
    output: the merge is the owner's and comes after (RU-003, a node
    completes at the artifact).
