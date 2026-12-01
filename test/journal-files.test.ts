import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { readJournalTextAt } from "../plugin/scripts/lib/journal-files.ts";

/**
 * The shared local-filesystem journal reader (P2-N141): the frozen
 * file and the monthly directory the service moves to (P2-N133),
 * read by rework_cost.ts, journal_tail.ts and orchestrate_next.ts.
 */

function root(files: Record<string, string>): string {
  const dir = mkdtempSync(path.join(tmpdir(), "journal-files-"));
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(dir, name);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  return dir;
}

function lines(text: string | null): string[] {
  return (text ?? "").split("\n").filter((l) => l.trim() !== "");
}

describe("readJournalTextAt", () => {
  it("reads the frozen file alone when there is no monthly directory", () => {
    const dir = root({ "orchestration/journal.jsonl": '{"a":1}\n' });
    const text = readJournalTextAt(
      path.join(dir, "orchestration/journal.jsonl"),
    );
    expect(lines(text)).toEqual(['{"a":1}']);
  });

  it("reads the monthly files, in filename order, after the frozen file", () => {
    const dir = root({
      "orchestration/journal.jsonl": '{"a":1}\n',
      "orchestration/journal/2026-12.jsonl": '{"a":3}\n',
      "orchestration/journal/2026-11.jsonl": '{"a":2}\n',
    });
    const text = readJournalTextAt(
      path.join(dir, "orchestration/journal.jsonl"),
    );
    expect(lines(text)).toEqual(['{"a":1}', '{"a":2}', '{"a":3}']);
  });

  it("reads the monthly files alone once the frozen file is retired", () => {
    const dir = root({
      "orchestration/journal/2026-12.jsonl": '{"a":1}\n',
    });
    const text = readJournalTextAt(
      path.join(dir, "orchestration/journal.jsonl"),
    );
    expect(lines(text)).toEqual(['{"a":1}']);
  });

  it("ignores a file in the monthly directory that is not .jsonl", () => {
    const dir = root({
      "orchestration/journal/2026-12.jsonl": '{"a":1}\n',
      "orchestration/journal/README.md": "not a journal file",
    });
    const text = readJournalTextAt(
      path.join(dir, "orchestration/journal.jsonl"),
    );
    expect(lines(text)).toEqual(['{"a":1}']);
  });

  it("answers null when neither the frozen file nor the directory exists", () => {
    const dir = root({ "README.md": "nothing to do with it\n" });
    expect(
      readJournalTextAt(path.join(dir, "orchestration/journal.jsonl")),
    ).toBeNull();
  });
});
