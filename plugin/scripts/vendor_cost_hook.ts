#!/usr/bin/env node
/**
 * Vendors this repository's shared units outward to a consumer
 * repository (RU-012: how two repositories share one unit of code,
 * absent a package registry — one canonical copy, vendored outward
 * by a generator with a `--check` drift mode; the consumer never
 * edits its copy).
 *
 * `./lib/vendor-cost-hook.ts`'s `vendoredSet` answers, for any
 * repository, the files to vendor, at the same relative paths in
 * both repositories: the standard set, or that repository's own
 * entry in `VENDORED_FILES` where it deliberately differs
 * (docs/specs/orchestrator-session.md, S7;
 * docs/specs/p2-n006-pilot-adoption.md, C1, for the second consumer;
 * docs/specs/p6-n088-standard-vendored-set.md for the standard set).
 *
 * Unlike `sync_agents.ts`, which only ever mirrors within one
 * repository's own convention (`.claude/agents/` -> `plugin/agents/`)
 * and so may safely default its destination to the current working
 * directory, this generator never guesses a destination for a second
 * repository: the target root is a required argument, alongside
 * which consumer it is.
 *
 * `--check` is this repository's own pull-request check (P2-N158): it
 * runs against a read-only checkout of a consumer repository and
 * fails when the two differ, naming the files, UNLESS this
 * repository's `plugin/scripts/vendor-drift-exception.json` names the
 * node, in this project's own plan, that will carry the refresh
 * (./lib/vendor-cost-hook.ts has the rule in full). `--check` never
 * writes anything, in either repository.
 *
 * Usage: vendor_cost_hook.ts [--check] <consumer-repository> <target-root>
 *   consumer-repository: <owner>/<name>; served the standard set
 *     unless VENDORED_FILES names its own entry, e.g.
 *     majodali/project-orchestrator-service.
 *   --check: exit 1 if the target's copy is out of sync and not
 *            covered by an exception (for an audit against a
 *            read-only checkout of the other repository), changing
 *            nothing.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  currentFiles,
  driftNames,
  expectedFiles,
  readDriftException,
  vendoredSet,
} from "./lib/vendor-cost-hook.ts";
import { preflightNodeOrExit } from "./lib/node-preflight.ts";

preflightNodeOrExit("vendor_cost_hook");

const SOURCE_REPOSITORY = "majodali/project-orchestrator";

function main(): number {
  const args = process.argv.slice(2);
  const check = args.includes("--check");
  const positionals = args.filter((a) => a !== "--check");
  const [consumerArg, targetArg] = positionals;

  if (!consumerArg || !targetArg) {
    console.log(
      "vendor_cost_hook: usage: vendor_cost_hook.ts [--check]" +
        " <consumer-repository> <target-root>",
    );
    return 1;
  }

  let files: readonly string[];
  let label: string;
  try {
    const set = vendoredSet(consumerArg);
    files = set.files;
    label = set.source === "standard" ? "the standard set" : "its own entry";
  } catch (err) {
    console.log(`vendor_cost_hook: ${(err as Error).message}`);
    return 1;
  }

  const sourceRoot = path.resolve(import.meta.dirname, "..", "..");
  const targetRoot = path.resolve(targetArg);

  const expected = expectedFiles(sourceRoot, SOURCE_REPOSITORY, files);
  const current = currentFiles(targetRoot, files);
  const drift = driftNames(expected, current);

  if (drift.length === 0) {
    console.log(
      `vendor_cost_hook: in sync (${expected.size} files, ${label}).`,
    );
    return 0;
  }

  if (check) {
    let exception;
    try {
      exception = readDriftException(sourceRoot);
    } catch (err) {
      console.log(`vendor_cost_hook: ${(err as Error).message}`);
      return 1;
    }
    const base = `vendor_cost_hook: OUT OF SYNC: ${drift.join(", ")} (${expected.size} files, ${label})`;
    if (exception) {
      console.log(`${base} (exempt: ${exception.node} will refresh the copy)`);
      return 0;
    }
    console.log(base);
    return 1;
  }

  for (const rel of drift) {
    const dest = path.join(targetRoot, rel);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, expected.get(rel) ?? "");
  }
  console.log(
    `vendor_cost_hook: vendored ${drift.length} file(s) to ${targetRoot} (${expected.size} files, ${label}).`,
  );
  return 0;
}

process.exit(main());
