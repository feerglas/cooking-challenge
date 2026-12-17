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
| [Team](docs/team.md)                   | The developer and six specialists: who writes and who reviews what                                                    |
| [Design](docs/design-principles.md)    | Familiar interaction patterns, contextual mockups and browser evidence                                                |
| [Setup](docs/setup.md)                 | How the board and the sandbox are built, the models, where things are stored, and how to rebuild or remove everything |

## Daily use

Run all commands in this folder. On a fresh clone, [enable the local push guard](docs/setup.md#git). Agents [batch routine board updates](docs/workflow.md#push-policy) with delivery work.

`compose.yaml` defines four services: `backlog`, `db`, `dev` and a profile-only `vercel`. `docker compose up -d` starts the board (`backlog`, port 6420), the dev container and PostgreSQL (`db`, published on `127.0.0.1:5432`). The app listens on port 3000 and Storybook on port 6006. `vercel` stays out of that command; reach it with `docker compose run --rm vercel`.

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

**Decisions waiting for you:** open **Drafts** and look for `PO decision` cards labelled `po-decision`. Comment with your answer or tell Build the full key. Don't promote these cards. [How to approve, decline or defer](docs/workflow.md#po-decision-inbox).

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

For a [cross-ticket check](docs/workflow.md#delivery-audits), ask Build: “Run a Technical Lead delivery audit.” Build calls the read-only lead and records the report in doc-7.

### Development container

The application's Node toolchain is pinned and containerized (decision-2 on the board):

- `.nvmrc` pins Node **26.15.0**. `asdf` inside the image reads it — there is no `.tool-versions` — so the same pin drives the container, the build fails if `node -v` ever disagrees with `.nvmrc`, and the container prints its Node version on start.
- The `dev` Compose service builds that image (`docker/dev/Dockerfile`), mounts this folder at `/workspace`, and stays running.
- A second, run-only `vercel` service (TASK-23) reuses the same image for the Vercel CLI's authenticated commands — the one-time `vercel login` and `vercel link`, and the env pulls. It is the only service mounting the `vercel-cli` volume, so the CLI's account-wide token is absent from every dev-container run; a compose profile keeps it out of `docker compose up -d`.
- The host's Node is not trusted for application work: npm and node commands run inside a pinned Compose service — the dev service, except the Vercel CLI's authenticated commands above — and outside this folder the asdf shim fails loudly because it finds no version file.
- The install path is `npm ci` inside the dev container. The three-day settle window travels with the committed `.npmrc` (`min-release-age=3`), so a clean clone keeps it.

| What                                  | How                                                              |
| ------------------------------------- | ---------------------------------------------------------------- |
| Build the dev image                   | `npm run build:dev` (wraps `docker compose build dev`)           |
| One-off command                       | `docker compose run --rm dev <cmd>`                              |
| Keep it running for repeated commands | `docker compose up -d dev`, then `docker compose exec dev <cmd>` |
| Check the Node pin                    | `docker compose run --rm dev node -v` → `v26.15.0`               |

### Application

The Next.js 16 App Router application lives at the repository root: `src/` for code and `messages/` for the four next-intl catalogues. Every command runs in the dev container.

Language is URL-only (decisions 1 and 5). `/` always redirects to `/en`; `/en`, `/de`, `/fr` and `/it` select the language regardless of browser preferences or old `NEXT_LOCALE` cookies. The application does not write a language cookie or store a preference. Bookmark the localized URL to return in that language. Switching languages carries unfinished courses in memory, including custom text, but reloading discards unsaved work.

To check the built app with seeded local Postgres, run `docker compose run --rm dev npm run build` followed by `docker compose run --rm dev node scripts/check-locale-routing.mjs` after the Playwright browser is installed by `npm test`. The check starts and stops its own loopback server, does not submit the form, and saves example screenshots under `.design-previews/task-36/`. This does not verify the hosted environment.

Every app and Storybook build includes the legal draft, including Preview and Production. There is no application flag for it. Access to hosted drafts relies on Vercel deployment protection. The mailbox is still a placeholder.

Run `npm run dev` and open <http://localhost:3000/en> (also `de`, `fr`, `it`). Hover, focus or tap the “i” beside “Create a challenge” for privacy and food safety guidance. On a saved or shared challenge, the “i” beside the heading gives the same safety advice. The footer link “Privacy & legal information” opens the [legal document](http://localhost:3000/en/legal) in a new tab without losing entries. Choose “Food safety & allergies” for details or “Legal notice” for reporting and removal. Switching languages keeps `#privacy`, `#notice`, `#liability` or `#safety`.

With seeded local Postgres and Playwright, run `docker compose run --rm dev sh -c 'npm run build && node scripts/check-legal.mjs'` for the browser checks and captures in `.design-previews/task-39/` and `.design-previews/task-41/`.

The home route `/[locale]` loads the catalogue through `src/db` and writes the challenge, courses and ingredients in one transaction. Creation opens the saved challenge and a copy panel. The copied `/c/<token>` link opens the English read-only view. Switching languages translates catalogue ingredients but leaves names, custom ingredients and stored illustrations alone. Anyone with the link and access to the deployment can read and forward it. Use fictional data and never put real links in logs or screenshots.

After `docker compose run --rm dev npm run build`, use `sh scripts/check-sharing.sh` to exercise creation, copying, localized reads and unknown/removed links with disposable PostgreSQL and Chromium. This runs the full test suite against the disposable cluster. Masked screenshots are in `.design-previews/task-42/`. It does not verify a real Preview.

The anonymous write is protected by TASK-28's abuse controls: every request must carry the same `Origin` it was addressed to (a missing, `null` or foreign `Origin` is refused before any row is written), and each client may create at most 10 challenges per hourly window, read from the one exported constant `RATE_LIMIT_MAX_CREATIONS` in `src/challenges/rate-limit.ts`. The client IP is taken from the first entry of `x-forwarded-for` (which Vercel overwrites) with `x-real-ip` as the fallback, and the table stores only `sha256(RATE_LIMIT_SALT || ip)`, never the readable address; the 11th creation is refused with the localized message from doc-5 and writes no row. A deployed request without either header is refused; a direct local `next dev` request has no proxy headers, so the explicit local development runtime (`NODE_ENV=development` with no Vercel marker) falls back to `127.0.0.1` and is still salted and rate-limited. Each successful creation lazily deletes rate-limit windows that ended more than one hour earlier. The deployment check compares `Origin` with the request's own host and protocol (`host`/`x-forwarded-host` and `x-forwarded-proto`), so Preview's per-PR deployment URLs work without a fixed `SITE_URL`.

| What                 | How                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------- |
| Install dependencies | `docker compose run --rm dev npm ci`                                                   |
| Dev server           | `npm run dev` (starts `db`, migrates, seeds), then open <http://localhost:3000>        |
| Storybook            | `npm run storybook`, then open <http://localhost:6006>                                 |
| Lint / types         | `docker compose run --rm dev npm run lint` · `npm run typecheck`                       |
| Unit tests           | `npm test` (Vitest node project, runs in the dev container)                            |
| Browser and e2e      | `npm run test:cli` (Storybook, route and Playwright, in the e2e container)             |
| Playwright UI        | `npm run test:watch`, then open <http://127.0.0.1:9323>                                |
| Production build     | `docker compose run --rm dev npm run build`                                            |
| Format               | `docker compose run --rm dev npm run format` (rewrite) · `npm run format:check` (fail) |

Both server scripts work in either place: inside the dev container `scripts/dev-server.sh` starts the server directly, and anywhere else it starts a one-off dev container with the port published. Before `next dev`, that script starts the local `db` container when needed, applies the committed migrations and upserts the shipped catalogue; if either step fails, the server does not start. Storybook does not touch the database. The script tells the two apart through the `DEV_CONTAINER` marker the Compose dev service sets, never by probing the machine. `npm test`, `npm run build:dev`, `npm run db:migrate`, `npm run db:seed`, `npm run db:generate`, `npm run db:migrate:preview`, `npm run db:migrate:prod`, `npm run env:pull:preview` and `npm run env:pull:prod` route the same way through `scripts/dev-tasks.sh`: outside the dev container each starts a one-off container that exits with its result — for the two env pulls that container is the `vercel` service's, for every other command the dev service's (TASK-23) — and `build:dev` builds the image; inside, `npm test` runs the Vitest node project directly and does not install a browser — there is no pretest hook, so a host-side `npm test` downloads no browser. Storybook, route and Playwright tests run only through `npm run test:cli`, which builds the e2e image (Chromium baked in, the dev image's fonts) and runs that same container locally and in CI. `npm run test:watch` starts Playwright UI in that container at <http://127.0.0.1:9323>. Inside the dev container, `db:migrate` and `db:generate` run drizzle-kit directly, the first refusing early when `DIRECT_URL` is unset, `db:seed` runs the TypeScript seed CLI through the pinned `tsx` runner against `DATABASE_URL`, the hosted migrate commands read their own env file (see [Database](#database)), and the env pulls run the Vercel CLI only inside the `vercel` service, refusing inside the plain dev service. `next dev` re-adds a `nextjs-agent-rules` block to `AGENTS.md`; committing it keeps the tree clean.

### Database

Development data lives in PostgreSQL 17 (decision-1): a local container here, Neon in Preview and Production.

| What                        | How                                                            |
| --------------------------- | -------------------------------------------------------------- |
| Start the local database    | `docker compose up -d db`                                      |
| Check it became healthy     | `docker compose ps db`                                         |
| Open a SQL shell            | `docker compose exec db psql -U postgres -d cooking_challenge` |
| Apply migrations (local)    | `npm run db:migrate`                                           |
| Seed the catalogue (local)  | `npm run db:seed`                                              |
| Seed hosted catalogues      | automatic on delivery changes in GitHub Actions (below)        |
| Pull Preview's variables    | `npm run env:pull:preview` (one-time login and link below)     |
| Pull Production's variables | `npm run env:pull:prod` (one-time login and link below)        |
| Migrate the preview branch  | `npm run db:migrate:preview`                                   |
| Migrate production          | `npm run db:migrate:prod`                                      |
| Generate migrations         | `npm run db:generate` (after a change to `src/db/schema.ts`)   |

Copy `.env.example` to `.env.local` (git-ignored) for the connection values. The database host is `db`, the Compose service name: the application runs in a container, where `localhost` would not reach it. The published port `127.0.0.1:5432` is for inspecting the database from this machine only. The dev Compose service also passes `.env.local` into the container as environment variables, so `npm run db:migrate` and `npm run db:seed` see `DATABASE_URL` and `DIRECT_URL` — Next.js reads the file itself, drizzle-kit and the seed CLI do not. `npm test` does not use that URL: it connects to `test-db`.

`npm run db:seed` reads `data/ingredients.json`, validates that every category and ingredient carries `en`, `de`, `fr` and `it` names, groups the ingredients by category slug and upserts categories then ingredients by slug in one transaction. It never deletes rows or touches ingredients that challenge creators typed in for a course — those are stored as text on the course row, not in the catalogue tables. Running the seed again therefore updates the shipped catalogue in place, and a missing locale fails before any write naming the slug and locale instead of falling back to another language. Preview and Production take their values from the Vercel app project — the Neon integration sets `DATABASE_URL` and `DIRECT_URL`, while `SITE_URL` and `RATE_LIMIT_SALT` are set by hand; the Storybook project carries none, being a static build. Those hosted values live in two git-ignored files beside `.env.local`, written by the pulls below: `.env.preview` and `.env.prod`, each carrying the same four variables for its environment.

The schema lives in `src/db/schema.ts` (Drizzle), every table is reached through the one data-access module `src/db/index.ts` — it connects with the pooled `DATABASE_URL` and prepared statements disabled, and nothing outside `src/db` may import the driver or the ORM, which ESLint enforces — and the migrations are the committed SQL files under `drizzle/`. `npm test` applies those migrations itself against a throwaway `test-db` it starts and removes; it refuses the development database. `npm run test:cli` uses a separate throwaway `e2e-db`. The `db` service is only for `npm run dev`, `db:migrate` and `db:seed`.

**Migrations are a deliberate pre-release step** (decision-1): preview first, then prod — never during a Vercel build, never concurrently. Before promoting a release, run `npm run db:migrate:preview`, which applies the committed migrations to Neon's **`preview` branch** through `DIRECT_URL` from `.env.preview`; verify the preview deployment, then run `npm run db:migrate:prod`, which does the same against **`main`** through `.env.prod`. Each command takes `DIRECT_URL` from its own file alone: a missing file refuses, and so does a file without `DIRECT_URL` — never a fallback to the local value. A repeat run on either applies nothing.

**Hosted seeding is automatic** (TASK-27, narrowed by TASK-47 and TASK-49): GitHub Actions runs `seed-catalogue` on trusted pull requests and pushes to `main` except [verified records-only updates](docs/workflow.md#push-policy). It runs alongside Vercel, not in a fixed order. A pull request runs a job only when its head branch is in this repository and `github.event.pull_request.author_association` is `OWNER`, `MEMBER` or `COLLABORATOR`. That trusted pull request runs the unchanged `npm run db:seed` against Neon's **`preview` branch** with `DATABASE_URL` set from the `PREVIEW_DATABASE_URL` repository secret. A fork pull request, and any other untrusted author, runs no job: no check step, no seed step and no workflow secret. Dependabot is the one exception. When `github.event.pull_request.user.login` is `dependabot[bot]` and the head repository is this one, `checks` runs and `seed-catalogue` stays skipped, because GitHub withholds Actions secrets from Dependabot workflows. A push to `main` runs the seed against Neon's **`main` branch** with `PROD_DATABASE_URL`. Each secret holds the pooled `DATABASE_URL` value (the Neon pooled connection ending `:6543`) already present in `.env.preview` or `.env.prod`. Only `DATABASE_URL` is passed and `DIRECT_URL` stays out of CI; the job reads the secret directly, so a missing one is an empty connection string and fails loudly instead of falling through to the other environment. Absent tables or a refused connection also exit non-zero, marking the run red. Because the seed depends on the manually migrated schema and upserts by slug in one transaction, the short window before the rows land heals in the same run, and a repeat run updates the catalogue in place without duplicating or deleting rows. Seeding never runs inside a Vercel build; schema migrations remain the deliberate pre-release step above, preview first then prod, never during a build and never concurrently.

**One-time setup for the two hosted files** (TASK-22). The Vercel CLI is pinned as a devDependency, so every step runs through a pinned Compose service — the run-only `vercel` service (TASK-23), the only one that ever holds the CLI's login state:

1. `docker compose run --rm vercel npx vercel login` — the CLI prints a URL; open it in your browser and sign in. The login state is kept on the `vercel-cli` named volume, mounted only by the `vercel` service, so the one login survives one-off containers and no unrelated dev run can read it.
2. `docker compose run --rm vercel npx vercel link` — pick your team and the **`cooking-challenge`** project, the app project whose variables the pulls read; the Storybook project carries none. This writes `.vercel/repo.json`, a repository link naming that one project — project identity only — and it is committed, so a fresh clone keeps the pull path.
3. `npm run env:pull:preview` and `npm run env:pull:prod` write `.env.preview` and `.env.prod` from the linked project's variables.

Then check each pulled file: it must carry all four variables — `DATABASE_URL`, `DIRECT_URL`, `SITE_URL`, `RATE_LIMIT_SALT` — as real values. The exception is a variable stored as a **Secret (Sensitive)**: Secret values are write-only in Vercel and never returned by a pull, so the CLI keeps what the file already holds or writes a placeholder. Replace any placeholder by hand — the connection strings from the Neon branch pages, the rest from the Vercel dashboard. Filling the whole file by hand the same way is the fallback if you would rather not log in at all. Nothing secret is committed: both files are git-ignored, and `.env.example` stays the local template.

**One-time setup for automatic hosted seeding** (TASK-27, done by the Product Owner): add two repository secrets under GitHub Settings → Secrets and variables → Actions (or with an authenticated `gh secret set`): `PREVIEW_DATABASE_URL` and `PROD_DATABASE_URL`, each holding the pooled `DATABASE_URL` value — the Neon pooled connection ending `:6543` — already present in `.env.preview` and `.env.prod` respectively. Only `DATABASE_URL` is needed because the seed reads it alone; `DIRECT_URL` is the migrations variable and stays out of CI with the manual migrations. No secret value is committed. Until a secret exists, its workflow step fails loudly rather than seeding the wrong database.

The pulls and the two migrate commands are environment-agnostic like every routed script: from the repository root each pull starts a one-off `vercel` container and each migration a one-off `dev` container, and from an agent session they run through the sandbox's Docker the same way, provided the Neon host (for migrations) and `vercel.com` (for pulls) are allowed in the sandbox network policy. `npm run db:migrate` stays the local command: it applies the committed migrations to the `db` container from `.env.local`, and a second run applies nothing; the local `npm run db:seed` behavior is unchanged — it runs the catalogue seed against that database, and a second run neither duplicates nor deletes catalogue rows. Hosted catalogue seeding happens automatically in GitHub Actions as described above; only schema migrations stay manual.

### Private maintenance

Run `sh scripts/check-privacy.sh` to rehearse private report matching, exceptional removal, scheduled cleanup and offline restore reconciliation. It uses a disposable PostgreSQL 17 cluster and fictional cases. The [operator runbook](docs/privacy-operations.md) explains isolated permissions, opt-in hourly GitHub Actions cleanup and manual recovery. The [controller procedure](docs/privacy-requests.md) covers requests, third-party notice, retention reviews and unresolved legal questions. Deploying the web app does **not** provision these logins or enable cleanup.

### Dependencies and the settle window

Every npm command in this repository carries a **three-day settle window**: only versions published more than three days ago resolve, so a compromised or broken release cannot reach the build on the day it ships.

- The window is one line in the committed `.npmrc` (`min-release-age=3`), enforced by npm itself at resolution time — in the dev container, in CI and in the Vercel build.
- Install dependencies inside the dev container: `docker compose run --rm dev npm ci`. Adding or updating a dependency uses `npm install <pkg>` under the same window.
- A resolution with no settled version fails loudly (`ETARGET`) instead of taking something newer. An urgent fix that must jump the window is a deliberate act: `min-release-age-exclude` in a commit that says why.
- `npm ci` trusts the lockfile and does not re-check publish ages, so the guarantee for lockfile installs is that the lockfile was created under this window. Review lockfile changes with that in mind.

Dependabot opens one grouped version-update pull request a month for npm, GitHub Actions, Docker (`/docker/dev` and `/docker/backlog`) and Docker Compose (`compose.yaml`). The configuration is `.github/dependabot.yml`. The developer reviews each pull request, checks that every proposed version is past the three-day window, reads the upstream changelogs, and merges it only when it is safe. That review can change and merge the pull request without a separate ticket; an unsafe one stays open with the reason recorded. See [the workflow exception](docs/workflow.md).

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

Preview deployments run for every pull request on both projects. Finished work goes on one branch per ticket with one pull request, and the agent merges it to `main` only after its ticket is Done, so production only ever deploys accepted work. The exception is a Dependabot pull request: the developer may change it without a ticket and may merge it, without a ticket or Product Owner acceptance, when the update is safe and checks pass. That merge deploys to Production. An unsafe or unfinished Dependabot pull request stays unmerged, with the reason recorded on it. The [delivery gates](docs/workflow.md#delivery-gates) still apply immediately before that merge. GitHub Actions runs for trusted same-repository pull requests (`OWNER`, `MEMBER` or `COLLABORATOR`) and for that Dependabot `checks` exception; a fork pull request runs no job. Pushes to `main` are unchanged. GitHub Actions [checks delivery scope](docs/workflow.md#push-policy) separately. Skipping CI jobs for records does not suppress a Vercel deployment. Hosted [seeding](#database) never runs inside a Vercel build, and a Dependabot pull request does not run the preview seed.
