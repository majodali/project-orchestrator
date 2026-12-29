import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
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
  STANDARD_VENDORED_FILES,
  unclosedImports,
  vendoredSet,
  withHeader,
} from "../plugin/scripts/lib/vendor-cost-hook.ts";

/**
 * The drift logic behind `vendor_cost_hook.ts --check` (P2-N158,
 * widened to a second consumer at P2-N180): the same check this
 * repository's own pull-request checks run against a read-only
 * checkout of majodali/project-orchestrator-service and of
 * majodali/methodology-tools.
 */

const SOURCE_REPO = "majodali/project-orchestrator";
const SERVICE_REPO = "majodali/project-orchestrator-service";
const MTOOL_REPO = "majodali/methodology-tools";
const VIVACE_REPO = "majodali/vivace-logic";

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
    const files = vendoredSet(SERVICE_REPO).files;
    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    expect(driftNames(expected, currentFiles(target, files))).toEqual([]);
  });

  it("names the file a missing or differing target drifts on", () => {
    const target = tempDir();
    const files = vendoredSet(SERVICE_REPO).files;
    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    expect(driftNames(expected, currentFiles(target, files))).toEqual(
      [...files].sort(),
    );

    // One file vendored correctly, the other edited by hand.
    const first = files[0] ?? "";
    const second = files[1] ?? "";
    const firstDest = path.join(target, first);
    mkdirSync(path.dirname(firstDest), { recursive: true });
    writeFileSync(firstDest, expected.get(first) ?? "");
    const secondDest = path.join(target, second);
    mkdirSync(path.dirname(secondDest), { recursive: true });
    writeFileSync(secondDest, `${expected.get(second) ?? ""}\n// edited\n`);

    expect(driftNames(expected, currentFiles(target, files))).toEqual([second]);
  });

  it("vendors the methodology-tools list, which carries both role pages and both hooks", () => {
    const target = tempDir();
    const files = vendoredSet(MTOOL_REPO).files;
    expect(files).toContain("plugin/scripts/task_cost_hook.ts");
    expect(files).toContain("plugin/scripts/session_start.ts");
    expect(files).toContain(".claude/agents/planner.md");
    expect(files).toContain(".claude/agents/implementer.md");
    expect(files).toContain(".claude/agents/reviewer.md");

    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    expect(driftNames(expected, currentFiles(target, files))).toEqual([]);
  });

  it("vendors the vivace-logic list, the standard set, the methodology-tools eleven plus the pin-drift three", () => {
    const target = tempDir();
    const { files, source } = vendoredSet(VIVACE_REPO);
    expect(source).toBe("standard");
    expect(files).toHaveLength(14);
    for (const rel of vendoredSet(MTOOL_REPO).files)
      expect(files).toContain(rel);
    expect(files).toContain("plugin/scripts/lib/pin-drift.ts");
    expect(files).toContain("plugin/scripts/lib/service-health.ts");
    expect(files).toContain("plugin/scripts/lib/service-pin.ts");

    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    expect(driftNames(expected, currentFiles(target, files))).toEqual([]);
  });

  it("inserts the header after a shebang line, otherwise prepends it", () => {
    expect(withHeader("#!/usr/bin/env node\nbody\n", "a.ts", SOURCE_REPO)).toBe(
      `#!/usr/bin/env node\n// Generated from a.ts in ${SOURCE_REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.\nbody\n`,
    );
    expect(withHeader("body\n", "a.ts", SOURCE_REPO)).toBe(
      `// Generated from a.ts in ${SOURCE_REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run.\nbody\n`,
    );
  });

  it("inserts a .md header as an HTML comment after the frontmatter, otherwise prepends it", () => {
    const withFrontmatter = "---\nname: a\n---\nbody\n";
    expect(withHeader(withFrontmatter, "a.md", SOURCE_REPO)).toBe(
      `---\nname: a\n---\n<!-- Generated from a.md in ${SOURCE_REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run. -->\nbody\n`,
    );
    expect(withHeader("body\n", "a.md", SOURCE_REPO)).toBe(
      `<!-- Generated from a.md in ${SOURCE_REPO} by vendor_cost_hook.ts (RU-012) - do not edit here; edit the source and re-run. -->\nbody\n`,
    );
  });
});

