import { describe, expect, it } from "vitest";

import type { State } from "project-orchestrator-service/dist/model/schema.js";

import {
  briefInstructions,
  screenSummary,
  sessionBrief,
} from "../plugin/scripts/lib/session-brief.ts";

/**
 * The brief a starting session is given (owner, 2026-11-12): the tasks
 * on offer, what is in flight, and what waits on the owner.
 */

type Node = State["nodes"][number];

function node(
  partial: Partial<Node> & Pick<Node, "id" | "title" | "stage">,
): Node {
  return {
    kind: "work",
    outcome: `${partial.title} exists.`,
    parent: null,
    repository: null,
    after: [],
    hold: null,
    start: "auto",
    nextStep: "execute",
    docs: { plan: null, spec: null },
    done: null,
    note: null,
    ...partial,
  };
}

function state(): State {
  return {
    schema: 0,
    project: "majodali/project-orchestrator",
    nodes: [
      node({ id: "P1-N001", title: "The line of work", stage: "broken-down" }),
      node({
        id: "P1-N002",
        title: "The part to build",
        stage: "specified",
        parent: "P1-N001",
      }),
      node({
        id: "P1-N003",
        title: "The part to plan",
        stage: "identified",
        parent: "P1-N001",
        outcome: null,
      }),
      node({
        id: "P1-N004",
        title: "The part the owner reviews",
        stage: "planned",
        parent: "P1-N001",
        hold: { kind: "gated", reason: "owner review of the plan" },
      }),
      node({
        id: "P1-N005",
        title: "The part in flight",
        stage: "executing",
        parent: "P1-N001",
      }),
    ],
    tasks: [
      {
        id: "T001",
        node: "P1-N005",
        step: "execute",
        status: "open",
        role: "implementer",
        model: null,
        session: null,
        tokens: { in: null, out: null },
        opened: "2026-11-12T06:00:00Z",
        closed: null,
        base: null,
        ref: null,
        pr: null,
        summary: null,
        notes: null,
      },
    ],
    decisions: [
      {
        id: "D001",
        node: "P1-N003",
        question: "Which store holds the answers?",
        options: [],
        default: "git",
        chosen: null,
        decided: null,
        rationale: null,
        standing: false,
        source: null,
      },
    ],
  };
}

describe("sessionBrief", () => {
  it("lists the tasks on offer with step and role, what is in flight, and what waits on the owner", () => {
    const text = sessionBrief(state(), "origin/main (abc1234)");
    expect(text.split("\n")).toEqual([
      "Plan of majodali/project-orchestrator at origin/main (abc1234).",
      "",
      "Tasks on offer (claim one with task_open before any work):",
      '- P1-N002 "The part to build": execute (implementer), or break down',
      "",
      "In flight (claimed by a session; do not take these):",
      "- T001 on P1-N005, execute, open since 2026-11-12T06:00:00Z",
      "",
      "Waiting on the owner (answered in the view, not by a session):",
      '- P1-N004 "The part the owner reviews": owner review of the plan',
      "- decision D001 on P1-N003: Which store holds the answers?",
    ]);
  });

  it("tells a fresh session to ask before it takes a task, except for the fired and the orchestrator-delegation exceptions, without restating what the person already sees, and a resumed one only to carry on", () => {
    const fresh = briefInstructions(state(), true);
    expect(fresh.split("\n")).toEqual([
      "The person already sees a short summary of this on screen. Do not restate it; use it.",
      "In your first reply, name the task on offer you would take, with its step, and ask whether to take it, unless one of the two exceptions below applies. Do not call task_open until the person says yes.",
      "If their first message asks for something else, do that instead.",
      "No session starts another session's task, and there are two exceptions. A session a scheduled task fired claims the task task_next answers with firedFor matching this session's own identifier, with task_open and without asking: the fire is the owner's own instruction (P2-N113). And a brief from the orchestrator role, the owner's fallback, that names a node, a step and the session that delegates is a delegation by the owner's standing instruction: a session opening with one claims that task with task_open without asking, and does that node and step and nothing else (CLAUDE.md, Delegated tasks).",
    ]);
    // The fired-session exception, by firedFor matching the session's own identifier.
    expect(fresh).toContain("firedFor matching this session's own identifier");
    // The unfired, orchestrator-delegation exception, unchanged from before this node.
    expect(fresh).toContain(
      "a brief from the orchestrator role, the owner's fallback, that names a node, a step and the session that delegates is a delegation",
    );
    const none = state();
    none.nodes = [];
    none.tasks = [];
    none.decisions = [];
    expect(briefInstructions(none, true)).toBe(
      "The person already sees a short summary of this on screen. Do not restate it; use it. Nothing is on offer, so there is nothing to propose: do what the person asks.",
    );
    expect(briefInstructions(state(), false)).toBe(
      "This refreshes what you know of the checkout and the plan; carry on with what you were doing.",
    );
  });

  it("gives the person a few lines for the screen", () => {
    expect(screenSummary(state(), "origin/main (abc1234)").split("\n")).toEqual(
      [
        "Plan at origin/main (abc1234).",
        'On offer: P1-N002 "The part to build" (execute, implementer).',
        "In flight: T001 on P1-N005.",
        "Waiting on you: 2, in the view.",
        "Say what you want, or ask the agent which task it would take.",
      ],
    );
    const none = state();
    none.nodes = [];
    none.tasks = [];
    none.decisions = [];
    expect(screenSummary(none, "origin/main (abc1234)").split("\n")).toEqual([
      "Plan at origin/main (abc1234).",
      "On offer: nothing.",
      "Say what you want.",
    ]);
  });

  it("says so when nothing offers a step, and leaves out the sections that are empty", () => {
    const s = state();
    s.nodes = [
      node({
        id: "P1-N001",
        title: "The line of work",
        stage: "done",
        done: "2026-11-01",
      }),
    ];
    s.tasks = [];
    s.decisions = [];
    const text = sessionBrief(s, "origin/main (abc1234)");
    expect(text).toContain("- none: nothing offers a step.");
    expect(text).not.toContain("In flight");
    expect(text).not.toContain("Waiting on the owner");
  });
});
