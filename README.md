# dev-agents

The workspace for building **cooking-challenge** with AI agents, with you as Product Owner. It has three parts:

- a **project board** (Backlog.md) running in a Docker container,
- an **AI agent** (opencode) running in a Docker Sandbox, which is a small virtual machine of its own, and
- a **development container** that pins the Node toolchain and enforces the dependency settle window.

All three work on the files in this folder. The product itself is described in the product brief, `doc-3` on the board.

## Documentation

| Document                               | What it covers                                                                                                        |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [Workflow](docs/workflow.md)           | How a wish becomes working software, and what you do at each step                                                     |
| [Quality gates](docs/quality-gates.md) | The board's columns and what a ticket must meet to move on                                                            |
| [Team](docs/team.md)                   | The developer and the five roles: who writes and who reviews what                                                     |
| [Setup](docs/setup.md)                 | How the board and the sandbox are built, the models, where things are stored, and how to rebuild or remove everything |

## Daily use

Run all commands in this folder.

### Board

Prerequisite: Docker is running (this machine uses OrbStack).

| What                        | How                           |
| --------------------------- | ----------------------------- |
| Start the board             | `docker compose up -d`        |
| Open the board              | <http://localhost:6420>       |
| Stop the board              | `docker compose down`         |
| Check whether it is running | `docker compose ps`           |
| Read its log                | `docker compose logs backlog` |

The board does not start by itself. After a reboot or a Docker restart, run `docker compose up -d` again.

### Agent

| What                                      | How                                                                               |
| ----------------------------------------- | --------------------------------------------------------------------------------- |
| Talk to the agent                         | `sbx run --name cooking-challenge`                                                |
| Give it one task without the chat window  | `sbx exec cooking-challenge opencode run --auto "your task"`                      |
| Ask one role directly                     | `sbx exec cooking-challenge opencode run --auto --agent security "Review TASK-5"` |
| Open a shell inside the sandbox           | `sbx exec -it cooking-challenge bash`                                             |
| List sandboxes                            | `sbx ls`                                                                          |
| Stop the sandbox                          | `sbx stop cooking-challenge`                                                      |
| See what it tried to reach on the network | `sbx policy log`                                                                  |

`sbx run` opens opencode's chat window in the terminal. `--auto` lets the agent run commands without asking each time; it can only touch this folder and the inside of its sandbox.

### Development container

The application's Node toolchain is pinned and containerized (decision-2 on the board):

- `.nvmrc` pins Node **26.15.0**. `asdf` inside the image reads it — there is no `.tool-versions` — so the same pin drives the container, the build fails if `node -v` ever disagrees with `.nvmrc`, and the container prints its Node version on start.
- The `dev` Compose service builds that image (`docker/dev/Dockerfile`), mounts this folder at `/workspace`, and stays running.
- The host's Node is not trusted for application work: npm and node commands run inside the dev service, and outside this folder the asdf shim fails loudly because it finds no version file.

| What                                  | How                                                              |
| ------------------------------------- | ---------------------------------------------------------------- |
| Build the dev image                   | `npm run build:dev` (wraps `docker compose build dev`)           |
| One-off command                       | `docker compose run --rm dev <cmd>`                              |
| Keep it running for repeated commands | `docker compose up -d dev`, then `docker compose exec dev <cmd>` |
| Check the Node pin                    | `docker compose run --rm dev node -v` → `v26.15.0`               |

### Application

The Next.js application (decision-1, amended 14 December 2026: latest stable Next.js 16 on the App Router, with next-intl for the four locales) lives at the repository root: `src/` for code, `messages/` for the catalogues, `/` redirects to `/en` and a chosen locale is remembered in a cookie. Every command runs in the dev container.

| What                 | How                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------- |
| Install dependencies | `docker compose run --rm dev npm ci`                                                   |
| Dev server           | `npm run dev`, then open <http://localhost:3000>                                       |
| Storybook            | `npm run storybook`, then open <http://localhost:6006>                                 |
| Lint / types         | `docker compose run --rm dev npm run lint` · `npm run typecheck`                       |
| Unit tests           | `npm test` (Vitest, runs in the dev container)                                         |
| Production build     | `docker compose run --rm dev npm run build`                                            |
| Format               | `docker compose run --rm dev npm run format` (rewrite) · `npm run format:check` (fail) |

