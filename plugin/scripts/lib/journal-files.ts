/**
 * Where a local-filesystem tool finds the run journal's content
 * (P2-N141): the frozen file (`orchestration/journal.jsonl`) and,
 * once the service bounds the journal by month (P2-N133), every
 * `orchestration/journal/YYYY-MM.jsonl` file, read after it in
 * filename order — which is calendar order, so events stay in append
 * order. One place for the path rule a local reader needs, so
 * rework_cost.ts, journal_tail.ts and orchestrate_next.ts do not each
 * keep their own copy; ./plan-watch.ts reads the same two paths at a
 * commit with `git show`, not the filesystem, so it has its own
 * version next to the git calls it already makes.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

/**
 * The journal's text at `journalPath` (the frozen file, read first if
 * it exists) followed by every monthly file in the sibling `journal/`
 * directory next to it, each file's text joined by a newline. `null`
 * when neither exists.
 */
export function readJournalTextAt(journalPath: string): string | null {
  const parts: string[] = [];
  if (existsSync(journalPath)) {
    parts.push(readFileSync(journalPath, "utf8"));
  }
  const monthlyDir = path.join(path.dirname(journalPath), "journal");
  if (existsSync(monthlyDir)) {
    for (const name of readdirSync(monthlyDir)
      .filter((f) => f.endsWith(".jsonl"))
      .sort()) {
      parts.push(readFileSync(path.join(monthlyDir, name), "utf8"));
    }
  }
  return parts.length === 0 ? null : parts.join("\n");
}
