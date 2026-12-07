# The review rules (P6-N009)

Status: broken down (T983, 2026-12-07); specified by T981, planned by
T971, 2026-12-07. Slot C5 of [P6-N001](p6-n001-adoption-by-allegro.md).
Reader: the session that executes any of its four children, and the
reviewer of their check nodes and of this node's own. From the node's
note, P6-N001's plan and specification, and this repository's process
pages at `afedab5`. The owner settled the review rules on 2026-12-03, in
their own paragraph of the note ("4 all agreed"), which is the record;
this document reopens none of the six. It fixes the mechanism for the four
needing one, each answer and refusal, and the children, one repository
each.

## Outcome

A verify claim can withhold the worker's account, a verify is refused
to the session that closed the previous one, a parent is verified
against its specification's questions, and every round is kept as a
file.

## What exists today

- **The verify claim** answers the node's record whole, the claim's
  envelope — tasks with their summaries, the decisions on and above
  it, the standing ones (P2-N081) — and `pullRequests`: each pull
  request's number, title, description in full, head commit, mergeable
  state and check runs, read through the App (P2-N087, done
  2026-11-27). No diff, and no text of the node's documents, whose
  paths it names for the reviewer's checkout. Nothing reads a previous
  verify's session.
- **The check node** is added when a node enters `verifying`, which a
  `broken-down` parent does only once every work child is done, so
  rule 5's "after its children" already holds. **The verify close**
  records a summary, `findings` and, where there is one, the
  acceptance record (P6-N006) — no full report, no file for a round.
- **No review setting.** `orchestration/orchestrator.json`'s `fire`
  section is keyed by repository and then role, a trigger each.

## The setting and the withholding claim

Rule 1 is one setting and one switch: on, the claim is the work; off,
it is what it is today, which this project keeps on purpose (P2-N087),
so P2-N051 can compare the two regimes. A `review` section of
`orchestration/orchestrator.json`, read as its `fire`, `watch`,
`triager` and `measure` sections are — absent, malformed or wrongly
typed values reading as the defaults, never throwing:
`withholdWorkerAccount`, `false` as shipped and in this project's own
file, `true` in Allegro's; `diffBytes`, the cap on the patch, 40 000;
`documentBytes`, the cap on each document, 20 000.

While on, a `verify` step's claim answers, for the node:

- `files`: each pull request's changed files — path, status, a
  rename's two paths, lines added and removed — whatever the size.
- `patch`: the unified diff in that file order, cut at `diffBytes`
  with one line naming the characters and the files dropped.
- `criteria`: the text of the node's `docs.plan` and `docs.spec`, read
  through the App from the coordinating repository at the claim's
  commit, each cut at `documentBytes` with the same marker — whole
  documents bounded, not a list parsed out of them. `checks` stay as
  P2-N087 answers them today.

And it omits, each marked withheld rather than dropped, so the
answer's shape does not move with the setting: each pull request's
`description`, and the `summary` of every `execute` task on the node.
It keeps the `plan`, `specify` and `break down` summaries, rule 1
giving the reviewer the plan, and what a rework's claim says about the
failed round, which is the previous reviewer's account.

The reads are P2-N087's: through the App, at the claim, never fatal —
what could not be read is named with the reason and the claim still
commits. The acceptance check is in the node's record (P6-N006). The
blocks are bounded by their own two caps, not by the envelope's 24 KB
budget, so no reduction of it drops the diff.

## The refusal of a second verify by one session

Rule 3: a mend is read by another reviewer. `task_open` of a `verify`
step is refused when the caller's `session` is the session that closed
the check node's **previous verify** — the closed `verify` task on it,
latest by closing time, whose status is not `stale`. The refusal names
that task, its session and when it closed. It does not fire on the
first round, on a task closed `stale`, which the service closed and no
session did, or on one whose `session` is null; the answer names the
task it read and the case it found. No setting turns it off and no
project is exempt: rule 3 is unconditional, and P6-N001's criterion 9
reads it here too. A refused session stops; every fire starts a new
one (P2-N046).

## The higher review

Rule 5 in two parts: the questions, written when the node is
specified, and the fire, the owner's scheduled task. **The
questions.** A node carries `questions`: absent, or 1 to 10 strings of
at most 200 characters. A `specify` close applies it at `closed`, as
it applies `fence`, `acceptanceCheck`, `docs` and `next`; `node_add`
takes it, `node_update` corrects it. It counts as the
node's scope, and a `node_update` of it naming an open `execute` or
`verify` task is refused outright: the questions are no more the
worker's or the reviewer's to edit than the oracle is. A `specify`
close with `next: "break down"` is refused without them — an interior
node's check node has criteria to read nowhere else. A node broken
down before this ships carries none, and the claim names its
`docs.spec`. Ask 2 is where they live.

