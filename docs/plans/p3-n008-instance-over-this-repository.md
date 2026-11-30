# This project's nodes in the outcome-and-edge form

Status: draft

<!-- K-007 contract: Status transitions draft → active → (superseded by
     X, because Y | closed → the record it delivers). Anything unmarked
     here is a live claim of current intent. Plan document of node
     P3-N008; `active` when the owner approves it at the gate it
     already carries. -->

Rewritten in place by T325, the `break down` step of node P3-N025, on
2026-11-30. The former draft, *The instance, over this repository*,
planned an instance of the archived Project model type over archived
documents; it is superseded, because the state file is this project's
planning and execution model (RU-021) and the type and the instance
are both archived. Git history keeps it.

Reader: the owner at this node's gate, and the sessions that plan and
execute it. It assumes
[the re-plan of line P3](p3-n025-outcomes-and-dependencies.md) and
[its specification](../specs/p3-n025-outcomes-and-dependencies.md),
[how we work](../process/how-we-work.md) and
[the state model](../process/state-model.md).

## What this node is now

Node P3-N008, child of P3-N002 (the comprehension model). The owner
kept it and restated it as child C4 of the re-plan (**D212**,
2026-11-30, option b), so it keeps its identifier, its gate and its
closed decisions.

Outcome: *Every node not `done` carries an evidence kind and a
labelled edge for each outcome it requires, the `done` nodes keep
their edges bare, and the record names what was not reconstructed and
why.*

It waits on the child that puts the evidence kind and the edge in the
schema, because there is nowhere to write either until then. Its work
is in this repository: the state file and one record document.

## Criteria

The six criteria of
[the specification](../specs/p3-n025-outcomes-and-dependencies.md),
section *C4*, each with its evidence kind. They are not restated here.
In short: the counts of the re-plan's §5 re-read at the commit the
task reads, whichever way they fall (RU-019); a required outcome on
every `after` entry of a node not `done`, and the `done` nodes' edges
left bare; an evidence kind on every live node's outcome; a record of
what was not reconstructed; the re-plan's §5 questions answered at
this gate first; and `plan-state check` green with the renderings
current.

## The decisions this node carries

D031 to D036, all closed on 2026-11-09 as *superseded by the rebuild:
not answered*. They settle nothing for the restated node: each was a
question about the archived instance — its specification, its three
execute tasks, the service repository's parts, plan and specification
documents as two resources, `docs/plan.md` as a hand rendering, and
entry headings. They are kept as the record of what was asked, not as
standing answers.

## What the plan step must settle

Three questions the re-plan's §5 leaves to this node, which its plan
step asks at this gate before any node is written:

1. **The project's own outcomes.** The removal test needs them: an
   outcome no edge requires is either a project outcome or a
   contribution to nothing. The five root nodes' outcomes are the
   closest thing the file holds, and no record says whether they are
   the project's.
2. **Whether the `done` nodes' edges are labelled at all.** Their
   plans are mostly archived, so labelling them reads history rather
   than plans. The re-plan proposes they stay bare, which answers the
   removal test for live nodes only.
3. **Whether a `done` node's outcome may be edited**, since it records
   what was accepted.

Its plan step also names how the carry is divided if it will not fit
one task, and what the record document is called.

## Bounds

No change to the service, to the schema or to any process page: the
schema is the child that precedes this one. This node writes nodes
through the service's tools under its own open task, and one record
document in this repository.
