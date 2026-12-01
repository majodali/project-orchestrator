# The service's held state, a bounded journal and a deploy write check — specification

Status: active (the owner answered its asks as D262 to D265, 2026-12-01;
broken down into P2-N133 to P2-N138 by T444)

<!-- K-007 contract: Status transitions draft → active → (superseded
     by X, because Y | closed → Backlog entry). This is node P2-N025's
     specification: `active` at the owner's acceptance,
     `closed → Backlog entry` when the node is `done`. -->

Node **P2-N025**, child of [the orchestration
service](../plans/orchestration-service.md), specifying the outcome its
[plan](../plans/p2-n025-service-state-store.md) fixed (T334). The plan
decided *what* and *why* — the target form's five rules, six parts in
order, 20 criteria, three owner actions, the records superseded — and
D242 to D246 ratified the direction, the S3-and-DynamoDB store, the held
state's authority, the order and the five terms. That is cited, not
retold; this is a separate file because the plan stands at its 300-line
bound ([how we work](../process/how-we-work.md)). It answers the three
things the plan left open: the owner's further mitigation and where it
goes; how the marker reaches the browser without a Lambda call (C3); and
how criterion 5's deliberate failure is produced (C2). Written against
majodali/project-orchestrator-service at `989e9bf`, its `main` read
2026-12-01, and this repository at `0b1b6f8`; every file, symbol and
line cited was read there.

## The owner's further mitigation, made explicit

The owner, 2026-12-01, in the node's note: "An additional mitigation we
could adopt against divergence is to listen for changes on Github, so
unexpected commits are noted and alerted to the user before they become
a conflict."

**What it asks for.** A push to the default branch that touches one of
the five owned files and that the service did not make is an
**unexpected commit**, noted when the push arrives and shown to the
owner at once as an alert, before any write of the service's meets it.
That is earlier and different from criterion 15's divergence, which the
mirror finds at its next write.

