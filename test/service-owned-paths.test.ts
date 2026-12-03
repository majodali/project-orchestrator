import { describe, expect, it } from "vitest";

import { isServiceOwnedPath } from "../plugin/scripts/lib/service-owned-paths.ts";

/**
 * checks.yml's "Service-owned files untouched" path rule (P2-N141):
 * the service's own allowlist (isWritablePath), widened by the one
 * path it excludes on purpose, the frozen pre-P2-N133 journal.
 */
describe("isServiceOwnedPath", () => {
  it("covers the state file and the three renderings", () => {
    expect(isServiceOwnedPath("orchestration/state.json")).toBe(true);
    expect(isServiceOwnedPath("docs/plan-register.md")).toBe(true);
    expect(isServiceOwnedPath("docs/plan.md")).toBe(true);
    expect(isServiceOwnedPath("docs/backlog.md")).toBe(true);
  });

  it("covers the frozen journal, which isWritablePath excludes", () => {
    expect(isServiceOwnedPath("orchestration/journal.jsonl")).toBe(true);
  });

  it("covers a monthly journal file", () => {
    expect(isServiceOwnedPath("orchestration/journal/2026-12.jsonl")).toBe(
      true,
    );
  });

  it("does not cover an unrelated path", () => {
    expect(isServiceOwnedPath("docs/open-risks.md")).toBe(false);
    expect(isServiceOwnedPath("orchestration/journal/notes.txt")).toBe(false);
  });
});
