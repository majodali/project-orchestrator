#!/usr/bin/env node
/**
 * The Checks workflow's "State check" step (node P2-N229, B1):
 * `plan-state check` run with the service commit `/health` reports,
 * installed outside this checked workspace (criterion 17), rather
 * than the hand-moved pin — so a pull request or `main` never fails
 * because the deployed service has moved ahead of it (criterion 4).
 * Falls back to the pin, naming why in the log, when the deployed
 * commit cannot be read or installed (criterion 5); and reports,
 * without failing, when the pin is not the head of the service
 * repository's own `main`, read from the anonymous clone the
 * workflow already makes for the cost-hook drift check (criterion
 * 6). Exits with `check`'s own status either way.
 *
 * Usage: node plugin/scripts/ci_state_check.ts [--repo <path>]
 *   [--service-main-clone <path>]
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

import { decideCli, pinVsMainLine } from "./lib/ci-state-check.ts";
import { installServiceAtCommit } from "./lib/service-at-commit.ts";
import { readPinnedCommit } from "./lib/service-pin.ts";

/** Bounded well under the job's own limits: a slow or unreachable
 * deploy falls back to the pin rather than stall the step. */
const HEALTH_TIMEOUT_MS = 10_000;

function pinnedCliPath(root: string): string {
  return path.join(
    root,
    "node_modules",
    "project-orchestrator-service",
    "dist",
    "model",
    "cli.js",
  );
}

function gitHead(dir: string): string | null {
  try {
    return execFileSync("git", ["-C", dir, "rev-parse", "HEAD"], {
      encoding: "utf-8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return null;
  }
}

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      repo: { type: "string" },
      "service-main-clone": { type: "string" },
    },
  });
  const root = path.resolve(values.repo ?? process.cwd());
  const serviceMainClone = values["service-main-clone"];

  const scratch = mkdtempSync(path.join(os.tmpdir(), "service-at-commit-"));
  let status: number;
  try {
    const decision = await decideCli({
      root,
      pinnedCliPath: pinnedCliPath(root),
      timeoutMs: HEALTH_TIMEOUT_MS,
      install: (commit) => installServiceAtCommit(commit, scratch),
    });
    for (const line of decision.logLines) console.log(line);

    const result = spawnSync(
      process.execPath,
      [decision.cliPath, "check", "--repo", root],
      { stdio: "inherit" },
    );
    status = result.status ?? 1;
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  if (serviceMainClone) {
    const line = pinVsMainLine(
      readPinnedCommit(root),
      gitHead(serviceMainClone),
    );
    if (line) console.log(line);
  }

  return status;
}

main()
  .then((status) => {
    process.exitCode = status;
  })
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  });
