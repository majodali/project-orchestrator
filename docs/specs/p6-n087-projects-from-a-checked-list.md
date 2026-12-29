# Projects served from a checked list — specification (P6-N087)

Status: specified (T1338, 2026-12-29). Node
[P6-N087](../plans/p6-n087-projects-from-a-checked-list.md), child of
[P6-N001](../plans/p6-n001-adoption-by-allegro.md). Reader: the
session that executes this node and the reviewer of its check node.
The plan says *what* and *why*; this says *where* and *how exactly*.

Written from the node's plan (T1332) and
majodali/project-orchestrator-service at commit
`e9c51ede7c18cf9f5b8cb8199cb9a3b151530629`, read in a read-only clone
on 2026-12-29: `src/projects.ts`, `src/settingsFile.ts`,
`src/httpApp.ts`, `src/webhook/route.ts`, `src/view/routes.ts`,
`src/mcpServer.ts`, `src/model/requestScope.ts`,
`src/model/writeLog.ts`, `src/planRegister/registerFetcher.ts` and
`defaultFetcher.ts`, `template.yaml`, `docs/runbook.md`. Every line
and signature quoted is from that commit; re-read before the work,
because the service's `main` moves.

## 1. What this specification settles beyond the plan

Five things the plan left open, each settled here and nowhere else:

1. **Where the list is resolved** (§3). The plan's resolver reads git,
   so it is asynchronous, and all five readers are synchronous today.
   The resolve happens once per request, in the middleware that
   already exists, and the readers stay synchronous.
2. **What the anchor is when `MCP_PROJECT` is the spelling** (§4).
3. **Which project the view's old single-project paths redirect to**
   once the file and the environment disagree on the first item (§4,
   and ask 1 below).
4. **That there are five readers, not four** (§9): the plan's
   criterion 6 names four and misses `firstProject`.
5. **Which log line names a fallback** (§8): a line of its own, not a
   field on `write-step`, whose envelope is built key by key against a
   test of its own (`src/model/writeLog.ts`).

## 2. The module

A new file, `src/projectList.ts`. `src/projects.ts` is **not
changed**: `loadProjectList`, `parseProjectId`, `projectId` and
`findProject` keep their signatures and their eleven tests
(`test/projects.test.ts`), and the new module imports them. Its
header says what `src/projects.ts`'s header no longer can — that the
list may now come from git, and why the anchor still cannot.

```ts
export const PROJECTS_PATH = "orchestration/projects.json";
export const PROJECT_LIST_TTL_MS = 60_000;

export interface ResolvedProjectList {
  readonly projects: readonly Project[];
  readonly anchor: Project;
  readonly source: "file" | "environment";
  /** The commit the file was read at; null for "environment". */
  readonly sha: string | null;
  /** Why the environment list stands although a read was attempted;
   * null when nothing failed. Never a token and never a URL. */
  readonly fallback: string | null;
}

export type ProjectListResolution =
  | { ok: true; list: ResolvedProjectList }
  | { ok: false; missing: string[] };

// Options: env (process.env), readerFor (getDefaultCommitReader), now,
// cache (the module memo) — each injectable, each defaulted.
export function resolveProjectList(o?: ResolveProjectListOptions):
  Promise<ProjectListResolution>;
// The file's text at one commit, or null on a 404: the shape of
// `readSettingsText` in `src/settingsFile.ts`, line for line.
export function readProjectsFileText(r: CommitReader, sha: string):
  Promise<string | null>;
// Pure: no git, no environment. `where` is the phrase a refusal names
// the file by (§5).
export function parseProjectsFile(text: string, where: string):
  { ok: true; projects: Project[] } | { ok: false; missing: string[] };
export function resetProjectListCacheForTests(): void;
```

Every default is injectable, so no test reaches git and no test shares
the module memo (criterion 1). `resetProjectListCacheForTests` matches
`resetDefaultRegisterFetcherForTests` in
`src/planRegister/defaultFetcher.ts`.

The file's schema: a JSON object whose `projects` key is an array of 1
to 50 strings, each matching `src/projects.ts`'s own `PROJECT_ID`
(`^([\w.-]+)\/([\w.-]+)$`) after trimming, with no duplicate. Any
other key is ignored, so the owner may annotate the file without a
code change. A longer list is a refusal: an unbounded list is an
unbounded read.

## 3. Where the list is resolved

The resolve happens **once per request**, in the `app.use("*")`
middleware of `src/httpApp.ts` that already builds the request scope,
and the result is carried on that scope. The five readers (§9) stay
synchronous and read the scope.

