import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  fetchDeployedCommit,
  readMcpOrigin,
} from "../plugin/scripts/lib/service-health.ts";

/**
 * Reading the deployed service's own commit from its unauthenticated
 * `/health` (node P2-N229): no token, no MCP framing, bounded by the
 * caller's own timeout. Exercised with a fake `fetch`; the real
 * network call is covered by the manual run in the pull request.
 */

const dirs: string[] = [];
function tempRepo(mcp?: unknown): string {
  const dir = mkdtempSync(path.join(tmpdir(), "service-health-"));
  dirs.push(dir);
  if (mcp !== undefined) {
    writeFileSync(path.join(dir, ".mcp.json"), JSON.stringify(mcp));
  }
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

const MCP = {
  mcpServers: {
    "project-orchestrator": {
      url: "https://example.invalid/mcp/majodali/project-orchestrator",
    },
  },
};

function fakeFetch(
  impl: (url: string, init?: RequestInit) => Promise<Response>,
): typeof fetch {
  return impl as unknown as typeof fetch;
}

describe("readMcpOrigin", () => {
  it("reads the server's origin, dropping the project path", () => {
    expect(readMcpOrigin(tempRepo(MCP))).toBe("https://example.invalid");
  });

  it("answers null with no .mcp.json", () => {
    expect(readMcpOrigin(tempRepo())).toBeNull();
  });
});

describe("fetchDeployedCommit", () => {
  it("answers the commit from a 200 /health", async () => {
    const dir = tempRepo(MCP);
    const result = await fetchDeployedCommit(
      dir,
      1000,
      fakeFetch(async (url) => {
        expect(url).toBe("https://example.invalid/health");
        return new Response(JSON.stringify({ commit: "abc1234" }), {
          status: 200,
        });
      }),
    );
    expect(result).toEqual({ kind: "ok", commit: "abc1234" });
  });

  it("reports no .mcp.json without a network call", async () => {
    const dir = tempRepo();
    let called = false;
    const result = await fetchDeployedCommit(
      dir,
      1000,
      fakeFetch(async () => {
        called = true;
        return new Response("{}");
      }),
    );
    expect(called).toBe(false);
    expect(result.kind).toBe("error");
  });

  it("reports a non-200 answer", async () => {
    const dir = tempRepo(MCP);
    const result = await fetchDeployedCommit(
      dir,
      1000,
      fakeFetch(async () => new Response("", { status: 500 })),
    );
    expect(result).toEqual({ kind: "error", why: "/health answered 500" });
  });

  it("reports an older deploy with no commit field", async () => {
    const dir = tempRepo(MCP);
    const result = await fetchDeployedCommit(
      dir,
      1000,
      fakeFetch(
        async () =>
          new Response(JSON.stringify({ status: "ok" }), { status: 200 }),
      ),
    );
    expect(result).toEqual({
      kind: "error",
      why: "/health answered no commit",
    });
  });

  it("times out rather than hang", async () => {
    const dir = tempRepo(MCP);
    const result = await fetchDeployedCommit(
      dir,
      10,
      fakeFetch(
        (_url, init) =>
          new Promise((_resolve, reject) => {
            init?.signal?.addEventListener("abort", () =>
              reject(new Error("aborted")),
            );
          }),
      ),
    );
    expect(result).toEqual({
      kind: "error",
      why: "/health timed out after 10ms",
    });
  });
});