describe("unclosedImports: each consumer's vendored set, closed under relative import", () => {
  // Criterion c2 (P6-N082): every relative import of a vendored file
  // must itself be vendored for that consumer, or the copy cannot
  // resolve it once placed on its own.

  it("closes majodali/vivace-logic's fourteen files", () => {
    expect(
      unclosedImports(SOURCE_ROOT, vendoredSet(VIVACE_REPO).files),
    ).toEqual(new Map());
  });

  it("closes majodali/project-orchestrator-service's two files", () => {
    expect(
      unclosedImports(SOURCE_ROOT, vendoredSet(SERVICE_REPO).files),
    ).toEqual(new Map());
  });

  it(
    "does NOT close majodali/methodology-tools' eleven files (RU-019, criterion c3):" +
      " session_start.ts now imports lib/pin-drift.ts, which that list" +
      " lacks. Recorded here, not fixed by this node — raised as an" +
      " ask/improvement entry at its close.",
    () => {
      expect(
        unclosedImports(SOURCE_ROOT, vendoredSet(MTOOL_REPO).files),
      ).toEqual(
        new Map([
          [
            "plugin/scripts/session_start.ts",
            ["plugin/scripts/lib/pin-drift.ts"],
          ],
        ]),
      );
    },
  );

  it("closes STANDARD_VENDORED_FILES itself, the set served to a repository with no entry of its own", () => {
    expect(unclosedImports(SOURCE_ROOT, STANDARD_VENDORED_FILES)).toEqual(
      new Map(),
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
  function run(
    consumer: string,
    targetRoot: string,
  ): { status: number; stdout: string } {
    try {
      const stdout = execFileSync(
        "node",
        [SCRIPT, "--check", consumer, targetRoot],
        { encoding: "utf8" },
      );
      return { status: 0, stdout };
    } catch (err) {
      const e = err as { status: number; stdout: string };
      return { status: e.status, stdout: e.stdout };
    }
  }

  it("names the files when a target has none of the vendored copy, exempted while this repository's own exception file names a node", () => {
    // The CLI reads this repository's real
    // plugin/scripts/vendor-drift-exception.json (the script resolves
    // its own source root, which cannot be faked here). Check which
    // state actually holds and assert the one status and message it
    // implies — never both, which would let either branch regress
    // unnoticed. The next test below exercises both branches
    // directly, regardless of this file's state.
    const target = tempDir();
    const result = run(SERVICE_REPO, target);
    const exception = readDriftException(SOURCE_ROOT);
    expect(result.stdout).toContain("OUT OF SYNC");
    for (const rel of vendoredSet(SERVICE_REPO).files)
      expect(result.stdout).toContain(rel);
    if (exception) {
      expect(result.status).toBe(0);
      expect(result.stdout).toContain(`exempt: ${exception.node}`);
    } else {
      expect(result.status).toBe(1);
    }
  });

  it("fails on a deliberate difference when no exception is active, and passes once restored (criterion 7)", () => {
    // Demonstrates the drift check's fail/pass shape directly, not by
    // narrating a one-off manual run in the pull request: temporarily
    // moves this repository's own exception file aside (restored in
    // `finally`, even on assertion failure) so the CLI's hard-coded
    // source root reads no exception, whatever this file currently
    // holds on main.
    const exceptionPath = path.join(SOURCE_ROOT, DRIFT_EXCEPTION_FILE);
    const backupPath = `${exceptionPath}.vendor-cost-hook-test-backup`;
    const hadException = existsSync(exceptionPath);
    if (hadException) renameSync(exceptionPath, backupPath);
    try {
      expect(readDriftException(SOURCE_ROOT)).toBeNull();

      const target = tempDir();
      const files = vendoredSet(SERVICE_REPO).files;
      const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
      for (const [rel, text] of expected) {
        const dest = path.join(target, rel);
        mkdirSync(path.dirname(dest), { recursive: true });
        writeFileSync(dest, text);
      }
      const first = files[0] ?? "";

      // Deliberate difference: edit one vendored file by hand.
      writeFileSync(
        path.join(target, first),
        `${expected.get(first)}\n// drift\n`,
      );
      const failing = run(SERVICE_REPO, target);
      expect(failing.status).toBe(1);
      expect(failing.stdout).toContain("OUT OF SYNC");
      expect(failing.stdout).toContain(first);
      expect(failing.stdout).not.toContain("exempt");

      // Restored: passes again.
      writeFileSync(path.join(target, first), expected.get(first) ?? "");
      const passing = run(SERVICE_REPO, target);
      expect(passing.status).toBe(0);
      expect(passing.stdout).toContain("in sync");
    } finally {
      if (hadException) renameSync(backupPath, exceptionPath);
    }
  });

  it("passes when the target carries exactly the vendored copy", () => {
    const target = tempDir();
    const files = vendoredSet(SERVICE_REPO).files;
    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    const result = run(SERVICE_REPO, target);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("in sync");
  });

  it("passes for the methodology-tools list when the target carries exactly that copy", () => {
    const target = tempDir();
    const files = vendoredSet(MTOOL_REPO).files;
    const expected = expectedFiles(SOURCE_ROOT, SOURCE_REPO, files);
    for (const [rel, text] of expected) {
      const dest = path.join(target, rel);
      mkdirSync(path.dirname(dest), { recursive: true });
      writeFileSync(dest, text);
    }
    const result = run(MTOOL_REPO, target);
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

  it(
    "vendors the standard set, exit 0, naming the set, to a" +
      " repository with no entry of its own (criterion c6: the" +
      " expectation this node's behaviour forces, replacing the" +
      " former refusal of an unknown consumer)",
    () => {
      const target = tempDir();
      const stdout = execFileSync(
        "node",
        [SCRIPT, "majodali/no-such-repo", target],
        { encoding: "utf8" },
      );
      expect(stdout).toContain("the standard set");
    },
  );

  it("fails with a message naming the argument when it is not shaped like a repository", () => {
    const result = (() => {
      try {
        const stdout = execFileSync("node", [SCRIPT, "not-a-repo", tempDir()], {
          encoding: "utf8",
        });
        return { status: 0, stdout };
      } catch (err) {
        const e = err as { status: number; stdout: string };
        return { status: e.status, stdout: e.stdout };
      }
    })();
    expect(result.status).toBe(1);
    expect(result.stdout).toContain("not-a-repo");
  });
});
