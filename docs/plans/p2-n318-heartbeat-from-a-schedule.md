# Heartbeat ticks started by a fifteen-minute schedule (P2-N318)

Reader: the session that takes this node's `execute` step in
majodali/project-orchestrator-service, and the owner. Assumes
docs/plans/p2-n293-offered-steps-re-fired.md, whose design this node
replaces in one respect, and docs/plans/p2-n223-aws-operations.md.

This node has its own plan file rather than a section in P2-N223's,
in the shape its siblings P2-N289, P2-N290, P2-N293, P2-N295, P2-N299
and P2-N300 already use: it was added at the owner's instruction on
2026-12-24, long after P2-N223 was broken down, so it is not one of
the six children that plan describes.

Every path and line number below was read at
majodali/project-orchestrator-service `e9c51ed`, the deployed commit,
on 2026-12-24. No AWS read was made from this session.

## What is wrong

The owner reported AWS warnings that a Lambda recursive loop was
detected and `project-orchestrator-service-preview-McpFunction-Z1kMOBZgxmTI`
was stopped several times over about a week.

The heartbeat P2-N293 built is a message on `HeldStateMirrorQueue`
that invokes the function; the function keeps the chain alive by
sending itself a fresh message. Three sends inside one tick carry the
chain's lineage:

- `HEARTBEAT_REPLACE_AT_RECEIVE` is 4 (`src/fire/heartbeatConsumer.ts`).
  At the fourth receive the tick sends a replacement heartbeat
  (`src/fire/heartbeatQueue.ts`'s `SendMessageCommand`) and lets this
  message be deleted.
- A tick's own writes send a checks message (`src/checks/queue.ts`,
  through `src/stateTools.ts`'s `afterWrite`) and a mirror version
  (`src/heldState/mirrorQueue.ts`).
- Every write also re-seeds the heartbeat when the recorded tick is
  stale (`src/fire/heartbeatSeed.ts`, `HEARTBEAT_STALE_AFTER_SECONDS`).

The AWS SDK stamps the invoking request's lineage on each message it
sends, so Lambda counts one hop per replacement and stops the chain at
about sixteen. The replacement runs once every four ticks — once an
hour at `HEARTBEAT_INTERVAL_SECONDS` of 900 — so the count reaches
sixteen in about sixteen hours of healthy ticking and the chain is
stopped. On the preview, which has few writes to re-seed it, the
heartbeat then stays dead until someone writes. `template.yaml` sets
no `RecursiveLoop` configuration, so the account default (`Terminate`)
applies.

**Not tested from here:** the diagnosis above is read from the code
only. The metric that would confirm it is `RecursiveInvocationsDropped`
on each function; no tool this project has reads a CloudWatch metric
(`service_ops_read`, `src/opsReadTools.ts`, takes a `log` and a
`stack` subject only). Criterion 8 records it after the deploy.

**Setting `RecursiveLoop: Allow` is not the fix.** It turns the
guardrail off and leaves the loop. The loop is what goes.

## The design

**One EventBridge rule per stack invokes the tick; the function sends
itself nothing.**

### The schedule

- `AWS::Events::Rule`, `ScheduleExpression: rate(15 minutes)`, one
  target: `LiveAlias`. Never the unqualified function — "deploy, then
  promote" applies here exactly as it does to `McpIntegration` and
  `HeldStateMirrorEventSourceMapping`, both of which bind to the alias
  for the same reason (`template.yaml`, `McpIntegration`'s own
  comment).
- An `AWS::Lambda::Permission` for `events.amazonaws.com` on that
  alias, `SourceArn` the rule — the shape `LiveInvokePermission`
  already uses for API Gateway.
- No constant `Input`: the tick is routed by the event's own shape,
  so the router can tell a scheduled event from anything else. An
  `Input` would replace the event and hide its `source`.
- `AWS::Events::Rule`, not `AWS::Scheduler::Schedule`: the rule needs
  only `events:` actions on its own name, while Scheduler needs a
  target role of its own and `iam:PassRole` to
  `scheduler.amazonaws.com` as well. Ask 1 puts the choice to the
  owner.

### The tick

- `src/lambda.ts` gets a branch of its own, tested before `isSqsEvent`
  and before the HTTP fallback: `source` is `aws.events` and
  `detail-type` is `Scheduled Event`. Today such an event falls
  through to `httpHandler`, which would answer it as a malformed HTTP
  request.
- One tick walks every project in `MCP_PROJECTS` (`src/projects.ts`),
  each inside its own request scope with `place: "heartbeat"`, and for
  each runs `flushPendingCheckSkips` and the same `runFireCheck` the
  checks run and the view already call, behind the same low-allowance
  guard. One rule serves every project: CloudFormation cannot loop
  over a comma-separated parameter, so the fan-out is the tick's, not
  the template's. This refines the node's note, which said one
  schedule per project.
- The function's `Timeout` stays 29 seconds. A tick checks the
  remaining time before each project and stops when it is short; a
  project not reached is logged and waits for the next tick, fifteen
  minutes later. There is no redelivery to arrange, because there is
  no message.
- `HEARTBEAT_INTERVAL_SECONDS` stays 900 and keeps its meaning: the
  stated bound is still sixteen minutes, one interval plus the
  invocation that fires.

### What goes

The sleeping message and everything that kept it alive:

- `src/fire/heartbeatSeed.ts` and its `maybeSeedHeartbeat` call in
  `src/stateTools.ts`'s `afterWrite`.
- `src/marker/s3Heartbeat.ts`, `getDefaultHeartbeatRecordStore` and
  `resetDefaultHeartbeatRecordStoreForTests`
  (`src/marker/default.ts`). Nothing else reads the record. Objects
  already written under its prefix are left where they are; nothing
  reads them and the bucket's lifecycle is unchanged.
- `HEARTBEAT_REPLACE_AT_RECEIVE`, `HEARTBEAT_STALE_AFTER_SECONDS`,
  `replaceOrSleep`, `parseHeartbeatMessage`'s use by the tick, and
  `src/fire/heartbeatQueue.ts` entire — its `send` has no caller left
  and its `extend` served only the sleep. `src/heldState/mirrorQueue.ts`
  keeps the mirror's own visibility client.
- `HEARTBEAT_SESSION` stays: a `fired` line still names the heartbeat.

After this, no heartbeat path calls `SendMessage` or
`ChangeMessageVisibility`. A tick's own writes still send a checks
message and a mirror version, as any write does; those chains are
bounded by the work in flight rather than by a clock, and each tick
starts a fresh lineage from EventBridge instead of inheriting the last
one's. Criterion 8 measures whether that is enough.

### Draining what is already on the queue

A heartbeat is sleeping on each deployment's queue now. Once the code
no longer routes it, `src/lambda.ts` would hand it to the mirror,
which reports it as a mirror failure — five receives and the
dead-letter queue. So `isHeartbeatMessageBody` keeps its branch, and a
record it matches is logged and reported as no failure, so SQS deletes
it. The branch is the drain, not a tick: it runs no fire check and
sends no replacement. It can be deleted in a later node once both
queues are known empty.

### Why not the alternatives

- **A rule that targets the queue instead of the function.** It would
  leave `src/lambda.ts` and the consumer alone, and the message would
  carry EventBridge's lineage rather than the function's. It does not
  work: `HeldStateMirrorQueue` is FIFO with
  `ContentBasedDeduplication: false`, and an EventBridge target's
  `SqsParameters` sets `MessageGroupId` but no deduplication id, so
  every send would be refused. Turning content-based deduplication on
  would change the queue for the mirror and the checks run too.
- **Keeping the sleeping message and setting `RecursiveLoop: Allow`.**
  Named above: it silences the detector, not the loop.
- **The triager's hourly session calling a new tool**, P2-N293's own
  recorded fallback. It bounds the delay at about an hour rather than
  sixteen minutes and needs the owner to edit the triager's stored
  prompt (D238). Recorded, not proposed.

### What P2-N293 said, and what changes

P2-N293's criterion 2 reads "No AWS resource is added", and its plan
argues the case under P2-N289's criterion 15: the queue, the
visibility-backoff seam and the marker bucket were already there,
against an EventBridge rule's new resource *and* new grant. That
reasoning was sound and the measurement went against it. The owner's
instruction of 2026-12-24 adds the resource and the grant. This node
is where that is recorded; P2-N293 stays done and is not re-opened.

## The IAM change

The rule needs actions the deploy role does not hold: there is no
`events:` or `scheduler:` action anywhere in
`ops/iam/deploy-role.policy.json`,
`ops/iam/preview-deploy-role.policy.json` or
`ops/iam/operations-boundary.policy.json`. Least privilege for an
`AWS::Events::Rule` that CloudFormation creates, updates and deletes:

```
events:PutRule, events:DescribeRule, events:DeleteRule,
events:PutTargets, events:RemoveTargets, events:ListTargetsByRule,
events:EnableRule, events:DisableRule,
events:TagResource, events:UntagResource, events:ListTagsForResource
```

scoped to `arn:aws:events:<REGION>:<ACCOUNT_ID>:rule/project-orchestrator-service-*`.
CloudFormation names an unnamed rule `<stack>-<logicalId>-<hash>`, so
that one prefix covers the production stack and the
`project-orchestrator-service-preview` stack both.

`lambda:AddPermission` is already held, on
`function:project-orchestrator-service-*`, whose trailing wildcard
covers the alias qualifier. Nothing else is needed.

**The order, following P2-N290's own section of docs/runbook.md:**

1. The owner pastes the new `ops-project-orchestrator-service-boundary`
   version and makes it the default. The boundary is a bootstrap
   document — `scripts/ops-apply.sh` "touches the four deploy-role
   documents only" — so it is the owner's paste, and the deploy roles
   cannot exceed it, so it goes first.
2. The owner merges the pull request (D509: it touches `ops/`).
3. The owner reads the next Ops apply run's plan diff and approves its
   `operations` environment; the two deploy-role statements reach AWS
   that way, never by a console paste.
4. Deploy runs on both stacks.

That path is proven, not new: P2-N233 recorded one apply end to end
(docs/ops-apply-first-run.md in the service) and four denied
containment attempts (docs/ops-containment-check-first-run.md). This
node adds statements to it; it does not depend on P2-N233's own
verification, which is `verifying` and gated on the owner.

`docs/runbook.md`'s inline copies of the three documents are
regenerated by `scripts/sync-ops-iam-docs.mjs`, and the repository's
ops/iam drift check holds them in step.

## Criteria

The node's criteria are its own field, not this list; this section is
the reasoning behind them.

Criterion 2 of P2-N293 — no AWS resource, no `.github` workflow, no
change to the function's `Timeout`, the queue's `VisibilityTimeout` or
its `RedrivePolicy` — is superseded for the resource alone. The other
four hold here: nothing in this node touches a workflow file, the
`Timeout` or the queue's own settings.

P2-N293's criteria 6, 7, 8 and 9 are not re-derived here and are not
dropped: the low-allowance skip, the per-request GitHub call count,
the offered-for duration on a `fired` line, and the end-to-end test
that a tick fires a step a failed checks run left offered. The
execute step names each with the test that still covers it.

## Terms introduced

No terms introduced. **A heartbeat** and **a tick** keep the meanings
docs/plans/p2-n293-offered-steps-re-fired.md gave them; only what
starts a tick changes.

## References

- D204 — which nodes wait for the owner to approve their start
- D509 — a pull request touching `ops/` or a workflow file is merged
  by the owner by hand
- D238 — the triager's stored prompt is the owner's alone
- D555 — the service repository has no root fence
- D710, D718, D738, D740, D758 — the live-measurement waiver ask 3
  asks the owner to extend to criterion 8
- RU-014 — where a retired test's coverage goes, recorded in the same
  commit
- RU-019 — a measurement criterion is met by its record, whichever way
  the number falls
- docs/plans/p2-n293-offered-steps-re-fired.md — the heartbeat this
  node re-starts from a schedule
- docs/plans/p2-n290-owner-domain.md and docs/runbook.md, "Setting up
  the owner's custom domain" — the order an ops/iam grant is added in
- majodali/project-orchestrator-service at `e9c51ed`:
  `src/lambda.ts`, `src/fire/heartbeatConsumer.ts`,
  `src/fire/heartbeatQueue.ts`, `src/fire/heartbeatSeed.ts`,
  `src/fire/heartbeatDefault.ts`, `src/fire/checkSkip.ts`,
  `src/fire/run.ts`, `src/checks/queue.ts`, `src/heldState/mirrorQueue.ts`,
  `src/marker/s3Heartbeat.ts`, `src/marker/default.ts`,
  `src/projects.ts`, `src/stateTools.ts`, `src/opsReadTools.ts`,
  `template.yaml`, `ops/iam/deploy-role.policy.json`,
  `ops/iam/preview-deploy-role.policy.json`,
  `ops/iam/operations-boundary.policy.json`, `ops/iam/manifest.json`,
  `scripts/ops-apply.sh`, `scripts/sync-ops-iam-docs.mjs`,
  `docs/runbook.md`
