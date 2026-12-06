/**
 * The deployed service's own commit, read from its unauthenticated
 * `/health` (node P2-N229, criterion 15 in
 * majodali/project-orchestrator-service): no token, no MCP framing,
 * no network call when there is nothing to read it from. Used by the
 * Checks workflow's State check (criterion 4) and by the session
 * start hook's pin-drift line (criterion 16), each with its own time
 * budget.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

/** The host this repository's `.mcp.json` names for the
 * `project-orchestrator` server, or null when it cannot be read. */
export function readMcpOrigin(root: string): string | null {
  let text: string;
  try {
    text = readFileSync(path.join(root, ".mcp.json"), "utf-8");
  } catch {
    return null;
  }
  let url: unknown;
  try {
    const parsed = JSON.parse(text) as {
      mcpServers?: Record<string, { url?: unknown }>;
    };
    url = parsed.mcpServers?.["project-orchestrator"]?.url;
  } catch {
    return null;
  }
  if (typeof url !== "string") return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}

export type HealthResult =
  { kind: "ok"; commit: string } | { kind: "error"; why: string };

/** Fetches the deployed service's `/health` and answers its `commit`,
 * or why it could not: no `.mcp.json` server to read, unreachable,
 * non-200, not JSON, or an older deploy with no `commit` field.
 * Bounded by `timeoutMs`, so a caller with its own time budget never
 * waits past it; never throws. */
export async function fetchDeployedCommit(
  root: string,
  timeoutMs: number,
  fetchImpl: typeof fetch = fetch,
): Promise<HealthResult> {
  const origin = readMcpOrigin(root);
  if (origin === null) {
    return {
      kind: "error",
      why: "no .mcp.json server URL to read /health from",
    };
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchImpl(`${origin}/health`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      return { kind: "error", why: `/health answered ${res.status}` };
    }
    const body = (await res.json()) as { commit?: unknown };
    if (typeof body.commit !== "string" || body.commit === "") {
      return { kind: "error", why: "/health answered no commit" };
    }
    return { kind: "ok", commit: body.commit };
  } catch (err) {
    if (controller.signal.aborted) {
      return { kind: "error", why: `/health timed out after ${timeoutMs}ms` };
    }
    return {
      kind: "error",
      why: err instanceof Error ? err.message : String(err),
    };
  } finally {
    clearTimeout(timer);
  }
}
