# Project vocabulary

Reader: a fresh agent session, and the owner checking what a term
means. It assumes this project's [Classification](classification.md)
and [how we work](process/how-we-work.md).

This file holds one row per term of this project's own that is still
in use. A new term gets a row in the same pull request that introduces
it. A term the methodology vocabulary defines has no row here.

Pruned on 2026-11-14 (P4-N024, Pruned document set). The rule: a row
left when the document that defines it was retired with the dispatch
loop, or belonged to a node removed from the plan. Those rows, and the
terms that were never ratified, are in the
[retired terms](archive/vocabulary-retired.md), unchanged. The terms
of the P3 line stay, because the line is held, not retired; their
specifications are still in `docs/specs/`.

Row shape: the term with its `def-` anchor, its meaning in one
sentence, and the document that ratified it, with the date.

## Terms of the task loop

Defined in [the task loop](process/task-loop.md) and
[the state model](process/state-model.md); added 2026-11-14.

| Term | Meaning | Defined in |
|---|---|---|
| <a id="def-state-file"></a>state file | `orchestration/state.json`: the nodes, tasks and decisions of one project, written only by the orchestration service. | [the state model](process/state-model.md) |
| <a id="def-task"></a>task | One step on one node by one session, opened with `task_open` and closed with `task_close`. | [the task loop](process/task-loop.md) |
| <a id="def-check-node"></a>check node | The child the service adds when a node's work is done, on which the reviewer's `verify` step runs. | [the task loop](process/task-loop.md#the-check-node) |
| <a id="def-hold"></a>hold | A mark on a node, `gated` or `blocked`, with a reason, that keeps it and everything below it from offering a step until it is lifted: by the owner in the view, or, on the check node of a failed verification, by the rework's close. | [the state model](process/state-model.md) |
| <a id="def-standing-decision"></a>standing decision | A closed decision marked as a precedent, which every task receives at `task_open`. | [the state model](process/state-model.md) |
| <a id="def-view"></a>view | The web page the service serves, where the owner reads the plan, answers decisions, approves starts, lifts holds and accepts reviews. | [how we work](process/how-we-work.md#the-owners-decisions) |

## Ratified 2026-10-29

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-structural-conditions"></a>structural conditions (i) to (iii) of the navigation bound | The three conditions under which the navigation bound holds by construction: every starting point links the instance in its header, every resource entry has an anchor or a slug findable in one find, and every entry carries all five facets as labelled lines with its `spec:` and `risks:` lines as links. | [specification of P3-N002](specs/p3-n002-comprehension-model.md#the-navigation-bound), gate of 2026-10-29 |
| <a id="def-entry-test-conditions"></a>entry test conditions ET-1 to ET-4 | The four conditions a candidate for the common risk catalogue is put to: a cross-project precondition, mitigation by each project, an encounter evidenced here, and an applicability that can be written as an Article 4 header. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-entry-test), gate of 2026-10-29 |
| <a id="def-admit-merge-reject-defer"></a>admit, merge, reject and defer | The four outcomes a candidate takes under the entry test: a new entry, an encounter of an admitted entry, a rejection naming the failing condition, or a class held back because only ET-3 fails. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-entry-test), gate of 2026-10-29 |
| <a id="def-reaches-line"></a>reaches line | The field of a catalogue entry that names the kind of part of a project the failure occurs in. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-entry-shape), gate of 2026-10-29 |
| <a id="def-independent-encounter"></a>independent encounter | An encounter that is neither the same defect observed again nor found by the same investigation as another encounter of the entry. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-entry-shape), gate of 2026-10-29 |
| <a id="def-parts-enumeration"></a>parts enumeration | The committed list of this project's parts that the class-to-instance check reads, drawn from the checked Backlog entries of both repositories, the Plan register's `done` nodes, and a stated list of standing artifact classes. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-class-to-instance-check), gate of 2026-10-29 |
| <a id="def-covering-entry"></a>covering entry | A Risk register entry that cites a class and names a part, or names a scope the run argues contains the part. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-class-to-instance-check), gate of 2026-10-29 |
| <a id="def-genuine-omission"></a>genuine omission | An omission whose applicability argument is written, and whose run read a Risk register with complete citations. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-class-to-instance-check), gate of 2026-10-29 |
| <a id="def-run-record"></a>run record | The record of one run of the class-to-instance check, naming the commits of its three inputs, the date, and the role that ran it. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#the-class-to-instance-check), gate of 2026-10-29 |
| <a id="def-sweep-record"></a>sweep record | The record that gives every candidate for the catalogue its outcome, with each entry test condition answered. | [specification of P3-N003](specs/p3-n003-common-risk-catalogue.md#g-the-gate-reading), gate of 2026-10-29 |
| <a id="def-stop-predicate"></a>stop predicate | A W-001 stop condition written so that it names the artifact and the field it reads and yields stop or continue without a fresh judgment. | [specification of P3-N005](specs/p3-n005-sequence-mode.md#gate-record-2026-10-29), gate of 2026-10-29 |
| <a id="def-fails-closed"></a>fails closed | Said of a stop predicate: a missing input yields stop, never continue. | [specification of P3-N005](specs/p3-n005-sequence-mode.md#i-integration-invariants), gate of 2026-10-29 |
| <a id="def-addressee-of-an-ask"></a>addressee of an ask | The reader an ask in a task result names, the owner or the Orchestrator; an ask that names neither counts as the owner's. | [specification of P3-N005](specs/p3-n005-sequence-mode.md#decisions-for-the-gate), decision 11, gate of 2026-10-29 |
| <a id="def-member-of-a-sequence"></a>member of a sequence | A chunk the owner ratified into a sequence: one node, with the stages ratified for it. | [specification of P3-N005](specs/p3-n005-sequence-mode.md#gate-record-2026-10-29), gate of 2026-10-29 |
| <a id="def-relation-table"></a>relation table | Child A's table relating each methodology meta-review signal, and the review limit of ten rounds, to a W-001 condition, a `dispatch.md` containment rule, or "no counterpart". | [specification of P3-N005](specs/p3-n005-sequence-mode.md#i-integration-invariants), gate of 2026-10-29 |
| <a id="def-residue-table"></a>residue table | Child D's table checking the owner's asks clarification of 2026-09-17, part by part, against W-008 and the methodology's IR specification. | [specification of P3-N005](specs/p3-n005-sequence-mode.md#child-d-the-determination-on-w-001-and-the-artifact-or-the-argument), gate of 2026-10-29 |

## Ratified 2026-10-30

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-rendering"></a>rendering | A text produced from a source by a stated procedure, which adds no claim the source lacks and drops none the procedure says it carries. | [plan of P3-N007](archive/plans/p3-n007-type-declared-amendment-drafted.md#gate-record-2026-10-30-at-verifying), verifying gate of 2026-10-30; defined in [project-model.md](archive/process/project-model.md#def-rendering) |
| <a id="def-view-token"></a>view token | The credential the owner mints for the web view, held apart from the MCP bearer token and refused by the MCP endpoint. It was read-only as ratified; since 2026-11-10 the view also writes the owner's own actions (answer a decision, approve a start, lift a hold, accept a review), so it is a write credential for those. | [specification of P2-N003](archive/specs/p2-n003-owner-questions-and-plan-view.md#def-view-token), gate of 2026-10-30; the meaning as amended here, by the owner in conversation, 2026-11-17 |
| <a id="def-view-cookie"></a>view cookie | The signed cookie the sign-in route issues in exchange for the view token, which every other `/view` route requires. | [specification of P2-N003](archive/specs/p2-n003-owner-questions-and-plan-view.md#def-view-cookie), gate of 2026-10-30 |
| <a id="def-not-computable"></a>not computable | The web view's marking for a rendering, or an item of one, that the type's procedure cannot finish from the files at the page's commit, naming the file, the line and the missing input. | [specification of P2-N003](archive/specs/p2-n003-owner-questions-and-plan-view.md#def-not-computable), gate of 2026-10-30 |

## Ratified 2026-11-03

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-citation-test"></a>citation test | The rule that decides whether a Risk register entry carries a *Class* line for a class: the sweep recorded the entry as the source of a row that admits the class or merges into it, or the entry's text states the class's failure as its own subject. | [plan of P3-N011](archive/plans/p3-n011-sweep-and-omission-list.md#def-citation-test), gate of 2026-11-03 |
| <a id="def-delta-row"></a>delta row | A candidate row, labelled `DL-nn`, for a failure that a source recorded after the pass that read the source. | [plan of P3-N011](archive/plans/p3-n011-sweep-and-omission-list.md#def-delta-row), gate of 2026-11-03 |
| <a id="def-preview-mode"></a>preview mode | A mode of the service's local server that serves the view's pages from fixtures, so screenshots need no live data. | [plan of P2-N023](archive/plans/p2-n023-web-view-ux-refinement.md#def-preview-mode), 2026-11-03 |

## Ratified 2026-11-17

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-orchestrator-session"></a>orchestrator session | One long-lived session that starts and messages other sessions so that offered tasks keep moving, and does no node work itself. | The owner, in conversation, 2026-11-17, after the review of 2026-11-16; node P2-N027 plans it. Not the Orchestrator role of the retired dispatch loop, which is in the [retired terms](archive/vocabulary-retired.md). |
| <a id="def-delegation-brief"></a>delegation brief | The first message a session receives from the session that started it, naming the node, the step and the delegating session; the session claims that task without asking. Only the orchestrator role still sends one. | The owner, in conversation, 2026-11-17; defined in [how we work](process/how-we-work.md#the-three-ways-a-task-is-taken) |
| <a id="def-snapshot"></a>snapshot | The list of sessions the orchestrator's decision script reads: each session's identifier, title, creation time, status and model. | [specification of P2-N027](specs/orchestrator-session.md), S2; D080, 2026-11-17 |
| <a id="def-mark"></a>mark | Text the orchestrator session adds to a delegated session's title to record an action it carried out on that session. | [specification of P2-N027](specs/orchestrator-session.md), S2; D080, 2026-11-17 |
| <a id="def-pending-start"></a>pending start | A session that was started or sent work for a node and has not yet opened its task. | [specification of P2-N027](specs/orchestrator-session.md), S2; D080, 2026-11-17 |
| <a id="def-acted-file"></a>acted file | The watcher's local list of the action keys the orchestrator session has already carried out. | [specification of P2-N027](specs/orchestrator-session.md), S6; D080, 2026-11-17 |

## Proposed 2026-11-22

| Term | Meaning | Proposed in |
|---|---|---|
| <a id="def-project-path"></a>project path | The `/<owner>/<repo>` segment of a service endpoint that names which project a call is for. | [plan of P2-N026](plans/p2-n026-several-projects.md#terms-introduced), T228, 2026-11-22; the plan's report asks the owner to ratify or strike it |

## Ratified 2026-11-30

Introduced by [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md),
T319 on node P3-N025, and ratified by the owner as D216, 2026-11-30,
all seven.

| Term | Meaning | Defined in |
|---|---|---|
| <a id="def-verifiable-outcome"></a>verifiable outcome | A node's outcome sentence together with criteria that each record what shows the criterion is met. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §2 |
| <a id="def-evidence-kind"></a>evidence kind | Which of *enforced*, *run*, *observed* or *read* shows a criterion is met. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §2 |
| <a id="def-dependency-edge"></a>dependency edge | The labelled triple of delivering node, required outcome and requiring node. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §3 |
| <a id="def-required-outcome"></a>required outcome | The clause of an outcome sentence, or the numbered criterion, that a dependency edge names. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §3 |
| <a id="def-bare-edge"></a>bare edge | An edge carried from an `after` entry whose required outcome is not yet named. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §5 |
| <a id="def-project-outcome"></a>project outcome | An outcome the plan exists to deliver, which no node is required to consume. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §3 |
| <a id="def-removal-test"></a>removal test | The test that a node's outcome is required by some edge or is a project outcome, and that a `done` node is never removed on that test alone. | [the re-plan of line P3](plans/p3-n025-outcomes-and-dependencies.md), §3 |

## Ratified 2026-12-01, the merge watch

Introduced by [the plan of P2-N080](plans/p2-n080-deploy-report.md),
T321 on node P2-N080, and ratified by **D219** on 2026-12-01, which
took the plan's ask 3 with its default, "ratify both".

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-merge-watch"></a>merge watch | The journal record that the service merged to a commit whose own checks it has not yet seen finish. | [the plan of P2-N080](plans/p2-n080-deploy-report.md), §1, by D219 |
| <a id="def-post-merge-check"></a>post-merge check | A check run on the commit a merge produced, as distinct from the checks of the pull request that was merged. | [the plan of P2-N080](plans/p2-n080-deploy-report.md), §1, by D219 |

## Proposed 2026-12-01, the merge watch's three bounds

Introduced by
[the specification of P2-N080](specs/p2-n080-deploy-report.md), T339
on node P2-N080; that document's decision 5 asks the owner to ratify
or strike them.

| Term | Meaning | Proposed in |
|---|---|---|
| <a id="def-the-grace"></a>the grace | The 2 minutes after a merge in which a merge watch closes only on a passing or failing answer. | [the specification of P2-N080](specs/p2-n080-deploy-report.md), The three numbers |
| <a id="def-the-verdict-bound"></a>the verdict bound | The 60 minutes after a merge at which an unfinished merge watch closes anyway, reported if it was still running. | [the specification of P2-N080](specs/p2-n080-deploy-report.md), The three numbers |
| <a id="def-the-read-cap"></a>the read cap | The 10 open merge watches one check reads, oldest merge first. | [the specification of P2-N080](specs/p2-n080-deploy-report.md), The three numbers |

## Ratified 2026-12-01, the attached assistant

Introduced by [the plan of P5-N005](plans/p5-n005-attached-assistant.md),
T329 on node P5-N005; ratified by the owner as D231, 2026-12-01, which
struck *way A*, *way B* and *way C* (moved to the
[retired terms](archive/vocabulary-retired.md)).

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-attached-assistant"></a>attached assistant | The assistant session a person works in alongside a project, which talks to the owner, raises and closes decisions on their words, and may take a task itself or delegate one. | [the plan of P5-N005](plans/p5-n005-attached-assistant.md), Terms introduced; D231 |

## Proposed 2026-12-01, the state the service holds

Introduced by
[the plan of P2-N025](plans/p2-n025-service-state-store.md), T334 on
node P2-N025; the plan's ask A5 asks the owner to ratify or strike
them.

| Term | Meaning | Proposed in |
|---|---|---|
| <a id="def-held-state"></a>held state | The plan state the service keeps in its own store and answers from, accepted before anything is committed to GitHub. | [the plan of P2-N025](plans/p2-n025-service-state-store.md), Terms introduced |
| <a id="def-the-record"></a>the record | The five owned files in git: the durable, readable copy of the held state, no longer the authority on it. | [the plan of P2-N025](plans/p2-n025-service-state-store.md), Terms introduced |
| <a id="def-mirror"></a>mirror | The commit the service makes to bring the record level with an accepted version of the held state. | [the plan of P2-N025](plans/p2-n025-service-state-store.md), Terms introduced |
| <a id="def-version-marker"></a>version marker | The small stored object the browser reads to learn the held state changed, served without a Lambda call. | [the plan of P2-N025](plans/p2-n025-service-state-store.md), Terms introduced |
| <a id="def-divergence-report"></a>divergence report | The record and the view's notice that the record and the held state differ, naming the version, the commit and the paths. | [the plan of P2-N025](plans/p2-n025-service-state-store.md), Terms introduced |

## Ratified 2026-12-01, the break down offer and the step's repository

Introduced by [the plan of P2-N071](plans/p2-n071-break-down-and-repository.md),
T330 on node P2-N071, and ratified by the owner as **D239**, 2026-12-01,
all three.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-nextstep"></a>`nextStep` | The node field saying which step a `specified` node offers, `execute` or `break down`. | [the plan of P2-N071](plans/p2-n071-break-down-and-repository.md), Terms introduced; D239 |
| <a id="def-the-steps-repository"></a>the step's repository | The repository a step is claimed from and worked in — the coordinating repository for `plan`, `specify` and `break down`, and the node's own for `execute` and `verify`. | [the plan of P2-N071](plans/p2-n071-break-down-and-repository.md), Terms introduced; D239 |
| <a id="def-repositoryforstep"></a>`repositoryForStep` | The service function answering the step's repository. | [the plan of P2-N071](plans/p2-n071-break-down-and-repository.md), Terms introduced; D239 |

## Ratified 2026-12-01, the service's bounded answers

Introduced by
[the plan of P2-N081](plans/p2-n081-bounded-answers.md), T331 on node
P2-N081; ratified by the owner as D237, 2026-12-01. The rows were
first written by T362, the node's specify step, because the plan's
pull request did not carry them.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-answer-budget"></a>answer budget | The named maximum size of the bounded part of one tool answer, enforced by the service and measured by a test. | [the plan of P2-N081](plans/p2-n081-bounded-answers.md), Terms introduced; D237 |
| <a id="def-claims-envelope"></a>the claim's envelope | Everything `task_next` and `task_open` answer except the claimed node's own record. | [the plan of P2-N081](plans/p2-n081-bounded-answers.md), Terms introduced; D237 |
| <a id="def-node-index"></a>the node index | What bare `plan_read` answers: one compact line per node, with no note and no outcome. | [the plan of P2-N081](plans/p2-n081-bounded-answers.md), Terms introduced; D237 |

## Ratified 2026-12-01/02, watches and the triager

Introduced by [the specification of P5-N033](specs/p5-n033-watches-and-triager.md),
T484 on node P5-N033; *watch*, *triager* and the `WA-` prefix ratified
by the owner as **D337**, 2026-12-01; *mailbox* ratified by the owner,
2026-12-02; *wake comment* ratified by the owner as **D360**,
2026-12-02. *Successor session*, which the same specification raised,
was struck by **D346** and has no row.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-watch"></a>watch | A request that a stated condition on a node — a stage, a task, a decision, a pull request or quiet — wake the session that set it with a comment on its mailbox; unlike a [merge watch](#def-merge-watch), which the service tracks itself with no session to wake. | [specification of P5-N033](specs/p5-n033-watches-and-triager.md), The three tools; D337 |
| <a id="def-triager"></a>triager | The hourly session that sorts the five general events: it closes an open decision only when its kind is on `mayClose`, otherwise leaves it with a reason or sets a watch for the assistant, and notifies the owner once a batch. | [specification of P5-N033](specs/p5-n033-watches-and-triager.md), The triager's three outcomes; D337 |
| <a id="def-wa-prefix"></a>`WA-` prefix | The identifier prefix a watch is minted with, `WA-001` upward, distinct from `W-`, the methodology's rule prefix. | [specification of P5-N033](specs/p5-n033-watches-and-triager.md), The three tools; D337 |
| <a id="def-mailbox"></a>mailbox | A draft pull request, never merged, that one attached assistant session subscribes to and on which the service posts a wake comment. | [specification of P5-N033](specs/p5-n033-watches-and-triager.md), The mailbox; the owner, 2026-12-02 |
| <a id="def-wake-comment"></a>wake comment | The comment the service posts on a mailbox when a watch fires, carrying the watch's identifier and nothing else. | [specification of P5-N033](specs/p5-n033-watches-and-triager.md), The mailbox; D360 |

## Ratified 2026-12-01, the node a fired session is offered

Introduced by [the plan of P2-N113](plans/p2-n113-fired-session-node.md),
T380 on node P2-N113, and ratified by the owner as **D282**, 2026-12-01,
all three; and by [the specification of P2-N113](specs/p2-n113-fired-session-node.md),
T393, ratified as **D307**, 2026-12-01, all four.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-firedfor"></a>`firedFor` | The field `task_next` answers, naming the node and step the calling session was fired for and whether it is still on offer. | [the plan of P2-N113](plans/p2-n113-fired-session-node.md), Terms introduced; D282 |
| <a id="def-session-body"></a>session body | The text after the last underscore in a session identifier, by which the service matches a caller to a fire it recorded. | [the plan of P2-N113](plans/p2-n113-fired-session-node.md), Terms introduced; D282 |
| <a id="def-answered-fire"></a>answered fire | A fire the journal ties to a session that went on to open a task, so it is not a bare attempt. | [the plan of P2-N113](plans/p2-n113-fired-session-node.md), Terms introduced; D282 |
| <a id="def-parsetaskopens"></a>`parseTaskOpens` | The service function answering the journal's `task_open` claim lines. | [the specification of P2-N113](specs/p2-n113-fired-session-node.md), Terms introduced; D307 |
| <a id="def-matchfiredfor"></a>`matchFiredFor` | The service function answering the latest fire within the window for a caller. | [the specification of P2-N113](specs/p2-n113-fired-session-node.md), Terms introduced; D307 |
| <a id="def-answeredfires"></a>`answeredFires` | The service function answering a journal's answered fires. | [the specification of P2-N113](specs/p2-n113-fired-session-node.md), Terms introduced; D307 |
| <a id="def-pairbare"></a>`pairBare` | The service function answering a candidate's fires with the answered ones dropped. | [the specification of P2-N113](specs/p2-n113-fired-session-node.md), Terms introduced; D307 |

## Ratified 2026-12-01, the reading of a preview

Introduced by [the plan of P2-N116](plans/p2-n116-preview-read-by-service.md),
T390 on node P2-N116, and ratified by the owner as **D299**, 2026-12-01,
all three.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-a-reading"></a>a reading | What the service answers about a preview at one moment: its endpoint and project path, `GET /health`'s status, `service_identity`'s commit, the expected commit, and whether they agree. | [the plan of P2-N116](plans/p2-n116-preview-read-by-service.md), §1; D299 |
| <a id="def-expected-commit"></a>the expected commit | The pull request's current `merge_commit_sha`, what `preview.yml` deploys, read again at every reading rather than carried from the claim. | [the plan of P2-N116](plans/p2-n116-preview-read-by-service.md), §1; D299 |
| <a id="def-named-call"></a>a named call | One preview tool call a node's criteria name and the service makes, answered under a named answer budget ([P2-N081](#def-answer-budget)). | [the plan of P2-N116](plans/p2-n116-preview-read-by-service.md), §2; D299 |

## Ratified 2026-12-02/03, the adoption by Allegro

Introduced by [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md),
T553 on node P6-N001. The owner ratified the first ten in the attached
assistant session on 2026-12-02 and 2026-12-03 ("Ratified"; "both
terms ratified"; the five of Allegro's own on 2026-12-02); the record
of their words is P6-N001's note. Four of those ten — lane, oracle,
baseline and mend — are Allegro's terms, quoted in this plan, for
which the orchestrator builds no mechanism of its own.

The last four rows were added by T559, the break down step, on
2026-12-03. *gate* and *end report* are the two the plan's *Terms
introduced* asked for, which **D411** ratified with the plan's
wording; the specification's ask 3 put their rows in the next pull
request of this line that changes this repository, which is T559's.
*custom tool* and *tool point* are ratified in the same session
("record it; both terms ratified"), and the settlement that defines
them is in P6-N001's note.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-merge-rule"></a>merge rule | Two values, on a node and, as the project's own default, in `orchestration/orchestrator.json`, saying how pull requests reach the default branch: the node's own value when set, else the project's, else on-green; on-green merges at the verification's pass, owner-approves leaves the node for the owner's accept, a noticed hand merge or the owner's instruction. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C4; the owner, 2026-12-02; amended to name the project default by [the plan of P6-N008](plans/p6-n008-merge-rule-on-a-node.md), The field and its resolution |
| <a id="def-state-repository"></a>state repository | A repository that holds only one project's orchestrator state, journal and renderings, while every work node of that project carries the repository its work is done in. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C1; the owner, 2026-12-02 |
| <a id="def-acceptance-check"></a>acceptance check | What proves a node done: paths plus the command that runs them, written before the work and outside the node's fence, which the reviewer runs and reports. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C3; the owner, 2026-12-03 |
| <a id="def-fence"></a>fence | The one list of paths a node's task may touch, exclusion patterns allowed, everything unlisted forbidden, checked against the pull request's changed files at the execute close; it has a name in the project's registry and may serve several nodes. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C2; the owner, 2026-12-03; the name and registry added by [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md), D421, 2026-12-03 |
| <a id="def-parked-decision"></a>parked decision | A decision of the owner's that stops no step and blocks only the node's merge, opened by a task that meets a question which is the owner's and carries on with the rest. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C6; the owner, 2026-12-03 |
| <a id="def-run"></a>run | The work done under one budgeted node, from its first fire to its end report. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C6; the owner, 2026-12-03 |
| <a id="def-lane"></a>lane | Allegro's term: a set of paths a stream of tasks owns, which that project constructs from the fence and its own checks. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C2; the owner, 2026-12-02 |
| <a id="def-oracle"></a>oracle | Allegro's term for what this project calls an [acceptance check](#def-acceptance-check). | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C3; the owner, 2026-12-02 |
| <a id="def-baseline"></a>baseline | Allegro's term: a committed count that may only fall, lowered in a commit of its own; a ratchet command that measures one is an acceptance check. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), What the settlements did not cover; the owner, 2026-12-02 |
| <a id="def-mend"></a>mend | Allegro's term: a change that answers a reviewer's finding, which here is a rework task, read by another reviewer than the one whose finding it answers. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), The children, C5; the owner, 2026-12-02 |
| <a id="def-gate"></a>gate | A condition of the owner's that must be recorded as met before any node of majodali/allegro is executed. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), Terms introduced; D411 |
| <a id="def-end-report"></a>end report | The four-part report that closes a [run](#def-run), written from the records when the budgeted node finishes or its budget is reached. | [the plan of P6-N001](plans/p6-n001-adoption-by-allegro.md), Terms introduced; D411 |
| <a id="def-custom-tool"></a>custom tool | A workflow in a project's own repository that the service starts at a [tool point](#def-tool-point) in a node's life and whose pass or fail it reads; the service holds no checkout and runs no project command itself. | P6-N001's note, the custom-tools settlement; the owner, 2026-12-03 |
| <a id="def-tool-point"></a>tool point | One of the three points in a node's life at which the service starts a [custom tool](#def-custom-tool): before an execute task's close is accepted, at verification, and after the merge. | P6-N001's note, the custom-tools settlement; the owner, 2026-12-03 |

## Ratified 2026-12-03, the budget

Introduced by [the plan of P6-N010](plans/p6-n010-parked-decisions-and-runs.md),
T562 on node P6-N010; ratified by the owner as **D419**, 2026-12-03,
with the plan's wording.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-budget"></a>budget | The node field of a pull-request count, a date or both, which when reached stops the service firing anything under that node. | [the plan of P6-N010](plans/p6-n010-parked-decisions-and-runs.md), The budget; D419 |

## Ratified 2026-12-03, the fence's registry and shape

Introduced by [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md),
T579 on node P6-N005. *`fenceRequired`* ratified by the owner as
**D414**, 2026-12-03, with the plan's wording; *root fence*, *derived
fence*, *narrowing* and *registry* ratified as **D430**, 2026-12-03,
all four with the specification's wording (ask 4).

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-fencerequired"></a>`fenceRequired` | The project setting, false by default, that refuses to leave a node `specified` without a fence. | [the plan of P6-N005](plans/p6-n005-fence-on-a-node.md), Terms introduced; D414 |
| <a id="def-root-fence"></a>root fence | A fence written as its own list of patterns, which only the owner's approval adds. | [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md), Terms introduced; D430 |
| <a id="def-derived-fence"></a>derived fence | A fence written as another fence's name plus a selection of its entries and further exclusions, narrower than its parent by construction, added by a planner under its own task. | [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md), Terms introduced; D430 |
| <a id="def-narrowing"></a>narrowing | A change that removes a path a fence included, as against widening, which adds one. | [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md), Terms introduced; D430 |
| <a id="def-registry"></a>registry | `fences`, the project's named fences, in the state file. | [the specification of P6-N005](specs/p6-n005-fence-on-a-node.md), Terms introduced; D430 |

## Ratified 2026-12-03, the preview reservation

Introduced by [the specification of P2-N121](specs/p2-n121-preview-reservation.md),
T703 on node P2-N121; ratified by the owner as **D475**, option B,
2026-12-03, which struck *baseline* (the existing row keeps Allegro's
meaning) and named the reset document *the reset state* instead.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-preview-reservation"></a>preview reservation | The one open task that holds a previewed repository's preview stack. | [the specification of P2-N121](specs/p2-n121-preview-reservation.md), §1; D475 |
| <a id="def-reserving-task"></a>reserving task | The task that holds a preview reservation. | [the specification of P2-N121](specs/p2-n121-preview-reservation.md), §1; D475 |
| <a id="def-reset-state"></a>reset state | The state document a reset writes a fixture project back to. | [the specification of P2-N121](specs/p2-n121-preview-reservation.md), §4; D475 |

## Ratified 2026-12-03, finding kind

Introduced by [the specification of P6-N011](specs/p6-n011-what-a-run-measures.md),
T632 on node P6-N011; ratified by the owner as **D452**, 2026-12-03,
with the six: `criterion-unmet`, `defect`, `test-gap`, `process`,
`documentation`, `cost`.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-finding-kind"></a>finding kind | The name a verify close gives one of its findings, drawn from the set the project's settings fix: `criterion-unmet`, `defect`, `test-gap`, `process`, `documentation`, `cost`. | [the specification of P6-N011](specs/p6-n011-what-a-run-measures.md), Terms introduced; D452 |

## Ratified 2026-12-05, the acceptance check's own terms

Introduced by [the plan of P6-N006](plans/p6-n006-acceptance-check-on-a-node.md),
T820 on node P6-N006; ratified by the owner as **D531**, 2026-12-05,
both, with the plan's wording.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-disjointness-rule"></a>disjointness rule | The structural rule that admits a node's acceptance check only when every path of it is provably disjoint from the node's fence. | [the plan of P6-N006](plans/p6-n006-acceptance-check-on-a-node.md), Terms introduced; D531 |
| <a id="def-acceptance-record"></a>acceptance record | What a verify close carries on a node with an acceptance check — the command run, its exit code and its bounded output. | [the plan of P6-N006](plans/p6-n006-acceptance-check-on-a-node.md), Terms introduced; D531 |

## Ratified 2026-12-07, the deployment wait

Introduced by [the plan of P5-N096](plans/p5-n096-deployment-wait.md),
T939 on node P5-N096, and ratified by the owner as **D591**,
2026-12-07, as written.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-deployment-wait"></a>deployment wait | The period in which GitHub holds a workflow run at a job whose environment requires a reviewer, from the service first reading it to the first read that no longer finds it held. | [the plan of P5-N096](plans/p5-n096-deployment-wait.md#terms-introduced), by D591 |

## Ratified 2026-12-07, the plan line

Introduced by [the plan of P5-N099](plans/p5-n099-plan-line-names.md),
T935 on node P5-N099: the term is the plan's, not a decision's (the
specification's Terms introduced), and this row is added by child B's
criterion 16.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-plan-line"></a>plan line | The `P<n>` namespace a node's identifier begins with, which `node_add`'s `line` argument names and `highWater` counts. | [the plan of P5-N099](plans/p5-n099-plan-line-names.md#the-field) |

## Ratified 2026-12-07, the review rules

Introduced by [the plan of P6-N009](plans/p6-n009-review-rules.md),
T971 on node P6-N009, and ratified by the owner as **D616**,
2026-12-07: *higher review* and *review report* with the plan's
wording; the third, the plan's *withholding claim*, renamed **blind
review claim** by the owner, its definition unchanged (the setting's
key keeps the name `withholdWorkerAccount`).

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-blind-review-claim"></a>blind review claim | A verify claim answered while `review.withholdWorkerAccount` is on, carrying the diff and the node's documents and omitting the pull request's description and the worker's close summaries. | [the plan of P6-N009](plans/p6-n009-review-rules.md), Terms introduced; D616 |
| <a id="def-higher-review"></a>higher review | The verification of a node with work children, read against the questions its specification fixes, not criteria. | [the plan of P6-N009](plans/p6-n009-review-rules.md), Terms introduced; D616 |
| <a id="def-review-report"></a>review report | The full text of one review round, carried at the verify close and written as a file in the state repository. | [the plan of P6-N009](plans/p6-n009-review-rules.md), Terms introduced; D616 |

## Ratified 2026-12-07, the title round

Introduced by [the specification of P5-N093](specs/p5-n093-whole-tree-titles.md),
T932 on node P5-N093, and ratified by the owner as **D586**, 2026-12-07,
as written.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-title-round"></a>title round | One pass in which every work-node title in the plan is read in tree order against the plan's six tests, the renames that pass them proposed to the owner as one decision, and the answer applied. | [the specification of P5-N093](specs/p5-n093-whole-tree-titles.md#what-a-title-round-is), by D586 |

## Ratified 2026-12-06/07, the improvement loop

Introduced by [the plan of P5-N101](plans/p5-n101-continual-improvement.md),
T947 on node P5-N101. *Improvement entry* and *improvement review* are
the owner's own two, ratified in the node's note, 2026-12-06; the
other five — *ideal flow*, *adherence*, *departure*, *value measure*
and *bare fire* — ratified by the owner as **D608**, 2026-12-07, all
five as written. This row is added by child 9, node P5-N119.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-improvement-entry"></a>improvement entry | One recorded piece of friction on the project's improvement list, `improvements` in the state file. | The owner, in P5-N101's note, 2026-12-06 |
| <a id="def-improvement-review"></a>improvement review | The review that reads the improvement list, the measures and the whole tree, and proposes at most five improvements to the owner. | The owner, in P5-N101's note, 2026-12-06 |
| <a id="def-ideal-flow"></a>ideal flow | A named record of a process's ordered steps and its bounds, against which the service measures the real flow. | [the plan of P5-N101](plans/p5-n101-continual-improvement.md), Terms introduced; D608 |
| <a id="def-adherence"></a>adherence | The share of a flow's runs inside its bounds, with the entries attached to that flow counted against it. | [the plan of P5-N101](plans/p5-n101-continual-improvement.md), Terms introduced; D608 |
| <a id="def-departure"></a>departure | One run's excess over a flow's bounds, or one recorded instance of searching, delay or distraction within it. | [the plan of P5-N101](plans/p5-n101-continual-improvement.md), Terms introduced; D608 |
| <a id="def-value-measure"></a>value measure | One of the project's fixed measures, each naming the value it returns, its unit and its direction. | [the plan of P5-N101](plans/p5-n101-continual-improvement.md), Terms introduced; D608 |
| <a id="def-bare-fire"></a>bare fire | A fire whose session opened no task. | [the plan of P5-N101](plans/p5-n101-continual-improvement.md), Terms introduced; D608 |

## Ratified 2026-12-08, no route to the worker's account

Introduced by [the plan of P6-N068](plans/p6-n068-no-route-to-the-worker.md),
T1135 on node P6-N068, and ratified by the owner as **D693**,
2026-12-08, both as written.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-blind-read"></a>blind read | A read of the service made, while `review.withholdWorkerAccount` is on, for the blind reviewer of a node under verification — the claim, and `plan_read` or `open_decisions` named with that reviewer's session. | [the plan of P6-N068](plans/p6-n068-no-route-to-the-worker.md), Terms introduced; D693 |
| <a id="def-worker-raised-decision"></a>worker-raised decision | A decision whose origin task is an `execute` task on the node it sits on. | [the plan of P6-N068](plans/p6-n068-no-route-to-the-worker.md), Terms introduced; D693 |

## Ratified 2026-12-08, lead time's correlation

Introduced by [the plan of P5-N121](plans/p5-n121-lead-time-correlation.md),
T1077 on node P5-N121, and ratified by the owner as **D664**,
2026-12-08, all four as written.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-complexity-level"></a>complexity level | A node's place on the project's fixed five-level complexity scale, estimated before its work begins. | [the plan of P5-N121](plans/p5-n121-lead-time-correlation.md), Terms introduced; D664 |
| <a id="def-delivered-value"></a>delivered value | The owner's rating of what a node's outcome was worth, on a fixed five-level scale, recorded once the node is delivered and never inferred. | [the plan of P5-N121](plans/p5-n121-lead-time-correlation.md), Terms introduced; D664 |
| <a id="def-basis"></a>basis | Where a complexity or a delivered value came from — an estimate entered by hand, or a reading from the project's target domain model. | [the plan of P5-N121](plans/p5-n121-lead-time-correlation.md), Terms introduced; D664 |
| <a id="def-inherited-value"></a>inherited value | A delivered value a node reads from its nearest rated ancestor, having none of its own. | [the plan of P5-N121](plans/p5-n121-lead-time-correlation.md), Terms introduced; D664 |

## Ratified 2026-12-07, the tool run

Introduced by [the plan of P6-N007](plans/p6-n007-tool-points-on-a-node.md),
T1021 on node P6-N007, and ratified by the owner as **D611**,
2026-12-07, the row added by [P6-N007's
child B](specs/p6-n007-tool-points-in-the-pages.md), criterion 11.
The row's wording is the corrected one (D722, 2026-12-14): D611
ratified "recorded as a journal line and never in the state file", and
a `verify` close in fact records its verdicts on its task.
*custom tool* and *tool point*, above, are unchanged and still match
what P6-N007's children A1 to A4 built.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-tool-run"></a>tool run | One start of a custom tool at a tool point and the verdict the service later read for it. The `tool-run`/`tool-run-closed` line pair is the journal's alone, at all three points, for good; separately, a `verify` close also records its verdicts on its own task, as that task's `toolRuns` field in the state file, where they stay once the task is closed. | [the plan of P6-N007](plans/p6-n007-tool-points-on-a-node.md), Terms introduced; D611 |

## Ratified 2026-12-07, the criterion verdict and criterion status

Introduced by [the plan of P5-N092](plans/p5-n092-criterion-status.md),
What this plan asks the owner, ask 3; ratified by the owner as
**D625**, 2026-12-07, both with the plan's wording.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-criterion-verdict"></a>criterion verdict | A reviewer's judgement on one criterion at a verify close, met, not met or not assessed, recorded on the verify task. | [the plan of P5-N092](plans/p5-n092-criterion-status.md), What this plan asks the owner; D625 |
| <a id="def-criterion-status"></a>criterion status | What the table's status column shows for one row: the criterion verdict, or the last result of the test that implements the criterion. | [the plan of P5-N092](plans/p5-n092-criterion-status.md), What this plan asks the owner; D625 |

## Ratified 2026-12-08, the diagnosis of a service error

Introduced by [the plan of P2-N262](plans/p2-n262-service-errors.md)
and [its specification](specs/p2-n262-service-errors.md), T1100 on
node P2-N262. The plan's four terms were ratified by the owner as
**D659**, 2026-12-08, all four; the specification's three were
ratified as **D675**, 2026-12-08, all three.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-service-error"></a>a service error | A failure the service catches, or is killed by, while answering a request; never a refusal, which is an answer in words the plan does not allow. | [the plan of P2-N262](plans/p2-n262-service-errors.md), Terms introduced; D659 |
| <a id="def-error-line"></a>an error line | The one JSON log line written for a service error. | [the plan of P2-N262](plans/p2-n262-service-errors.md), Terms introduced; D659 |
| <a id="def-errors-page"></a>the errors page | `/view/<owner>/<repo>/errors`, the UI's list of a project's service errors, newest first. | [the plan of P2-N262](plans/p2-n262-service-errors.md), Terms introduced; D659 |
| <a id="def-devops-agent"></a>the devops agent | The role page whose sessions diagnose service errors through the read-only tool, holding no AWS credential. | [the plan of P2-N262](plans/p2-n262-service-errors.md), Terms introduced; D659, defined in `.claude/agents/devops.md` |
| <a id="def-log-envelope"></a>the log envelope | The single set of keys that both the write-step line and the error line carry, so one query selects both. | [the specification of P2-N262](specs/p2-n262-service-errors.md#2-the-log-line-one-envelope-two-events), Terms introduced; D675 |
| <a id="def-allowlist-of-shapes"></a>the allowlist of shapes | The rule that only the service's own JSON lines and the platform's own `START`, `END`, `REPORT` and `Task timed out` lines are ever shown; anything else is withheld. | [the specification of P2-N262](specs/p2-n262-service-errors.md#9-what-is-never-shown), Terms introduced; D675 |
| <a id="def-request-scope"></a>the request scope | The per-request identifier and project, set once by the app and read by the log helper. | [the specification of P2-N262](specs/p2-n262-service-errors.md#3-where-the-identifier-comes-from), Terms introduced; D675 |

## Ratified 2026-12-14, the criterion test and tool report

Introduced by [the plan of P5-N128](plans/p5-n128-test-result-on-a-criterion.md),
What this plan asks the owner, ask 3; ratified by the owner as
**D728**, 2026-12-14, both with the plan's wording.

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-criterion-test"></a>criterion test | The automated test a criterion names as its implementation, held as that criterion's `test`. | [the plan of P5-N128](plans/p5-n128-test-result-on-a-criterion.md), What this plan asks the owner; D728 |
| <a id="def-tool-report"></a>tool report | The per-test report one tool run carries, read at the point D624 names and judged by nobody. | [the plan of P5-N128](plans/p5-n128-test-result-on-a-criterion.md), What this plan asks the owner; D728 |

## Ratified 2026-12-29, the standard set

| Term | Meaning | Ratified in |
|---|---|---|
| <a id="def-standard-set"></a>standard set | The copied session files (hooks, the service-owned-file guard and the three role pages) the vendoring generator gives any orchestrated repository that has no entry of its own. | [Onboarding a project](process/onboarding.md), Simplifications planned; P6-N088's note; the owner, 2026-12-29 ("Ratify standard set") |
