import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, appendFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

/**
 * The session start hook (plugin/scripts/session_start.ts): it brings
 * a clean checkout on main up to date, leaves everything else alone
 * and says so, and never fails. Run here against small throwaway
 * repositories; the plan's brief has its own test.
 */

const SCRIPT = path.resolve(
  fileURLToPath(import.meta.url),
  "..",
  "..",
  "plugin",
  "scripts",
  "session_start.ts",
);
const dirs: string[] = [];
const ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: "t",
  GIT_AUTHOR_EMAIL: "t@example.invalid",
  GIT_COMMITTER_NAME: "t",
  GIT_COMMITTER_EMAIL: "t@example.invalid",
};

function git(dir: string, ...args: string[]): string {
  return execFileSync(
    "git",
    ["-C", dir, "-c", "commit.gpgsign=false", ...args],
    { encoding: "utf8", env: ENV, stdio: ["ignore", "pipe", "ignore"] },
  ).trim();
}

/** An origin with four commits on main, and a clone three behind. */
function staleClone(): { clone: string; root: string } {
  const root = mkdtempSync(path.join(tmpdir(), "session-start-"));
  dirs.push(root);
  const seed = path.join(root, "seed");
  execFileSync("git", ["init", "-q", "-b", "main", seed], { env: ENV });
  for (let i = 0; i < 4; i += 1) {
    writeFileSync(path.join(seed, "file.txt"), `${i}\n`);
    git(seed, "add", "-A");
    git(seed, "commit", "-q", "-m", `commit ${i}`);
  }
  const origin = path.join(root, "origin.git");
  execFileSync("git", ["clone", "-q", "--bare", seed, origin], { env: ENV });
  const clone = path.join(root, "clone");
  execFileSync("git", ["clone", "-q", origin, clone], { env: ENV });
  git(clone, "reset", "-q", "--hard", "HEAD~3");
  return { clone, root };
}

/** An origin whose one commit changes `.mcp.json`, with a clone one
 * commit behind it. */
function staleCloneWithMcpJsonChange(): { clone: string; root: string } {
  const root = mkdtempSync(path.join(tmpdir(), "session-start-mcp-"));
  dirs.push(root);
  const seed = path.join(root, "seed");
  execFileSync("git", ["init", "-q", "-b", "main", seed], { env: ENV });
  writeFileSync(path.join(seed, ".mcp.json"), '{"url":"old"}\n');
  git(seed, "add", "-A");
  git(seed, "commit", "-q", "-m", "seed");
  const origin = path.join(root, "origin.git");
  execFileSync("git", ["clone", "-q", "--bare", seed, origin], { env: ENV });
  const clone = path.join(root, "clone");
  execFileSync("git", ["clone", "-q", origin, clone], { env: ENV });
  writeFileSync(path.join(seed, ".mcp.json"), '{"url":"new"}\n');
  git(seed, "add", "-A");
  git(seed, "commit", "-q", "-m", "retarget .mcp.json");
  git(seed, "push", "-q", origin, "main");
  return { clone, root };
}

interface HookOutput {
  hookSpecificOutput: { hookEventName: string; additionalContext: string };
  systemMessage?: string;
}

/** Runs the hook as Claude Code does: its input on stdin, its answer as
 * one JSON object on stdout. `out` is what the agent is told. */
function run(
  projectDir: string,
  source = "startup",
): {
  status: number | null;
  raw: string;
  out: string;
  screen: string | undefined;
} {
  const result = spawnSync(process.execPath, [SCRIPT], {
    cwd: projectDir,
    encoding: "utf8",
    env: { ...ENV, CLAUDE_PROJECT_DIR: projectDir },
    input: JSON.stringify({ source, hook_event_name: "SessionStart" }),
  });
  if (result.stdout === "") {
    return { status: result.status, raw: "", out: "", screen: undefined };
  }
  const parsed = JSON.parse(result.stdout) as HookOutput;
  expect(parsed.hookSpecificOutput.hookEventName).toBe("SessionStart");
  return {
    status: result.status,
    raw: result.stdout,
    out: parsed.hookSpecificOutput.additionalContext,
    screen: parsed.systemMessage,
  };
}

const behind = (dir: string): string =>
  git(dir, "rev-list", "--count", "HEAD..origin/main");

afterEach(() => {
  for (const dir of dirs.splice(0))
    rmSync(dir, { recursive: true, force: true });
});

