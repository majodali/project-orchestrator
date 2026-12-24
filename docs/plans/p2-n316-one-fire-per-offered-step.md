# One fire per offered step when two fire checks run together (P2-N316)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, and the owner. Assumes
docs/plans/p2-n293-offered-steps-re-fired.md and
docs/specs/p2-n293-offered-steps-re-fired.md (the heartbeat, whose
tick is one of the two checks that collide) and
docs/process/task-loop.md.

The node was added at the owner's instruction on 2026-12-24, after
P2-N223 was broken down, so it is not one of the six children that
plan describes; it gets its own file, the shape P2-N289, P2-N290,
P2-N293, P2-N295, P2-N299 and P2-N300 already use.

Every path and line below was read at
majodali/project-orchestrator-service `e9c51ed`, the deployed
service's own commit, in a read-only clone on 2026-12-24. Journal
figures were read at majodali/project-orchestrator `main`
(`orchestration/journal/2026-12.jsonl`) the same day.

## What the journal shows

Counting pairs of `fired` lines that carry the same `node` and `step`
and stand under 60 seconds apart, over 926 `fired` lines in December
to 2026-12-24T08:46Z: **ten pairs**, with an eleventh 68 seconds
apart (P5-N115 `execute`, 2026-12-07T04:29:07Z and 04:30:15Z). The
node's note counts eleven, so it reads that pair in; the figures
below count all eleven and name the one that is over a minute.

Four pairs put a write's fire check beside the heartbeat's tick —
the `session` field reads `the heartbeat` on one line of each pair:
P2-N262 `execute` (2026-12-17T00:18:14Z/00:18:20Z), P2-N300
`execute` (2026-12-22T04:43:31Z/04:43:33Z), P2-N182 `execute`
(2026-12-23T09:22:14Z/09:22:17Z), P2-N315 `plan`
(2026-12-24T08:25:55Z/08:25:57Z). The other seven name two different
sessions, so two writes' own checks.

**What each extra fire cost, read from the journal:**

- In eight of the eleven pairs both fires reached the endpoint and a
  session started: sixteen sessions for eight offered steps.
- In seven pairs a task was opened on that node and step within
  `checkAfterMinutes` (45, `orchestration/orchestrator.json`), by
  exactly one of the two sessions. The other opened nothing.
- That other session is then recorded as a bare fire. **IE-358 and
  IE-359 are the same sentence twice** — "Bare fire: P2-N300 execute
  fired 2026-12-22T04:43:31Z … started a session that opened no
  task." — written 2026-12-23T09:22:45Z and 09:23:00Z, fifteen
  seconds apart, while T1297 had opened that very step at
  2026-12-22T04:45:10Z. So the report is wrong twice over: wrong that
  the step went unclaimed, and written twice.
- In P2-N182's pair neither session opened a task, so the pair's two
  fires met `decideFires`' two-bare-attempts rule and **opened D790**,
  the `too-many-attempts` report that gates that node until the owner
  answers it. One failed attempt was counted as two.

A twelfth case is expected today and is worth checking rather than
assuming: P2-N315 `plan` was fired twice at 08:25:55Z and 08:25:57Z,
T1324 opened at 08:27:16Z by the session of the first, so the
second's session should be recorded as a bare fire once it is older
than `FIRED_FOR_WINDOW_HOURS` (6, `src/fire/ledger.ts:215`).

## Why both checks decide to fire

Read in the source, not inferred:

1. `runFireCheck` (`src/fire/run.ts:358`) reads the state, then the
   journal at that sha, then calls `decideFires` — a pure function
   (`src/fire/decide.ts:212`).
2. `decideFires`' duplicate guard is a read of the journal it was
   handed: for each candidate, the `fired` lines for that node and
   step since the node's last close or last closed report, and
   `continue` when the latest stands less than `checkAfterMinutes`
   ago (`src/fire/decide.ts:336-343`).
3. `executeFireAttempt` writes the `fired` line, then calls the
   endpoint (`src/fire/run.ts:510-530`). The line is a compare-and-set
   commit (`appendJournalLines`, `src/model/store.ts:1270`:
   `expectedHeadSha: baseSha`), and a lost one is retried by
   `retryOnConflict` — which **re-reads head and appends the line
   again**, never re-deciding.

So the decision is a read of the journal and the commit is a separate
act. Two checks that read the same head both find no `fired` line and
both write one: the second's compare-and-set loses, waits a random
interval, re-reads, and appends anyway. The 2-to-6-second gaps in the
pairs are that retry's own wait.

