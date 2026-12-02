/**
 * The cost hook's vendoring and drift logic (RU-012: one canonical
 * copy — this repository's `plugin/scripts/task_cost_hook.ts` and
 * `plugin/scripts/lib/task-cost.ts` — vendored outward by a generator
 * with a `--check` drift mode; the consumer never edits its copy).
 * `vendor_cost_hook.ts` is the thin CLI over this module.
 *
 * P2-N156 gave the consumer (majodali/project-orchestrator-service) a
 * check that its vendored copy matches the source at a commit
 * recorded by hand in its own `plugin/scripts/vendored-source.json`.
 * That catches an edit to the copy; it does not catch this
 * repository's source moving on past that recorded commit, which is
 * the drift P2-N156 itself was raised to fix (RU-012 puts the drift
 * check on the side that owns the source — P2-N158). This module
 * supports that side: given a read-only checkout of the consumer
 * repository, it reports whether the source files here are level with
 * the copy there.
 *
 * A pull request that changes the source on purpose would otherwise
 * be blocked until a second, separate pull request in the consumer
 * repository catches up — a check only one of the two repositories
 * can pass at a time is not acceptable. `readDriftException` reads
 * this repository's own `plugin/scripts/vendor-drift-exception.json`:
 * when it names a node in this project's own plan
 * (`orchestration/state.json`, shared across every repository the
 * plan reaches — P2-N156's own node, for instance, has its work in
 * the consumer repository and is tracked here all the same) that will
 * carry the refresh, drift is reported but does not fail the check.
 * The file is a convention the check reads, not a status the service
 * writes: whoever names the node adds it, and whoever closes that
 * node removes it.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { NODE_ID } from "project-orchestrator-service/dist/model/schema.js";

export const VENDORED_FILES = [
  "plugin/scripts/task_cost_hook.ts",
  "plugin/scripts/lib/task-cost.ts",
] as const;

/** Relative to the source repository's root. */
export const DRIFT_EXCEPTION_FILE =
  "plugin/scripts/vendor-drift-exception.json";

export interface DriftException {
  /** The node, in this project's own plan, that will refresh the
   * consumer's vendored copy. */
  node: string;
  note?: string;
}

export function header(sourcePath: string, repository: string): string {
  return (
    `// Generated from ${sourcePath} in ${repository}` +
    " by vendor_cost_hook.ts (RU-012) - do not edit here; edit the" +
    " source and re-run.\n"
  );
}

/** Inserts the header after a shebang line, when there is one, so the
 * vendored file still runs as a script; otherwise prepends it. */
export function withHeader(
  text: string,
  sourcePath: string,
  repository: string,
): string {
  const h = header(sourcePath, repository);
  if (text.startsWith("#!")) {
    const nl = text.indexOf("\n");
    if (nl !== -1) return text.slice(0, nl + 1) + h + text.slice(nl + 1);
  }
  return h + text;
}

export function expectedFiles(
  sourceRoot: string,
  repository: string,
): Map<string, string> {
  const expected = new Map<string, string>();
  for (const rel of VENDORED_FILES) {
    const text = readFileSync(path.join(sourceRoot, rel), "utf-8");
    expected.set(rel, withHeader(text, rel, repository));
  }
  return expected;
}

export function currentFiles(targetRoot: string): Map<string, string> {
  const current = new Map<string, string>();
  for (const rel of VENDORED_FILES) {
    const file = path.join(targetRoot, rel);
    if (existsSync(file)) current.set(rel, readFileSync(file, "utf-8"));
  }
  return current;
}

export function driftNames(
  expected: Map<string, string>,
  current: Map<string, string>,
): string[] {
  const drift = new Set<string>();
  for (const [rel, text] of expected) {
    if (current.get(rel) !== text) drift.add(rel);
  }
  return [...drift].sort();
}

/** Reads `DRIFT_EXCEPTION_FILE` under `sourceRoot`. `null` when there
 * is none. Throws when the file exists but does not name a node in
 * this project's own plan at `sourceRoot`'s `orchestration/state.json`
 * (any stage: the exception stands until it is removed, not until the
 * node happens to close). */
export function readDriftException(sourceRoot: string): DriftException | null {
  const file = path.join(sourceRoot, DRIFT_EXCEPTION_FILE);
  if (!existsSync(file)) return null;

  const raw = JSON.parse(readFileSync(file, "utf-8")) as {
    node?: unknown;
    note?: unknown;
  };
  if (typeof raw.node !== "string" || !NODE_ID.test(raw.node)) {
    throw new Error(
      `${DRIFT_EXCEPTION_FILE}: "node" must be a node identifier (P<digits>-N<digits>), got ${JSON.stringify(raw.node)}`,
    );
  }

  const statePath = path.join(sourceRoot, "orchestration", "state.json");
  const state = JSON.parse(readFileSync(statePath, "utf-8")) as {
    nodes: Array<{ id: string }>;
  };
  if (!state.nodes.some((n) => n.id === raw.node)) {
    throw new Error(
      `${DRIFT_EXCEPTION_FILE}: node ${raw.node} is not in this project's plan`,
    );
  }

  return {
    node: raw.node,
    ...(typeof raw.note === "string" ? { note: raw.note } : {}),
  };
}
