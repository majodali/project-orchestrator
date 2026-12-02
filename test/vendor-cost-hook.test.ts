import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

import {
  currentFiles,
  DRIFT_EXCEPTION_FILE,
  driftNames,
  expectedFiles,
  readDriftException,
  VENDORED_FILES,
  withHeader,
} from "../plugin/scripts/lib/vendor-cost-hook.ts";

/**
 * The drift logic behind `vendor_cost_hook.ts --check` (P2-N158): the
 * same check this repository's own pull-request checks run against a
 * read-only checkout of majodali/project-orchestrator-service.
 */

const REPO = "majodali/project-orchestrator";
const SOURCE_ROOT = path.resolve(fileURLToPath(import.meta.url), "..", "..");
const SCRIPT = path.join(
  SOURCE_ROOT,
  "plugin",
  "scripts",
  "vendor_cost_hook.ts",
);

const dirs: string[] = [];
function tempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "vendor-cost-hook-"));
  dirs.push(dir);
  return dir;
}
afterEach(() => {
  while (dirs.length)
    rmSync(dirs.pop() as string, { recursive: true, force: true });
});

describe("expectedFiles / currentFiles / driftNames", () => {
  it("reports no drift when the target carries exactly the vendored copy", () => {
    const target = tempDir();
    const expected = expectedFiles(SOURCE_ROOT, REPO);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    expect(driftNames(expected, currentFiles(target))).toEqual([]);
  });

  it("names the file a missing or differing target drifts on", () => {
    const target = tempDir();
    const expected = expectedFiles(SOURCE_ROOT, REPO);
    expect(driftNames(expected, currentFiles(target))).toEqual(
      [...VENDORED_FILES].sort(),
    );

    // One file vendored correctly, the other edited by hand.
    const [first, second] = VENDORED_FILES;
    const firstDest = path.join(target, first);
    mkdirSync(path.dirname(firstDest), { recursive: true });
    writeFileSync(firstDest, expected.get(first) ?? "");
    const secondDest = path.join(target, second);
    mkdirSync(path.dirname(secondDest), { recursive: true });
    writeFileSync(secondDest, `${expected.get(second) ?? ""}\n// edited\n`);

    expect(driftNames(expected, currentFiles(target))).toEqual([second]);
  });

  it("inserts the header after a shebang line, otherwise prepends it", () => {
    expect(withHeader("#!/usr/bin/env node\nbody\n", "a.ts", REPO)).toBe(
      `#!/usr/bin/env node\n// Generated from a.ts in ${REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.\nbody\n`,
    );
    expect(withHeader("body\n", "a.ts", REPO)).toBe(
      `// Generated from a.ts in ${REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.\nbody\n`,
    );
  });
});

describe("readDriftException", () => {
  function fixtureRoot(nodeIds: string[]): string {
    const root = tempDir();
    mkdirSync(path.join(root, "orchestration"), { recursive: true });
    writeFileSync(
      path.join(root, "orchestration", "state.json"),
      JSON.stringify({ nodes: nodeIds.map((id) => ({ id })) }),
    );
    mkdirSync(path.join(root, "plugin", "scripts"), { recursive: true });
    return root;
  }

  it("is null when there is no exception file", () => {
    expect(readDriftException(fixtureRoot(["P2-N001"]))).toBeNull();
  });

  it("reads a node named in the exception file against this project's plan", () => {
    const root = fixtureRoot(["P2-N200"]);
    writeFileSync(
      path.join(root, DRIFT_EXCEPTION_FILE),
      JSON.stringify({ node: "P2-N200", note: "refreshed by P2-N200" }),
    );
    expect(readDriftException(root)).toEqual({
      node: "P2-N200",
      note: "refreshed by P2-N200",
    });
  });

  it("throws when the exception file's node is not shaped like a node identifier", () => {
    const root = fixtureRoot(["P2-N200"]);
    writeFileSync(
      path.join(root, DRIFT_EXCEPTION_FILE),
      JSON.stringify({ node: "not-a-node" }),
    );
    expect(() => readDriftException(root)).toThrow(/node identifier/);
  });

  it("throws when the exception file names a node absent from this project's plan", () => {
    const root = fixtureRoot(["P2-N200"]);
    writeFileSync(
      path.join(root, DRIFT_EXCEPTION_FILE),
      JSON.stringify({ node: "P2-N999" }),
    );
    expect(() => readDriftException(root)).toThrow(
      /not in this project's plan/,
    );
  });
});

describe("vendor_cost_hook.ts --check (CLI)", () => {
  function run(targetRoot: string): { status: number; stdout: string } {
    try {
      const stdout = execFileSync("node", [SCRIPT, "--check", targetRoot], {
        encoding: "utf8",
      });
      return { status: 0, stdout };
    } catch (err) {
      const e = err as { status: number; stdout: string };
      return { status: e.status, stdout: e.stdout };
    }
  }

  it("fails and names the files when a target has none of the vendored copy", () => {
    const target = tempDir();
    const result = run(target);
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("OUT OF SYNC");
    for (const rel of VENDORED_FILES) expect(result.stdout).toContain(rel);
  });

  it("passes when the target carries exactly the vendored copy", () => {
    const target = tempDir();
    const expected = expectedFiles(SOURCE_ROOT, REPO);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    const result = run(target);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("in sync");
  });

  it("fails with a usage message when no target is given", () => {
    const result = (() => {
      try {
        const stdout = execFileSync("node", [SCRIPT], { encoding: "utf8" });
        return { status: 0, stdout };
      } catch (err) {
        const e = err as { status: number; stdout: string };
        return { status: e.status, stdout: e.stdout };
      }
    })();
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("usage");
  });
});
