# The acceptance check in the service (P6-N006, children A1 and A2:
P6-N043 and P6-N044)

Reader: the session that executes child A1, P6-N043, or child A2,
P6-N044, of P6-N006, and the reviewer of their check nodes. The break
down step, T902, 2026-12-06, entered both `specified`, each offering
`execute`, with no fence and with majodali/project-orchestrator-service
as its `repository`. Written by the specify step T840,
2026-12-05, and re-delivered by T890, 2026-12-06, with criterion 9 of
child A2 changed for the merge rule; [the specification of
P6-N006](p6-n006-acceptance-check-on-a-node.md), *Two tasks wrote
this*, says why there are two tasks. That document is the first of the
two, and carries the decisions, the children as field values, child
B's criteria and this node's own. One document carrying both would pass the 300-line bound
([how we work](../process/how-we-work.md), Documents).

What the field is, what the disjointness rule is, and what each close
refuses are [the plan of P6-N006](../plans/p6-n006-acceptance-check-on-a-node.md)
— *The field*, *The disjointness rule*, *The refusals at two closes*
and *What this node does not build, and what it cannot* — which this
document reopens nowhere and which both children read first. What is
here is the two criteria lists.

## Why there are two service children

The plan cut one service child and said the specify step re-cuts it as
P6-N005's specification re-cut its own if it will not fit one pull
request. It will not. The plan's child A carries a new node field
whose value is an object of three keys, a structural rule with its own
algorithm and its own invariant, three write refusals, a fourth check
at the execute close, and a record on a second close with its own two
refusals and its own bounding. The plan's estimate was that this is
about what P6-N020 carried; P6-N020 carried a field of one string,
three close checks and two GitHub reads, and this is more. So the cut
is: A1 is what a node carries and what a write refuses, A2 is what a
close refuses. Each child still has one repository, which is
P6-N001's requirement, and A2 waits for A1, there being no field to
check a close against before A1.

## Criteria of child A1 (P6-N043)

1. `acceptanceCheck` is a node field in the schema: `null`, or an
   object of `paths`, `command` and an optional `note`. `paths` is 1
   to 100 patterns in the fence's syntax ([the state
   model](../process/state-model.md), Fences), matched by the same
   `picomatch` configuration (D413), with a leading `!` refused,
   naming the pattern. `command` is 1 to 500 characters; `note` at
   most 500. Absent reads as `null`, and no state file is migrated.
2. `task_close` on a `specify` step at status `closed` takes
   `acceptanceCheck` and applies it with `docs`, `fence` and `next`;
   `node_add` takes it; `node_update` sets and clears it. A test
   covers each of the three.
3. `acceptanceCheck` counts as the node's scope: a close whose node's
   acceptance check differs from the task's `base` closes
   `needs-judgment` and gates the node, with a test.
4. `node_update` of `acceptanceCheck` naming an open `execute` or
   `verify` task on that same node is refused outright, naming the
   task, with a test for each of the two steps.
5. The disjointness rule is the plan's two cases, read against the
   fence resolved and every pattern's trailing `/` expanded to `/**`:
   an exclusion that covers the path, or divergence from every
   inclusion at a literal segment with no `**` segment before it.
6. The rule runs at the specify close, at `node_add`, and at
   `node_update` of either `acceptanceCheck` or `fence`. A pair not
   provably disjoint is refused with nothing committed, naming the
   path, the fence entry and which case failed. A test covers each of
   the four write paths.
7. The service's test output carries a refused write whose
   acceptance-check path is not provably disjoint from the node's
   fence, and an accepted write whose paths are, so the refusal is not
   unconditional.
8. A test fixes the rule's conservatism: `docs/oracle.sh` against a
   fence including `docs/*.md` is refused though the two are in truth
   disjoint, and the test names the two remedies — a derived fence
   narrowed off those paths, or an earlier node moving the files.
9. A node with no fence takes any acceptance check, and a node with no
   acceptance check is unaffected by the rule; a test covers each.
10. Invariant 16: where a node has both a fence and an acceptance
    check, every acceptance-check path is provably disjoint from the
    fence. Checked by `check` in the service and in CI, and listed in
    the state model's invariants by child B.
11. `plan-state check` passes over this project's state file and over
    every fixture: invariant 16 wedges no file, no node carrying an
    acceptance check yet.
12. `task_open`, `task_next` and `plan_read` answer a node's
    `acceptanceCheck` within the node's own record, which P2-N081
    answers whole and never reduces, with a test.
13. The service's tests, lint and type-check pass, and no test is
    skipped, weakened or deleted to reach green.

## Criteria of child A2 (P6-N044)

1. `task_close` on an `execute` step at status `closed` applies four
   checks in this order, before anything commits, stopping at the
   first that fires: scope changed, now counting `acceptanceCheck`;
   the base; a file inside the acceptance check; a file outside the
   fence.
2. The third check fires when the node has an acceptance check,
   whether or not it has a fence: refused with nothing committed,
   naming up to ten files inside the acceptance check and counting the
   rest. A rename counts both its paths; a deleted file counts like
   any other.
3. The service's test output carries a refused execute close naming a
   file inside the node's acceptance check, and an execute close that
   passed all four checks, so the refusal is not unconditional.
4. The third check reads the changed files P6-N005's read already
   fetches: no new GitHub request and no new App permission, shown by
   the test's recorded requests.
5. Not refused, each with a test: an execute close at `blocked` or
   `needs-judgment`, recorded with those files named in the answer; a
   `plan`, `specify` or `break down` close; and a node with no
   acceptance check.
6. `task_close` on a `verify` step takes `acceptance`: `command`, a
   string; `exitCode`, an integer; `output`, at least one character.
7. A `closed` verify close on a node with an acceptance check and no
   `acceptance` is refused, naming the node's command, with a test.
8. An `acceptance.command` not character-identical to the node's
   `acceptanceCheck.command` refuses the close, naming both, with a
   test.
9. `exitCode` is recorded and read by nothing: the test output carries
   a verification closed `closed` whose check exited non-zero, the
   node finishing as its effective merge rule decides — `done` under
   `on-green`, held for the owner under `owner-approves` ([the merge
   rule](../process/merging.md), P6-N008) — and the service judging
   the result nowhere (RU-019). The exit code changes neither
   outcome.
10. `output` is stored bounded: over 8,000 characters the first 4,000
    and the last 4,000 are kept and the middle replaced by one line
    counting the characters dropped; over 200,000 given, the close is
    refused naming the cap. A test covers each of the three sizes.
11. A verify close at `blocked` or `needs-judgment` records
    `acceptance` when given and notes its absence when not, and is
    never refused for want of it, with a test.
12. The acceptance record lives on the task, so a later task, the
    reviewer of the node above and the view read it where the task is.
13. A verify close on a node with no acceptance check is unchanged,
    with a test.
14. The service's tests, lint and type-check pass, and no test is
    skipped, weakened or deleted to reach green.

## References

[The specification of P6-N006](p6-n006-acceptance-check-on-a-node.md),
for the two decisions, the children as field values, child B's
criteria and this node's own. [The plan of
P6-N006](../plans/p6-n006-acceptance-check-on-a-node.md), for the
field, the rule, the refusals and the limits. [The fence in the
service](p6-n005-fence-in-the-service.md), for the matcher, the
admission rule and the execute close's three checks. [The state
model](../process/state-model.md), Fences and The invariants; [the
task loop](../process/task-loop.md), The execute close's three checks;
[the merge rule](../process/merging.md), for what finishes a node.
D413, D421, D531, D532, P2-N081, P6-N005, P6-N008, P6-N019, P6-N020,
RU-013, RU-019.
