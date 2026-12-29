# vivace-logic's plan as a state file (P6-N080)

Status: planned (T1337, 2026-12-29). Slot 1 of P6-N079. Reader: the
session taking this node's `execute` step, and the reviewer of
P6-N079's check node; it assumes
[how we work](../process/how-we-work.md). Sources: the node's note;
[the plan of P6-N079](p6-n079-vivace-logic.md), "The children", child
1, whose eight bullets this document carries unchanged;
[its specification](../specs/p6-n079-vivace-logic.md), the fields and
the evidence; D786, D787 and D788; majodali/vivace-logic at `de5789d`,
read from a read-only clone on 2026-12-29, the same commit the parent
plan read on 2026-12-22; this repository's pinned
`project-orchestrator-service` (`5f32b40d`); and majodali/methodology
at tag `v1.6.0`.

This document reopens nothing the parent plan settled. It adds what
the `execute` step has nowhere else: how the importer reads a Backlog,
what the Backlog must therefore look like, what the import keeps and
what it drops, and what the import leaves for a later node.

## Outcome

majodali/vivace-logic carries `orchestration/state.json`, imported
from a Backlog written from `docs/status.md`, passing `plan-state
check`, with that Backlog archived and its classification declared.

## What exists today

In majodali/vivace-logic at `de5789d`, unchanged since the parent plan
read it:

- `docs/status.md`: §3 "What is built", a table of nine rows; §4
  "Open, awaiting the maintainer's view", four choices; §5 "Next
  steps, in order", five numbered steps. §1, §2, §6 and §7 are the
  project, the rulings, the limitations and the environment.
- `CLAUDE.md` opens "Read `docs/status.md` first. It says what this
  project is, what is built, what is open and what is next."
- `docs/decisions.md` holds L1 to L10 as `## L<n>. <title> (<date>)`.
  No `docs/backlog.md`, `docs/plan-register.md`, `docs/archive/`,
  `orchestration/`, `package.json` or `.claude/`.

## How the import reads a Backlog

Read at `5f32b40d`, in `dist/model/cli.js` and
`dist/model/importState.js`:

- `plan-state import --repo <path> [--project <owner/name>]
  [--overrides <file>] --write` writes `orchestration/state.json` and
  `orchestration/import-record.md`, creating `orchestration/` where it
  is absent (P4-N049). It reads `docs/plan-register.md` first and the
  Backlog only when that file is absent.
- `parseBacklogRows` reads every `- [x]` or `- [ ]` list item, its
  continuation lines up to the next blank line, and the `##` heading
  it stands under. Prose outside a list item is ignored.
- `backlogShape` wants a bolded lead and the first em dash after it
  introducing a body. The lead is the node's title; the body's first
  sentence is the outcome. A row with neither is in the record as not
  mapped, with the reason.
- `backlogToNodes` mints `P1-N001` onward in Backlog order. `- [x]` is
  `done`, `- [ ]` is `identified`; `after` is empty and `done` is
  null for every node.
- **The import keeps three things from a row**: the lead, the body's
  first sentence, and the `##` heading, which becomes the node's note.
  Everything else in the row is dropped. Anything that must survive
  belongs in one of those three, or in the overrides file.
- An outcome over forty words is kept and listed in the record, where
  `plan-state check` then reports it as a violation of invariant 4.
  A lead under four words is listed under "Titles to review".
- Overrides are `{"nodes": {"P1-N001": {<fields>}}}`, applied last to
  nodes, tasks and decisions by `Object.assign`; the record lists each
  node and the field names patched. They cannot reach `lines`.

A trial import over a three-row Backlog in a scratch directory, run
from this repository's pinned package on 2026-12-29, produced the
counts, the record sections and the one warning named below.

## How the Backlog is written

- At `docs/backlog.md`, in the K-004 shape above, before the import
  runs; `docs/plan-register.md` must not exist then.
- One row for each of §3's nine table rows, checked, and one for each
  of §5's five numbered steps, unchecked. Fourteen rows.
- Each row's lead is a noun phrase of at least four words, under
  [the title rules](../process/node-titles.md): a filename is not a
  title.
- Each row's body opens with one sentence of at most forty words
  saying what is true. Further sentences are dropped at the import.
- Two `##` headings carry the provenance into every node's note, such
  as `## What is built (status.md §3)` and
  `## Next steps (status.md §5)`.
- §4's four choices are not rows. An open row that cannot be finished
  without one of them says which in its first sentence, or carries it
  in the node's note through the overrides file.

## The order of the run

1. Write `docs/backlog.md`.
2. `plan-state import --repo <vivace-logic> --write`, with
   `--overrides` where the record of a first dry run calls for one.
