import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { pinDriftLines } from "../plugin/scripts/lib/pin-drift.ts";

/**
 * The session start hook's pin-drift line (node P2-N229, criterion
 * 16): told on screen only when the pin and the deployed service
 * actually differ, silent when there is nothing to compare, and
 * bounded by its own timeout.
 */

const dirs: string[] = [];
function tempRepo(opts: { pin?: string; mcp?: boolean } = {}): string {
  const dir = mkdtempSync(path.join(tmpdir(), "pin-drift-"));
  dirs.push(dir);
  if (opts.pin) {
    writeFileSync(
      path.join(dir, "package-lock.json"),
      JSON.stringify({
        packages: {
          "node_modules/project-orchestrator-service": {
            resolved: `git+ssh://git@github.com/majodali/project-orchestrator-service.git#${opts.pin}`,
          },
        },
      }),
    );
  }
  if (opts.mcp !== false) {
    writeFileSync(
      path.join(dir, ".mcp.json"),
      JSON.stringify({
        mcpServers: {
          "project-orchestrator": { url: "https://example.invalid/mcp/a/b" },
        },
      }),
    );
  }
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

function fetchAnswering(commit: string | null, status = 200): typeof fetch {
  return (async () =>
    new Response(JSON.stringify(commit ? { commit } : {}), {
      status,
    })) as unknown as typeof fetch;
}

describe("pinDriftLines", () => {
  it("says both commits and not to render, when they differ", async () => {
    const dir = tempRepo({ pin: "cafebabe" });
    const lines = await pinDriftLines(dir, 1000, fetchAnswering("deadbeef"));
    expect(lines?.context).toContain("cafebabe");
    expect(lines?.context).toContain("deadbeef");
    expect(lines?.context).toContain("npm run render");
    expect(lines?.screen).toBe(lines?.context.replace(/^- /, ""));
  });

  it("answers null when the pin and the deploy agree", async () => {
    const dir = tempRepo({ pin: "ab12ab12" });
    const lines = await pinDriftLines(dir, 1000, fetchAnswering("ab12ab12"));
    expect(lines).toBeNull();
  });

  it("answers null with no pin to compare", async () => {
    const dir = tempRepo();
    const lines = await pinDriftLines(dir, 1000, fetchAnswering("anything"));
    expect(lines).toBeNull();
  });

  it("answers null with no .mcp.json server", async () => {
    const dir = tempRepo({ pin: "cafebabe", mcp: false });
    let called = false;
    const lines = await pinDriftLines(dir, 1000, (async () => {
      called = true;
      return new Response("{}");
    }) as unknown as typeof fetch);
    expect(called).toBe(false);
    expect(lines).toBeNull();
  });

  it("says the comparison was not made, on screen never, when /health cannot be reached", async () => {
    const dir = tempRepo({ pin: "cafebabe" });
    const lines = await pinDriftLines(dir, 1000, fetchAnswering(null, 500));
    expect(lines?.context).toContain("were not compared");
    expect(lines?.screen).toBeNull();
  });
});
