import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  cliPathUnder,
  installServiceAtCommit,
  type InstallDeps,
} from "../plugin/scripts/lib/service-at-commit.ts";

/**
 * Installing one commit of project-orchestrator-service outside the
 * checked workspace (node P2-N229, criterion 17): tested with a fake
 * installer; the real one is `npm install --prefix`.
 */

function world(onInstall: (dir: string, pkg: string) => void = () => {}): {
  deps: InstallDeps;
  mkdirs: string[];
  manifests: string[];
} {
  const mkdirs: string[] = [];
  const manifests: string[] = [];
  return {
    mkdirs,
    manifests,
    deps: {
      mkdir: (dir) => mkdirs.push(dir),
      writeManifest: (dir) => manifests.push(dir),
      install: onInstall,
    },
  };
}

describe("cliPathUnder", () => {
  it("names the installed copy's CLI", () => {
    expect(cliPathUnder("/tmp/scratch")).toBe(
      path.join(
        "/tmp/scratch",
        "node_modules",
        "project-orchestrator-service",
        "dist",
        "model",
        "cli.js",
      ),
    );
  });
});

describe("installServiceAtCommit", () => {
  it("creates the scratch directory and installs the named commit there", () => {
    const installs: Array<{ dir: string; pkg: string }> = [];
    const { deps, mkdirs, manifests } = world((dir, pkg) =>
      installs.push({ dir, pkg }),
    );
    const cliPath = installServiceAtCommit("abc1234", "/tmp/scratch", deps);
    expect(mkdirs).toEqual(["/tmp/scratch"]);
    expect(manifests).toEqual(["/tmp/scratch"]);
    expect(installs).toEqual([
      {
        dir: "/tmp/scratch",
        pkg: "project-orchestrator-service@github:majodali/project-orchestrator-service#abc1234",
      },
    ]);
    expect(cliPath).toBe(cliPathUnder("/tmp/scratch"));
  });

  it("throws a one-line reason when the install fails", () => {
    const { deps } = world(() => {
      throw new Error("npm install failed\nmore detail on a second line");
    });
    expect(() =>
      installServiceAtCommit("abc1234", "/tmp/scratch", deps),
    ).toThrow("npm install failed");
  });
});