3. Copy the hand-written `docs/backlog.md` to
   `docs/archive/backlog.md` and give it its status line, **before**
   step 4: `plan-state render --write` overwrites `docs/backlog.md`.
4. `plan-state render --repo <vivace-logic> --write`.
5. `plan-state check --repo <vivace-logic>`.

Every command runs from a checkout of majodali/project-orchestrator at
the commit the branch is cut from, after `npm ci` there, with `--repo`
pointing at the vivace-logic checkout. vivace-logic gains no
`package.json` and no `node_modules`: D787 puts its manifest in slot 4,
and the pull request names the `project-orchestrator-service` commit
this repository pinned when the import ran.

## What the import leaves for a later node

`plan-state check` reports no violations and one warning: invariant
17, "line P1 has a node and no entry in `lines`". The importer never
writes `lines`, the overrides file cannot reach it, and the entry is
set by `line_set`, which only the service writes — and the service does
not serve majodali/vivace-logic until the owner's action O3, before
slot 4. The warning is recorded in the pull request and settled by the
first service write to that plan, not here.

The record's "Open nodes with no recorded dependency" names each open
node and the sibling before it, for the owner to confirm or dismiss.
§5 is written "in order", so some of those are real; `after` is the
service's to set, so the pull request carries the list and the owner's
answer is applied by a later `node_update`.

## The classification declaration

`docs/classification.md` in vivace-logic declares C-tier, the pinned
methodology version, S-level, type, target, Workflow and Family, each
declared or declaring its omission default, as
[this project's declaration](../classification.md) does. The tier is
the lightest that fits, with the pinned definition quoted from
majodali/methodology at tag `v1.6.0` (`docs/vocabulary.md`,
"Classification scales and derived conditions": `C0` exploration,
`C1` personal tool, `C2` serious project pre-users, `C3` production
with real users). K-003 applies at `[C1+]`
(`docs/rules/knowledge.md`), so the declaration states whether it
binds at the tier declared and, where it does, records the deviation
RU-021 describes: `orchestration/state.json` is the progress truth and
`docs/backlog.md` a rendering of it. `CLAUDE.md`'s Classification and
Deviations lines match it.

The declaration also says that `docs/decisions.md` stays the
maintainer's rulings log, outside the state file: the importer's
rulings reader parses only `docs/rulings.md` entries shaped
`- RU-<n> [status] … — …`, and nothing in the loop needs L1 to L10.

## What this node does not change

No `.mcp.json`, no `.claude/`, no hook, no workflow, no `package.json`,
no OCaml, opam or dune file, no `docs/requirements.md`,
no `docs/decisions.md`. Children 2, 3 and 4 carry those. The changed
files are inside `docs/`, `orchestration/` and `CLAUDE.md` — the path
list the node's note carries in place of a fence, which
[the specification](../specs/p6-n079-vivace-logic.md), "The fences",
puts there until the owner answers the root-fence ask.

## The criteria

The node's `criteria` field carries them, delivered at this close.
Their evidence is the pull request's changed files, the import record
at the commit the run ends at, the recorded output of the five
commands above, and `docs/classification.md` read against the pinned
methodology text — the same evidence
[the specification](../specs/p6-n079-vivace-logic.md), "The evidence
each criterion is met by", items 1 to 4, names for P6-N079.

## Asks

1. **What happens to `docs/status.md` §5.** After the import, §5
   "Next steps, in order" and `CLAUDE.md`'s "what is next" sentence
   both claim the role K-003, as RU-021 amends it, gives
   `orchestration/state.json` and its rendering `docs/backlog.md`.
   Options: (a) this node replaces §5 with one line pointing at
   `docs/backlog.md`, keeps §1 to §4, §6 and §7, and drops that claim
   from `CLAUDE.md`'s opening sentence, which slot 2 rewrites in full
   anyway; (b) this node changes neither, and the contradiction
   stands in vivace-logic until slot 2 merges; (c) `docs/status.md` is
   archived whole beside the hand-written Backlog and its live parts
   move into `docs/requirements.md`. Default: (a) — the node would
   otherwise ship a repository whose own first document contradicts
   the declaration the same pull request adds.

## Terms introduced

No terms introduced. "Slot" is the parent specification's, ratified
for P6-N001's specification and used here in that sense.

## References

[The plan of P6-N079](p6-n079-vivace-logic.md), children 1 to 6, and
[its specification](../specs/p6-n079-vivace-logic.md), the fields,
the evidence and the fences.
[The pilot's plan](pilot-enlistment-methodology-tools.md), child 2
(P4-N045), the precedent this node follows.
[How we work](../process/how-we-work.md), "Enlisting a repository";
[the state model](../process/state-model.md);
[the title rules](../process/node-titles.md). D204, D786, D787, D788,
K-003, K-004, RU-012, RU-019, RU-021, P4-N049.
