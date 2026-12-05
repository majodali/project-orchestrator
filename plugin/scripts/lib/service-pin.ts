/**
 * This repository's pin of project-orchestrator-service, read from
 * package-lock.json (node P2-N229): the exact commit a `github:`
 * dependency's `resolved` field carries, under the same key the
 * installed copy's own lock file uses (`packages["node_modules/
 * project-orchestrator-service"]`). A missing or unreadable record
 * answers null; it is never assumed to match.
 */
import { readFileSync } from "node:fs";
import path from "node:path";

const COMMIT_SUFFIX = /#([0-9a-f]{7,40})$/;

/** The pinned commit at `root`'s package-lock.json, or null when the
 * file, the entry or its `resolved` field cannot be read. */
export function readPinnedCommit(root: string): string | null {
  let text: string;
  try {
    text = readFileSync(path.join(root, "package-lock.json"), "utf-8");
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  const packages = (parsed as { packages?: Record<string, unknown> }).packages;
  const entry = packages?.["node_modules/project-orchestrator-service"];
  const resolved = (entry as { resolved?: unknown } | undefined)?.resolved;
  if (typeof resolved !== "string") return null;
  const m = COMMIT_SUFFIX.exec(resolved);
  return m?.[1] ?? null;
}