**Three callers run a fire check**, so the two that collide are not
always in one process: the post-commit checks
(`src/model/postCommitChecks.ts:368`, on the queue or in the write's
own request when the queue send fails), the heartbeat tick
(`src/fire/heartbeatConsumer.ts:227`) and the view
(`src/view/routes.ts:1384`). One in-process path is plain in the
source: `handleSqsEvent` sorts a batch into heartbeat, checks and
mirror records and runs the three with `Promise.all`
(`src/lambda.ts:177-200`), so one invocation carrying a heartbeat
record and a checks record for the same project runs two fire checks
at once. Which path each of the eleven pairs took is not something
this plan tested, and the fix does not depend on it.

## The design

**The claim is the `fired` line's own conditional commit.** The
decision and the claim become one atomic act, at the head the commit
lands on, in the seam that is already there.

`appendJournalLines` (`src/model/store.ts:1270`), inside each
attempt, already resolves head, reads the journal at that sha, builds
the lines and commits with `expectedHeadSha`. The change is to let
the caller cancel from inside that attempt: `buildLines` is given the
journal text read at the head this attempt will commit on, and may
answer nothing, in which case the method commits nothing and answers
that it wrote nothing. Every existing caller ignores the argument,
answers lines as it does today, and is unchanged.

`executeFireAttempt` passes a condition: **no `fired` line for this
node and step, after the boundary the decision used, within
`checkAfterMinutes` of now.** When the condition fails the attempt
writes nothing, makes no endpoint call, starts no session, and
answers a new outcome the caller logs.

Why this is atomic and why nothing can expire:

- Only one attempt can commit at a given head. The loser's
  compare-and-set fails, `retryOnConflict` re-reads — the winner's
  `fired` line now stands there — the condition fails, and the loser
  cancels. No lock, no lease, no second store.
- **The claim and the record are the same line**, so there is nothing
  to leave behind. A crash between the line and the endpoint call
  loses a fire rather than risking two, which is the rule
  `src/fire/run.ts:507` already keeps.
- A `fired` line older than `checkAfterMinutes` stops nothing, in the
  condition exactly as in `decideFires`. Criterion 2's "never stops a
  later legitimate fire" is therefore true by construction rather
  than by an expiry that could be wrong.

Two details the execute step must get right:

- **One rule, one implementation.** The guard at
  `src/fire/decide.ts:336-343` and the commit-time condition must be
  the same predicate, exported once and called from both, or they
  will drift. The `FireAttempt` carries the boundary (`since`) the
  decision used, so the condition is the decision's own guard
  re-evaluated.
- **The month boundary.** The append reads one month's file
  (`journalPathFor(this.now())`), while the decision reads two
  (`readJournalMonths`, `src/model/store.ts:1218`). Within the first
  `checkAfterMinutes` of a month the condition must read the previous
  month's file too, or a duplicate across midnight on the 1st would
  not be seen.

### The bare-fire report, the same fault twice over

`recordBareFireSymptoms` (`src/model/postCommitChecks.ts:302-341`)
has the same shape of race and one wrong match:

- Its duplicate guard is `!journalText.includes(bareFireText(fs))`
  over the journal text the pre-read captured, so two checks that
  read the same head both write — IE-358 and IE-359. The fix is to
  read the improvement list in the `state` the write's own callback
  is handed, which `store.write` re-applies at the new head on a lost
  compare-and-set, so the guard is atomic by construction.
- `answeredFires` (`src/fire/ledger.ts:706`) matches a fire to a
  `task_open` **by session body**, so a fire whose step another
  session claimed counts as bare. The fix is to count a fire answered
  when a task was opened on its node and step within
  `checkAfterMinutes` after it, whoever's session opened it. The step
  is not a field on the `state-written` line today; it is in the
  note, "task_open T1326 on P2-N316, plan: …". Recommended: parse it
  from the note with a strict pattern for the lines that stand, and
  have `task_open` write `step` as a field beside `stage` and `role`
  from now on, preferred by the parser when present. Ask 1 below
  settles whether the widened match also governs `decideFires`' own
  bare count.

### Alternatives considered and not taken

- **A lease object in S3**, written with a conditional put. Atomic
  too, and no git call — but it is a second record that can expire
  wrongly, and it says nothing about the seven pairs' cross-process
  case any better than the git compare-and-set already does. The
  `fired` line is the claim we already write.
- **Sequencing the heartbeat batch after the checks batch** in
  `handleSqsEvent` instead of `Promise.all`. It removes one path, the
  in-process one, and nothing else: the view's check and the
  in-request fallback run in other invocations. Not taken as the fix;
  it is not needed once the claim is atomic.
- **An in-process mutex.** Same objection, in less code.
- **Dropping `MAX_FIRES_PER_WRITE` to 1** or widening
  `checkAfterMinutes`. Neither touches the race: both checks are
  inside the window already.

