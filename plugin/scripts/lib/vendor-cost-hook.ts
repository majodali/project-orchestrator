/**
 * The cost hook's vendoring and drift logic (RU-012: one canonical
 * copy — vendored outward by a generator with a `--check` drift
 * mode; the consumer never edits its copy). `vendor_cost_hook.ts` is
 * the thin CLI over this module.
 *
 * P2-N156 gave the first consumer
 * (majodali/project-orchestrator-service) a check that its vendored
 * copy matches the source at a commit recorded by hand in its own
 * `plugin/scripts/vendored-source.json`. That catches an edit to the
 * copy; it does not catch this repository's source moving on past
 * that recorded commit, which is the drift P2-N156 itself was raised
 * to fix (RU-012 puts the drift check on the side that owns the
 * source — P2-N158). This module supports that side: given a
 * read-only checkout of a consumer repository, it reports whether the
 * source files here are level with the copy there.
 *
 * P2-N180 widened the generator to a second consumer
 * (majodali/methodology-tools), which carries the two cost-hook files
 * plus the session-start hook, the service-owned-files guard and the
 * three role pages (docs/specs/p2-n006-pilot-adoption.md, C1).
 * `VENDORED_FILES` is keyed by consumer repository so each gets its
 * own file list; the same drift logic runs for either.
 *
 * P6-N082 widened it to a third consumer (majodali/vivace-logic),
 * which carries methodology-tools' eleven files plus the three files
 * `session_start.ts` needs for the pin-drift line
 * (docs/specs/p6-n079-vivace-logic.md, "Slot 3's criteria, entered
 * with it"). `unclosedImports` checks a consumer's list is closed
 * under relative import: every file a vendored file imports is itself
 * in the same list, so a consumer never ends up with a copy that
 * cannot resolve its own import.
 *
 * A pull request that changes the source on purpose would otherwise
 * be blocked until a second, separate pull request in a consumer
 * repository catches up — a check only one of the two repositories
 * can pass at a time is not acceptable. `readDriftException` reads
 * this repository's own `plugin/scripts/vendor-drift-exception.json`:
 * when it names a node in this project's own plan
 * (`orchestration/state.json`, shared across every repository the
 * plan reaches — P2-N156's own node, for instance, has its work in a
 * consumer repository and is tracked here all the same) that will
 * carry the refresh, drift is reported but does not fail the check,
 * for either consumer. The file is a convention the check reads, not
 * a status the service writes: whoever names the node adds it, and
 * whoever closes that node removes it.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { NODE_ID } from "project-orchestrator-service/dist/model/schema.js";

/** Each consumer repository's vendored files, relative to its own
 * root (and to this repository's, since a copy keeps its source's
 * relative path). */
export const VENDORED_FILES: Record<string, readonly string[]> = {
  "majodali/project-orchestrator-service": [
    "plugin/scripts/task_cost_hook.ts",
    "plugin/scripts/lib/task-cost.ts",
  ],
  "majodali/methodology-tools": [
    "plugin/scripts/task_cost_hook.ts",
    "plugin/scripts/lib/task-cost.ts",
    "plugin/scripts/session_start.ts",
    "plugin/scripts/lib/cloud-install.ts",
    "plugin/scripts/lib/session-brief.ts",
    "plugin/scripts/lib/node-preflight.ts",
    "plugin/scripts/check_service_owned_files.ts",
    "plugin/scripts/lib/service-owned-paths.ts",
    ".claude/agents/planner.md",
    ".claude/agents/implementer.md",
    ".claude/agents/reviewer.md",
  ],
  "majodali/vivace-logic": [
    "plugin/scripts/task_cost_hook.ts",
    "plugin/scripts/lib/task-cost.ts",
    "plugin/scripts/session_start.ts",
    "plugin/scripts/lib/cloud-install.ts",
    "plugin/scripts/lib/session-brief.ts",
    "plugin/scripts/lib/node-preflight.ts",
    "plugin/scripts/check_service_owned_files.ts",
    "plugin/scripts/lib/service-owned-paths.ts",
    ".claude/agents/planner.md",
    ".claude/agents/implementer.md",
    ".claude/agents/reviewer.md",
    "plugin/scripts/lib/pin-drift.ts",
    "plugin/scripts/lib/service-health.ts",
    "plugin/scripts/lib/service-pin.ts",
  ],
};