- `src/model/requestScope.ts` gains `projectList?: ProjectListResolution`
  on `RequestScope`, with `setRequestProjectList(r)` and
  `getRequestProjectList()` beside the existing `recordGithubCall`.
  A call outside any scope answers `undefined`, as `getRequestScope`
  already answers `EMPTY_SCOPE`.
- `src/httpApp.ts` gains `export function needsProjectList(path: string)`:
  true for a path beginning `/mcp/`, for `isViewPath(path)`, and for
  `/github/webhook`; false for everything else. The middleware awaits
  `resolveProjectList()` only when it is true, so `/health` and `/`
  make no GitHub call and answer exactly as today.
- A reader that finds no resolution on the scope answers 500
  `server_misconfigured`, reason "the deployment's project list was
  not resolved for this request", naming the route path: a route added
  under a prefix `needsProjectList` does not name is a loud
  programming error, never a quiet fall back to the environment. A
  test calls a reader outside any scope and sees it.

**The alternative, rejected.** Making the readers asynchronous would
touch 36 call sites in `src/view/routes.ts`, turn synchronous Hono
handlers (`/view/node/:id`, `/view/task/:id`) async, and put a GitHub
call behind `/health`. The one thing it buys — a resolve only when a
reader actually runs — is worth less than 36 edits in a 4,000-line
file.

## 4. The anchor

The anchor is **the first item of the environment list as
`loadProjectList(env)` resolves it**, so `MCP_PROJECT` alone (the
spelling of a list of one) names an anchor too. When that call answers
`ok: false`, there is no anchor: `resolveProjectList` answers that
same `missing` array, reads no file, and mints no token. A deployment
with no environment list refuses every call exactly as today.

The anchor is always in the resolved list: prepended when the file
does not list it, left in place when it does. So a mistake in the file
can never lock the service out of the repository the file lives in.

`firstProject()` in `src/view/routes.ts` — the old single-project
redirect of P2-N057 — answers **the anchor**, not the resolved list's
first item. The two part only if the file lists some other repository
first. The anchor is the choice because it is the one repository
always served, and the file's order is an annotation of a list, not a
statement about where a bookmark goes. Ask 1 puts it to the owner.

## 5. Precedence and the refusal texts

| the read | the resolution |
| --- | --- |
| 404 (no file) | `source: "environment"`, `sha: null`, `fallback: null` — today's behaviour, down to the texts |
| 200, parses | `source: "file"`, `sha` the commit read |
| 200, malformed | `ok: false` — refuses every call, no fallback |
| any other failure | `source: "environment"`, `fallback` the reason |

A malformed file never falls back — a silent fallback would let an
edit change what is served without saying so — and a transport
failure does: a blip should cost availability, not the service.

The readers build today's texts, extended only where criterion 6 asks:

- 500, `httpApp` and the view: `the deployment's project list is
  misconfigured: ` + `missing.join("; ")`, unchanged. A malformed
  file's entry reads `orchestration/projects.json in <anchor> at <sha>
  (<what was required>; got <what was found>)` — the RU-013 form.
- 404, `httpApp` and the view: `<owner>/<repo> is not a project this
  deployment serves`, unchanged when the environment supplied the
  list; with ` (the list is orchestration/projects.json in <anchor>,
  read at <sha>)` appended when the file did. Neither form names a
  token or another project (P2-N026, criterion 3).
- The webhook's two `ignored` texts are unchanged.

`parseProjectsFile` refuses, each naming the file and what was
required: not valid JSON; not an object (an array is not one); no
`projects` key; `projects` not an array; an empty array; over 50
items; an item not a string; an item not `owner/repo`, naming it; a
duplicate, naming it.

## 6. The memo

A module-level memo keyed by the anchor's `owner/repo`, holding the
resolution and when it was taken, good for `PROJECT_LIST_TTL_MS`
(60,000). It memoises an `ok: false` and a fallback as well as a
success, so a malformed file and a GitHub outage each cost one read a
minute, not one a request. A request arriving while a resolve is in
flight awaits that same promise. The `cache` option replaces the memo
whole, so tests never share it.

## 7. `service_identity`

`identityOutputShape` in `src/mcpServer.ts` gains four keys, each
`.optional()` so an identity built without a resolved list still
parses (every existing test):

- `projectsAnchor` — the anchor, `owner/repo`.
- `projectsSource` — `"file"` or `"environment"`.
- `projectsSha` — the commit the file was read at, absent otherwise.
- `projectsFallback` — why the environment list stands, absent
  otherwise.

They are read from `getRequestProjectList()`, so `/health`, resolving
nothing, answers exactly as today.

## 8. The log line

`src/model/writeLog.ts` gains `logProjectList(fields)`, emitting one
line with the §2 envelope every write-step line carries:

```json
{"event":"project-list","requestId":null,"project":"majodali/project-orchestrator",
 "place":"/mcp/:owner/:repo","anchor":"majodali/project-orchestrator",
 "source":"environment","sha":null,"fallback":"GitHub answered 502","ms":41}
