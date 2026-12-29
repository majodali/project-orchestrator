# One standard set of copied session files: specification

The specification of P6-N088, settled at T1335. Reader: the session
that takes its `execute` step. It assumes
[its plan](../plans/p6-n088-standard-vendored-set.md), which says why
the node exists and what it leaves alone, and RU-012 (one canonical
copy, vendored outward by a generator with a `--check` drift mode;
the consumer never edits its copy).

The node's own `criteria` field carries the list the reviewer reads.
This page settles the shape the criteria leave open: what the module
exports, what the generator prints, which prose places change, and
two facts the plan step could not know.

## Two facts settled since the plan step

1. **Pull request majodali/project-orchestrator#351 is merged**, at
   2026-12-29T21:04:37Z, four minutes after the plan task T1333
   closed. `docs/process/onboarding.md` is on main. Criterion c8's
   contingency — that the execute task closes `needs-judgment` asking
   the owner to merge #351 — is therefore struck. c8 now reads
   against the page on main, by the anchors named below, and nothing
   in this node waits on a merge. The plan document's section "Pull
   request #351 and the order of the work" is amended to say so.
2. **No fence in the registry admits `.github/workflows/checks.yml`**,
   which criterion c7 corrects. `orchestrator-repo` includes `docs/`,
   `.claude/`, `plugin/`, `test/`, the two manifests, `README.md` and
   `CLAUDE.md`; `orchestrator-repo-and-settings` adds only
   `orchestration/orchestrator.json`. A derived fence only narrows,
   so no derived fence can admit a workflow file. Widening is the
   owner's (the planner's page, Fences), so this node is specified
   with **no fence**, as 621 of the plan's nodes are, and the root
   fence is asked of the owner, parked, at this close.

## What the module exports

`plugin/scripts/lib/vendor-cost-hook.ts`, three exports where it has
one:

```ts
/** The standard set: what an orchestrated repository needs to run a
 * session under the orchestrator. Given to any repository with no
 * entry of its own in VENDORED_FILES. */
export const STANDARD_VENDORED_FILES: readonly string[] = [ /* 14 */ ];

/** A repository whose set deliberately differs from the standard
 * one. Not a list of the repositories that are served. */
export const VENDORED_FILES: Record<string, readonly string[]> = { /* 2 */ };

export interface VendoredSet {
  files: readonly string[];
  /** "standard" when the standard set served it, "entry" when the
   * repository's own entry did. */
  source: "standard" | "entry";
}

/** The files to vendor to a repository, and which of the two places
 * they came from. Throws when `repository` is not of the shape
 * <owner>/<name>. */
export function vendoredSet(repository: string): VendoredSet;
```

The fourteen paths of `STANDARD_VENDORED_FILES` are
`majodali/vivace-logic`'s entry as main carries it at this node's
start, in its order: the cost hook and its library
(`plugin/scripts/task_cost_hook.ts`, `plugin/scripts/lib/task-cost.ts`),
the session start hook (`plugin/scripts/session_start.ts`), the six
libraries its imports reach (`lib/cloud-install.ts`,
`lib/session-brief.ts`, `lib/node-preflight.ts`, `lib/pin-drift.ts`,
`lib/service-health.ts`, `lib/service-pin.ts`, all under
`plugin/scripts/`), the service-owned-file guard and its library
(`plugin/scripts/check_service_owned_files.ts`,
`plugin/scripts/lib/service-owned-paths.ts`), and the three role
pages (`.claude/agents/planner.md`, `implementer.md`, `reviewer.md`).
`session_start.ts` imports two of the six directly; the other four it
reaches through them, which is why the closure test, not a reading of
one file's import lines, is what keeps the set honest.

