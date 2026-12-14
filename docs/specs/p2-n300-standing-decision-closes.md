# Specification of decisions closed under a standing decision (P2-N300)

Reader: the session that executes P2-N300 — both its execute tasks —
and the reviewer of its check node. Written by the specify step T1253,
2026-12-14, from [the plan](../plans/p2-n300-standing-decision-closes.md),
the node's note, D749 to D752, and the service's source at `8b85e0b`,
read in this session's own read checkout of
majodali/project-orchestrator-service.

The plan settled the shape — `approvedBy` on `decision_close`, a fourth
branch of `authorize`, following the field `fence_add` already carries
(D428) — and the owner answered its four asks as D749 (the citable set),
D750 (the pause), D751 (parked decisions) and D752 (D423's second limb).
This document settles the four things the plan left to this step: where
the citable set lives and what happens when the settings file is absent
or malformed; whether the pause is computed in the request or cached;
the refusal wording and the bound at which two strings are cut; and
which execute task carries `npm run check`. It also closes a gap the
plan's criteria do not cover — a decision whose own `default` is null —
and refines the plan's sixteen criteria into eighteen.

## 1. The settings section, and the defaults

D749 fixes the citable set as the service's own default, D423 and D704,
which `standingCloses.citable` replaces when present. The section:

```json
"standingCloses": {
  "citable": ["D423", "D704"],
  "resumedAfter": ["D812"]
}
```

Both keys are arrays of decision identifiers, matching the same
`^(?:D\d{3,}|RU-\d{3,})$` that `decisionIdField` (src/stateTools.ts,
532) already enforces. `resumedAfter` is an array, not one identifier,
because reversals accumulate: each one the owner resumes from stays
named, and a second reversal pauses the rule again until its own
replacement joins the list.

The reader is a new `src/model/standingCloses.ts`, holding
`DEFAULT_STANDING_CLOSES` and `parseStandingCloses(text)`, built the way
`src/model/taskLiveness.ts` and `src/watch/settings.ts` are built: one
parser over the settings text, no GitHub read of its own. `stateTools`
gains `readStandingClosesAt(sha)` beside `readMergeRuleSettingAt`.

What it does on each input, and why — this is an **authority** reader,
so it follows `readMergeRuleSettingAt`'s shape (the one reader that
throws rather than defaulting, RU-013) and not `measureSettings`'s:

- **No settings file** (a 404, which `readSettingsAt` answers as null),
  or the file carries no `standingCloses`: the defaults — `citable` is
  `["D423", "D704"]`, `resumedAfter` is empty. D749 requires this: the
  narrow set is to work with no owner edit at all.
- **`standingCloses` present but not an object**, or either key present
  and not an array of decision identifiers: **refused**, naming the key
  and what was found. The close does not fall back to the defaults. An
  owner who edited the set and mistyped it must learn that their edit
  did not take, not have the service quietly cite a set they did not
  write. This is the same reasoning `readMergeRuleSettingAt`'s comment
  records: "a caller that cannot resolve a real answer must not guess
  one."
- **A GitHub read that fails for any reason other than a 404**: thrown,
  as `readMergeRuleSettingAt` throws it. Nothing commits.

A close carrying no `approvedBy` never reads the section, so no
existing close changes behaviour when the key is malformed.

## 2. The pause, computed in the request

D750 fails closed on replacement: while any decision carrying
`approvedBy` has been replaced by a decision the owner closed, every
close carrying `approvedBy` is refused.

It is computed in the request, on every citing close, not cached with
the post-commit checks (`src/model/postCommitChecks.ts`) and not
deferred. Three reasons, each read in the source:

1. **It needs no read of its own.** The predicate is a scan of
   `state.decisions`, already in hand at `read.state`, for a decision
   with `approvedBy` set and `replacedBy` naming a decision whose own
   `answeredBy` is `"view"` or whose `ownerWords` is not null. A view
   close sets `answeredBy: "view"` (src/view/routes.ts, 2327); a
   session's close on the owner's words sets `ownerWords`
   (`closeDecision`, src/model/mutations.ts, 547). Both are fields of
   the state file. The pause costs one array scan.
2. **It needs no second settings read.** `resumedAfter` comes from the
   same `orchestration/orchestrator.json` text that
   `readMergeRuleSettingAt` already reads at `read.sha` inside
   `decision_close`. The execute task reads that text **once** into a
   local and passes it to both `parseMergeRuleSetting` and
   `parseStandingCloses`, rather than calling the store twice. So a
   citing close makes no GitHub call a close without `approvedBy` does
   not already make, and P2-N289's per-write bound is untouched.
3. **A deferred check cannot refuse a write.** The post-commit checks
   run after the commit. A pause that fails closed must refuse before
   anything commits, so it belongs on the write path by construction.

The refusal names the reversed decision, its replacement and the
remedy, and the remedy is the owner's: name the replacement in
`standingCloses.resumedAfter`. `orchestration/orchestrator.json` is the
owner's and the service's file, in no session's fence (D429), so no
session can lift its own pause.

## 3. The refusals, word for word

Order matters: a call that fails two tests is refused by the first, so
the message is predictable. The order, after the schema admits the
call:

1. one authority (below);
2. the settings read and parse (§1);
3. the pause (§2);
4. the cited decision's five tests, in the order written below;
5. `standing: true` alongside;
6. `chosen` against the decision's own `default`.

Each message ends "Nothing was committed.", as every refusal on this
path does, and each follows `src/model/fences.ts`'s own `approvedBy`
wording (158 to 174).

