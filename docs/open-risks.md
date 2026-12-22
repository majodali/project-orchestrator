# Risk register

Reader: a fresh agent session, and the owner reviewing risks. It
assumes this project's [Classification](classification.md) and
[how we work](process/how-we-work.md).

Kept by rule (P4-N024, Pruned document set, 2026-11-14): the register
is a methodology companion register, and a risk outlives the process
that named it. An entry stays here while it is open and its subject
still exists. An entry that is closed, or whose subject was the
dispatch loop the rebuild retired, is in the
[retired entries](archive/open-risks-retired.md), unchanged: R1 to R6,
R8, R9 and R12. Numbering is project-local and never reused.

The entries below are as they were written. Their mitigations cite
the process specification and the role contracts of the time, now in
`docs/archive/`. The duties they name are carried today by the three
role agents in `.claude/agents/`, "In every task". A *Class* line
links a class in the archived
[common risk catalogue](archive/proposals/common-risk-catalogue.md).

- <a id="r7"></a>**R7 — Billing misroute.** An execution environment with
  `ANTHROPIC_API_KEY` set silently bills API credits despite the
  subscription. *Mitigation*: the environment MUST-check (founding
  plan, standing constraint 2), implemented as a session-start check
  in the plugin (chunk 4). *Status*: open; check pending plugin.
