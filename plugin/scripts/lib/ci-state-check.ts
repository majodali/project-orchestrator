/**
 * What the Checks workflow's State check step runs (node P2-N229, B1):
 * the service commit `/health` reports, not the hand-moved pin, so
 * the plan is checked by the version that wrote it. Falls back to
 * the pin, naming why, when the deployed commit cannot be read or
 * installed (criterion 5, RU-013: it never skips the check). Kept
 * apart from the entry point (../ci_state_check.ts) so the decision —
 * which CLI to run, and what to log — is tested without a real
 * install or a real deploy.
 */
import { fetchDeployedCommit } from "./service-health.ts";
import { readPinnedCommit } from "./service-pin.ts";

export interface Install {
  (commit: string): string;
}

export interface Decision {
  /** The CLI to run `check` with. */
  cliPath: string;
  /** What to tell the log, in order; never fails the step. */
  logLines: string[];
}

/** Decides which copy of `plan-state` to check with: the deployed
 * commit `/health` reports, installed fresh, or — when that cannot be
 * read or installed — the pin already at `pinnedCliPath`. */
export async function decideCli(opts: {
  root: string;
  pinnedCliPath: string;
  timeoutMs: number;
  install: Install;
  fetchImpl?: typeof fetch;
}): Promise<Decision> {
  const pin = readPinnedCommit(opts.root);
  const health = await fetchDeployedCommit(
    opts.root,
    opts.timeoutMs,
    opts.fetchImpl,
  );

  if (health.kind === "error") {
    return {
      cliPath: opts.pinnedCliPath,
      logLines: [
        `State check: falling back to the pin${pin ? ` (${pin})` : ""}: ${health.why}.`,
      ],
    };
  }

  try {
    const cliPath = opts.install(health.commit);
    return {
      cliPath,
      logLines: [
        `State check: running the deployed service's own commit ${health.commit}` +
          (pin && pin !== health.commit ? ` (pin: ${pin}).` : "."),
      ],
    };
  } catch (err) {
    const why = err instanceof Error ? err.message : String(err);
    return {
      cliPath: opts.pinnedCliPath,
      logLines: [
        `State check: falling back to the pin${pin ? ` (${pin})` : ""}: the deployed commit ${health.commit} would not install (${why}).`,
      ],
    };
  }
}

/** The pin-vs-main line (criterion 6), or null when there is nothing
 * to report: either commit is unreadable, or they agree. Never fails
 * the step. */
export function pinVsMainLine(
  pin: string | null,
  serviceMainHead: string | null,
): string | null {
  if (pin === null || serviceMainHead === null || pin === serviceMainHead) {
    return null;
  }
  return `State check: the pin (${pin}) is not the head of the service repository's main (${serviceMainHead}).`;
}