## Asks

Both go to the owner at this task's close, with these defaults.

1. **Does the widened match govern the bare count as well as the
   report?** A fire whose node and step a session opened within
   `checkAfterMinutes` is not work that went missing, whoever's
   session opened it. Options: (a) apply it in both
   `recordBareFireSymptoms` and `decideFires`' two-bare-attempts
   count; (b) apply it only in the report, leaving the count matched
   by session as it is today. Default: (a) — once a task is open the
   step is no longer offered, so nothing is masked, and a report that
   gates a node should not stand on a fire the work answered.
2. **What happens to D790?** It was opened from the pair of
   2026-12-23T09:22:14Z/09:22:17Z on P2-N182 `execute`: one offered
   step, fired twice by this race, counted as two bare attempts.
   Options: (a) this node prevents new ones only, and D790 stays the
   owner's to answer as it stands; (b) the bare count also treats two
   `fired` lines for one node and step under a minute apart as one,
   which makes D790's count one and would un-gate P2-N182 at the next
   fire check. Default: (a) — (b) writes history-repair into a rule
   that will have nothing to repair once the claim lands.

## Criteria

1. Two fire checks that start together over the same offered step
   make one fire between them: a test runs both against one store
   whose `commitFiles` enforces `expectedHeadSha` (`FakeRepository`,
   `test/support/view.ts:146`), with the reads interleaved so both
   decide before either commits, and asserts exactly one `fired` line
   for that node and step.
2. The second check starts no session: the same test asserts the fire
   endpoint was called once across the two checks, and that the loser
   answers its own outcome rather than throwing.
3. The claim is the `fired` line's own conditional commit, evaluated
   at the head it lands on against the journal read there — not a
   read taken before the decision. The guard in `decideFires` and the
   commit-time condition are one exported predicate, called from
   both.
4. A `fired` line older than `checkAfterMinutes` stops no later fire:
   a test fires a node and step, moves the clock past
   `checkAfterMinutes`, and asserts the next check fires it again.
5. A fire whose node and step a session opened within
   `checkAfterMinutes` is not recorded as a bare fire, whoever's
   session opened it, and one bare fire is recorded at most once.
   IE-358 and IE-359's case is a test: P2-N300 `execute` fired
   2026-12-22T04:43:31Z, T1297 opened on that step
   2026-12-22T04:45:10Z, two identical entries fifteen seconds apart.
6. The bare-fire entry's duplicate guard reads the improvement list
   in the state its own write commits on, not journal text read
   before it. A test runs two such checks concurrently against one
   store and asserts one entry.
7. After the deploy, the journal from the deployed commit forward
   shows no pair of `fired` lines for one node and step under a
   minute apart. Recorded whichever way it falls (RU-019), with the
   window's length, the number of `fired` lines in it, and the same
   count taken the same way over 2026-12 to 2026-12-24T08:46Z, which
   was eleven pairs — ten under 60 seconds and one 68 seconds apart.
8. No AWS resource is added and `template.yaml` is unchanged: no
   change to the function's `Timeout`, the queue's
   `VisibilityTimeout` or its `RedrivePolicy`, and no `.github`
   workflow.
9. No assertion in an existing test is removed or weakened; an
   expectation a new behaviour forces may be updated, each one named
   in the pull request. `npm run build`, `npm test`, `npm run lint`,
   `npm run format`, `sam validate --lint` and the route check pass.

## Terms introduced

- **A fire claim** — the condition under which the `fired` line is
  committed: no `fired` line for that node and step inside
  `checkAfterMinutes`, read at the head the commit lands on, so the
  line is both the claim and the record of the fire.

## References

- D790 — the open `too-many-attempts` report on P2-N182, opened from
  the pair of 2026-12-23T09:22:14Z/09:22:17Z; ask 2 below
- RU-019 — a measurement criterion is met by its record
- D529 — when a recorded fault gets a node; this node is the one that
  removes a cause two recorded faults share
- docs/plans/p2-n293-offered-steps-re-fired.md and its specification
  — the heartbeat and its tick
- majodali/project-orchestrator: `orchestration/journal/2026-12.jsonl`,
  `orchestration/orchestrator.json`
- majodali/project-orchestrator-service at `e9c51ed`:
  `src/fire/decide.ts`, `src/fire/run.ts`, `src/fire/ledger.ts`,
  `src/fire/heartbeatConsumer.ts`, `src/lambda.ts`,
  `src/model/store.ts`, `src/model/postCommitChecks.ts`,
  `src/view/routes.ts`, `test/support/view.ts`
