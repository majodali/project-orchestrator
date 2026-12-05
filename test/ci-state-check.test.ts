import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  decideCli,
  pinVsMainLine,
} from "../plugin/scripts/lib/ci-state-check.ts";

/**
 * The Checks workflow's State check decision (node P2-N229, B1):
 * which copy of `plan-state` to check with, and what the log says —
 * never which copy wins the exit code, which is `check`'s own
 * (exercised by the entry point, ci_state_check.ts, in the pull
 * request's own CI run).
 */

const dirs: string[] = [];
function tempRepo(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "ci-state-check-"));
  dirs.push(dir);
  writeFileSync(
    path.join(dir, "package-lock.json"),
    JSON.stringify({
      packages: {
        "node_modules/project-orchestrator-service": {
          resolved:
            "git+ssh://git@github.com/majodali/project-orchestrator-service.git#cafebabe",
        },
      },
    }),
  );
  writeFileSync(
    path.join(dir, ".mcp.json"),
    JSON.stringify({
      mcpServers: {
        "project-orchestrator": { url: "https://example.invalid/mcp/a/b" },
      },
    }),
  );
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

describe("decideCli", () => {
  it("installs the deployed commit and runs it", async () => {
    const dir = tempRepo();
    const installed: string[] = [];
    const decision = await decideCli({
      root: dir,
      pinnedCliPath: "/pinned/cli.js",
      timeoutMs: 1000,
      fetchImpl: fetchAnswering("deadbeef"),
      install: (commit) => {
        installed.push(commit);
        return "/scratch/cli.js";
      },
    });
    expect(installed).toEqual(["deadbeef"]);
    expect(decision.cliPath).toBe("/scratch/cli.js");
    expect(decision.logLines).toEqual([
      "State check: running the deployed service's own commit deadbeef (pin: cafebabe).",
    ]);
  });

  it("falls back to the pin when /health cannot be reached, naming why", async () => {
    const dir = tempRepo();
    const decision = await decideCli({
      root: dir,
      pinnedCliPath: "/pinned/cli.js",
      timeoutMs: 1000,
      fetchImpl: fetchAnswering(null, 500),
      install: () => {
        throw new Error("must not be called");
      },
    });
    expect(decision.cliPath).toBe("/pinned/cli.js");
    expect(decision.logLines).toEqual([
      "State check: falling back to the pin (cafebabe): /health answered 500.",
    ]);
  });

  it("falls back to the pin when the deployed commit will not install, naming why", async () => {
    const dir = tempRepo();
    const decision = await decideCli({
      root: dir,
      pinnedCliPath: "/pinned/cli.js",
      timeoutMs: 1000,
      fetchImpl: fetchAnswering("deadbeef"),
      install: () => {
        throw new Error("npm install failed");
      },
    });
    expect(decision.cliPath).toBe("/pinned/cli.js");
    expect(decision.logLines).toEqual([
      "State check: falling back to the pin (cafebabe): the deployed commit deadbeef would not install (npm install failed).",
    ]);
  });

  it("does not report a pin in the running line when they already agree", async () => {
    const dir = tempRepo();
    const decision = await decideCli({
      root: dir,
      pinnedCliPath: "/pinned/cli.js",
      timeoutMs: 1000,
      fetchImpl: fetchAnswering("cafebabe"),
      install: () => "/scratch/cli.js",
    });
    expect(decision.logLines).toEqual([
      "State check: running the deployed service's own commit cafebabe.",
    ]);
  });
});

describe("pinVsMainLine", () => {
  it("reports when the pin is behind the service repository's main", () => {
    expect(pinVsMainLine("cafebabe", "main1111")).toBe(
      "State check: the pin (cafebabe) is not the head of the service repository's main (main1111).",
    );
  });

  it("answers null when they agree", () => {
    expect(pinVsMainLine("same", "same")).toBeNull();
  });

  it("answers null when either commit is unreadable", () => {
    expect(pinVsMainLine(null, "main1111")).toBeNull();
    expect(pinVsMainLine("cafebabe", null)).toBeNull();
  });
});
