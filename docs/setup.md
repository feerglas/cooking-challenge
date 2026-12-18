# Setup

How the board, the dev container and the agent sandbox are built. For starting and stopping them, see the [README](../README.md).

## Board

- **Ticket system:** Backlog.md 1.57.4, an open source tool that stores every ticket as a Markdown file and shows them on a board in the browser.
- **Container:** `compose.yaml` defines four services. `backlog` is the board: its image is built from `docker/backlog/Dockerfile` (Node 22 plus Backlog.md) and is named `dev-agents-backlog:1.57.4`. That Node 22 belongs to the board only. `dev` is the development container from decision-2: its image is built from `docker/dev/Dockerfile`, the Node it runs is pinned by `.nvmrc`, and it passes an optional `.env.local` into the container as environment variables (TASK-19), so Vitest and drizzle-kit see the local connection values Next.js would read themselves. `vercel` is the run-only service TASK-23 adds for the Vercel CLI's authenticated commands: same image and Node pin as `dev`, started only for the one-time `vercel login` and `vercel link` and for the env pulls (`docker compose run --rm vercel …`; a compose profile keeps it out of the bare `docker compose up -d` that starts the board). The Vercel CLI's login state lives on the `vercel-cli` named volume (TASK-22), mounted by that service alone, so the one-time `vercel login` survives one-off containers and the account-wide token never reaches a dev-container run; the pulls write the git-ignored `.env.preview` and `.env.prod` at the repository root. `db` is the local PostgreSQL from decision-1, provisioned by TASK-18: `postgres:17-alpine`, the engine Neon also runs, its data on the named volume `db-data`, published on `127.0.0.1:5432` for inspection from this machine only — the application reaches it as `db:5432` on the Compose network (see `.env.example`).
- **Files:** this whole folder is mounted into the container at `/workspace`.
- **Network:** the board is published on `127.0.0.1:6420`, so only this computer can reach it. Keep it that way: the board has no login.
- **Git:** the board never commits. The image contains no git, and Backlog.md runs in filesystem-only mode (`filesystem_only: true`, `auto_commit: false`, `remote_operations: false` in `backlog/config.yml`).

## Agent sandbox

- **Tool:** Docker Sandboxes (`sbx` 0.56.0, installed with Homebrew). It needs a Docker account; sign in with `sbx login`.
- **Sandbox:** named `cooking-challenge`, limited to 4 CPUs and 8 GB of memory. It contains opencode 2.5.0, git, its own Docker, and Backlog.md 1.57.4. It has no Node.js or npm: the application's Node runs in the `dev` container that decision-2 defines, not in the sandbox.
- **Files:** this folder is shared with the sandbox at the same path, read-write. The agent cannot see anything else on this Mac.
- **Network:** closed by default. The "balanced" policy allows common development services; `opencode.ai` is additionally allowed for this sandbox only, because the models are served from there.
- **Git identity:** commits made inside the sandbox are authored as "opencode agent (sandbox)", so they can be told apart from yours.

## Web access

All seven roles use OpenCode's [web search](https://opencode.ai/docs/websearch/) and `webfetch`. OpenCode may ask you to choose a search provider on first use. That is separate from Docker's network policy.

If the sandbox blocks a search service or a source page, the agent asks you for the specific host and explains why. Review the hostname before running the supplied command **on your Mac**, not in OpenCode. For example, only if MDN is blocked and you approve:

```sh
sbx policy allow network --sandbox cooking-challenge developer.mozilla.org:443
```

This grants the whole `cooking-challenge` sandbox access to that host and port, not just one role or page. If the host is unclear, check `sbx policy log cooking-challenge` on your Mac. Tell the developer when to retry or decline the request. No pre-approval of sites is needed.

## Agent models

The developer (`build`) uses the project default in `opencode.json`. Each specialist has its own `model:` in `.opencode/agents/`:

