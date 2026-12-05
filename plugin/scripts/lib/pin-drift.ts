/**
 * The session start hook's own pin-drift line (node P2-N229,
 * criterion 16): when this repository's pin and the deployed
 * service's own commit differ, a difference the renderer alone
 * explains in `docs/plan.md` or `docs/backlog.md` (invariant 9) is
 * that drift, not the session's own doing — and `npm run render`
 * must not be run to clear it (D515, T779: that is what stripped
 * `fence` from a working tree). Bounded by its own timeout, so a
 * slow or unreachable service never fails session start; silent when
 * there is nothing to compare (no `.mcp.json` server, or no pin).
 */
import { fetchDeployedCommit } from "./service-health.ts";
import { readPinnedCommit } from "./service-pin.ts";

export interface PinDriftLines {
  /** Always told to the agent. */
  context: string;
  /** Told to the person too, only when there is something to act on
   * (the pin and the deploy actually differ). */
  screen: string | null;
}

export async function pinDriftLines(
  root: string,
  timeoutMs: number,
  fetchImpl?: typeof fetch,
): Promise<PinDriftLines | null> {
  const pin = readPinnedCommit(root);
  if (pin === null) return null;

  const health = await fetchDeployedCommit(root, timeoutMs, fetchImpl);
  if (health.kind === "error") {
    if (health.why.startsWith("no .mcp.json")) return null;
    return {
      context: `- the pin and the deployed service were not compared: ${health.why}.`,
      screen: null,
    };
  }
  if (health.commit === pin) return null;

  const line =
    `the pin (${pin}) and the deployed service (${health.commit}) differ: ` +
    "an invariant 9 difference in docs/plan.md or docs/backlog.md is pin " +
    "drift, not this session's doing. Do not run `npm run render` to " +
    "clear it.";
  return { context: `- ${line}`, screen: line };
}
