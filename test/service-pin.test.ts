import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import { readPinnedCommit } from "../plugin/scripts/lib/service-pin.ts";

/**
 * The pin this repository holds of project-orchestrator-service
 * (node P2-N229): the commit at the end of package-lock.json's
 * `resolved` field for the `github:` dependency, read with no network
 * call. A missing or unreadable record is reported as null, never
 * assumed to match.
 */

const dirs: string[] = [];
function tempRepo(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "service-pin-"));
  dirs.push(dir);
  return dir;
}

afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

function writeLock(dir: string, resolved: unknown): void {
  writeFileSync(
    path.join(dir, "package-lock.json"),
    JSON.stringify({
      packages: {
        "node_modules/project-orchestrator-service":
          resolved === undefined ? {} : { resolved },
      },
    }),
  );
}

describe("readPinnedCommit", () => {
  it("reads the commit at the end of the resolved field", () => {
    const dir = tempRepo();
    writeLock(
      dir,
      "git+ssh://git@github.com/majodali/project-orchestrator-service.git#1f124a29e2143cd9fe362e98bf576ba5a2bb211d",
    );
    expect(readPinnedCommit(dir)).toBe(
      "1f124a29e2143cd9fe362e98bf576ba5a2bb211d",
    );
  });

  it("answers null when package-lock.json is missing", () => {
    expect(readPinnedCommit(tempRepo())).toBeNull();
  });

  it("answers null when the entry has no resolved field", () => {
    const dir = tempRepo();
    writeLock(dir, undefined);
    expect(readPinnedCommit(dir)).toBeNull();
  });

  it("answers null when resolved carries no commit suffix", () => {
    const dir = tempRepo();
    writeLock(
      dir,
      "git+ssh://git@github.com/majodali/project-orchestrator-service.git",
    );
    expect(readPinnedCommit(dir)).toBeNull();
  });

  it("answers null when the file is not JSON", () => {
    const dir = tempRepo();
    writeFileSync(path.join(dir, "package-lock.json"), "not json");
    expect(readPinnedCommit(dir)).toBeNull();
  });
});
