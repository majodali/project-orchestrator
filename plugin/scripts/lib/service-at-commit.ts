/**
 * Installs project-orchestrator-service at one commit into a scratch
 * directory, outside the checked workspace (node P2-N229, criterion
 * 17): this repository's own package.json and package-lock.json are
 * never touched, and the install lands under `scratchDir` alone. Used
 * by the Checks workflow's State check to run the service commit
 * `/health` reports (criterion 4).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

export interface InstallDeps {
  mkdir: (dir: string) => void;
  writeManifest: (dir: string) => void;
  /** Installs `pkg` into `dir`; throws, with a one-line reason, on
   * failure (network, a bad commit, anything `npm install` reports). */
  install: (dir: string, pkg: string) => void;
}

const realDeps: InstallDeps = {
  mkdir: (dir) => mkdirSync(dir, { recursive: true }),
  writeManifest: (dir) =>
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name: "ci-service-at-commit", private: true }),
    ),
  install: (dir, pkg) => {
    execFileSync(
      "npm",
      ["install", "--prefix", dir, pkg, "--no-save", "--no-audit", "--no-fund"],
      { stdio: ["ignore", "pipe", "pipe"], encoding: "utf-8" },
    );
  },
};

/** Where the installed copy's CLI lands under `scratchDir`. */
export function cliPathUnder(scratchDir: string): string {
  return path.join(
    scratchDir,
    "node_modules",
    "project-orchestrator-service",
    "dist",
    "model",
    "cli.js",
  );
}

/** Installs `commit` into `scratchDir` and answers its CLI's path.
 * Throws a one-line `Error` on failure; installs nothing in the
 * caller's own workspace. */
export function installServiceAtCommit(
  commit: string,
  scratchDir: string,
  deps: InstallDeps = realDeps,
): string {
  deps.mkdir(scratchDir);
  deps.writeManifest(scratchDir);
  try {
    deps.install(
      scratchDir,
      `project-orchestrator-service@github:majodali/project-orchestrator-service#${commit}`,
    );
  } catch (err) {
    const text = err instanceof Error ? err.message : String(err);
    throw new Error(text.split("\n")[0] ?? text, { cause: err });
  }
  return cliPathUnder(scratchDir);
}
