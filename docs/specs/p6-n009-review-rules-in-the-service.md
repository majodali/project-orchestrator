# The review rules in the service (P6-N009, children A1 to A3)

Reader: the session that executes A1, A2 or A3, and the reviewer of
each one's check node. The companion of [the specification of
P6-N009](p6-n009-review-rules.md), which carries the children as
field values, child B's criteria and this node's own questions.
Written by the specify step T981, 2026-12-07, from [the
plan](../plans/p6-n009-review-rules.md) (T971) and the sources that
document names.

This document holds one thing: the criteria of the three service
children. The design is the plan's — *The setting and the withholding
claim*, *The refusal of a second verify by one session*, *The higher
review* and *The review round as a file* — and neither document
reopens it. Each child's work is in
majodali/project-orchestrator-service, and each carries no fence (the
specification, Notes on the fields).

## Why there are three service children

The plan cut them, and the measure is P6-N006's: three service
children for one field was the cut there, and these three are larger.
A1 changes what a claim answers; A2 changes what `task_open` refuses
and adds a node field with its own write rules; A3 changes what a
close carries and writes a file in the state repository. No two share
a code path, and A3 depends on neither (RU-018), so the cut also lets
A1 and A3 run alongside. One repository per child is P6-N001's
requirement (its specification, Notes on the fields).

## Criteria of child A1, the withholding verify claim

1. The `review` section of `orchestration/orchestrator.json` is read
   as the `fire`, `watch`, `triager` and `measure` sections are:
   absent, malformed, and a wrongly typed value each read as the
   defaults and throw nothing. The defaults are
   `withholdWorkerAccount` false, `diffBytes` 40 000 and
   `documentBytes` 20 000. A test shows each of the three cases.
2. With `withholdWorkerAccount` false — as shipped, and in this
   project's own file — a `verify` claim answers what P2-N087 answers
   today: each pull request's description in full and every task
   summary, with no `files`, `patch` or `criteria` block. A test
   compares the claim against today's shape.
3. With it true, the claim carries `files` for each pull request of
   the node: the path, the status, both paths of a rename, and the
   lines added and removed, for every changed file whatever the
   diff's size. A test shows a pull request whose patch is over
   `diffBytes` still answering every file.
4. With it true, the claim carries `patch`, the unified diff in that
   file order, cut at `diffBytes` with one line naming the characters
   and the files dropped. A test shows a patch over the cap and reads
   the marker's two counts.
5. With it true, the claim carries `criteria`: the text of the node's
   `docs.plan` and `docs.spec`, read through the App from the
   coordinating repository at the claim's commit, each whole document
   cut at `documentBytes` with the same marker. Tests show a document
   over the cap, and a node carrying only `docs.plan`.
6. With it true, the claim omits each pull request's `description`
   and the `summary` of every `execute` task on the node, each marked
   withheld rather than dropped, so the answer's keys do not move
   with the setting. A test reads the marks.
7. With it true, the claim keeps the `plan`, `specify` and `break
   down` task summaries, and whatever a rework claim says of the
   failed round. A test shows a rework claim on a node with a failed
   verification carrying the previous reviewer's account.
8. A failed read never fails a claim: a GitHub read that fails and a
   document that cannot be read are each named in the answer with the
   reason, the claim commits and the step is claimed. Tests show both.
9. `patch` and `criteria` are bounded by `diffBytes` and
   `documentBytes` alone, not by P2-N081's 24 KB envelope budget: a
   test shows an envelope reduced to its `shortened` marker with both
   blocks whole, and the pull request says how the two bounds sit
   together.
10. `checks` and the rest of P2-N087's answer are unchanged by the
    setting, and the node's acceptance check still reaches the
    reviewer in the node's own record (P6-N006).
11. The service's build, tests, lint and format pass; no existing
    test condition changes except to add; and the pull request
    touches no file of a project's state.

## Criteria of child A2, the verify refusal and the higher review

Criteria 4 to 7 and 9 rest on D614's default, the `questions` field.
An answer naming the specification's section, or nothing in the
state, changes those five and no other (the specification, What the
open asks leave).

1. `task_open` of a `verify` step is refused when the caller's
   `session` is the session that closed the check node's previous
   verify — the closed `verify` task on it, latest by closing time,
   whose status is not `stale`. The refusal names that task, its
   session and when it closed.