`VENDORED_FILES` keeps two keys:
`majodali/project-orchestrator-service`'s two files, which carries the
cost hook alone on purpose, and `majodali/methodology-tools`' eleven
while D794 stands (the plan's "What this node does not do").
`majodali/vivace-logic`'s key is deleted, and `vendoredSet` answers
that repository the same fourteen paths, with `source: "standard"`.

**The name test.** The module exports the shape test the generator
and the tests share — a repository name is `<owner>/<name>` matching
`/^[\w.-]+\/[\w.-]+$/`, the pattern the service's own tool schemas
use for a repository. `vendoredSet` throws an `Error` naming the
argument when the test fails. No caller matches the pattern itself,
and no caller indexes `VENDORED_FILES`: criterion c3 is met by
`vendoredSet` being the only reader of either constant outside the
module.

## What the generator prints

`plugin/scripts/vendor_cost_hook.ts` calls `vendoredSet` in place of
its `VENDORED_FILES[consumerArg]` lookup, inside a `try`. On a throw
it prints `vendor_cost_hook: ` and the error's message, which names
the argument, and returns 1 — the exit 1 criterion c5 asks for, in
place of today's `unknown consumer repository`. The generator no
longer knows which repositories exist, only what a repository name
looks like.

Every message that reports a file count also names which set it used,
so a run against a repository nobody has listed says so rather than
looking like a run against a known one. The wording, with the
substrings the tests assert in bold:

- in sync: `vendor_cost_hook: in sync (14 files, **the standard
  set**).`, and for a repository with an entry `vendor_cost_hook: in
  sync (2 files, **its own entry**).`
- vendored: `vendor_cost_hook: vendored 3 file(s) to <target> (14
  files, the standard set).`
- drift, both the exempt and the failing line: the existing `OUT OF
  SYNC: <files>` text, with ` (14 files, the standard set)` appended
  before any exemption clause.

A test asserts the two substrings and the count, not the sentence, so
a later rewording is not a broken test.

## The prose that changes (c7, c8)

In this repository (c7), three places say the generator is keyed by
consumer and that a project is added to it:

| File | Place |
| ---- | ----- |
| `plugin/scripts/lib/vendor-cost-hook.ts` | the P2-N180 and P6-N082 paragraphs of the module comment, and `VENDORED_FILES`' own doc comment |
| `plugin/scripts/vendor_cost_hook.ts` | the module comment's second paragraph and the `Usage:` block's `consumer-repository: a key of VENDORED_FILES` line |
| `.github/workflows/checks.yml` | the "Cost hook drift" paragraph of the head comment, which reads the file list as "per consumer, ... VENDORED_FILES" |

Each says instead that a repository with no entry of its own is given
the standard set, and that an entry means a deliberate difference.
None of the three claims this repository changes once per project in
those words; the claim is in the onboarding page, below.

In `docs/process/onboarding.md` (c8), four places, all on main:

1. The "Who does what" bullet "**This repository**
   (majodali/project-orchestrator) changes in one place per project:
   the vendoring generator's entry for it." — this repository changes
   not at all for a project served by the standard set.
2. The table row "5. The generator's entry for the repository | This
   repository | `plugin/scripts/lib/vendor-cost-hook.ts`" — the step
   is running the generator against the incoming repository, whose
   own pull request carries the copies, so its Who and Where are the
   incoming project and its pull request.
3. Section "### 5. The generator's entry (this repository)" — the
   heading and the paragraph: no entry is added; the generator is run
   and `--check` reports no drift. The sentence that the test checks
   the set is closed stays, now of the standard set.
4. The "Simplifications planned" bullet for P6-N088, which says the
   step stands as written until the node is done: struck, since this
   is the node.

The ordering sentence "The copied session files come before the
session that runs them (5 before 8)" stays true and is not touched:
the copies must still be written before the incoming repository's
first session, whoever writes them.

## Tests (c4, c6, c10)

`test/vendor-cost-hook.test.ts`:

- Its `filesFor` helper, which throws when a repository has no entry,
  is replaced by `vendoredSet`. The three closure tests keep their
  assertions exactly: vivace-logic's fourteen close, the service's two
  close, and methodology-tools' eleven do not, with the same
  `session_start.ts` → `lib/pin-drift.ts` gap (RU-019, D794).
  vivace-logic's now reads `vendoredSet("majodali/vivace-logic")` and
  also asserts `source === "standard"`.
- One new closure test over `STANDARD_VENDORED_FILES` itself:
  `unclosedImports(SOURCE_ROOT, STANDARD_VENDORED_FILES)` is an empty
  `Map`. This is the test that makes the set safe to hand to a
  repository nobody has looked at.
- The CLI test "fails with a message naming the unknown consumer when
  it is not a known repository", which runs
  `majodali/no-such-repo` and expects exit 1, is **the expectation
  this node's behaviour forces**: a well-formed repository with no
  entry is now served, not refused. It is replaced by two, as c6
  asks, and the pull request names it:
  - a repository with no entry (`majodali/no-such-repo`) is vendored
    the fourteen files, exit 0, the message naming the standard set;
  - a name that is not `<owner>/<name>` (`not-a-repo`) is refused,
    exit 1, the message naming the argument.
- No other assertion is removed or weakened. The usage test, the two
  drift tests, the exemption tests and the header tests stand.

`npm run check`, `npm test`, `npm run lint` and `npm run format`
pass, and the pull request's checks are green (c10). The two drift
jobs of `.github/workflows/checks.yml` are untouched and pass (c9):
both their consumers keep their own entries, so neither job's file
list changes.

## Not in this node

- **No acceptance check.** The oracle for this work is the generator's
  own `--check` and the closure test, both of which live in
  `plugin/scripts/` and `test/` — the node's own files. An acceptance
  check's paths must be provably disjoint from the node's fence
  ([the state model](../process/state-model.md), Fences), and there
  is no such oracle here that the work does not itself write.
- **The vocabulary row for "standard set."** D807, parked on this
  node, asks the owner to ratify the term. The row in
  `docs/vocabulary.md` follows that answer and is no criterion of this
  node; the node cannot reach `done` while D807 is open, so the
  answer is not lost.
- **Everything the plan excludes**: methodology-tools' entry, a
  per-project CI drift job, and any change to what the copies
  contain.