describe("plugin/scripts/session_start.ts", () => {
  it("fast-forwards a clean checkout on main that is behind, and says so", () => {
    const { clone } = staleClone();
    const { status, out } = run(clone);
    expect(status).toBe(0);
    expect(out).toContain(
      "- the main checkout was 3 commit(s) behind origin/main and is now up to date.",
    );
    expect(behind(clone)).toBe("0");
    // No plan in this repository: the brief falls back, the hook still succeeds.
    expect(out).toContain("Call task_next to see what is on offer.");
  });

  it("leaves a checkout with an uncommitted change alone, and tells the session to tell the person", () => {
    const { clone } = staleClone();
    appendFileSync(path.join(clone, "file.txt"), "mine\n");
    const { status, out, screen } = run(clone);
    expect(status).toBe(0);
    expect(out).toContain(
      "with uncommitted changes. Not updated. Tell the person before any work.",
    );
    // The person sees the trouble on screen too.
    expect(screen).toContain(
      "the main checkout is on main, 3 commit(s) behind origin/main, with uncommitted changes. Not updated.",
    );
    expect(behind(clone)).toBe("3");
    expect(git(clone, "status", "--porcelain")).toContain("file.txt");
  });

  it("updates a stale main checkout from a worktree, and only reports the work branch", () => {
    const { clone, root } = staleClone();
    const worktree = path.join(root, "worktree");
    git(clone, "worktree", "add", "-q", worktree, "-b", "work", "HEAD");
    const { status, out } = run(worktree);
    expect(status).toBe(0);
    expect(out).toContain(
      "- the main checkout was 3 commit(s) behind origin/main and is now up to date.",
    );
    expect(out).toContain(
      "- this worktree is on work, 3 commit(s) behind origin/main. Not changed:",
    );
    expect(behind(clone)).toBe("0");
    expect(behind(worktree)).toBe("3");
  });

  it("says nothing and succeeds outside a git checkout", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "session-start-none-"));
    dirs.push(dir);
    const { status, raw } = run(dir);
    expect(status).toBe(0);
    expect(raw).toBe("");
  });

  it("answers with one JSON object and nothing else, shows the person a message on a fresh start, and stays quiet on screen after a compaction", () => {
    const { clone } = staleClone();
    const fresh = run(clone, "startup");
    expect(fresh.raw.startsWith("{")).toBe(true);
    expect(fresh.raw.trimEnd().endsWith("}")).toBe(true);
    expect(fresh.screen).toBeDefined();
    // Now up to date and nothing wrong: a compaction refreshes the
    // agent and puts nothing on screen.
    const later = run(clone, "compact");
    expect(later.out).toContain("has everything on origin/main.");
    expect(later.screen).toBeUndefined();
  });

  it("says, on screen and in the brief, when its update of main changed .mcp.json, and that the person should restart the session (P2-N230)", () => {
    const { clone } = staleCloneWithMcpJsonChange();
    const { status, out, screen } = run(clone);
    expect(status).toBe(0);
    expect(out).toContain(
      "- .mcp.json changed: this session's service address is out of date; restart the session. Tell the person.",
    );
    expect(screen).toContain(
      "this session's service address is out of date; restart the session.",
    );
    expect(behind(clone)).toBe("0");
  });

  it("says nothing about .mcp.json when the update does not touch it", () => {
    const { clone } = staleClone();
    const { out, screen } = run(clone);
    expect(out).not.toContain(".mcp.json changed");
    expect(screen).not.toContain(".mcp.json");
  });

  it("is registered, with the cost hook, in a form that works under bash and PowerShell", async () => {
    const { readFileSync } = await import("node:fs");
    const settings = JSON.parse(
      readFileSync(
        path.resolve(SCRIPT, "..", "..", "..", ".claude", "settings.json"),
        "utf8",
      ),
    ) as {
      hooks: Record<string, Array<{ hooks: Array<{ command: string }> }>>;
    };
    const commands = Object.values(settings.hooks).flatMap((groups) =>
      groups.flatMap((g) => g.hooks.map((h) => h.command)),
    );
    expect(commands).toEqual([
      'node "${CLAUDE_PROJECT_DIR}/plugin/scripts/session_start.ts"',
      'node "${CLAUDE_PROJECT_DIR}/plugin/scripts/task_cost_hook.ts"',
    ]);
    // No shell script: a `.sh` checked out on Windows can carry CRLF.
    for (const c of commands) expect(c).not.toMatch(/\.sh\b/);
  });
});