**The fire.** A check node is a higher review when its parent has work
children, derived at the claim and at the fire, carrying no new field.
Its claim answers the parent's `questions` and says so. The service
fires its `verify` through the `reviewer-higher` target of the node's
repository in `fire`, falling back to `reviewer` when none is
configured and saying in the fire report which it used. That target's
scheduled task, on a stronger model, is the owner's: ask 1.

## The review round as a file

Rule 6: every round kept in full where the owner can read it. A
`verify` close carries `report`, the round's full text: at least one
character, at most 60 000, refused over that naming the cap. It is
required at `closed`, `blocked` and `needs-judgment` — every round,
whichever way it went. A `stale` close, which no session makes,
carries none.

The service writes it, in the close's own commit, to the state
repository at
`orchestration/reviews/<verified node>/<round>-<task>.md`, the round
being the count of verify tasks on that check node including this one.
The file opens with the node, the check node, the task, status,
session, model, date and pull requests, then the report verbatim. The
path joins the service's own writable allowlist, the one place this
repository's CI guard reads (`service-owned-paths.ts`, P2-N141), so
the guard covers it once the pin moves and `.github/` does not change.
The renderings do not show it, so invariant 9 holds, and nothing
migrates. The node's page in the view links every round, newest first,
with its round number, task, status and date.

## The children

Four, three in the service and one for the pages, entered `specified`
by the break down step, T983, none needing a plan step of its own,
with this document as each child's `docs.plan` and [the review rules
in the service](../specs/p6-n009-review-rules-in-the-service.md) as
the three service children's `docs.spec`, which the specification
substituted for this node's own. P6-N006's cut — three service
children for one field — is the measure that these do not fit one
pull request; one repository per child is P6-N001's.

- **A1, P6-N050. The withholding claim.** The `review` section, the
  blocks under their caps, the omissions, and the reads that never
  fail a claim. `repository`: the service. `after`: none.
- **A2, P6-N051. The verify refusal and the higher review.** The claim
  refusal, the `questions` field, the fire target. `repository`: the
  service. `after`: A1, whose claim answers the questions.
- **A3, P6-N052. The review round as a file.** The close's `report`,
  the file, the view's links. `repository`: the service. `after`: none
  — it changes the close, not the claim (RU-018).
- **B, P6-N053. The review rules in the process pages.** `repository`:
  this repository. `after`: A1, A2 and A3, which it describes. Its
  fence is `p6-n009-pages`, derived from `orchestrator-repo` with
  `fence_add`, needing no approval.

The service children carry no fence: the registry holds none for
majodali/project-orchestrator-service, and a root fence there is the
owner's — D609, open on P5-N096, asks that, and this node does not ask
it again. Both repositories are in this project's approved scope
(RU-016), so no child waits for the owner (D204).

No child builds **rule 2**, P6-N006's and done, or **rule 4**, that
the session handing out the work writes no code, which needs no
mechanism: the service hands out the work and writes none, and for
Allegro each pull request and each conflict becomes a node (the note).
None starts a custom tool: the tool points are P6-N007's.

## Criteria

Checked at this node's own check node, after the four children; a
measurement is met by its record (RU-019).

1. The `review` section is read as the `fire`, `watch`, `triager` and
   `measure` sections are: absent, malformed or wrongly typed reads as
   the defaults and throws nothing; a test shows each of the three.
2. `withholdWorkerAccount` is false as shipped and in this project's
   own file, and a claim with it off answers today's, each description
   in full; a test shows the claim unchanged.
3. With it on, the claim carries every changed file of each pull
   request — path, status, a rename's two paths, lines added and
   removed — whatever the diff's size.
4. With it on, it carries the patch, cut at `diffBytes`, and the
   node's plan and specification at the claim's commit, cut at
   `documentBytes`, each cut marked; a test shows one over the cap.
5. With it on, it omits each description and every `execute` task's
   summary, marked withheld rather than dropped, and keeps the
   planning summaries and the failed round's record; tests show each.
6. A failed read of GitHub or of a document never fails a claim: the
   answer names what could not be read and why, and the claim commits;
   a test shows it.
7. The diff and the documents are bounded by their own caps, not by
   P2-N081's envelope budget, `shortened` naming every cut, and the
   pull request says how the two bounds sit together.
8. `task_open` of a `verify` step is refused when the caller's
   `session` closed the check node's previous verify, naming that
   task, its session and when it closed; it is not refused on the
   first round, on a task closed `stale`, or on one whose `session` is
   null, and the answer names the task it read. Tests show all four.