Both server scripts work in either place: inside the dev container `scripts/dev-server.sh` starts the server directly, and anywhere else it starts a one-off dev container with the port published. The script tells the two apart through the `DEV_CONTAINER` marker the Compose dev service sets, never by probing the machine. `npm test`, `npm run build:dev`, `npm run db:migrate` and `npm run db:generate` route the same way through `scripts/dev-tasks.sh`: outside the dev container each starts a one-off container that exits with its result, and `build:dev` builds the image; inside, `npm test` installs the Playwright browser into the cache volume and runs Vitest directly — there is no pretest hook, so a host-side `npm test` downloads no browser — while `db:migrate` and `db:generate` run drizzle-kit directly, the first refusing early when `DIRECT_URL` is unset. `next dev` re-adds a `nextjs-agent-rules` block to `AGENTS.md`; committing it keeps the tree clean.

### Database

Development data lives in PostgreSQL 17 (decision-1): a local container here, Neon in Preview and Production.

| What                     | How                                                            |
| ------------------------ | -------------------------------------------------------------- |
| Start the local database | `docker compose up -d db`                                      |
| Check it became healthy  | `docker compose ps db`                                         |
| Open a SQL shell         | `docker compose exec db psql -U postgres -d cooking_challenge` |
| Apply migrations         | `npm run db:migrate`                                           |
| Generate migrations      | `npm run db:generate` (after a change to `src/db/schema.ts`)   |

Copy `.env.example` to `.env.local` (git-ignored) for the connection values. The database host is `db`, the Compose service name: the application runs in a container, where `localhost` would not reach it. The published port `127.0.0.1:5432` is for inspecting the database from this machine only. The dev Compose service also passes `.env.local` into the container as environment variables, so `npm test` and `npm run db:migrate` see `DATABASE_URL` and `DIRECT_URL` — Next.js reads the file itself, Vitest and drizzle-kit do not. Preview and Production take their values from the Vercel app project — the Neon integration sets `DATABASE_URL` and `DIRECT_URL`, while `SITE_URL` and `RATE_LIMIT_SALT` are set by hand; the Storybook project carries none, being a static build.

The schema lives in `src/db/schema.ts` (Drizzle), every table is reached through the one data-access module `src/db/index.ts` — it connects with the pooled `DATABASE_URL` and prepared statements disabled, and nothing outside `src/db` may import the driver or the ORM, which ESLint enforces — and the migrations are the committed SQL files under `drizzle/`. The tests apply those migrations themselves, so `npm test` needs only the `db` service running.

**Migrations are a deliberate pre-release step** (decision-1): never during a Vercel build, never concurrently. Before promoting a release, run `npm run db:migrate` with `DIRECT_URL` pointing at Neon's **`preview` branch first**, verify the preview deployment, then point it at **`main`** and run it again. Set the variable in `.env.local` or export it on the command that runs the script; the sandbox's network is closed, so this step runs on your machine, not from an agent session. Locally the same command applies the committed migrations to the `db` container, and a second run applies nothing.

### Dependencies and the settle window

Every npm command in this repository carries a **three-day settle window**: only versions published more than three days ago resolve, so a compromised or broken release cannot reach the build on the day it ships.

- The window is one line in the committed `.npmrc` (`min-release-age=3`), enforced by npm itself at resolution time — in the dev container, in CI and in the Vercel build.
- Install dependencies inside the dev container: `docker compose run --rm dev npm ci`. Adding or updating a dependency uses `npm install <pkg>` under the same window.
- A resolution with no settled version fails loudly (`ETARGET`) instead of taking something newer. An urgent fix that must jump the window is a deliberate act: `min-release-age-exclude` in a commit that says why.
- `npm ci` trusts the lockfile and does not re-check publish ages, so the guarantee for lockfile installs is that the lockfile was created under this window. Review lockfile changes with that in mind.

Run the toolchain checks:

```bash
docker compose run --rm dev node --test scripts/
```

### Backlog command line

The `backlog` command is not installed on this Mac. Use it through the board container or the sandbox:

```bash
docker compose exec backlog backlog task list --plain
sbx exec cooking-challenge backlog task list --plain
```

If the board is stopped, use `docker compose run --rm backlog` as the prefix instead of `docker compose exec backlog`.

## Deployment

The repository is hosted at [github.com/feerglas/cooking-challenge](https://github.com/feerglas/cooking-challenge) and deployed by Vercel (decision-1). Two projects build from it, on Node **26.15.0** pinned by `.nvmrc` and `engines.node`:

| Project                       | Builds                                               | Branch → environment                         |
| ----------------------------- | ---------------------------------------------------- | -------------------------------------------- |
| `cooking-challenge`           | the Next.js application, default build               | `main` → Production, pull requests → Preview |
| `cooking-challenge-storybook` | `npm run build-storybook`, output `storybook-static` | `main` → Production, pull requests → Preview |

Preview deployments run for every pull request on both projects. Finished work goes on one branch per ticket with one pull request, and the agent merges it to `main` only after its ticket is Done, so production only ever deploys accepted work.