/** Relative to the source repository's root. */
export const DRIFT_EXCEPTION_FILE =
  "plugin/scripts/vendor-drift-exception.json";

export interface DriftException {
  /** The node, in this project's own plan, that will refresh the
   * consumer's vendored copy. */
  node: string;
  note?: string;
}

/** `.md` gets an HTML comment (so no rendered page shows the sentence
 * as text); every other file keeps the `//` line comment. */
export function header(sourcePath: string, repository: string): string {
  const text =
    `Generated from ${sourcePath} in ${repository} by` +
    " vendor_cost_hook.ts (RU-012) - do not edit here; edit the" +
    " source and re-run.";
  return sourcePath.endsWith(".md") ? `<!-- ${text} -->\n` : `// ${text}\n`;
}

/** For a `.md` source, inserts the header after the frontmatter block
 * (as `sync_agents.ts` does), or prepends it when there is none. For
 * any other source, inserts it after a shebang line, when there is
 * one, so the vendored file still runs as a script; otherwise
 * prepends it. */
export function withHeader(
  text: string,
  sourcePath: string,
  repository: string,
): string {
  const h = header(sourcePath, repository);
  if (sourcePath.endsWith(".md")) {
    if (text.startsWith("---\n")) {
      const end = text.indexOf("---\n", 4);
      if (end !== -1) return text.slice(0, end + 4) + h + text.slice(end + 4);
    }
    return h + text;
  }
  if (text.startsWith("#!")) {
    const nl = text.indexOf("\n");
    if (nl !== -1) return text.slice(0, nl + 1) + h + text.slice(nl + 1);
  }
  return h + text;
}

export function expectedFiles(
  sourceRoot: string,
  repository: string,
  files: readonly string[],
): Map<string, string> {
  const expected = new Map<string, string>();
  for (const rel of files) {
    const text = readFileSync(path.join(sourceRoot, rel), "utf-8");
    expected.set(rel, withHeader(text, rel, repository));
  }
  return expected;
}

export function currentFiles(
  targetRoot: string,
  files: readonly string[],
): Map<string, string> {
  const current = new Map<string, string>();
  for (const rel of files) {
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

const RELATIVE_IMPORT = /^\s*import\s[^'"]*from\s+["'](\.\.?\/[^"']+)["']/gm;

/** A vendored file's own relative imports (`.md` sources have none),
 * each resolved to a path relative to the source repository's root,
 * as `VENDORED_FILES` keys its own entries. */
export function relativeImports(sourceRoot: string, rel: string): string[] {
  if (!rel.endsWith(".ts")) return [];
  const text = readFileSync(path.join(sourceRoot, rel), "utf-8");
  const imports: string[] = [];
  for (const m of text.matchAll(RELATIVE_IMPORT)) {
    const spec = m[1] as string;
    imports.push(
      path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec)),
    );
  }
  return imports;
}

/** Whether a consumer's file list is closed under relative import: for
 * each vendored file that imports another file by a relative path,
 * that import must itself be in the same list, or the consumer's copy
 * could not resolve it. Answers, for each file that is not closed, the
 * imports it reaches outside the list; empty when the whole set
 * closes. */
export function unclosedImports(
  sourceRoot: string,
  files: readonly string[],
): Map<string, string[]> {
  const fileSet = new Set(files);
  const gaps = new Map<string, string[]>();
  for (const rel of files) {
    const missing = relativeImports(sourceRoot, rel).filter(
      (imp) => !fileSet.has(imp),
    );
    if (missing.length > 0) gaps.set(rel, missing);
  }
  return gaps;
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
