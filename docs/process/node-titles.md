# Node titles

Reader: a session that writes or reviews a node's title, and the owner,
assuming docs/process/how-we-work.md. These rules are the owner's
guidance of 2026-12-07. Titling is partly taste: the rules catch
obvious faults and do not settle every case. The owner raises a title
that needs improvement when they meet it, and a rule here is added or
changed from that discussion.

## Rules

1. **Name the outcome.** A title names the node's one differentiated
   output, the thing that exists or is true when the node is done. A
   title that names a mechanism or a new term in its place describes
   nothing: "Running custom tools at set points in a node's work", not
   "The tool points on a node".
2. **A root node carries its line's name.** Each plan line has one
   root node, and its title is the line's name.
3. **Use common or existing terms wherever possible.** A new project
   term is still defined where the project keeps its vocabulary; the
   title describes the outcome in words the reader already has:
   "Limits on the files a node's work may change", not "The fence on a
   node".
4. **A term the reader has not met is never used bare.** At that point
   in the plan the reader may not know "the task loop" or "the
   vendoring generator". Say what it is, or use plain words.
5. **A term-led title is the exception.** When a node's outcome is the
   term itself, the title may open with the term and a few words that
   make it clear, as in "Cutover: reads answered from the held state".
   Use this form sparingly.
6. **"UI" names the whole interface; "X view" names one view inside
   it.** Not "the view", "Web view" or "plan view" for the whole.
7. **One result, not two joined by "and".** Two outputs joined by
   "and" suggest two nodes, or a title that names neither.
8. **No article in front of a project term.** "The held state written
   and mirrored beside the record" reads as a heading and names no
   outcome.
9. **Ordinary project wording stays.** "v1" is fine; "a first version"
   is no improvement. A rename made only for plainer words rarely
   helps.
10. **Near-identical titles each get the word that tells them apart.**

## Where the rules apply

The planner applies them when it delivers a title at `task_close`
(.claude/agents/planner.md). The recurring review of all node titles
(P5-N093) reads the whole tree against them.
