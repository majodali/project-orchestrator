# One standard set of copied session files

The plan of P6-N088, a child of P6-N001. Reader: the session that
takes its `execute` step, and the owner. It assumes
[how we work](../process/how-we-work.md) and RU-012 (one canonical
copy, vendored outward by a generator with a `--check` drift mode;
the consumer never edits its copy).

P6-N088 is one of three nodes added on 2026-12-29 from the attached
assistant's review of `docs/process/onboarding.md` (pull request
majodali/project-orchestrator#351) for the steps a new project's
onboarding could stop needing: P6-N087 (the service serves a project
from a checked list), P6-N088 (this one, the copied session files)
and P6-N089 (one command writes a new project's enlistment files).
P6-N087 and P6-N089 are in majodali/project-orchestrator-service;
this one is here. None depends on another.

## What exists today

`plugin/scripts/lib/vendor-cost-hook.ts` holds `VENDORED_FILES`, a
record keyed by consumer repository, each key naming the files that
repository carries. It has three entries:

- `majodali/project-orchestrator-service` — two files, the cost hook
  and its library.
- `majodali/methodology-tools` — eleven files: those two, the session
  start hook and three of the libraries it imports, the
  service-owned-file guard and its library, and the three role pages.
- `majodali/vivace-logic` — fourteen: the eleven plus
  `lib/pin-drift.ts`, `lib/service-health.ts` and
  `lib/service-pin.ts`, which the session start hook's pin-drift line
  needs.

`plugin/scripts/vendor_cost_hook.ts` looks the consumer up in that
record and, finding no entry, prints `unknown consumer repository`
and exits 1. So onboarding a project needs a pull request here that
adds its key — step 5 of `docs/process/onboarding.md`, and the one
change this repository makes per project (P6-N082 made it for
majodali/vivace-logic). That is what this node removes.

## The change

1. A named standard set, exported from
   `plugin/scripts/lib/vendor-cost-hook.ts`: the fourteen paths
   `majodali/vivace-logic` carries today, which is the set an
   orchestrated repository needs to run a session — the cost hook,
   the session start hook, the service-owned-file guard, the
   libraries those import, and the three role pages.
2. `VENDORED_FILES` keeps only a repository whose set deliberately
   differs from the standard one. `majodali/vivace-logic`'s entry
   goes: it *is* the standard set, and keeping it would be two copies
   of one list to drift apart.
   `majodali/project-orchestrator-service` keeps its two files — it
   carries the cost hook alone on purpose, having no sessions of its
   own to start.
3. A resolver that answers, for a repository, the files to vendor and
   which of the two places they came from, so the generator's message
   says which set it used. Every caller goes through it; nothing
   reads `VENDORED_FILES` directly.
4. The generator accepts a repository with no entry and vendors it
   the standard set. It still refuses a name that is not of the shape
   `<owner>/<name>`, so a typo is caught rather than written into
   whatever directory the second argument names. That refusal is what
   replaces the `unknown consumer repository` one: the generator no
   longer knows which repositories exist, only what a repository name
   looks like.
5. The prose that says this repository changes once per project is
   corrected where it stands: the module comment of
   `plugin/scripts/lib/vendor-cost-hook.ts`, the usage block of
   `plugin/scripts/vendor_cost_hook.ts`, the comment at the head of
   `.github/workflows/checks.yml`, and `docs/process/onboarding.md`
   (step 5, its row in the "Who does what" table, and the sentence
   that this repository "changes in one place per project").

The closure test is what makes the standard set safe to hand to a
repository nobody has looked at: `unclosedImports` reports, for each
vendored file, the relative imports it reaches outside the set, so a
copy that could not resolve its own import fails here rather than in
the new project's first session.

## What this node does not do

- **`majodali/methodology-tools` keeps its eleven-file entry.** That
  entry differs from the standard set only by lacking the three
  pin-drift files, which is the defect D794 asks about, not a
  deliberate difference; `test/vendor-cost-hook.test.ts` records the
  non-closure and P6-N082 left it unfixed on purpose (RU-019). This
  node changes no consumer's content: widening that entry changes
  what the drift check demands of another repository and is P2-N182's
  scope and D794's question. If the owner answers D794 by widening it
  to the standard set, the entry is then removed rather than widened,
  and the non-closure test goes with it.
- **No drift job is added to `.github/workflows/checks.yml`.** That
  file runs one anonymous clone and one `--check` per consumer, for
  the two public repositories; majodali/vivace-logic has no job
  already. A per-project CI job is a separate question from the
  generator's own default, and a repository that cannot be cloned
  anonymously cannot have one in this shape.
- **No change to what the copies contain.** The fourteen files are
  the ones vivace-logic carries on main today, unchanged.

## Pull request #351 and the order of the work

Settled at the `specify` step, T1335: pull request
majodali/project-orchestrator#351 merged at 2026-12-29T21:04:37Z,
four minutes after this plan task closed, so
`docs/process/onboarding.md` is on main and criterion c8 reads
against the page there. The contingency this section carried — that
the execute task closes `needs-judgment` asking the owner to merge
#351, and a rework task amends the page — is struck. Nothing in this
node waits on a merge.

## Criteria

The node's own `criteria` field carries the list, and that is the one
the reviewer reads;
[the specification](../specs/p6-n088-standard-vendored-set.md)
settles the shape the criteria leave open — what the module exports,
what the generator prints, which prose places change, and why the
node carries no fence. In short: the standard set exists (c1) and closes
under relative import (c4); only a repository whose set deliberately
differs keeps an entry (c2); one resolver answers every caller (c3);
the generator serves a repository with no entry and still refuses a
malformed name (c5, c6); the prose here (c7) and in the onboarding
page (c8) is corrected; the two drift jobs are untouched (c9); and no
existing assertion is removed or weakened, with the checks green
(c10).

## Terms introduced

**Standard set** — the files the vendoring generator copies to an
orchestrated repository that has no entry of its own in
`VENDORED_FILES`. The node's outcome already uses the words; what is
new is the thing they name. Ratifying it adds a row to
[the vocabulary](../vocabulary.md), in this node's own pull request;
striking it leaves the code naming the constant and the prose saying
"the files a repository with no entry of its own is given". Asked of
the owner as a parked decision at this plan step's close, so no step
waits on the answer.