**It can come before C4, and should.** Criterion 18 needs three things
and none is C4's: a route the push reaches (template.yaml,
src/httpApp.ts), the webhook secret (O-N025-3, the owner's), and
somewhere to put the alert the browser already reads — C3's version
marker. Detection needs no held state either: the service knows its own
commits two ways, the push payload's `sender` being the App's bot (the
git writer sets no `author` or `committer`,
src/planRegister/gitWriter.ts, `commitFiles`), and the marker's record
of the last SHA the service wrote. So C5 moves to **after C3, before
C4**, and C3's safety poll goes with it, months earlier than it
otherwise would. That changes the order D245 approved, so it is ask A6,
not a decision taken here; C5 keeps `start: approve` on either answer,
because O-N025-3 is a credential only the owner holds, so nothing starts
unasked while A6 is open.

**Before the route exists**, three things hold and the third is the gap.
(1) A hand change arriving by pull request is refused:
`.github/workflows/checks.yml`, step "Service-owned files untouched",
fails any pull request whose diff touches the five paths; its `if:
github.event_name == 'pull_request'` means it says nothing about a
direct push. (2) A direct push to `main` that leaves the state invalid
turns the `main` run of `npm run check` red (checks.yml also runs on
`push: branches: [main]`) — a red run, not an alert. (3) A direct push
that leaves the state valid is adopted silently: nothing reports it and
the view renders it, because the view reads the state file at the page's
commit (src/view/stateRead.ts). That is the gap C5 closes; from C3 the
safety poll narrows it, a head the marker does not name as the service's
own showing as an alert at that poll's period rather than at once. Until
then the standing answer is the process's own: nobody edits the five
files by hand ([how we work](../process/how-we-work.md), The plan and
its one writer), whose authority clause C6 corrects, not its rule.

## C1 — a bounded journal

**The shape.** The journal rotates by calendar month into
`orchestration/journal/YYYY-MM.jsonl`, and a write appends to the
current month's file only. The existing `orchestration/journal.jsonl`
(882,582 bytes, 1,916 lines from 2026-08-25) is **frozen in place** as
the record up to the cutover commit and never written again: freezing
beats splitting because `commitFiles` has no delete, and criterion 2 is
met by a file still there.

**The code.** `JOURNAL_PATH` (src/model/store.ts) becomes a function of
the write's date. `WRITABLE_PATHS` stops being a `Set` and becomes a
predicate: the four other paths, plus any path matching
`^orchestration/journal/\d{4}-\d{2}\.jsonl$`, and the frozen file
readable but not writable — the widening criterion 2 names, and no
wider. Both append paths change: `write`, which reads the journal to
append one `state-written` line, and `appendJournalLine`, which carries
the ledger's `fired`, `fire-429` and `fired-session` lines. One runtime
reader exists, src/fire/run.ts:143's `store.readJournalAt` feeding
src/fire/ledger.ts; it reads the current month's file and the previous
month's, concatenated, bounding its read at two periods and satisfying
criterion 3. The other reader, `plan-state import`
(src/model/cli.ts:150), is a one-off that already ran, and `checkState`
(src/model/check.ts) never reads the journal, so `npm run check` and the
renderings are untouched by the rotation.

**The methods.** Criterion 1: bytes read and committed per write,
counted by a test before and after, bounded by one period and not
growing with the number of periods; today 1,695,146 read and 2,057,248
committed, and at 9,006 bytes a day a month's file is some 270 KB,
recorded whichever way it falls (RU-019). Criterion 2: lines counted
across the frozen and period files against the count before. Criterion
3: a fixture with a `fired` line in the previous month.

## C2 — a write check in the deploy

**The write.** `scripts/smoke-test.sh` gains check 5: `task_open` on a
named node and step of the fixture project
majodali/orchestrator-preview, then `task_close` with status `stale`.
`stale` advances nothing — `task_open` moves no node for a `plan` or
`specify` step, and a `stale` close leaves the node offering the same
step — so the fixture converges back but for the task record and two
journal lines. The check names the node and step it expects and fails
naming both when the fixture does not offer them (RU-013). It needs the
endpoint path `/mcp/majodali/orchestrator-preview`, which exists only
once the fixture is in `MCP_PROJECTS` (src/projects.ts) — owner action
**O-N025-2** — and runs after checks 1 to 4 and before the "Promote —
repoint live" step of `.github/workflows/deploy.yml`, already ordered
after the smoke test and already printing `live`'s version each side.

**Criterion 5's deliberate failure** is two Deploy runs on `main`: the
pull request adding check 5 merges and its run is green; a second,
deliberate pull request points check 5 at a project the deployment does
not serve, its run goes red at the smoke step, the promote step never
runs, and the log shows `live` unmoved; a third reverts it. `live` stays
pinned to the last good version throughout
(test/deployScriptLivePinning.test.ts), and across all three runs this
repository's `orchestration/state.json` is unchanged on `main`, because
the write only ever addresses the fixture's endpoint path. Reddening a
Deploy run deliberately is the owner's call: ask A8.

## C3 — the view off GitHub

**The marker.** One object per project, `version/<owner>/<repo>.json`,
carrying `{version, sha, writtenAt, serviceSha, unexpected}`, written by
the service in the same act as a write and read by the browser in place
of `GET /view/version`. S3 is strongly read-after-write consistent for
overwrites, so a write is visible to the next poll, and with `POLL_MS`
at 3,000 ms (src/view/appScript.ts:50) that keeps criterion 7's five
seconds.

**How it reaches the browser with no Lambda call.** The owner named
"content stored in S3 (via API gateway)". API Gateway's HTTP API — the
one this stack uses (`AWS::Serverless::HttpApi`, template.yaml) — has no
S3 service integration; only a REST API does, a second API type to
deploy and route. The recommendation is instead a **presigned GET URL**
for the marker key, handed to the page in its HTML at load, polled
directly by `appScript.ts`, refreshed by one call to `/view/version` on
a 403: no new API type, no public object, no Lambda per poll, and it
serves a private project as well as a public one (P2-N026 serves
several; majodali/project-orchestrator is public today). It departs from
the shape the owner named, so it is ask A7.

**The safety poll**, until C5, is one low-rate poll of the default
branch's head, so a change made in GitHub by hand still reaches an open
page: period 60 s, two GitHub requests each (`fetchDefaultBranch` and
`resolveCommitSha`, src/planRegister/registerFetcher.ts:189 and :208),
so 120 an hour against the 5,000 limit however many tabs are open — the
bound criterion 8 asks be stated. Criteria 6 to 8 are measured as
requests per hour of one open tab before and after, by the method of
[the view's target form](p5-n003-view-target-form.md) (today 1,200 polls
and some 2,400 requests an hour, the cache capping the GitHub side at
1,800), stated beside the limit. The target is zero caused by an open
page while the plan does not change.

## C4 — the held state

**The resources**, all new and all declared in template.yaml: one S3
bucket; one DynamoDB table, partition key `project` (`owner/repo`),
attributes `version`, `currentKey`, `mirroredVersion`, `lastMirroredSha`
and `pendingSince`; one SQS FIFO queue with `MessageGroupId` the
project, and its dead-letter queue. The function's IAM policy grants
only `secretsmanager:GetSecretValue` on `agent/project-orchestrator*`
(template.yaml:297-302), so each brings its own statement. A lifecycle
rule expires per-version state objects after 30 days; `current.json` is
kept.

**The write path.** `StateStore.write` keeps `checkState` first and
unchanged (criterion 10), writes `state/<owner>/<repo>/<version>.json`,
then takes the version with a DynamoDB conditional update (`version =
:expected`) — the compare-and-set the ref update performs today, whose
failure is what `GitConflictError` is now: read again and retry
(criterion 11). Then the marker, one FIFO message, the answer. No GitHub
call is in that path (criterion 9, counted by the method of
test/viewActionLatency.test.ts against today's 16 round trips).

**The mirror** is the queue's consumer, the same function on a second
event source. It commits one accepted version through the existing
`commitFiles` — state file, three renderings and journal lines in one
commit, so `npm run check` passes at every commit CI reads (criterion
14) — then advances `mirroredVersion`. Retries are the queue's: five
receives, the consumer setting visibility to 30, 60, 120, 300 and 600
seconds for explicit backoff, then the dead-letter queue, whose depth is
a divergence report (criterion 12, proven by a test whose first attempts
fail). Before each commit it compares the branch head with
`lastMirroredSha`: a head the service did not write is a divergence
naming the commit, the paths and the version, neither overwritten nor
adopted (criteria 15 and 16, the second exercised on the fixture
repository). By rule 3, `task_close`'s merge and pull-request steps, and
any answer citing a commit, read `mirroredVersion` and refuse naming the
pending version while it is behind (criterion 13).

**The cutover** is one setting, `HELD_STATE`: `off`, today's path
exactly; `mirror`, which maintains the held state and the marker beside
today's git write without answering from them, so the mirror is proven
against real traffic; and `on`, the target form (criterion 17). Turning
it back restores today's path, and no value leaves both copies
untrustworthy. **Criterion 20** records the resources, their monthly
cost at the plan's present size and the figure D243 approved, and
documents `plan_read` at a `ref` as a read of the record.

## C5 — GitHub's notifications

Route `POST /github/webhook` on the HTTP API, authenticated not by the
bearer token but by `X-Hub-Signature-256`: HMAC-SHA256 over the raw body
with the App's webhook secret, compared with `timingSafeEqual`. The
secret is a Secrets Manager secret named under
`agent/project-orchestrator`, so the existing IAM statement covers it;
its value is **O-N025-3**, the owner's. The runbook's Step 3 says today
"No webhook is needed — uncheck 'Active' under Webhook, or leave the URL
blank" (docs/runbook.md:80-81); C5 replaces that text and names the
route, the event (`push` on the default branch) and the secret.

**Criterion 18, at depth.** (a) A signed `push` delivery reaches the
route and is accepted. (b) An unsigned delivery, and one signed with the
wrong secret, are refused 401 with nothing read or written. (c) C3's
safety poll is removed and the requests-per-hour figure restated without
it. (d) The owner's mitigation: a push touching one of the five owned
files whose head commit the service did not make is recorded as an
unexpected commit and written into the marker, so an open page shows it
as an alert on its next poll, before any write of the service's meets
it. (e) A push the service made raises no alert, proven by a test over
both payloads.

## C6 — the records

The five records the plan lists under "What this supersedes" are
corrected in the change that makes the store authoritative, each named
in that pull request (criterion 19); D014 is not superseded. Two more
the plan did not name ride in C4's pull request with the code they
describe: src/model/store.ts's header comment, "There is no lease and no
other store: git is the only state", and src/view/stateRead.ts's header,
that the view reads one file at the page's commit.

## P2-N025's own criteria, and the six children

The plan's 20 criteria stand unchanged and unreordered; this file adds
depth under them and no new numbered criterion, so the node's list stays
at its bound of 20. Each child is entered `specified`, its criteria
written above, and points at both this file and the plan; "service" is
majodali/project-orchestrator-service (RU-016).

| Child | Criteria | Repository | After | Start |
|---|---|---|---|---|
| C1 **P2-N133** the journal bounded by calendar month | 1, 2, 3 | service | — | auto |
| C2 **P2-N134** a write check in the deploy | 4, 5 | service | — | approve (O-N025-2) |
| C3 **P2-N135** the version marker the browser polls | 6, 7, 8 | service | — | approve (O-N025-1) |
| C5 **P2-N136** the signed webhook route for pushes | 18 | service | C3 | approve (O-N025-3) |
| C4 **P2-N137** the held state and its mirror | 9 to 17, 20 | service | C3 | approve (O-N025-1) |
| C6 **P2-N138** the records of where the state lives | 19 | this repository | C4 | approve |

C5 sits after C3 and before C4, as D262 answered. C4, C5 and C6 carry
`start: approve` so the owner places them after P5-N003's view work, as
D245 says. No child waits on P4-N008. The break down (T444) entered the
six as the table says, and set one thing this file did not: C4's next
step is `break down`, because criteria 9 to 17 and 20 are more than one
execute task. Nothing specified above is reopened by that.

## Decisions at the gate, all answered 2026-12-01

- **A6 — C5's place.** Answered **D262**: after C3 and before C4, so the
alert mitigation arrives with the view's marker.
- **A7 — how the marker reaches the browser.** Answered **D263**: a
presigned GET URL handed to the page at load and refreshed on a 403, not
a REST API with an S3 integration and not a public-read object.
- **A8 — the deliberate red Deploy run.** Answered **D264**: one
deliberate pull request that reddens a Deploy run on `main`, with its
revert behind it. The owner on when: "The quiet moment for D264 is
now."

## Terms introduced

| Term | Meaning |
|---|---|
| unexpected commit | A commit on the default branch that touches one of the five owned files and that the service did not make, noted when its push arrives. |
| safety poll | The service's own low-rate poll of the default branch's head, which C3 adds so a hand change still reaches an open page, and C5 removes. |

D246's five terms — held state, the record, mirror, version marker,
divergence report — are in [the vocabulary](../vocabulary.md) already.
## References

- [the plan of P2-N025](../plans/p2-n025-service-state-store.md) — the
five rules, the parts, the 20 criteria, the owner actions, what it
supersedes, and D068, D204, D014, D150, RU-016 and RU-019
- [the view's target form](p5-n003-view-target-form.md), "Getting the
browser off GitHub" — C3's browser side and its measurement method
