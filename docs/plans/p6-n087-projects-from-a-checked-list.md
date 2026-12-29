# Projects served from a checked list (P6-N087)

Status: planned (T1332, 2026-12-29). Child of
[P6-N001](p6-n001-adoption-by-allegro.md). Reader: the session that
specifies this node, the session that executes it, and the reviewer of
its check node. Written from the node's note (the owner's instruction
of 2026-12-29), `docs/process/onboarding.md` as pull request
majodali/project-orchestrator#351 carries it, the settled
specification of P2-N026
([plan](p2-n026-several-projects.md),
[specification](../specs/p2-n026-several-projects.md)), and the
deployed service's own code at `e9c51ed`, read in a read-only clone:
`src/projects.ts`, `src/settingsFile.ts`, `src/httpApp.ts`,
`src/webhook/route.ts`, `src/view/routes.ts`,
`src/planRegister/registerFetcher.ts`, `template.yaml`,
`.github/workflows/deploy.yml`, `.github/workflows/preview.yml` and
`docs/runbook.md`. The node's work is in
majodali/project-orchestrator-service; this plan is in the
coordinating repository, as every plan is. The title is the owner's
own and this step keeps it (rule 9, docs/process/node-titles.md).

## Outcome

The deployment reads which repositories it serves from
`orchestration/projects.json` in majodali/project-orchestrator, so
adding a project is a merged pull request and no Deploy.

## What exists today, read at `e9c51ed`

`src/projects.ts` reads `MCP_PROJECTS`, a comma-separated list of
`owner/repo`, from the environment, synchronously. Its own header says
why: "Deployment configuration, not state — a state file in a
repository would need a project to bootstrap from — so this reads
environment variables, never git." A duplicate, malformed, empty or
absent list refuses every call naming what was required and what was
found (RU-013); `MCP_PROJECT` is the spelling of a list of one, and
the two disagreeing refuses every call naming both.

`loadProjectList` has four call sites, all synchronous:

- `src/httpApp.ts:324`, `resolveProject`, for every `/mcp/:owner/:repo`
  call: a misconfigured list answers 500 `server_misconfigured`, a
  path outside the list answers 404 "is not a project this deployment
  serves", neither naming a token or another project (P2-N026,
  criterion 3).
- `src/webhook/route.ts:156` and `:235`, the push and
  `deployment_review` handlers, which ignore the event when the list is
  misconfigured or the repository is outside it. Both already take an
  injected `options.projects` instead, when the caller gives one.
- `src/view/routes.ts:897`, `projectList`, behind the view's own
  `resolveProject`, with the same 500 and 404.

The value reaches the function through `template.yaml`'s `McpProjects`
parameter (no default) from `vars.MCP_PROJECTS`
(`.github/workflows/deploy.yml:63`, `scripts/deploy.sh:240`), so
adding a project needs the owner to edit a repository variable and run
Deploy. That is step 6 of `docs/process/onboarding.md` and the only
step of the eleven that needs a deploy.

The settings file is the pattern this node copies.
`src/settingsFile.ts` holds one path,
`orchestration/orchestrator.json`, and one reader: `readSettingsText`
reads it at a commit through a `CommitReader` and answers null on a
404, never throwing past it. `src/planRegister/registerFetcher.ts`
gives that reader a per-instance, bounded cache of content by sha
(`CACHE_LIMIT` 200, bounded by bytes as well) and conditional GETs, so
a 304 reusing a cached body is not billed against the installation's
hourly allowance (P2-N179, criterion 2).

The preview deployment passes `vars.PREVIEW_MCP_PROJECTS` as
`MCP_PROJECTS` (`.github/workflows/preview.yml:189`) and as
`RESETTABLE_PROJECTS` (`:193`): its own fixture project (D150), the one
project `project_reset` may overwrite there. The preview must keep
serving exactly that and nothing of production's.

## The shape this node builds

**The file.** `orchestration/projects.json` in
majodali/project-orchestrator: a JSON object whose `projects` key is an
array of 1 to 50 strings, each `owner/repo` matching
`^[\w.-]+/[\w.-]+$`. Any other key is ignored, so the owner may
annotate the file later without a code change. It is a new path, not a
key of `orchestration/orchestrator.json`: the settings file is inside
the root fence `orchestrator-repo-and-settings`, which exists so a
task may write it, and this list is meant to be the owner's.

**The anchor.** The deployment reads the file from the first item of
its own `MCP_PROJECTS`, and serves that repository whether or not the
file lists it, so a mistake in the file can never lock the service out
of the repository the file lives in. No new deployment parameter, no
change under `.github/`, and so no Deploy and no fence widening. The
first item already carries meaning — it is where the view's old,
single-project paths redirect (`src/view/routes.ts`, P2-N057) — and in
production it is majodali/project-orchestrator. If a deployment's
first item were some other repository, the read finds no file there
and the environment list stands, which is why `service_identity`
reports the anchor and where the list came from: the owner can see
which repository is being read without a deploy.

**Precedence.** The file wins when it exists and parses. Absent (a
404), the environment list stands exactly as today. Present and
malformed — not an object, no `projects` key, an item that is not
`owner/repo`, a duplicate, an empty array — refuses every call naming
the file and what was required (RU-013), and never falls back
quietly: a silent fallback would let an edit change what is served
without saying so. A read that fails for any other reason (a
transport error, a rate limit) uses the environment list and names
that fallback in `service_identity` and the write log, so a GitHub
blip degrades availability rather than ending it.

**The cost.** The resolved list is memoised per instance for 60
seconds, so a warm instance adds no GitHub call to most calls; after
that it costs one ref resolution plus one conditional content read,
the second usually a 304 and unbilled. The price is that a newly
merged project can wait up to 60 seconds, which the runbook says. The
"ref" and "otherRead" counters of `src/model/requestScope.ts` are
already there to measure it.

