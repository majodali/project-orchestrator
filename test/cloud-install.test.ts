import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  installForCloud,
  installedCommit,
  isCloudSession,
  needsInstall,
  pinnedCommit,
  type InstallDeps,
} from "../plugin/scripts/lib/cloud-install.ts";

/**
 * The install step of the session start hook
 * (plugin/scripts/lib/cloud-install.ts): it runs in a cloud session
 * whose checkout has no dependencies, and nowhere else. Tested with a
 * pretend file system and a pretend install; the real one is `npm ci`.
 *
 * `needsInstall` used to test only whether the service's entry file
 * existed, so a package present but older than the pin passed
 * unnoticed (P2-N218, P2-N228). It now compares the commit each
 * lockfile resolves the service package to, so `world()` below builds
 * those two lockfiles instead of a bare file list.
 */

const ROOT = path.resolve("/checkout");
const PIN = "1f124a29e2143cd9fe362e98bf576ba5a2bb211d";
const STALE = "eed3469633d88b4d943fc5fcfe7ce0ddedb2845f";
const CLOUD = { CLAUDE_CODE_REMOTE: "true" };

const PACKAGE_LOCK = path.join(ROOT, "package-lock.json");
const INSTALLED_LOCK = path.join(ROOT, "node_modules", ".package-lock.json");

function lockfile(commit: string): string {
  return JSON.stringify({
    packages: {
      "node_modules/project-orchestrator-service": {
        resolved: `git+ssh://git@github.com/majodali/project-orchestrator-service.git#${commit}`,
      },
    },
  });
}

/** A checkout with `package.json`, a pin of `pinned`, and an install
 * resolved to `installed` (omitted: not installed at all). `install`
 * moves the installed lockfile to `pinned` by default. */
function world(opts: {
  pinned?: string | null;
  installed?: string | null;
  manifest?: boolean;
  onInstall?: () => string | null | undefined;
}): { deps: InstallDeps; installs: string[] } {
  const files = new Map<string, string>();
  if (opts.manifest ?? true) files.set(path.join(ROOT, "package.json"), "{}");
  if (opts.pinned !== null) {
    files.set(
      PACKAGE_LOCK,
      opts.pinned === undefined ? "not json" : lockfile(opts.pinned),
    );
  }
  const installedContent =
    opts.installed === undefined
      ? undefined
      : opts.installed === null
        ? undefined
        : lockfile(opts.installed);
  if (installedContent !== undefined)
    files.set(INSTALLED_LOCK, installedContent);
  const installs: string[] = [];
  return {
    installs,
    deps: {
      exists: (file) => files.has(file),
      readFile: (file) => files.get(file) ?? null,
      install: (dir) => {
        installs.push(dir);
        const result = opts.onInstall?.();
        if (result === null) files.delete(INSTALLED_LOCK);
        else files.set(INSTALLED_LOCK, lockfile(result ?? opts.pinned ?? PIN));
      },
    },
  };
}

describe("plugin/scripts/lib/cloud-install.ts", () => {
  it("knows a cloud session by CLAUDE_CODE_REMOTE=true and nothing else", () => {
    expect(isCloudSession(CLOUD)).toBe(true);
    expect(isCloudSession({})).toBe(false);
    expect(isCloudSession({ CLAUDE_CODE_REMOTE: "1" })).toBe(false);
  });

  it("reads the pinned and installed commits from the two lockfiles", () => {
    const { deps } = world({ pinned: PIN, installed: STALE });
    expect(pinnedCommit(ROOT, deps.readFile)).toBe(PIN);
    expect(installedCommit(ROOT, deps.readFile)).toBe(STALE);
  });

  it("installs in a cloud session whose checkout has no dependencies", () => {
    const { deps, installs } = world({ pinned: PIN, installed: undefined });
    expect(installForCloud(CLOUD, ROOT, deps)).toEqual({ kind: "installed" });
    expect(installs).toEqual([ROOT]);
  });

  it("installs in a cloud session whose installed package is behind the pin", () => {
    const { deps, installs } = world({ pinned: PIN, installed: STALE });
    expect(installForCloud(CLOUD, ROOT, deps)).toEqual({ kind: "installed" });
    expect(installs).toEqual([ROOT]);
  });

  it("never installs outside a cloud session, and names both commits instead", () => {
    const { deps, installs } = world({ pinned: PIN, installed: STALE });
    expect(installForCloud({}, ROOT, deps)).toEqual({
      kind: "mismatched",
      installed: STALE,
      pinned: PIN,
    });
    expect(installs).toEqual([]);
  });

  it("does not install again when the installed commit already matches the pin", () => {
    const { deps, installs } = world({ pinned: PIN, installed: PIN });
    expect(needsInstall(ROOT, deps)).toBe(false);
    expect(installForCloud(CLOUD, ROOT, deps)).toEqual({ kind: "not-needed" });
    expect(installs).toEqual([]);
  });

  it("leaves a directory with no lockfile alone", () => {
    const { deps, installs } = world({ pinned: null, installed: undefined });
    expect(installForCloud(CLOUD, ROOT, deps)).toEqual({ kind: "not-needed" });
    expect(installs).toEqual([]);
  });

  it("does not assume a match when the pin record is unreadable", () => {
    const { deps } = world({ pinned: undefined, installed: PIN });
    expect(needsInstall(ROOT, deps)).toBe(true);
    expect(installForCloud({}, ROOT, deps)).toEqual({
      kind: "mismatched",
      installed: PIN,
      pinned: null,
    });
  });

  it("does not assume a match when the installed record is unreadable", () => {
    const { deps } = world({ pinned: PIN, installed: null });
    expect(needsInstall(ROOT, deps)).toBe(true);
    expect(installForCloud({}, ROOT, deps)).toEqual({
      kind: "mismatched",
      installed: null,
      pinned: PIN,
    });
  });

  it("reports a failed install with its first line, and does not throw", () => {
    const { deps } = world({
      pinned: PIN,
      installed: STALE,
      onInstall: () => {
        throw new Error("Command failed: npm ci\nnpm error network");
      },
    });
    expect(installForCloud(CLOUD, ROOT, deps)).toEqual({
      kind: "failed",
      why: "Command failed: npm ci",
    });
  });

  it("reports an install that ran but left the installed commit still behind the pin", () => {
    const { deps } = world({
      pinned: PIN,
      installed: STALE,
      onInstall: () => STALE,
    });
    const result = installForCloud(CLOUD, ROOT, deps);
    expect(result.kind).toBe("failed");
  });
});