```

Emitted on a memo miss only — at most one a minute an instance — so
the ordinary case is visible and the cost is bounded. A fallback
served from the memo emits nothing; `service_identity` still names it.
No field is added to `write-step`, whose envelope is built key by key
against a test of its own.

## 9. The five readers

All five read the one resolution, and none calls `loadProjectList`
itself any more:

1. `src/httpApp.ts:324`, `resolveProject`, for `/mcp/:owner/:repo`.
2. `src/webhook/route.ts:156`, the `push` handler.
3. `src/webhook/route.ts:235`, the `deployment_review` handler.
4. `src/view/routes.ts:900`, `resolveProject`, behind 33 call sites.
5. `src/view/routes.ts:922`, `firstProject` (§4) — the reader the
   plan's criterion 6 missed.

The webhook's injected `options.projects` keeps winning over the scope,
exactly as it wins over the environment today, so
`test/webhookPush.test.ts` and `test/webhookDeploymentReview.test.ts`
need no change on that account.

## 10. The preview

No special case and no new variable. The preview's anchor is D150's
fixture project, which carries no `orchestration/projects.json`, so
the read 404s and `PREVIEW_MCP_PROJECTS` stands. `RESETTABLE_PROJECTS`
is untouched: it bounds `project_reset` separately, on its own
variable.

## 11. `docs/runbook.md`

**"Adding a project" (line 179).** Point 3 becomes the file: the
repository is added to `orchestration/projects.json` in the anchor
repository by a merged pull request, with no Deploy and no variable
change; `MCP_PROJECTS` stays as the anchor and the fallback, and the
section says which wins (§5) and that a merged change can take up to
60 seconds to be served. On who may change the file: nothing in GitHub
enforces it today — the file is the owner's by this plan, the runbook
and `CLAUDE.md`, and decision D810 holds the question of a required
check. Points 1 and 2 (the state file, the App installed) stand.

**"Adding a scheduled task", O2 (line 1296).** The instruction states
the rule, not one example of it: the execution role may read only a
secret whose name begins `agent/project-orchestrator`
(`template.yaml`'s `ReadFireTokens`,
`secret:agent/project-orchestrator*`). For another repository the form
is `agent/project-orchestrator/<repo>/<role>`, as
majodali/methodology-tools uses today. Both names in use stay inside
the rule and are shown as such: `agent/project-orchestrator/<role>`
and `agent/project-orchestrator-service/<role>`, which begins with the
prefix as a string. The "Verify" paragraph already states the rule.

## 12. The tests

| criterion | where |
| --- | --- |
| 1, 3, 4, 5, 6 (texts), 7, 8 | `test/projectList.test.ts`, new |
| 2, 6 (the `/mcp` reader), 7 (counters) | `test/httpApp.test.ts` |
| 6 (the view's two readers) | `test/viewProjects.test.ts` |
| 6 (the webhook's two) | `test/webhookPush.test.ts`, `test/webhookDeploymentReview.test.ts` |

Criterion 7's measurement is taken with the `github-calls` counters
(`ref`, `otherRead`, `notBilled`) on one served `/mcp` call, warm and
cold, and recorded in the pull request whichever way it falls
(RU-019).

## 13. The fence, the acceptance check, and what is left out

The fence is `service-repo`, covering `src/`, `test/` and `docs/`;
nothing here touches `.github/`, `ops/` or `template.yaml`, so no
widening is asked and no Deploy is needed.

**No acceptance check.** Every path an oracle would name here —
`test/projectList.test.ts` above all — is inside `service-repo`'s
`test/` inclusion, so the disjointness rule
(docs/process/state-model.md) refuses the pair, and a derived fence
narrowed off `test/` would stop the implementer writing the tests
criteria 3, 4, 5 and 8 require.

Left out, each named in the plan: writing the first
`orchestration/projects.json` (the owner's own pull request, D811);
the required check that keeps the file the owner's (D810); the
`CLAUDE.md` line saying the file is the owner's, which belongs to the
node D810's answer creates, in a second repository this node does not
write; and steps 5 and 8 of `docs/process/onboarding.md`, carried by
P6-N088 and P6-N089.