9. A node carries `questions`: absent, or 1 to 10 strings of at most
   200 characters; a `specify` close applies it at `closed`,
   `node_add` takes it and `node_update` corrects it.
10. A `specify` close at `closed` with `next: "break down"` is refused
    without `questions`, naming the node; `questions` counts as the
    node's scope, and a `node_update` of it while an open `execute` or
    `verify` task stands on the node is refused, naming it.
11. The check node of a parent with work children is a higher review,
    derived and carrying no new field: its claim answers the parent's
    `questions`, says so, and names its `docs.spec` where it has none.
12. The service fires such a check node's `verify` through the
    `reviewer-higher` target of the node's repository, falls back to
    `reviewer` when none is configured, and says which it used in the
    fire report; tests show both.
13. A `verify` close at `closed`, `blocked` or `needs-judgment` carries
    `report`, at least one character and at most 60 000; one without
    it is refused naming the node, one over the cap naming the cap.
14. The service writes each round to the state repository at
    `orchestration/reviews/<verified node>/<round>-<task>.md`, in the
    close's own commit, opening with the node, the check node, the
    task, status, session, model, date and pull requests, then the
    report.
15. That path is in the service's own writable allowlist, so this
    repository's CI guard covers it through
    `plugin/scripts/lib/service-owned-paths.ts` with no change to
    `.github/`, and `plan-state check` and invariant 9 pass over a
    tree carrying report files.
16. The node's page in the view links every round of it, newest first,
    with the round number, task, status and date.
17. `docs/process/task-loop.md` carries the withholding claim, the
    verify refusal, the higher review and the report file;
    `docs/process/state-model.md` carries `questions`;
    `.claude/agents/reviewer.md` says what a withholding claim gives
    and omits and that a refused verify is not retried, with `node
    plugin/scripts/sync_agents.ts --check` current; and
    `docs/vocabulary.md` carries a row per ratified term.
18. Build, tests, lint and format pass on each pull request, no
    existing test changes except to add, and no pull request changes a
    file the service owns.

## Asks

All four are parked: each is the owner's, none stops a step, and none
may leave this node finished unanswered.

1. **The scheduled task for the higher review.** Rule 5 wants the
   check node fired on a stronger model through its own scheduled
   task; the trigger and its secret are the owner's. Options: one per
   repository; one shared by every repository; reuse the reviewer's.
   Default: one per repository, falling back to the reviewer's until
   the owner gives it.
2. **Where the higher review's questions live.** Options: a
   `questions` field on the node, as above; a named section of the
   node's specification, read through the App and quoted; nothing in
   the state, the claim naming the specification. Default: the field.
   A2's criteria follow it, and another answer changes them at this
   node's specify step.
3. **This node's own repository.** P6-N009 carries `repository:
   majodali/project-orchestrator-service`, while its plan,
   specification and break down land here and its verification reads
   this repository's pages; D567 settled the same for P6-N006.
   Options: set it to majodali/project-orchestrator, the children
   naming the service repository themselves; leave it. Default: the
   first — a session may not change its own node's scope, so this is
   an ask.
4. **The three terms.** Ratify or strike **withholding claim**,
   **higher review** and **review report**, each with this document's
   wording and a vocabulary row (criterion 17). Options: ratify all
   three; ratify some and strike the rest; strike all three, the pages
   naming each in plain words. Default: ratify all three.

## Terms introduced

- **withholding claim**: a verify claim answered while
  `review.withholdWorkerAccount` is on, carrying the diff and the
  node's documents and omitting the pull request's description and the
  worker's close summaries.
- **higher review**: the verification of a node with work children,
  read against the questions its specification fixes, not criteria.
- **review report**: the full text of one review round, carried at the
  verify close and written as a file in the state repository.

Ask 4 ratifies or strikes all three. No other term is new: **mend**,
**state repository** and **acceptance check** have rows (2026-12-02),
and **the claim's envelope** is P2-N081's.

## References

P6-N001's note, for slot C5 and the owner's six review rules; its
[plan](p6-n001-adoption-by-allegro.md) and
[specification](../specs/p6-n001-adoption-by-allegro.md), for C5's
paragraph, the children's cut and its own check node's questions. [The
acceptance check](p6-n006-acceptance-check-on-a-node.md), [the
fence](p6-n005-fence-on-a-node.md), [the task
loop](../process/task-loop.md), [the state
model](../process/state-model.md), [the run](../process/runs.md), [the
vocabulary](../vocabulary.md). D204, D429, D567, D609, P2-N046,
P2-N051, P2-N071, P2-N081, P2-N087, P2-N141, P6-N006, P6-N007,
P6-N011, RU-016, RU-018, RU-019.