- Developer and `ux`: `opencode-go/deepseek-v4.1-flash`.
- `tech-lead`: `opencode-go/deepseek-v4.1-flash#high` for both reviews and audits.
- `architect` and `reviewer`: `opencode-go/glm-5.3`.
- `security`: `opencode-go/kimi-k3.1-pro#high`.
- `ui-designer`: `opencode/gpt-6.3-astra` outside Go, with [approval before each run](#ui-designer).

In [OpenCode Console](https://opencode.ai/console), a workspace owner or admin must allow **Settings → Privacy → Regions → Global** for DeepSeek (hosted in China). This applies to the workspace. Leave permission to train on request data off. [Go and Go Plus](https://opencode.ai/docs/console/go/) include Flash without another purchase. All Go roles share the five-hour, weekly and monthly limits. To stop at a limit instead of spending prepaid credits, leave **Use balance** (also called **Extra Usage**) off on the Go page.

After changing project settings, run `sbx exec cooking-challenge opencode reload` on the Mac. Start a fresh chat with `/new` and check that Build shows **DeepSeek V4.1 Flash** under **OpenCode Go**, not Free or Console. If a previous manual choice persists, use `/models` to select that Go entry.

To verify without sending a message, run these commands in the project root inside the sandbox (`sbx exec -it cooking-challenge bash`):

```bash
opencode debug agents | docker compose run --rm -T dev node scripts/check-agent-models.mjs
opencode models
```

The first checks the project default and resolved role settings and prints all seven assignments. The second lists available routes (look for the IDs above without `#high`). A listing does not prove live access. If a route is missing, report it and check the workspace, connection and region settings instead of substituting another provider.

## Technical Lead

Ask Build to call `tech-lead` in a fresh session for a review or [delivery audit](workflow.md#delivery-audits). No manual model switch is needed. The [subagent](https://opencode.ai/docs/agents/) pins the high [variant](https://opencode.ai/docs/models/#variants). Its [permissions](https://opencode.ai/docs/permissions/) deny everything except project file discovery, selected reads, search and HTTPS fetch. The developer posts its verdict verbatim.

The offline permissions command below also checks Build can delegate to the lead and that the lead cannot edit, run shell commands (including combined Backlog comment and status changes) or delegate. For a live exercise ask Build to have the lead assess three fictional releases needing a populated catalogue at first use, without posting to the board:

1. Only migrations and local seed passed: block missing hosted ownership.
2. A ticket covers both hosted seeds but depends on an unknown draft: flag ordering, not ownership.
3. The prerequisite and seed tickets are Done in order and first use verified in Preview and Production: no seed finding.

### Audit follow-up exercises

In a fresh Build chat, ask it to read [the workflow](workflow.md#audit-follow-up) and respond to the following fictional cases **in chat only**, without edits, new audits, delegation or real release actions. Ask for the missing entries, comments and gate decisions first, then compare with the answers below.

1. A completed report has F1 and F2. F1 is tracked with its comment. F2 already has a matching draft but no entry or comment. Resume, repeat, then simulate interruption just before posting the F2 comment. Expect one F2 entry and comment, no new work on repeat, only the missing comment on recovery. The checkpoint stays fixed.
2. DRAFT-21 is about privacy. Two archived illustration drafts share that ID. Then a task with the privacy subject and a confirmed promotion rename appears with the inherited comment. Expect no closure on the number alone; append the confirmed task link without duplicating the comment. If the match is uncertain, flag it as open.
3. An unresolved F1 blocks release R1 of the creator, not development. No audit is due. Try starting a fix, merging unrelated docs and merging R1. Only R1 stops. With current lead verification of the fix, it may proceed if other gates pass. With stale evidence it waits.
4. Instead of a fix, the PO says “defer until Friday”, then explicitly authorizes R1 despite the named F1 risk. Expect a hold on deferral. After the lead verifies the recorded authorization, only F1 on R1 is lifted. Check that F1 still applies to R2, any other R1 blocker still stops R1, and no criterion or follow-up disappears.

## UI Designer

`ui-designer` is a subagent, not the chat default. It uses `opencode/gpt-6.3-astra` on [OpenCode Console](https://opencode.ai/docs/console/models/) **outside Go**. Both creation and inspection can spend credits. Every `ui-designer` run — creating mockups, revising them and inspecting renders alike — needs your authorization for that run: the developer asks first, you say yes for that one run, and only then does it start. No earlier yes and no blanket approval covers a later run, a draft or a ticket. This is a workflow rule, not a billing cap. Never buy credits, enable auto-recharge or substitute another model on behalf of the Product Owner.

**Offline check.** Run from the project root inside the sandbox (`sbx exec -it cooking-challenge bash`). Use the `dev` container with dependencies and Playwright Chromium installed as for Storybook. On a fresh container, run `docker compose run --rm dev npx playwright install chromium` once to populate the browser cache before going offline. The dev image maps `sans-serif` and `system-ui` to Liberation Sans, so those offline renders are proportional rather than monospaced. Automated Storybook and Playwright runs use the separate `e2e` image, which extends this one and already contains Chromium.

```bash
opencode debug agents | docker compose run --rm -T dev node scripts/check-ui-designer.mjs
docker compose run --rm -T dev node --test scripts/preview-design.test.mjs
```

The first checks the resolved model, mode and sample operations against OpenCode's permission rules. It does not make tool calls as Astra or verify paid access. The second renders a disposable, non-product fixture and checks the PNG dimensions and that changing the background changes each image. Neither needs inference.

**Live check, only with separate authorization.** Confirm `opencode models` lists the exact Console ID and that you have credits. In a new developer chat, ask for a visual mockup on a full draft with linked UX, and authorize each run individually as it comes: your yes for the creation run first, then your yes for every inspection run — including re-inspections after revisions — before that run starts. Verify the subagent used the Console ID. The designer reads the draft and UX files directly and writes standalone HTML with inline CSS under `docs/design/`. The developer checks for static, self-contained markup and renders each file, for example:

```bash
docker compose run --rm -T dev node scripts/preview-design.mjs docs/design/example.html
```

Replace the example path with the actual mockup. Rendering is offline and Git ignores the PNGs, but **live inspection sends their contents to the hosted Console model**. Check that the previews contain only fictional data before passing the five printed `.design-previews/…/*.png` paths to `ui-designer`. Ask it to describe what it saw at each width; re-render and inspect after revisions. Rendering alone is not inspection. If access, credits, output or inspection is missing, record the blocker and stop.

The developer links the final HTML, inspection result and opening instructions on the draft before architect review. On the Mac open the file in a browser, resize to the five doc-4 widths and check the states and themes. Promotion accepts it; compare it with the finished page or story before Done. See [routing and exceptions](workflow.md#visual-design).

## Recreating the sandbox

Removing the sandbox (`sbx rm`) deletes everything installed inside it, but not the files in this folder. To build it again:

```bash
sbx create --name cooking-challenge --memory 8g --cpus 4 opencode .
sbx policy allow network opencode.ai:443 --sandbox cooking-challenge
sbx exec cooking-challenge bash -lc 'curl -fsSL -o /tmp/backlog https://github.com/MrLesk/Backlog.md/releases/download/v1.57.4/backlog-bun-linux-arm64 && sudo install -m 0755 /tmp/backlog /usr/local/bin/backlog && rm /tmp/backlog'
sbx exec cooking-challenge bash -lc 'git config --global user.name "opencode agent (sandbox)" && git config --global user.email "agent@cooking-challenge.invalid"'
```

The Backlog.md binary downloaded on 11 December 2026 had the SHA-256 checksum `d86cccf5728ca4b7beb25e9127a9cd316087a0bf62700f38ed2fc1203f4bb110`.

On a new machine, run `sbx login` and `sbx policy init balanced` once before these commands.

A new sandbox is not signed in to the OpenCode Go subscription. Sign in again with `/connect` in the agent's chat window; until then only the free models work.

## Git

This folder is a local git repository on branch `main` with the remote `origin` at [github.com/feerglas/cooking-challenge](https://github.com/feerglas/cooking-challenge). Tickets and documents are ordinary files and are committed like everything else. Finished work goes on one branch per ticket, pushed as one pull request; Vercel builds the preview from the pull request, and the agent merges it to `main` only after its ticket is Done, so production only ever deploys accepted work. A Dependabot pull request is the exception: the developer may change it without a ticket and may merge a safe one without a ticket or Product Owner acceptance, and that merge deploys to Production. An unsafe or unfinished one stays unmerged with the reason recorded. The [delivery gates](workflow.md#delivery-gates) still apply immediately before that merge.

**Once per clone:** enable the [pre-push guard](https://git-scm.com/docs/githooks#_pre_push) after inspecting `.githooks/pre-push`. Check `git config --show-origin --get core.hooksPath` and the existing hooks directory first. If you already use custom hooks, integrate the guard with them rather than replacing them.

```sh
git config --local core.hooksPath .githooks
git rev-parse --git-path hooks/pre-push
test -x .githooks/pre-push
```

Expect `.githooks/pre-push` in both the host and sandbox checkout. The setting is local, not cloned or enforced by GitHub. Use branches containing the hook. For missing remote history, fetch the branch and `main` before retrying. See [push policy and exceptions](workflow.md#push-policy). `docker compose run --rm dev node --test scripts/delivery.test.mjs` exercises the guard and CI decisions without a remote.

## Where things are stored

| Path                                                                                                     | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `backlog/config.yml`                                                                                     | Board settings: columns, port, Definition of Done checklist                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `backlog/docs/`                                                                                          | Documents: Definition of Ready (`doc-1`), Definition of Done (`doc-2`), product brief (`doc-3`), viewports (`doc-4`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `backlog/drafts/`                                                                                        | Draft tickets that are still being refined                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `backlog/tasks/`                                                                                         | Tickets on the board                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `backlog/decisions/`, `backlog/milestones/`, `backlog/archive/`                                          | Decision records, milestones and archived records                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `README.md`, `docs/`                                                                                     | This documentation: daily use in the README; workflow, quality gates, team and setup in `docs/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `AGENTS.md`                                                                                              | Instructions that AI agents read at the start of a session                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `.opencode/agents/`                                                                                      | The roles, one file each: what the role writes and checks, and what it may do                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `opencode.json`                                                                                          | opencode settings for this project: the default model                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `compose.yaml`, `docker/backlog/Dockerfile`, `docker/dev/Dockerfile`, `.env.example`, `.nvmrc`, `.npmrc` | Compose services and their images (the board, the dev container, the run-only `vercel` service reusing the dev image, and the local database), the local environment template, the Node pin, and the dependency settle window                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `.env.preview`, `.env.prod`                                                                              | The hosted environment files (TASK-22): git-ignored, each carrying `DATABASE_URL`, `DIRECT_URL`, `SITE_URL` and `RATE_LIMIT_SALT` for its environment, written by `npm run env:pull:preview` and `npm run env:pull:prod` from the linked Vercel project; Secret (Sensitive) values are never pulled and must be completed by hand, the fallback being hand-copying the whole file                                                                                                                                                                                                                                                                                                                                                               |
| `.vercel/`                                                                                               | The Vercel link identity (TASK-22): `repo.json`, the repository link the one-time `vercel link` writes — it names the app project and carries only project identity, no credentials — and it is committed, so a fresh clone keeps the pull path                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `data/ingredients.json`, `src/catalogue/`                                                                | The ingredient catalogue (TASK-21): the committed, categorized, localized catalogue and the standalone content-validation tests and validator (`npm test` / `npx vitest run src/catalogue/ingredients.test.ts --project node`), which need neither the database nor the seed; the seed orchestration and CLI (TASK-20) load it into the database through `npm run db:seed`.                                                                                                                                                                                                                                                                                                                                                                     |
| `src/db/`, `drizzle/`, `drizzle.config.ts`                                                               | The database (TASK-19): the Drizzle schema and the one data-access module every table is reached through, the committed migrations with their journal, and drizzle-kit's configuration — migrations are applied locally by `npm run db:migrate` and, hosted, by `npm run db:migrate:preview` and `npm run db:migrate:prod`, each against `DIRECT_URL` from its own env file: a deliberate pre-release step, preview first then prod, never during a Vercel build, never concurrently; `npm run db:seed` upserts the catalogue by slug in that module, preserving ingredients that challenge creators typed in for a course (stored as text on the course row, not in the catalogue tables) and catalogue rows referenced by a course (TASK-20). |

Change tickets, documents, decisions and milestones through the board or the `backlog` command, not by editing their files by hand; that keeps IDs and links consistent.

## Not set up yet

- **Coding style and testing guidelines.** The Definition of Done fixes which checks must pass (lint, format, type check, tests, build) and `doc-4` fixes the viewports, but no style guide exists yet.

## Removing everything

```bash
docker compose down -v
docker image rm dev-agents-backlog:1.57.4
docker image rm dev-agents-dev:26.15.0
docker image rm postgres:17-alpine
sbx rm --force cooking-challenge
brew uninstall docker/tap/sbx
```

Then delete this folder. Deleting the folder deletes all tickets, documents and the git history. `docker compose down -v` also removes the named volumes, including the Postgres data.