**The preview.** The same code, no special case. Its anchor is the
fixture project, which carries no `orchestration/projects.json`, so
the read 404s and `PREVIEW_MCP_PROJECTS` stands. A test holds that
open.

## Who keeps control of the list

Criterion 2 of the note asks that the file keep the owner's control
and that this step record which mechanism does it. Three mechanisms
were examined, and none of the three is already in force:

- **A fence** does not do it. The fence check fires only on an
  `execute` close and only when the node has a fence
  (docs/process/task-loop.md, check 4); `fenceRequired` is absent from
  this project's `orchestration/orchestrator.json`, so a node
  specified without one may touch any path. A path outside every
  fence is not protected.
- **CODEOWNERS with branch protection** does it, but an author cannot
  approve their own pull request, so the owner would need their own
  admin bypass to add a project at all.
- **A required check** does it with no GitHub setting: a workflow in
  majodali/project-orchestrator fails a pull request that changes
  `orchestration/projects.json` and whose author is not the owner.
  The service merges only a green pull request, so no task's pull
  request can carry a change to the list.

The recommendation is the required check, built as its own node in
majodali/project-orchestrator — a second repository, which this node
does not write (the implementer's page, One repository). Until it
exists the control is the runbook, this plan and `CLAUDE.md` saying
the file is the owner's. The question is ask 1 below.

## The first version of the file

The file must list exactly what `MCP_PROJECTS` holds on the day it
merges, or a project stops being served at that merge. Only the owner
can read that variable. So the order is: this node's change merges
first, with no file in place and therefore no change in behaviour;
then the owner's own pull request adds the file and the switch happens
at its merge. That is ask 2.

## The runbook's secret-name example

Criterion 4 of the note corrects "Adding a scheduled task" (O2),
which today says `agent/<repository name>/<role>`. The accurate rule,
read from `template.yaml`'s `ReadFireTokens` statement, is that the
execution role may read only secrets whose name begins with
`agent/project-orchestrator`. The note's `agent/project-orchestrator/<repo>/<role>`
is the right recommended form for another repository, and is what
majodali/methodology-tools uses today. The correction must not
contradict the records: this repository's own roles keep
`agent/project-orchestrator/<role>`, and
`agent/project-orchestrator-service/<role>` is in
`orchestration/orchestrator.json` today and matches the same prefix.
So the runbook states the prefix rule, the recommended form, and that
both names in use are inside the rule.

## Criteria

The node's criteria field carries these; they are the list a reviewer
checks.

1. One module resolves the served list: the file at
   `orchestration/projects.json`, read from the anchor repository's
   default-branch head through the same `CommitReader` the settings
   file uses, 404 answered as null and never thrown past, with the
   reader and the environment injectable so no test reaches git.
2. The anchor is the first item of `MCP_PROJECTS`, is always served,
   and `service_identity` answers the anchor, the source the list came
   from (`file` or `environment`) and, for the file, the commit read.
3. The file wins when it exists and parses. Absent, the environment
   list stands, and a test shows today's behaviour unchanged down to
   the refusal texts.
4. A file that is not an object, carries no `projects` array, or
   carries an item that is not `owner/repo`, a duplicate or an empty
   array refuses every call naming the file and what was required
   (RU-013), with no fallback. A key the schema does not name is
   ignored. Tests show each refusal.
5. A read that fails other than 404 uses the environment list, names
   that fallback in `service_identity` and the write log, and serves
   the call. A test shows it.
6. A path outside the resolved list is refused as today, the refusal
   naming the path and the list's file when the file supplied the
   list; no installation token is minted for that repository and
   nothing in it is read (P2-N026, criterion 3). All four call sites —
   `httpApp`'s `resolveProject`, the webhook's two handlers and the
   view's `resolveProject` — read the one resolver.
7. The resolved list is memoised per instance for 60 seconds. The
   GitHub calls a served `/mcp` call adds, warm and cold, are measured
   with the request-scope counters and recorded in the pull request,
   whichever way the number falls (RU-019).
8. The preview is unchanged: its anchor carries no such file, so
   `PREVIEW_MCP_PROJECTS` stands, and a test holds that open.
9. `docs/runbook.md`'s "Adding a project" says the file is the list,
   the variable is the anchor and the fallback, which wins, that
   adding a project is a merged pull request with no Deploy, that the
   list can be up to 60 seconds stale, and who may change the file.
10. `docs/runbook.md`'s "Adding a scheduled task" (O2) states the
    `agent/project-orchestrator` prefix rule from `template.yaml`'s
    `ReadFireTokens`, gives `agent/project-orchestrator/<repo>/<role>`
    as the form for another repository, and leaves both names in use
    today inside the rule.
11. No assertion in an existing test is removed or weakened. An
    expectation a new behaviour forces may be updated, each one named
    in the pull request. `npm run build`, `npm test`, lint and format
    pass.

## What this node does not do

- It does not write `orchestration/projects.json`. That is the
  owner's own pull request in majodali/project-orchestrator (ask 2).
- It does not build the required check that keeps the file the
  owner's. That is a node of majodali/project-orchestrator (ask 1).
- It does not remove `MCP_PROJECTS`, `template.yaml`'s `McpProjects`
  or anything under `.github/`: the variable stays as the anchor and
  the fallback, which is what keeps this change inside the
  `service-repo` fence and out of a Deploy.
- It does not touch `RESETTABLE_PROJECTS`, which bounds
  `project_reset` separately and reads its own variable.
- It does not change steps 5 and 8 of `docs/process/onboarding.md`,
  which P6-N088 and P6-N089 carry.

## Repository access

majodali/project-orchestrator-service, already in the project's
approved scope (RU-016). No repository is new to the project.