**One authority.** A close carries exactly one. `approvedBy` beside
`task`, beside `ownerInstruction`, or on a decision the fresh
`triager.mayClose` verification already authorises, is refused, naming
both:

> refused: approvedBy names D423 and ownerInstruction is given; one
> close carries one authority. Nothing was committed.

The `mayClose` path already refuses an `ownerInstruction` beside it
(src/stateTools.ts, 6298); this extends the same rule to the fourth
authority rather than inventing a precedence between them.

**The cited decision**, five tests in this order:

> refused: approvedBy names D999, which is not a decision. Nothing was
> committed.

> refused: approvedBy names D760, which is still open; a close under a
> standing decision needs a closed one. Nothing was committed.

> refused: approvedBy names D300, which is not standing; only a
> precedent may be cited. Nothing was committed.

> refused: approvedBy names D423, which is replaced by D704, which
> governs. Nothing was committed.

> refused: approvedBy names D512, which is outside the citable set
> (D423, D704). Nothing was committed.

The set is named in full in the fifth, from the resolved `citable`, so
a session reading the refusal learns what it may cite without reading
the settings file.

**No precedent under a precedent.**

> refused: a close under D423 may not carry standing: true; a session
> does not mint a precedent under one. Nothing was committed.

**The default.** D752 holds v1 to closes that choose the decision's own
default, so `chosen` must be character-identical to it. Two cases, and
the second is the gap the plan's criteria do not cover: `default` is
`z.string().min(1).nullable()` (src/model/schema.ts, 907), so a
decision may carry none at all, and such a decision can never be closed
this way.

> refused: a close under D423 must choose the decision's own default.
> chosen is "…"; D760's default is "…". Nothing was committed.

> refused: D760 carries no default; a close under D423 chooses the
> decision's own default, so this decision comes to the owner. Nothing
> was committed.

Each quoted string is cut at **200 characters** with a trailing `…`,
reusing `DECISION_SUMMARY_MAX_CHARS` (src/model/schema.ts, 84) and the
cut `src/model/decisionSummary.ts` already applies at that bound: the
same number the view already shows a decision's summary at, so a
session comparing the two reads one bound, not two.

**The settings section.**

> refused: orchestration/orchestrator.json's standingCloses.citable is
> 3; must be an array of decision identifiers. Nothing was committed.

**The pause.**

> refused: closes under a standing decision are paused: D760, closed
> under D423, was replaced by D812, which you closed. To resume, name
> D812 in orchestration/orchestrator.json's standingCloses.resumedAfter.
> Nothing was committed.

## 4. Which execute task carries `npm run check`

The second, in majodali/project-orchestrator. `npm run check` runs
`plan-state check` over this repository's own
`orchestration/state.json`, against the schema the pinned service
version carries; a state file holding a decision with `approvedBy` does
not exist until the service change deploys and a close writes one. So
criterion 8's two schema tests are the first task's, in the service
repository, and its `npm run check` is the second task's, after the
pin moves — the same split D240 settled for P5-N008 and P5-N044
repeated.

The first task therefore closes with the service change, its tests and
the service's own docs; the second with the process pages, the role
pages, the pin and `npm run check`. Neither task carries the other's
criteria.

## 5. What the service does not check

Unchanged from the plan, and restated here because criterion 11 is
judged against it. The service checks: the cited decision is closed,
standing, unreplaced and citable; `chosen` is the decision's own
default; no `standing: true`; one authority; the rule is not paused. It
does **not** read prose to decide whether the decision is a new term, a
changed test condition, a new dependency, repository, grant, credential
or setting, spending, or an action only the owner can take, nor whether
a later decision or merge can undo the close. D389 is the warning
against trying. The tool's description states these as the citing
session's own attestation.

## 6. The fence

This node carries none, and the specify step names none. Its two
execute tasks write to two repositories, and a fence resolves to one
set of repository-relative patterns: the first task needs `src/` and
`test/` under `service-repo`, the second `.claude/` and
`plugin/agents/` under `orchestrator-repo`, and no fence in the
registry admits both, because the two roots share no tree. A derived
fence cannot reach across them by construction, and a root fence is a
widening only the owner approves. `fenceRequired` is absent from
`orchestration/orchestrator.json`, so a specify close may leave the
field unset, and every comparable two-repository node — P5-N008,
P5-N044, P2-N280, P2-N290, P2-N295 — carries none. The gap itself is
recorded as friction at this close, not asked of the owner here: a
narrowing nobody requires is not worth a decision that would sit open
on the node.

## Criteria

The plan's sixteen, refined by the four sections above, plus
criterion 17 (the settings reader) and criterion 18 (the call count).
Criteria 1 to 13 and 15 to 18 are the first execute task's, in
majodali/project-orchestrator-service; criterion 14 and criterion 8's
`npm run check` are the second's, in majodali/project-orchestrator;
criterion 16 is the reviewer's.

They are delivered as the node's own `criteria` field at this close.
This document holds the reasoning behind them; the field holds the
list a reviewer reads.

## Terms introduced

- **A citing close** — a `decision_close` carrying `approvedBy`, the
  identifier of a standing decision, as its authority, with neither
  `task` nor `ownerInstruction`.
- **The citable set** — the standing decisions a citing close may name,
  D423 and D704 by default, replaced by `standingCloses.citable` (D749).
- **The pause** — the state in which every citing close is refused,
  entered when the owner replaces a decision a citing close wrote and
  left until `standingCloses.resumedAfter` names the replacement (D750).

`approvedBy` itself is not a new term: it is the project's word for a
closed decision standing in where the owner's words would go, ratified
with the fence vocabulary (D430), which is why docs/vocabulary.md gains
no row (criterion 14).