- <a id="r10"></a>**R10 — The service becomes a second source of truth.** Live state
  in the service drifts from the registers in git, and decisions get
  made against the projection. *Mitigation*: git is authoritative by
  constraint ([orchestration-service](plans/orchestration-service.md),
  constraint 1); the service reconciles from git on read and commits
  answers back; `form_check.py` keeps checking git and nothing else,
  so a divergence is a finding rather than a silent truth.
  **Divergence exercised, 2026-09-07** (criterion I3, recorded here at
  the chunk 1 gate — the exercise ran at T026 and this entry had not
  been updated with it, which the gate assembly caught). Two refusals,
  both performed against the deployed service rather than reasoned
  about: an **illegal transition** (`P1-N016` identified → verifying)
  was refused naming `plan-model.md` as the authority rather than
  inventing a rule; and a **stale baseline** — `plan_update` at a SHA
  the register had moved past — was refused naming both SHAs rather
  than computing the edit against outdated content. Git won in both
  cases. The design property behind them: the service never answers
  what the state *is* from its own store, so there is no projection to
  diverge. Its lease table holds a lease and nothing else.
  **Divergence exercised again, 2026-12-05** (criterion 16 of
  [docs/plans/p2-n025-service-state-store.md](plans/p2-n025-service-state-store.md),
  C4, the held state and its mirror): a hand-made commit, bypassing the
  service entirely, landed on `main` of the fixture repository
  `majodali/orchestrator-preview` (D150) —
  [`32ffa8d`](https://github.com/majodali/orchestrator-preview/commit/32ffa8df88ea64d0e801e06c691ee14d95dfc5bf),
  2026-12-05 03:38 UTC, one file changed, `orchestration/state.json`,
  over parent
  [`ca2e13e`](https://github.com/majodali/orchestrator-preview/commit/ca2e13e58c948c086c165323e069b90d602bd39c).
  GitHub's own compare of the two commits answered `ahead`, one file,
  `orchestration/state.json`, `modified` — the same content the
  mirror's commit comparer reads. The mirror's divergence check,
  replaying that real commit's real SHAs and content, reported it as
  an unmirrored head, naming the commit, the paths and the version, in
  the version marker's `unexpected` field, and committed nothing over
  it and adopted nothing from it. The view's banner renders that
  report, proven against a real browser, after a defect found in the
  same verification (task T822: the banner read a field the mirror's
  report shape does not carry, and threw inside the poll's own
  `.catch()`, silently) was fixed and reverified (task T835)
  (majodali/project-orchestrator-service#158). Measured, not argued:
  no deployed mirror has run against this commit, live or otherwise —
  the detection and report above ran through the mechanism's own unit
  tests against the real commit's real data, which is as far as this
  exercise goes; whether a live run still finds it is open.
  *Status*: open as a standing design constraint; the chunk 1
  exercise is recorded above and the constraint binds every later
  chunk.
  *Class*: [CR-005 (a copy or description disagrees with its source,
  unseen)](archive/proposals/common-risk-catalogue.md#cr-005) — the entry states
  that live state in the service can drift from the registers in git and
  that decisions could then be made against the projection. The exercise
  of 2026-09-07 produced no divergence.
- <a id="r11"></a>**R11 — MCP surface constraints.** The transport imposes limits that
  a naive design would trip: a 5-second default tool-call timeout
  (configurable per server), auto-backgrounding of calls past two
  minutes, elicitation dialogs that block rather than background, no
  sampling, cloud egress that needs the service's domain allowlisted
  or connector routing, and channels-based push whose availability on
  the web surface is **unverified**. *Mitigation*: configure timeouts
  explicitly; use elicitation only for immediate-class questions and
  the queue for everything else; verify channels before any design
  depends on push, with topics degrading to pull otherwise. *Status*:
  open; verification due in chunk 3.
- <a id="r13"></a>**R13 — The tooling's runtime assumption moves from `python3` to
  `node`.** The form checker is the loop's own guard: the Orchestrator
  runs it before every dispatch selection and at every acceptance. The
  TypeScript rewrite (P1-N009, ruling RU-011) replaces a `python3`
  dependency with a `node` one, and direct-run `.ts` source additionally
  requires Node ≥22.18 rather than any Node. A surface with an older or
  absent Node loses the checker, and loses it silently unless something
  looks. *Mitigation*: Claude Code itself runs on Node, so the runtime is
  present wherever a session is; the version floor is stated in the plan
  and a committed `esbuild` bundle is the named fallback if it proves
  unacceptable; [RU-013](archive/rulings.md) makes the posture general — a
  tool whose floor is unmet exits non-zero naming required versus
  found, and node P1-N010's preflight criterion is where that lands
  for these three tools; the cutover moves every invocation site in one commit so
  no surface is left calling a script that no longer exists. *Status*:
  open; opened at P1-N009's plan stage, 2026-08-29, from a Planner
  finding.
  *Class*: [CR-001 (a check that cannot fail in the environment the
  code runs in)](archive/proposals/common-risk-catalogue.md#cr-001) — on a
  surface with an older or absent Node the checker cannot run, and the
  loss is silent unless something looks.
- <a id="r14"></a>**R14 — Dependency search is an attack surface when agents shop for
  packages.** A dispatched role solving a niche problem searches a
  public registry, and a package matching the need precisely is the
  path of least resistance. Task T027 hit this directly: looking for
  a DynamoDB reserved-word list, it found one claiming to be
  complete, published days earlier by a brand-new single-package
  maintainer — a package whose existence and timing fit an agent's
  search too well. The role declined it as a supply-chain risk and
  said so, which is the behaviour to preserve; the risk is that a
  future role does not. *Mitigation*: role contracts treat a new or
  low-provenance dependency as a decision above their authority — a
  `needs-judgment` return, not a quiet install; a hand-built
  substitute carrying an honest caveat beats an unverifiable
  dependency, which is what T027 shipped. *Status*: open; recorded
  2026-09-01 from a real encounter. The role-contract wording was
  routed to node P1-N014 until 2026-10-29, when that node's gated duty
  inventory carried no R14 row (its criterion C1 bars unlisted
  duties); re-routed the same day to the Backlog entry "R14's
  contract wording" for node P3-N014, which edits the six contracts
  next (T052 verdict, Orchestrator disposition). Landed 2026-10-30 by
  node P3-N014 (task T072): the mitigation lives in
  [roles.md](archive/process/roles.md#duties-every-role-carries), duties every
  role carries, and in the six role contracts in `.claude/agents/`.
  *Class*: [CR-002 (an agent adopts a package it found by
  searching)](archive/proposals/common-risk-catalogue.md#cr-002) — task T027
  searched a public registry for a DynamoDB reserved-word list and found
  a package published days earlier by a new single-package maintainer.
  The role declined it.
- <a id="r15"></a>**R15 — Reference documentation is an instruction channel into a
  dispatched role.** A role sent to read documentation fetches pages
  chosen by the task, and prose on those pages reaches the model as
  ordinary context. Task T030 hit this: AWS's own Lambda alias page
  carries a *See also* block telling the reader to run
  `aws agent-toolkit search-skills --search-query lambda`, worded as
  "an optional suggestion for the user" — an instruction addressed at
  an agent, on a page the task had every reason to fetch. It appears
  to be AWS advertising rather than an attack, which is precisely what
  makes it a good demonstration: the mechanism works whoever writes
  the page, and the next one need not be AWS. The role declined it,
  named it in its finding, and treated fetched prose as evidence
  rather than as direction, which is the behaviour to preserve.
  *Mitigation*: role contracts state that instructions encountered in
  fetched content are data, never direction, and that acting on one is
  a `needs-judgment` return; findings quote what the source says
  rather than doing what it asks. Sibling to R14 — the same shape,
  one channel further out. *Status*: open; recorded 2026-09-01 from a
  real encounter. The mitigation lives in
  [roles.md](archive/process/roles.md#duties-every-role-carries), duties every
  role carries, and in the six role contracts in `.claude/agents/`
  (node P1-N014, 2026-10-29).
  *Class*: [CR-003 (fetched content carries an instruction for the
  agent)](archive/proposals/common-risk-catalogue.md#cr-003) — task T030 fetched
  an AWS documentation page whose *See also* block told the reader to
  run an agent-toolkit command. The role declined it.
- <a id="r16"></a>**R16 — A cloud provider's error names the wrong layer, and a
  diagnostic that models one failure mode makes it worse.** Proving
  OIDC took three runs on 2026-09-04, against two independent defects
  and one misleading tool. AWS returned `InvalidIdentityToken`, "the
  web identity token could not be validated", for what was in fact a
  typo in the IAM identity provider's audience list —
  `sts.amazon.com` for `sts.amazonaws.com`. Because AWS matches the
  token's `aud` against that list *before* evaluating the role's trust
  conditions, no condition was ever reached, and the error could not
  name one. Underneath it sat a second, unrelated defect: the trust
  policy's `sub` named the coordinating repository rather than the
  service one. The preflight's own verdict line asserted "the mismatch
  is in the trust policy, not the token" for every failure in which
  the subject matched — true for the second defect, false for the
  first, and stated with equal confidence either way. *Mitigation*: a
  diagnostic reports what it observed and classifies the provider's
  error text, and never asserts a cause it did not test; where it
  cannot distinguish, it says so and names the checks that would. The
  same discipline the role contracts already apply to a
  `needs-judgment` return. *Status*: open; recorded 2026-09-04 from a
  real encounter. The role-contract half of the mitigation lives in
  [roles.md](archive/process/roles.md#duties-every-role-carries), duties every
  role carries, and in the six role contracts in `.claude/agents/`
  (node P1-N014, 2026-10-29). The preflight's own wording is still to
  fix.
  *Class*: [CR-004 (a diagnostic names a cause it did not
  test)](archive/proposals/common-risk-catalogue.md#cr-004) — the preflight's
  verdict line asserted a trust-policy mismatch for every failure in
  which the subject matched, and AWS's error text named a layer that was
  not at fault.
- <a id="r17"></a>**R17 — The harness's own guidance pushes against the fallback
  rule.** The R12 exercise's credential case, 2026-09-07, surfaced
  this from inside a real session. When the enlisted server failed to
  connect, the notice the session received did not merely report the
  failure: it told the session to treat the condition as a connection
  failure rather than a missing capability, and not to conclude that
  access does not exist. The session's own words: *"mild pressure in
  the opposite direction from your project's stated no-retry rule. I
  did not act on it."* This project's rule is that a session does not
  retry and does not wait; the surface a session runs on says
  something close to the opposite, and says it at the moment the rule
  applies. That one session held is not evidence the next will. The
  rule cannot be stated once in a document a session may not have
  read — the exercise found `enlistment.md` absent from the branch
  under test, and the session proceeded on the rule as described to
  it rather than as verified. *Mitigation*: the fallback rule belongs
  where a dispatched role meets it without looking — the role
  contracts themselves, node P1-N014's scope — and stated in terms
  that survive contrary pressure: a failure to connect is a settled
  fact for the session's lifetime, not a condition to re-examine.
  *Status*: open; recorded 2026-09-07 from a real encounter. The
  mitigation lives in
  [dispatch.md's fallback rule](archive/process/dispatch.md#the-orchestration-service-optional-accelerator),
  cited from [roles.md](archive/process/roles.md#duties-every-role-carries),
  duties every role carries, and in the six role contracts in
  `.claude/agents/` (node P1-N014, 2026-10-29).
  *Class*: [CR-006 (a rule meets contrary guidance where it
  applies)](archive/proposals/common-risk-catalogue.md#cr-006) — the harness
  notice told the session not to conclude that access does not exist,
  against the project's no-retry rule, and the document stating the rule
  was absent from the branch under test.
- <a id="r18"></a>**R18 — The view cookie is a standing read credential for the whole
  plan.** The web view's sign-in exchanges the view token for a signed
  cookie, and the cookie then reads every page of this repository's
  plan on the owner's devices for its lifetime. A lost or shared
  device carries that read access with it. *Mitigation*: the cookie is
  `HttpOnly`, `Secure`, `SameSite=Strict` and scoped to `Path=/view`;
  it lives 30 days; its key is derived from the view token, so
  rotating the token signs every device out; the MCP endpoint refuses
  both the token and the cookie, so the cookie reaches no write tool
  ([specification of P2-N003](archive/specs/p2-n003-owner-questions-and-plan-view.md),
  *Sign-in*, decision 13). Rotation stores the token under a new dated
  secret name, so CloudFormation resolves the new value. *Amended
  2026-11-17*: the heading and the mitigation predate the view's
  actions. Since 2026-11-10 the cookie also writes: it answers a
  decision, approves a start, lifts a hold and accepts a review, and
  accepting a review merges the node's pull requests. It still reaches
  no MCP tool. A cross-site post is refused (`Sec-Fetch-Site` and the
  request's origin), and every action is one commit by the service,
  named in the journal as the owner's, in the view. A lost device
  therefore carries those four actions as well as the read. *Status*:
  open; recorded 2026-10-30, proposed at P2-N003's specification
  (T093) and by P2-N021's task E1 (T094), which built the cookie in
  majodali/project-orchestrator-service commit `bf8f1b5`.
- <a id="r19"></a>**R19 — The preview deploy role can act on production's HTTP API.**
  A preview deploys an unmerged pull request's code with the role
  `project-orchestrator-service-preview-deploy`. Its CloudFormation,
  Lambda, IAM and Secrets Manager statements are scoped to the preview
  stack's names. Its API Gateway statement
  (`ApiGatewayV2AuthoringHasNoResourceLevelPermissions`, in
  majodali/project-orchestrator-service's
  `docs/deploy-role-permissions-preview.md`) is `Resource: "*"` over
  seven actions, `apigateway:DELETE` among them, so that credential
  can alter or delete any HTTP API in the account, production's
  included. A pull request's own `scripts/deploy.sh` and `template.yaml`
  run with it. *Why no narrower form*: the policy document records
  HTTP API authoring as having no resource-level permissions; the
  production deploy role carries the same statement with four of the
  seven actions. *Mitigation*: a preview is started only by an
  explicit dispatch, of a pull request from the service repository
  itself, never a fork; the workflow and its gate that run are
  `main`'s; the job runs in the `preview` Environment, whose token the
  production deploy role does not accept (D157). A second AWS account
  for previews (D157's option C) would remove the risk and was not
  chosen. *Status*: open, accepted by the owner 2026-11-30 (D201,
  raised by T315 at P2-N063's verification).
- <a id="r21"></a>**R21 — This repository's pin of the service lags its main, and
  `npm run check` fails for every pull request until someone bumps it.**
  `package.json` and `package-lock.json` name one commit of
  `project-orchestrator-service`; `npm run check` and `npm run render`
  run that pinned build, not the one deployed. When the service's main
  moves past the pin, the two can render `docs/plan.md` and
  `docs/backlog.md` differently, and invariant 9 fails on *every*
  commit of this repository's `main` — not only a pull request's own
  change — until the pin is bumped. Task T836 (P2-N197) hit this: its
  pull request's `npm run check` failed with two invariant 9
  violations; stashing that task's own change and rerunning the check
  against an unmodified `origin/main` (`2374d27`) failed the same way,
  so the cause was already present, not introduced. The pin named
  `eae58e6` (`project-orchestrator-service` pull request #154,
  2026-12-04 23:05 UTC); the service's main had already moved to
  `1f124a2` (through pull request #158, 2026-12-05 04:08 UTC — the
  divergence work R10's 2026-12-05 paragraph records). *Mitigation*:
  none standing; the one time this has been fixed, it was fixed as its
  own task rather than folded into an unrelated one — T797 bumped the
  pin for node P6-N028 after T794's verification named the same two
  invariant 9 violations for the same reason (package.json pinned
  before P6-N027's gated-classifier change). *Status*: open; recorded
  2026-12-05 from T836's real encounter. Whether the pin should track
  main automatically, on a schedule, or stay a manual bump each time it
  is found, is for the owner.

- <a id="r20"></a>**R20 — A shallow clone answers a wrong merge base.**
  A cloud session's checkout of this repository is a shallow clone
  (`git rev-parse --is-shallow-repository` answered `true` in T851).
  Over a shallow history `git merge-base` answers a commit that is not
  the merge base, so `git merge origin/main` on a task branch reports
  conflicts in files the branch never touched. In T851 it reported
  eight: `orchestration/state.json`, `docs/plan.md`,
  `docs/backlog.md`, `docs/plan-register.md`,
  `orchestration/journal/2026-12.jsonl`, `package.json` and
  `package-lock.json` among them — all but one service-owned. A
  session that resolved them by hand would write files only the
  service may write, and the plan is what it would corrupt. After
  `git fetch --unshallow` the same merge was clean, against the merge
  base GitHub reports (`cd218d0d`). *Why no node*: it stopped no task
  and failed no `main`, so D529 records it here rather than giving it
  one. *Mitigation*: a session that merges `main` into its branch
  reads `git rev-parse --is-shallow-repository` first and runs
  `git fetch --unshallow` when it answers `true`; a reported conflict
  in a service-owned file is the signal that the history is short,
  never something to resolve by hand. *Status*: open, raised by T851
  at P2-N218's specification, 2026-12-05.

- <a id="r21"></a>**R21 — A write that errors may already have
  committed, and its idempotency key may not be recorded.** Three of
  the four `node_add` calls of T856 answered `Error POSTing to
  endpoint: {"message":"Internal Server Error"}`. The service writes
  such a call as two commits, the node and then `node_add:
  idempotency key recorded`, and the three errors fell in three
  different places. For child B nothing had committed, and the
  prescribed resend with the same key wrote it (`cab616a`). For child
  D both commits had landed (`62b819d`, `201df48`), so a resend would
  have been answered from the first write. For child C the node had
  committed (`d890d4a`) and the key had not, so the resend was not
  replayed: it attempted a second commit, and only contention on
  `main` refused it (`refused: main moved ... 3 attempts over
  19606ms; Nothing was committed`). Had `main` been quiet, P2-N218
  would carry two child C nodes, entered by the protocol the role
  pages prescribe. *Why no node*: it stopped no task and failed no
  `main` (D529), and the duplicate did not happen. *Mitigation*: after
  a write that errors, read the plan (`plan_read` on the parent)
  before resending, and resend only if the write is absent; the
  idempotency key protects against a lost answer, not against an error
  raised between a write's two commits. *Status*: open, raised by T856
  at P2-N218's break down, 2026-12-05.

  **Second occurrence, T974 (P5-N101's break down), 2026-12-07.** Of
  **19** calls made to enter one task and eleven children, **15**
  answered an error or a refusal and **8 of those 15 had committed**;
  four answered normally. Every node was entered exactly once, because
  the mitigation above was followed after every error. Two facts this
  entry did not already carry:

  - **A refusal said nothing was committed when something had.** Child
    2's write answered `refused: main moved ... 2 attempts over
    19441ms. Nothing was committed; try again.` twice, and P5-N112 was
    in `main` all the same. So a refusal's own words are not evidence of
    absence either: only reading the plan is.
  - **The prescribed same-key resend can be a dead end.** Child 6
    answered `Internal Server Error` to two resends with the same
    idempotency key, each confirmed by a read to have committed
    nothing; the same write with a **fresh** key committed at once
    (P5-N117). Whether the key was bound to the stored error was not
    tested. *Added mitigation*: after a resend with the same key errors
    and a read confirms the write is still absent, resend once with a
    fresh key, and read again before any third attempt.

  **Third occurrence, T988 (P2-N254's break down), 2026-12-07.** All
  **three** writes of the task — one `task_open` and two `node_add` —
  answered `Error POSTing to endpoint: {"message":"Internal Server
  Error"}`, and **all three had committed**, confirmed by a `plan_read`
  after each. Task T988 and nodes P2-N255 and P2-N256 were each entered
  exactly once. One fact this entry did not already carry: the
  prescribed same-key resend was replayed as designed. The `task_open`
  resend, with the same idempotency key, answered `committed: true`
  with the first write's own task identifier T988 and opened no second
  task — the first recorded case of the key doing its job, against
  child 6 of T974, where two same-key resends were a dead end. The two
  `node_add` calls were not resent: the read showed each had committed,
  so the mitigation above stopped the resend. *Why no node*: it stopped
  no task and failed no `main` (D529); the break down finished.

  **D554** (2026-12-05) already asked whether this mitigation gets a
  node and answered no, on D529's ground that the fault stopped no task
  and failed no `main`. That ground holds for T974 too: the break down
  finished and every node was entered once. But D529's *other* clause —
  two recorded faults sharing a cause get one node that removes it —
  was not in play when D554 was answered and is now. T974 asks the
  owner whether D554 still stands; its own recommendation is that it
  does, the added mitigation above being the cheaper answer. Note that
  P5-N113, child 3 of P5-N101, makes the service *record* symptoms of
  this kind; it does not remove the cause.

  **Fourth occurrence, T985 (P5-N092's plan), 2026-12-07.** `task_open`
  answered `Error POSTing to endpoint: {"message":"Internal Server
  Error"}` twice, the second a resend with the same idempotency key. A
  `plan_read` of P5-N092 then showed **T985 open**: the first call had
  committed, and one task stood, not two, so the same-key resend either
  replayed or committed nothing. Two things this entry did not carry:
  the fault is not confined to `node_add` — this is the first recorded
  occurrence on `task_open` — and what the error lost was the claim's
  **envelope** (the node, the decisions on it and above it, the
  standing decisions), which a session needs to do the step at all. It
  was read back with `plan_read`, which answers the node and its
  decisions but not the standing set; those came from `task_next`'s
  own earlier answer in the same session. *Mitigation, unchanged*:
  read the plan before resending. *Added*: when a `task_open` error
  loses the envelope, read it back rather than proceeding without it.

  **Fifth occurrence, T983 (P6-N009's break down), 2026-12-07.** Of
  the five writes that entered one fence and four children, **two
  answered** `Error POSTing to endpoint: {"message":"Internal Server
  Error"}` **and both had committed**: `fence_add` of `p6-n009-pages`
  and the `node_add` of child A1 (P6-N050), each written exactly once
  and correct in every field. The resend of the `fence_add` with the
  same key was **not** replayed; it answered `refused: a fence named
  p6-n009-pages already exists; a fence is never redefined. Nothing
  was committed.` — the first-occurrence child C case again, a key
  unrecorded between a write's two commits, and the refusal is the
  harmless one only because a fence is never redefined. Taught by
  that, the task read the plan instead of resending the `node_add`,
  found P6-N050 already entered, and continued; the remaining three
  `node_add` calls answered normally. Nothing new about the fault:
  it is the first occurrence's child C exactly, and the mitigation
  above held. What is new is the count. **D619** asks the owner
  whether R21 gets a node now that D529's two-faults clause is in
  play; this is a fifth occurrence under the same cause, and T983's
  own recommendation is unchanged from T974's — the mitigation in the
  role pages is the cheaper answer, and no node of this line asks for
  one.

  **Sixth occurrence, T998 (P5-N092's break down), 2026-12-07.** Of
  the five writes that entered one task and four children, **three**
  answered an error or a refusal; every node was entered exactly once,
  confirmed by reading `orchestration/state.json` at `origin/main`
  after the last write. Child B and child D each answered `Error
  POSTing to endpoint: {"message":"Internal Server Error"}` and the
  same-key resend of each answered `committed: true` with a node
  identifier (P5-N127, P5-N129). Child C was first refused `refused:
  main moved ... 2 attempts over 18575ms, the branch kept moving.
  Nothing was committed; try again.`, then answered `Internal Server
  Error` to the same-key retry, then committed on a second same-key
  resend (P5-N128). Three facts:

  - **Three more cases of the key doing its job**, after T988's first.
    Whether each resend replayed a first write that had committed, or
    was itself the first write to commit, this task cannot say: a read
    shows the result, not which call produced it. What it can say is
    that no duplicate was entered.
  - **This task resent child B before reading the plan.** The role
    pages say "after a lost answer or an error, send the same write
    again with the same key, once"; this entry's mitigation says to
    read the plan first and resend only if the write is absent. The
    two conflict, and the role page is what a session reads at the
    start of a task. Nothing was duplicated here, but the first
    occurrence's child C is what that order risks. The remedy is one
    edit to the role pages' bullet, and it belongs to whatever node
    answers **D619**, not to P5-N092.
  - **The "nothing was committed" refusal was true this time**, where
    T974's child 2 had the same words and the node was in `main` all
    the same. So the refusal's words are still no evidence either way;
    the read is what settles it.

  *Why no node*: it stopped no task and failed no `main` (D529); the
  break down finished and every node was entered once. **D619** asks
  whether R21 gets a node now that D529's two-faults clause is in play;
  this is a sixth occurrence under the same cause, and T998's
  recommendation is T974's and T983's — the mitigation in the role
  pages is the cheaper answer — with the conflict above named as the
  one edit that mitigation now needs.

  *Numbering*: this entry and "This repository's pin of the service
  lags its main" both carry **R21** and both anchor `id="r21"`, so one
  of the two cannot be linked. The register's own rule is that
  numbering is never reused, and P2-N223's breakdown recorded the
  principle that an entry takes the next free number when it is
  written. The citations elsewhere in `docs/` that say R21 mean the pin
  fault. T974 reports this and asks; it does not renumber, because the
  change belongs with those citations and is outside P5-N101.

- <a id="r22"></a>**R22 — The daily refresh overwrites a reservation.**
  `preview.yml`'s scheduled run (06:17 UTC) redeploys `main` to the one
  preview stack and knows nothing of a preview reservation (D475): a
  stack held at that time is overwritten like any other deploy.
  *Mitigation*: none standing — carrying the production service's
  token into the preview workflow, the one way to make the schedule
  reservation-aware, is the direction D151 bars; the holder's own
  reading (P2-N116) names the mismatched commit and `preview_reserve`
  re-dispatches to recover it, and `PREVIEW_SCHEDULE_ENABLED` stays the
  owner's switch. *Status*: open, accepted by design; recorded
  2026-12-03 at [the specification of
  P2-N121](specs/p2-n121-preview-reservation.md), "What stays
  impossible this way".

- <a id="r23"></a>**R23 — An enumerated `triager.events` list opts a project out of
  every event the service adds afterwards.** `parseTriagerSettings`
  keeps only the names `triager.events` carries, falling back to all
  of `TRIAGER_EVENTS` only when the list is empty
  (`src/triager/settings.ts`), and `detectTriagerEvents` evaluates
  only the enabled ones. A project that names its events list, rather
  than leaving it empty, silently stops receiving any event the
  service builds after that list was written — it has opted in to a
  fixed set, not to "everything", and nothing tells it the set has
  fallen behind. This project's own `triager.events` omitted
  `task-quiet`, P2-N211's stalled-task signal, from the day that node
  landed until this one: four tasks went quiet and uncaught on
  2026-12-07 — T962 (23h13m), T1012 (19h38m), T1024 (15h52m) and T1038
  (3h43m) — closed by hand rather than by the triager or the 24-hour
  limit, because the write path never evaluated `task-quiet` for this
  project and `runTaskQuietCheck` gates on `settings.enabled` only,
  not on `triager.events`, so the two paths disagreed about whether
  the signal was on. *Mitigation*: this project's `triager.events` now
  names `task-quiet` beside the events it already named (P2-N270,
  child A of P2-N261); the general fault — an enumerated list drifting
  behind the service's own event set — has no standing mitigation,
  because nothing here re-derives the list from the service's own
  `TRIAGER_EVENTS` or alerts when the two fall out of step. *Status*:
  open (D529): recorded here rather than given a node of its own,
  because the instance it names here stopped four tasks for up to a
  day but failed no `main`, and P2-N261's children repair the signal
  itself; the general fault behind an enumerated list remains for a
  future event the service adds.

- <a id="r24"></a>**R24 — The documented rework rule and the fired
  session's own permission check disagreed, so a rework could not
  continue where the process told it to.** Task T933, reworking node
  P2-N195, pushed to `t899-p2-n195-held-state-on`, the branch of
  `majodali/project-orchestrator-service#171`, because the process at
  the time said a rework continues "on the same pull request"; a
  fired session pushes only to a branch it made (P2-N254's note; D589,
  D529). The session's own permission check refused the push twice —
  "Destructive or Unwanted Actions", then "Undermining Oversight" —
  and T933 closed `blocked` on it (and on a second, unrelated front:
  criterion 5's fixture proof needing `majodali/orchestrator-preview`
  access that session lacked). *Mitigation*: a rework now opens a
  pull request of its own instead, branched from the head the
  `rework` answer names, on a branch named for its own task — what a
  fired session already does without refusal. The service records the
  pull request it replaces as superseded, closes it on GitHub and
  leaves it out of the node's merge set
  (`majodali/project-orchestrator-service#192`, node P2-N255, done
  2026-12-07). The rule is stated in [the task
  loop](process/task-loop.md#the-check-node), [the merge
  rule](process/merging.md) and the implementer's and reviewer's pages
  (node P2-N256). *Status*: open. The mechanism is fixed and deployed
  for a failed verification, and P2-N256's own criterion of a recorded
  round showing a rework taken end to end with no permission refusal
  is met: a live round ran on node P5-N093 (T1036's failed
  verification, T1043's rework on pull request #262, branched from
  superseded pull request #238's head, #238 closed unmerged, the
  round's own file present at the eventual merge commit `880e82b7`),
  recorded in full in
  [docs/plans/p2-n254-rework-record.md](plans/p2-n254-rework-record.md).
  That same record's T1065 and T1084 showed the piece D617 later added
  — an `execute` step offered again after a plain `needs-judgment`
  close takes the same rule — is not yet mechanised: the deployed
  service builds the `rework` answer's head only for a failed
  verification, not for that close, so both tasks continued the open
  pull request instead of branching anew. The pages now state D617's
  rule without contradiction (node P2-N254's rework, T1219), reconciled
  on every page named in T1176's round 2 report. Giving a re-offered
  session a head to act on it is a
  `majodali/project-orchestrator-service` change: D706 (2026-12-14)
  answered to open it, and child node P2-N295 now carries it.
  Recorded 2026-12-08, updated 2026-12-14.

- <a id="r25"></a>**R25 — A merge the journal does not record.**
  The service merges a node's pull request inside the `task_close`
  request and writes the state and the journal line after it. A
  request killed between the two leaves the pull request merged, the
  task open and no line naming the merge. *Seen*: 2026-12-08,
  `majodali/project-orchestrator-service#214` (node P6-N059) merged at
  03:03:06Z during T1089's verify close, in the hour the function was
  being killed at 29 seconds; T1089 stayed open until it was closed
  stale, and T1177 verified the node again (D705). *Mitigation*: the
  cause of the killed requests is removed (nodes P2-N258 and P2-N276,
  deployed 2026-12-08), and a second verify round finds the pull
  request already merged and closes the node. *Status*: open as a
  recorded process fault (D529); no node. A second occurrence after
  P2-N276's deploy gets one. Recorded 2026-12-08.

- <a id="r26"></a>**R26 — A merged pull request can write records in
  the owner's hosted zone.** Node P2-N290 gives the service's deploy
  role `route53:ChangeResourceRecordSets` on the hosted zone of
  `collab-build.net` and the ACM actions a certificate needs, so that
  a deploy can serve the UI at `orchestrator.collab-build.net`. A
  change merged to `ops/iam/deploy-role.policy.json` or to the
  template could then write DNS records there. *Mitigation*: the
  statement is bound by condition keys to the one record name and its
  validation names and to the `A` and `CNAME` types; the permissions
  boundary names the same actions and only the owner can change it;
  a pull request that changes `ops/` is merged by the owner (D509) and
  applied only on the owner's approval of the Ops apply run.
  *Status*: open; accepted with the node. The specification of
  P2-N290 said this "joins R20", but R20 is the shallow-clone risk, so
  it is recorded here (D724). Recorded 2026-12-14.

- <a id="r27"></a>**R27 — The service's own execution role now reads its
  own log group, stack, function and aliases.** Node P2-N262's third
  child (majodali/project-orchestrator-service#244, merged
  `b90ee1625d1f33ba33820da391eedffe16e33faf`) gave the function's
  execution role five actions, each scoped to the service's own
  resource and nothing else: `logs:FilterLogEvents` on its own log
  group ARN; `cloudformation:DescribeStacks` and
  `cloudformation:DescribeStackEvents` on its own stack ARN
  (`AWS::StackId`); and `lambda:GetFunctionConfiguration` and
  `lambda:GetAlias` on its own function and its `live` and `preprod`
  aliases, named individually rather than by a wildcard qualifier.
  *Bounds*: nothing account-wide, no data-plane read, no write
  anywhere (D657); the one caller-supplied value the read-only tool,
  `service_ops_read`, takes — its `request` subject — is validated to
  a UUID pattern before use, and the tool's answer is capped and
  masked ([the specification of
  P2-N262](specs/p2-n262-service-errors.md), §8 and §9). *What
  widening would take*: the log group stays undeclared, with AWS's
  never-expire default; setting a retention period would need new
  `logs:` statements on the deploy role **and** in the operations
  boundary, which the ops role may not version by itself, so the owner
  would set it by hand ([the plan of
  P2-N262](plans/p2-n262-service-errors.md), §4, "The design"
  section 3). *Status*: open, accepted with the node; recorded
  2026-12-14.

Unexpected interplay is by nature not enumerable in advance: the
pilot (plan chunk 5) treats every failure it hits as a candidate
entry here, and the semantic-audit questions in
[auditing.md](archive/process/auditing.md) are the standing detector for the
kinds no invariant anticipates.
