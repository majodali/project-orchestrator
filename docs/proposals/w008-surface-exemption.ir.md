# IR: Let a report drop a part its reader's own surface already shows

Reader: RD-4
Purpose: document. The proposal to amend W-008 so a report to the principal audience may omit the asks, what is already covered and what changed when the project's web view already renders those three parts for the same deliverable, kept current with it.
Status: draft (written on 2026-12-01 under task T347 of node P5-N011; no stranger rounds run; 26 claims; unratified terms 0)
Source: node P5-N011 (The W-008 amendment proposal), child C6 of docs/specs/p5-n005-attached-assistant.md; §2 of docs/plans/p5-n005-attached-assistant.md; D230 on P5-N005; majodali/methodology at main, commit 4c7b1dd.
Normative: yes
Footprint: docs/proposals/w008-surface-exemption.md

Provenance: every quote of majodali/methodology in this IR and in the proposal beside it was taken on 2026-12-01 from `main` at commit `4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57` (committed 2026-11-02), the head of `main` on that day. The released version is v1.6.0, tag commit `3e3482921e7e23bb4ad690b40394bf00b7feb37f`. The owner, who carries the proposal under RU-002 (upstream output is hand-carried), re-verifies each quote against upstream `main` before carrying it. The quotes may have moved.

## Terms

T1. Web view: the project-orchestrator-service's interface for a project's planning/execution model, called the plan view in service chunk 2. defined-at: https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/vocabulary.md#def-web-view [decided: owner, 2026-10-28]

T2. Report audience: the reader a report is addressed to under W-008, the human owner directly (the principal audience) or a delegating agent awaiting a delegated agent's report (the agent audience). defined-at: https://github.com/majodali/methodology/blob/4c7b1dd35ff984ad75e2f5b381190d48ed1d2c57/docs/vocabulary.md#def-report-audience [decided: methodology main, commit 4c7b1dd]

T3. View: the web page the orchestration service serves, where the owner reads the plan, answers decisions, approves starts, lifts holds and accepts reviews. defined-at: https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-view [decided: project-orchestrator vocabulary]

T4. Attached assistant: the assistant session a person works in alongside a project, which talks to the owner, raises and closes decisions on their words, and may take a task itself or delegate one. defined-at: https://github.com/majodali/project-orchestrator/blob/e300fbe15bd23a2efc28993767e482689728dc77/docs/vocabulary.md#def-attached-assistant [decided: project-orchestrator vocabulary, 2026-12-01, D231]

## Claims

### The problem

C1. W-008's Statement requires a report addressed to the principal audience to carry four parts in order: asks, what is already covered, what changed, and terms introduced. evidence: E1. [decided: methodology main, commit 4c7b1dd]

C2. The Statement's four-part requirement does not vary with whether the project also shows those parts somewhere else. evidence: E1. [decided: methodology main, commit 4c7b1dd]

C3. project-orchestrator's view renders, for a node, the asks and the summary its task carries at `task_close`. evidence: E2. [decided: project-orchestrator docs/plans/p5-n005-attached-assistant.md, §2]

C4. An attached assistant's chat report to the owner today restates those same asks and the summary in the conversation, under CLAUDE.md's cached copy of W-008. evidence: E3. [decided: project-orchestrator docs/plans/p5-n005-attached-assistant.md, §2]

C5. The owner ruled, 2026-12-01, that the restated four parts stay until this amendment is accepted, released, project-orchestrator's pin is migrated, and its cache is replaced from the released text. evidence: E3. [decided: owner, 2026-12-01]

### The change asked

C6. The proposal changes five elements of W-008: Keywords, Motivated-by, Cites, the Statement, and the Rationale's closing sentence. [proposed: this IR]

C7. The proposal leaves Applies, Protects and the Required bootstrap text block of W-008 unchanged. [proposed: this IR]

C8. The Statement gains one clause, inserted after the sentence on a struck term and before the sentence on a stated-empty part. [proposed: this IR]

C9. Under the clause, where a project's web view renders, for the report's own deliverable and kept current with it, the asks, what is already covered and what changed, a report to the principal audience MAY omit those three parts. [proposed: this IR]

C10. Under the clause, a report that omits the three parts MUST instead name the view and point to where it shows them. [proposed: this IR]

C11. Under the clause, the terms-introduced part, and whatever only the reporting session can say — what it did and what shows it, what it could not do, and what it recommends — still carry in the report. [proposed: this IR]

C12. The proposal adds the keyword MAY to W-008's Keywords line, which the Statement already uses for the agent audience's omission and did not list. [proposed: this IR]

C13. The proposal adds one rationale sentence saying the exemption follows the agent-audience accommodation's own economy: a part already shown elsewhere earns the reader nothing by repetition. [proposed: this IR]

C14. The proposal changes no vocabulary row; web view and report audience are reused as defined today. [proposed: this IR]

C15. The proposal does not amend the style guide's mirror of W-008, leaving that consistency question for the maintainers or a later proposal. [proposed: this IR]

### The evidencing instance

