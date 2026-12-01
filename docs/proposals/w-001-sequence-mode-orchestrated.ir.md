# IR: Asks are only what the reader can act on now

Reader: RD-2
Purpose: document. The proposal to tighten W-008's Asks part so it carries only what its reader can act on now, and to say where an open question that is not yet actionable belongs.
Status: draft (written on 2026-12-01 under task T378 of node P3-N016; no stranger rounds run; 16 claims; no unratified terms)
Source: the owner's clarification of 2026-09-17 (project-orchestrator, archived Backlog, "'Asks' in a report means only what the reader can act on now"); node P3-N016's determination, docs/plans/p3-n016-determination-record.md, the residue table; majodali/methodology at tag v1.6.0, commit 3e3482921e7e23bb4ad690b40394bf00b7feb37f.
Normative: yes
Footprint: docs/proposals/w-001-sequence-mode-orchestrated.md

Provenance: every quote of majodali/methodology below was taken on
2026-12-01 from tag `v1.6.0`, commit
`3e3482921e7e23bb4ad690b40394bf00b7feb37f`, the version this project
is pinned to (docs/classification.md). The owner, who carries the
proposal under RU-002 (upstream output is hand-carried), re-verifies
each quote against upstream `main` before carrying it. The quotes may
have moved.

## Terms

T1. Asks: the part of a W-008 report naming the decisions and actions requested of the reader. defined-at: https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables [decided: methodology v1.6.0]

T2. What changed: the part of a W-008 principal report naming the parts of the deliverable that are new, each with a named pointer and what to review there. defined-at: https://github.com/majodali/methodology/blob/v1.6.0/docs/rules/working-agreement.md#w-008--reports-map-their-deliverables [decided: methodology v1.6.0]

## Claims

### The problem

C1. W-008's Statement defines the asks part as "the decisions and actions requested of the reader", with no restriction to what the reader can act on now. evidence: E1. [decided: methodology v1.6.0]

C2. The IR specification's `Ask` field repeats W-008's wording for the asks part: "a decision or action requested of the reader". evidence: E2. [decided: methodology v1.6.0]

C3. Neither text mentions an open question, so neither distinguishes an open question answerable on the spot from one waiting on other activity, or from one the report itself says needs no answer yet. evidence: E1, E2. [inferred: R1]

C4. On 2026-09-17 the owner clarified: an Asks section holds only what the reader can act on now; a spot-answerable question may be an ask; one needing no answer yet, or waiting on other activity, belongs in What changed. evidence: E3. [decided: project-orchestrator, owner, 2026-09-17]

C5. The clarification's trigger was a report that listed an open question as an ask yet said no answer was wanted, leaving the Asks section unreadable as a to-do list, the one thing W-008 says it is for. evidence: E3. [decided: project-orchestrator, owner, 2026-09-17]

C6. project-orchestrator's node P3-N016 found, checking the clarification part by part against the released text, that every part is residue: none of the five distinctions is carried by W-008 or by the IR's `Ask` field at v1.6.0. evidence: E4. [decided: project-orchestrator, docs/plans/p3-n016-determination-record.md]

C7. P3-N016 found that the clarification bears on W-001's sequence mode: it removes a condition-4 stop for a chunk whose only open matter is a non-actionable question, unless W-001's condition 3 catches it separately. evidence: E5. [decided: project-orchestrator, docs/plans/p3-n016-determination-record.md]

### The change

C8. The proposal amends W-008's Statement, restricting the asks part to what the reader can act on now, admitting a question answerable at once, and excluding one waiting on other activity or needing no answer yet, routing both to What changed. [proposed: this IR]

C9. The proposal changes no other sentence of W-008, adds no new rule, and defines no new term: it tightens an existing definition in place. [proposed: this IR]

C10. The proposal does not amend the IR specification's parallel `Ask` field; that field is left for the maintainers to align in a future pass, as it is one step removed from the report-level rule this proposal amends. [proposed: this IR]

### Release-register entry

C11. The Release-register entry's title is "Asks are only what the reader can act on now". [proposed: this IR]

C12. The entry names project-orchestrator as the suggesting project, with the archived Backlog entry of 2026-09-17 and node P3-N016's determination as the evidencing instance. evidence: E3, E4. [proposed: this IR]

C13. The impact assessment covers methodology, methodology-tools and project-orchestrator; it does not measure projects with a Classification beyond these three. evidence: E6. [proposed: this IR]

C14. Every project under W-008 is accommodated: the amendment narrows what the asks part may contain and widens nothing, so an existing compliant report stays compliant, and a report listing a non-actionable question as an ask moves it to What changed. [inferred: R2]

C15. The migration note says a project rewrites no past report; the amendment binds reports written from the methodology's next release onward. [proposed: this IR]

### What was not done

C16. No stranger rounds ran on this proposal. `mtool ir check` runs under task T391, from a read-only clone of majodali/methodology-tools at commit 9b98c0aeb71b73a82116304ad2de5d1e0310f5b0, reporting 0 violations and 5 CK-03 warnings on C3, C8, C10, C13 and C15. [decided: project-orchestrator task T391]

## Relations

R1. C3 depends-on C1 and C2 because the absence is read from the two definitions' own words, not inferred from their application.

R2. C14 depends-on C8 because a narrowing amendment cannot make a previously compliant report non-compliant; it can only move content between two parts the rule already requires.

## Evidence

E1. majodali/methodology docs/rules/working-agreement.md at tag v1.6.0, commit 3e3482921e7e23bb4ad690b40394bf00b7feb37f, W-008, Statement: "the **asks** (the decisions and actions requested of the reader)".

E2. majodali/methodology docs/intermediate-representation.md at the same tag and commit, the `Ask` row: "a decision or action requested of the reader, and `Depends:` naming the claims or asks the request rests on."

E3. majodali/project-orchestrator docs/archive/backlog.md, the entry "'Asks' in a report means only what the reader can act on now", quoted in full by node P3-N016's determination.

E4. majodali/project-orchestrator docs/plans/p3-n016-determination-record.md, the residue table.

E5. majodali/project-orchestrator docs/plans/p3-n016-determination-record.md, "How the asks clarification bears on W-001".

E6. majodali/methodology docs/registers/portfolio.md at the same tag and commit: the Portfolio register's rows, read for the impact assessment the same way the 2026-11-17 batch's proposals read it.

## Asks

A1. The project-orchestrator owner, at this node's close: carry the proposal now, queued behind P3-N012's catalogue proposal and the 2026-11-17 batch (one batch in flight at a time, D254, D214), or hold it. Depends: C8, C9.

A2. The maintainers of majodali/methodology, under Article 8 (amendments, versions, and migration): accept the amendment, accept it with amendments, or reject it. Depends: C8, C9, C10.