2. The refusal does not fire on the first round, on a previous verify
   closed `stale`, or on one whose `session` is null, and the answer
   names the task it read and the case it found. Tests show all four.
3. No setting turns the refusal off and no project is exempt: a test
   shows it on a project whose `review` section is absent, and the
   code reads no setting at that point.
4. A node carries `questions`: absent, or 1 to 10 strings of at most
   200 characters each. The schema refuses an empty list, eleven, an
   over-long string and a non-string, naming the bound. Absent reads
   as absent and no state file is migrated.
5. A `specify` close at `closed` applies `questions` as it applies
   `fence`, `acceptanceCheck`, `docs` and `next`; `node_add` takes it
   and `node_update` corrects it. Tests show each of the three.
6. `questions` counts as the node's scope: a `node_update` of it
   while an open `execute` or `verify` task stands on that node is
   refused outright, naming the task, and a change to it during
   another session's open task closes that task `needs-judgment` as a
   changed scope. Tests show both.
7. A `specify` close at `closed` with `next: "break down"` is refused
   unless the node carries `questions` once the close's own fields are
   applied, naming the node; the same close with `next: "execute"` is
   not refused. Tests show both.
8. The check node of a parent with work children is a higher review,
   derived at the claim and at the fire and carrying no new field in
   the state; a test shows the check node of a parent with no work
   child is not one.
9. A higher review's claim answers the parent's `questions` and says
   it is a higher review; where the parent carries none it names the
   parent's `docs.spec` instead. Tests show both.
10. The service fires a higher review's `verify` through the
    `reviewer-higher` target of the node's repository in `fire`,
    falls back to `reviewer` when none is configured, and the fire
    report says which target it used. Tests show both.
11. `reviewer-higher` is read as `fire`'s other targets are: absent,
    malformed or wrongly typed reads as the fallback and throws
    nothing.
12. The service's build, tests, lint and format pass; no existing
    test condition changes except to add; and the pull request
    touches no file of a project's state.

## Criteria of child A3, the review round as a file

1. A `verify` close carries `report`, the round's full text: at least
   one character and at most 60 000. A close over the cap is refused,
   naming the cap.
2. `report` is required at `closed`, `blocked` and `needs-judgment`:
   a close at each without it is refused, naming the node. A `stale`
   close, which no session makes, carries none and is not refused.
   Tests show all four.
3. The service writes the round to the state repository at
   `orchestration/reviews/<verified node>/<round>-<task>.md`, in the
   close's own commit and not a second one; a test reads the commit's
   tree.
4. `<round>` is the count of `verify` tasks on that check node
   including this one, so a reworked node's second round is `2`; a
   test shows two rounds of one check node side by side.
5. The file opens with the verified node, the check node, the task,
   the status, the session, the model, the date and the node's pull
   requests, then the report verbatim; a test reads the opening block
   field by field.
6. `orchestration/reviews/` is in the service's own writable
   allowlist, so a hand edit under it fails this repository's CI
   guard through `plugin/scripts/lib/service-owned-paths.ts` with no
   change to `.github/`, once the pin moves.
7. `plan-state check` passes over a tree carrying report files, and
   invariant 9 holds: no rendering shows a report, and nothing
   migrates.
8. The node's page in the view links every round of it, newest first,
   with the round number, the task, the status and the date; a check
   node with no round links none.
9. A verify close on a project whose state repository is another
   repository writes the file there, the state repository being where
   the state file lives (the term's row, 2026-12-02); a test shows a
   project whose work repository differs.
10. The service's build, tests, lint and format pass; no existing
    test condition changes except to add; and the pull request
    touches no file of a project's state beyond the report it writes
    in its own test fixtures.

## References

[The specification of P6-N009](p6-n009-review-rules.md), for the
children as field values, child B's criteria, the questions this
node's check node reads, the open asks and the known limits. [The plan
of P6-N009](../plans/p6-n009-review-rules.md), for the design of all
four mechanisms. [The acceptance check in the
service](p6-n006-acceptance-check-in-the-service.md), for the pattern
this document follows. [The task loop](../process/task-loop.md), The
check node, `task_open` is the claim and The verify close's acceptance
record; [the state model](../process/state-model.md), The data model
and The invariants. D609, D613, D614, D615, D616, P2-N081, P2-N087,
P2-N113, P2-N141, P6-N001, P6-N006, RU-018, RU-019.