C16. project-orchestrator ratified the term attached assistant on 2026-12-01, for the session that talks to the owner and raises and closes decisions on their words. evidence: E4. [decided: project-orchestrator vocabulary, 2026-12-01, D231]

C17. D230 joins this proposal to the next upstream batch, after the batch of 2026-11-17 and alongside whatever P3-N012's Article 8 amendment proposal produces. evidence: E5. [decided: project-orchestrator D230, 2026-12-01]

C18. P3-N012 is held, gated, until the owner has carried the batch of 2026-11-17, so one batch is in flight at a time. evidence: E6. [decided: project-orchestrator D214, 2026-11-30]

C19. RU-001 lets this proposal draft before the practice it evidences is itself retired from use. evidence: E7. [decided: project-orchestrator RU-001]

C20. RU-003 completes a node whose work targets an external party at the artifact, not at the party's disposition of it. evidence: E7. [decided: project-orchestrator RU-003]

C21. RU-005 gates a proposal-class node at verifying, so the owner reviews this proposal there before any copy of it is carried. evidence: E7. [decided: project-orchestrator RU-005]

### Release-register entry

C22. The entry's title is "Let a report drop a part its reader's own surface already shows". [proposed: this IR]

C23. The impact assessment covers every row of the Portfolio register at commit 4c7b1dd. evidence: E8. [decided: methodology main, commit 4c7b1dd]

C24. Every project in the register is accommodated: the clause narrows what a report MUST carry and adds no duty, and today only project-orchestrator's view exists for it to condition on. evidence: E8. [inferred: R1]

C25. This entry is independent of whatever P3-N012 contributes to the batch C17 names: this entry's normative text and P3-N012's wording do not depend on each other. [proposed: this IR]

### What was not done

C26. No stranger rounds ran on this proposal. `mtool ir check` runs under task T353, reporting 0 violations and 3 CK-03 warnings on C5, C11 and C14. [decided: project-orchestrator task T353]

## Relations

R1. C24 depends-on C9 because an exemption stated as MAY, conditioned on an optional capability no project but one holds today, adds no duty to a project without that capability.

## Evidence

E1. majodali/methodology docs/rules/working-agreement.md at main, commit 4c7b1dd, section "W-008 — Reports map their deliverables", quoted verbatim in the proposal beside this IR.

E2. majodali/project-orchestrator docs/plans/p5-n005-attached-assistant.md at commit e300fbe, section 2 ("Reports: what the session says"): "`task_close` is unchanged: its `summary` and `asks` are what the view renders, so dropping those three parts from the chat reply loses no record."

E3. majodali/project-orchestrator docs/plans/p5-n005-attached-assistant.md at commit e300fbe, section 2: "Today every report to the owner carries four parts... under CLAUDE.md's cached block"; "The four parts stay until the amendment is accepted upstream, released, this project's pin migrated and the cache replaced from it (the owner, 2026-12-01: \"No need to drop the four-part report yet, but we should be thinking about the amendment\")."

E4. majodali/project-orchestrator docs/vocabulary.md at commit e300fbe, section "Ratified 2026-12-01, the attached assistant": the row for "attached assistant", citing the plan of P5-N005 and D231.

E5. majodali/project-orchestrator docs/plan.md at commit e300fbe: "D230 on P5-N005 (2026-12-01): Does the W-008 amendment proposal join the next upstream batch behind P4-N026's, as P3-N012 does under D214, or go now as its own batch? Chosen: Join the next batch."

E6. majodali/project-orchestrator docs/plan.md at commit e300fbe: the hold on P3-N012, "Waits until the owner has carried P4-N026's upstream batch, so one batch is in flight at a time (D214, 2026-11-30)."

E7. majodali/project-orchestrator standing rulings carried at this task's `task_open` (T347): RU-001 ("Execute a proposal draft before its evidencing node closes? yes."), RU-003 ("Does a node targeting an external party complete at the artifact or at upstream disposition? at the artifact."), RU-005 ("Are proposal-class nodes owner-gated, and where? yes, gate at verifying.").

E8. majodali/methodology docs/registers/portfolio.md at main, commit 4c7b1dd: 23 rows, 13 marked implicit C0; no row names a web view other than project-orchestrator-service's.

## Asks

A1. The project-orchestrator owner, at the hold this node offers at verifying (RU-005): approve the proposal for carrying, amend it, or return it. Depends: C9, C10, C11.

A2. The maintainers of majodali/methodology, under Article 8 (amendments, versions, and migration): accept the amendment, accept it with amendments, or reject it. Depends: C9, C10, C11.

<!-- render map: C1→¶5 C2→¶5 C3→¶5 C4→¶5 C5→¶6 C6→¶9 C7→¶9 C8→¶10 C9→¶10 C10→¶10 C11→¶10 C12→¶11 C13→¶12 C14→¶13 C15→¶18 C16→¶15 C17→¶16 C18→¶16 C19→¶15 C20→¶15 C21→¶15 C22→¶17 C23→¶17 C24→¶19 C25→¶16 C26→¶20 -->
