---
updated_date: '2026-12-17T15:50:00Z'
title: 'Technology stack: Next.js, Postgres, Storybook and Vercel'
id: decision-1
date: '2026-12-11T15:29:48Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
A developer cannot start on cooking-challenge without knowing what to build it with. Nothing about the technology was decided, so no implementation ticket could pass the Definition of Ready (doc-1, item 5), and every build ticket would have had to invent a stack on the spot.

The product brief (doc-3) and the Product Owner's answers of 11 December 2026 fix the constraints:

- A web application, phone-first, also usable on a desktop.
- A large ingredient catalogue ships with the application; the creator can add ingredients of their own.
- No accounts and no sign-in, yet anyone may write, so abuse controls are needed.
- A challenge is frozen once the link is sent.
- Anyone with the link can open it; it does not expire; the URL is the only secret.
- Courses: 1 to 10 per challenge, 1 to 5 ingredients each, the same ingredient may repeat across courses.
- English, German, French and Italian from the first release, chosen by the user.

The workspace adds two constraints: the application is written by an AI agent with the Product Owner reviewing, and the local tooling runs through Docker Compose beside the Backlog.md board.

The Product Owner added two more constraints on 11 December 2026, after reviewing the first version of this record:

- **Deploy to Vercel.**
- **Build the front end component-first in Storybook**, so the base components are implemented and reviewed there before pages assemble them.

Three stacks were compared in TASK-1 and the Product Owner chose Next.js with SQLite. Vercel then forced the storage change described below: a Vercel Function has no persistent disk, so the SQLite file could not survive the deployment decision.

On 13 December 2026 the Product Owner confirmed English as the language a bare visit uses, and asked for the follow-up work to be filed as tickets. Neither changes the choice; both are recorded where they belong.

Also on 13 December 2026 the Product Owner settled the development toolchain in decision-2: Node 26.15.0 pinned in `.nvmrc`, `asdf` inside a development-only container, a three-day settle window for npm packages and a format check. That supersedes the Node version in the table below and the statement that no application container exists; everything else in this record stands.

On 14 December 2026 the Product Owner changed the pinned Next.js major: the latest stable, Next.js 16, replaces 15 in the table below and in the scaffold wording of the follow-up list, so the application starts on the current major and follows its conventions (its `proxy` file convention replaces `middleware`, and `eslint-config-next` moves to the same major). Whether Storybook's `@storybook/nextjs-vite` framework tracks the new major is checked by the Storybook ticket, not assumed here. Everything else in this record stands.

On 14 December 2026 TASK-17 created the hosted remote and wired the hosting: `origin` is github.com/feerglas/cooking-challenge with `main` pushed, the two Vercel projects are `cooking-challenge` (default Next.js build) and `cooking-challenge-storybook` (`npm run build-storybook`, output `storybook-static`), both connected to the repository with preview deployments on pull requests. Vercel selects only the Node major from the pins, so the hosted builds run Node 26.x; the exact patch is enforced by `engine-strict=true` in `.npmrc` (TASK-17), which fails any install or build attempted on another version. The open risk below that no remote exists is resolved, and the first follow-up item is satisfied. Everything else in this record stands.

On 15 December 2026 the Product Owner rejected the hand-pointed hosted migration step this record allowed — nobody should point `DIRECT_URL` at a Neon branch by hand — and TASK-22 turned each hosted branch into one command reading its own git-ignored file at the repository root: `npm run db:migrate:preview` applies the committed migrations to the `preview` branch through `DIRECT_URL` from `.env.preview`, and `npm run db:migrate:prod` does the same against `main` through `.env.prod`. The rule stands with all three of its clauses: preview first, then prod, never during a Vercel build, never concurrently. The two files are written by `npm run env:pull:preview` and `npm run env:pull:prod` from the linked Vercel project after a one-time `vercel login` and a one-time `vercel link` — the login state kept on the `vercel-cli` named volume, the link identity `.vercel/repo.json` carrying only project identity and committed — with hand-copying from the Neon branch pages remaining the fallback; a variable stored as a Secret (Sensitive) is write-only in Vercel and never pulled, so the Product Owner checks each file carries the four real values and completes any placeholder by hand. Hosted migrations run through the two files from an agent session when the Neon host is allowed in the sandbox network policy, otherwise from the repository root; each command takes `DIRECT_URL` from its file alone and refuses on a missing or partial file rather than fall back to the local value. Everything else in this record stands.

On 15 December 2026 the TASK-22 security review's suggestion became a decided change (TASK-23): the Vercel CLI's login state — auth.json, a token with account-wide access — no longer rides along with every dev-container run. The `vercel-cli` named volume stays, but only the run-only `vercel` Compose service mounts it: same image, the DEV_CONTAINER marker plus a VERCEL_CONTAINER marker that scripts/dev-tasks.sh gates the env pulls on, started only for the one-time `vercel login`, the one-time `vercel link` and the two env pulls, and kept out of bare `docker compose up -d` by a compose profile. The dev service mounts no such volume, so npm test, next build and every other command in a dev container run without the token; an env pull attempted inside the plain dev service refuses naming the vercel service. Everything else in this record stands.

On 15 December 2026 TASK-27 made hosted catalogue seeding automatic in GitHub Actions while keeping schema migrations manual. The workflow (`.github/workflows/ci.yml`) runs an unchanged `npm run db:seed` beside the Vercel deployment on the same events: same-repository pull requests seed Neon's `preview` branch with `DATABASE_URL` from the `PREVIEW_DATABASE_URL` repository secret (fork pull requests receive no repository secrets, so their preview seed step is skipped while the checks still run), and pushes to `main` seed Neon's `main` branch with `PROD_DATABASE_URL`. Each secret holds the pooled `DATABASE_URL` (Neon's pooler, `:6543`) already present in `.env.preview` or `.env.prod`; the Product Owner's one-time part is adding those two repository secrets in GitHub Actions (or with an authenticated `gh secret set`), and no secret value is committed. Only `DATABASE_URL` enters CI; `DIRECT_URL` stays out with the manual migrations. Because the seed depends on the manually migrated schema and upserts by slug idempotently, running beside the deployment is sound: a repeat run updates the catalogue in place without duplicating or deleting rows, and the short window before the rows land heals in the same run. A missing secret is an empty connection string, and absent tables or a refused connection also exit non-zero, marking the run red. Seeding never runs inside a Vercel build, and all three clauses of the migration rule still stand: preview first, then prod, never during a Vercel build, never concurrently. Everything else in this record stands.

Amended 17 December 2026, TASK-34, on the Product Owner's authorization of the same date (TASK-34 comment #18): the URL is the sole source of the interface language. A bare visit redirects to `/en`; `/en`, `/de`, `/fr` and `/it` serve that language; any visit without an explicit locale prefix resolves to English, even within an existing browser session. The LocaleSwitcher stays on every screen, and switching changes the URL while preserving the current page and its context, challenge links included; refreshing a localized URL preserves its language, and internal navigation preserves the active language through localized URLs. There is no automatic detection (no `Accept-Language`, no geolocation) and no persistence of the choice: no `NEXT_LOCALE` cookie, no replacement cookie, no `localStorage`, `sessionStorage`, `IndexedDB` or server-side visitor preference. next-intl is configured with `localeDetection: false` and `localeCookie: false` (next-intl 4.17.2, https://next-intl.dev/docs/routing/configuration), so legacy `NEXT_LOCALE` cookies no longer influence routing, and the application sets no expiry or cleanup for them. This supersedes the cookie-remembering wording of the Internationalisation row below; the Product Owner's 13 December 2026 decision that a bare visit uses English stands unchanged. The implementation, with tests and production re-verification, is filed as a separate draft (DRAFT-31) by TASK-34; this amendment changes no code by itself. Everything else in this record stands.

Amended 17 December 2026 by explicit Product Owner approval in chat (TASK-34, DRAFT-32): the ordinary no-deletion rule has one exception for authorized operator removal. This approves the design only, not implementation, deletion of existing data or a release.

On 17 December 2026 TASK-47 restricted GitHub Actions so a pull request runs a job only when its head branch is in this repository and `github.event.pull_request.author_association` is `OWNER`, `MEMBER` or `COLLABORATOR`. Every other pull request, including a fork pull request that leaves `.github/workflows/` unchanged, runs no job. This supersedes the TASK-27 sentence above that fork pull requests receive no repository secrets, so their preview seed step is skipped while the checks still run: fork pull requests run no job. Pushes to `main` are unchanged. The Product Owner set the repository Actions setting "Approval for running fork pull request workflows from contributors" to "Require approval for all external contributors" (confirmed in chat on 15 December 2026). The Product Owner owns the residual risk that a maintainer must never approve a fork pull request that modifies `.github/workflows/`. Everything else in this section stands.

On 17 December 2026 TASK-49 added one exception beside that guard: the `checks` job also runs when the head repository is this repository and `github.event.pull_request.user.login == 'dependabot[bot]'`. Dependabot pull requests do not run the preview seed, because GitHub does not expose Actions secrets to Dependabot-triggered workflows. `seed-catalogue` and every other job stay on the TASK-47 guard. Everything else in this section stands.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
cooking-challenge is one TypeScript Next.js application, deployed to Vercel, storing data in PostgreSQL, with its base components built and reviewed in Storybook.

### Decision points

| Decision point | Choice | Requirement from doc-3 that drives it |
| --- | --- | --- |
| Client / interface | Next.js (App Router) with React, Tailwind CSS and TypeScript, server-rendered, so a shared link paints before JavaScript runs. | A web application that must work well on a phone. Server rendering keeps the challenge readable on a phone and on a poor connection. |
| Responsive behaviour | Mobile-first CSS: the layout is built from the smallest viewport up, and must be usable and look intentional at every viewport defined in doc-4 — 360×800, 390×844, 768×1024, 1280×800 and 1536×960 — in all four languages. Storybook presets, acceptance criteria and reviews use exactly those five, and no viewport may offer less than another. | The brief is phone-first, and a phone-first layout that degrades on a laptop is a defect. doc-4 turns "works everywhere" into something a reviewer can check instead of an opinion. |
| Front-end workflow | Storybook is where the base components are built: framework `@storybook/nextjs-vite`, stories colocated as `src/components/**/*.stories.tsx`, the accessibility, viewport and docs addons, and every story rendered in all four locales at every viewport in doc-4. A page may only use a component that already has a story. The first components are Button, CourseCard, IngredientPicker, IngredientChip, LocaleSwitcher and ShareLinkPanel. | A phone-first interface in four languages. Components are reviewed in isolation at every viewport, in every locale, before a page hides a defect among other markup. |
| Server / backend | The same Next.js process: server actions for writes, route handlers for reads and the share link, running as Vercel Functions on the Node.js runtime. No separate API service. | No account and no sign-in, yet the server must validate anonymous writes (ingredient limits, course limits, immutability). One process and one application deployment keep this simple. |
| Data storage | PostgreSQL: Neon in Preview and Production through the Vercel Marketplace integration; the `postgres:17-alpine` container as a `db` service in Compose for local development and tests. Drizzle ORM and drizzle-kit for schema and migrations. Ingredient catalogue seeded from a versioned JSON file. | Vercel Functions have no persistent disk, so the SQLite file from the first draft cannot be deployed. Writable data (creator-added ingredients) plus immutable challenges need a real database, at single-user scale. |
| Share link | The link carries a 128-bit random token (base32, at least 26 characters) generated with a CSPRNG. No recipient identity, routine expiry or user revocation. Exceptional operator removal of the challenge makes the link unavailable (DRAFT-32). `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex` on challenge pages; no third-party assets and no application-level request logging of the full URL on those pages. | Anyone with the link, no expiry, the URL is the only secret. Noindex and no-referrer reduce accidental exposure on a public host. |
| Abuse controls | Origin check on every write, plus a rate limiter that counts creations per salted IP hash in a Postgres table, because Vercel Functions share no memory between invocations. Initial limit 10 creations per hour per client, tunable by one constant. | Anyone may create without signing in, so anonymous creation needs a throttle that works across instances. |
| Internationalisation | next-intl. The URL is the sole source of the interface language (amended 17 December 2026, TASK-34, PO-authorized): locale in the path (`/en`, `/de`, `/fr`, `/it`), a bare visit redirects to English (unchanged since 13 December 2026), and `localeDetection: false` with `localeCookie: false` means no application cookie or other storage, no automatic detection, and legacy `NEXT_LOCALE` cookies ignored. The LocaleSwitcher on every screen changes the URL while preserving the current page and context. Message catalogues are JSON under `messages/`. The same provider decorates every Storybook story. | English, German, French and Italian from the start, chosen by the user; the whole interface is translated. |
| Testing | Vitest for units and server actions; stories executed through Storybook's Vitest addon; Playwright for the create-and-share flow; lint, format and type checks; accessibility checks on every story. | The Definition of Done (doc-2) requires automated tests, lint, format, type checks and build to pass. |
| Hosting / deployment | Vercel, one project for the app and a second static project for Storybook. `main` deploys to Production, pull requests get Preview deployments, and environment variables hold the database URLs, the public site URL and the rate-limit salt. Compose keeps the board and gains a local database; there is no application container in production, while decision-2 adds a development-only container that pins the Node version. | The Product Owner named Vercel. One hosted target, previews per change, and no server to administer for a personal application. |

### Versions

Exact versions are pinned in `package-lock.json` when the app is scaffolded; the record names the generation so a developer starts on the same one.

| Thing | Version |
| --- | --- |
| Node.js (Vercel runtime, local tooling and the development container) | 26.15.0, pinned in `.nvmrc` (decision-2) |
| Next.js | 16, App Router (amended 14 December 2026 from 15: the latest stable major) |
| React | 19 |
| Tailwind CSS | 4 |
| Storybook | latest stable when scaffolded; `@storybook/nextjs-vite` is the framework (introduced in Storybook 9). Not Storybook 8, which has no Vite+Next framework. |
| next-intl | current major at scaffold time |
| Drizzle ORM / drizzle-kit | current major at scaffold time |
| Postgres driver | npm package `postgres` (postgres-js), used through `drizzle-orm/postgres-js` |
| PostgreSQL | 17 (Neon and the local image) |
| Tests | Vitest for units, Playwright for the flow |

### Environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Pooled connection (`...-pooler...:6543`) used by the app at runtime. |
| `DIRECT_URL` | Unpooled connection (`:5432`) used only by drizzle-kit for migrations. |
| `SITE_URL` | Origin for Production share links. Preview ignores this value and uses `https://` plus `VERCEL_URL`. |
| `RATE_LIMIT_SALT` | Salt for hashing client IPs before they reach the rate-limit table. |

Local values live in `.env.local` (git-ignored), with a committed `.env.example`: `DATABASE_URL=postgres://postgres:postgres@db:5432/cooking_challenge` and the same value for `DIRECT_URL`.

Amended 14 December 2026, TASK-18: the committed example names `db`, the Compose service, where this record first sketched `localhost:5432`. Every application command runs in a container on the Compose network (decision-2), and `localhost` inside it does not reach the database, so the sketched value could not satisfy the ticket's demand for local values that work. The port stays published on `127.0.0.1:5432` for inspection from the machine itself. Everything else in this record stands.

Amended 15 December 2026, TASK-22: beside `.env.local` and the committed `.env.example`, the hosted values live in two git-ignored files at the repository root — `.env.preview` and `.env.prod` — each carrying all four variables above (`DATABASE_URL`, `DIRECT_URL`, `SITE_URL` and `RATE_LIMIT_SALT`) for its environment. `npm run env:pull:preview` and `npm run env:pull:prod` write them from the linked Vercel project after the one-time `vercel login` and `vercel link` — the Vercel CLI a pinned devDependency, its login state on the `vercel-cli` named volume, the link's `.vercel/repo.json` committed — and a variable stored as a Secret (Sensitive) is write-only in Vercel and never pulled, so the Product Owner checks each file carries the four real values and completes any placeholder by hand, hand-copying from the Neon branch pages remaining the fallback. Everything else in this record stands.

Amended 15 December 2026, TASK-23: the login state the pulls read lives on the `vercel-cli` named volume mounted by the run-only `vercel` service alone — same image, used only by the one-time `vercel login` and `vercel link` and by `npm run env:pull:preview` / `env:pull:prod`, excluded from bare `docker compose up -d` by a compose profile — so the account-wide token is absent from every unrelated dev-container run. Everything else in this record stands.

Amended 15 December 2026, TASK-27: for the automatic hosted seed the Product Owner adds two GitHub Actions repository secrets, `PREVIEW_DATABASE_URL` and `PROD_DATABASE_URL`, each holding the pooled `DATABASE_URL` (`:6543`) already present in `.env.preview` or `.env.prod` respectively, via the GitHub repository settings or an authenticated `gh secret set`. Only `DATABASE_URL` is passed to the seed in CI; `DIRECT_URL` stays out of CI with the manual migrations, and no secret or credential is committed. Everything else in this record stands.

Amended 17 December 2026, TASK-47: GitHub Actions makes `PREVIEW_DATABASE_URL` available only to a trusted same-repository pull request, one whose `github.event.pull_request.author_association` is `OWNER`, `MEMBER` or `COLLABORATOR`. A fork pull request runs no job, so the secret is not provided. This supersedes any reading of the TASK-27 amendment in which fork pull requests still run checks. Pushes to `main` still pass `PROD_DATABASE_URL` to the production seed. Everything else in this section stands.

Amended 17 December 2026, TASK-49: a Dependabot pull request whose head repository is this one and whose `github.event.pull_request.user.login` is `dependabot[bot]` may run `checks` and still does not run the preview seed, so `PREVIEW_DATABASE_URL` is not passed to Dependabot. Everything else in this section stands.

### Database and migrations

- schema and config live in `drizzle.config.ts` and `src/db/`, migrations in `drizzle/` committed to the repository.
- `npm run db:migrate` runs `drizzle-kit migrate` against `DIRECT_URL`: locally, against the `db` container. Hosted migrations are amended 15 December 2026 (TASK-22): `npm run db:migrate:preview` migrates the `preview` branch through `DIRECT_URL` from `.env.preview`, and `npm run db:migrate:prod` migrates `main` through `.env.prod` — preview first, then prod, never during a Vercel build, never concurrently, and never a hand-pointed variable: each command takes `DIRECT_URL` from its file alone and refuses on a missing or partial file rather than fall back to the local value.
- The sandbox has its network closed by default, so hosted migrations run through the two files from the repository root, and from an agent session only once the Neon host is allowed in the sandbox network policy (amended 15 December 2026, TASK-22); Neon provisioning runs from the Product Owner's machine.
- Postgres is reached from Vercel over Neon's pooler, so postgres-js must be configured with `prepare: false`; the migrations connection uses the direct URL and keeps prepared statements.
- Preview deployments share one Neon branch called `preview`; Production uses the `main` branch. Previews never touch production data, and a migration is applied to `preview` first.

- Hosted catalogue seeding is automatic (amended 15 December 2026, TASK-27): the GitHub Actions workflow runs the unchanged `npm run db:seed` on pull requests against the `preview` branch using `DATABASE_URL` from the `PREVIEW_DATABASE_URL` repository secret, and on pushes to `main` against `main` using `PROD_DATABASE_URL`, added once as repository secrets by the Product Owner and each holding the pooled `DATABASE_URL` (`:6543`) from `.env.preview` or `.env.prod`; `DIRECT_URL` never enters CI. The job runs on the same events as the Vercel deployment, beside it rather than ordered before or after it: the seed reads the manually migrated schema and upserts idempotently by slug, so a repeat run neither duplicates nor deletes rows and the short window before the rows land heals within the same run. A missing secret (an empty connection string), absent tables or a refused connection exits non-zero and marks the run red. Seeding never runs inside a Vercel build, and schema migrations remain the deliberate preview-first manual step above, never during a build and never concurrently.

Amended 17 December 2026, TASK-47: the pull-request seed runs only for a trusted same-repository pull request (`github.event.pull_request.head.repo.full_name == github.repository` and `github.event.pull_request.author_association` of `OWNER`, `MEMBER` or `COLLABORATOR`). Fork pull requests run no job. This supersedes the unqualified "on pull requests" wording in the bullet above. Pushes to `main` still seed production. Everything else in this section stands.

Amended 17 December 2026, TASK-49: Dependabot pull requests are the one exception that runs `checks` without running the preview seed. Everything else in this section stands.

### Rate limiting and share link

Amended 17 December 2026, TASK-42, recording the PO decision of 15 December on TASK-22: Preview must use the current deployment’s [VERCEL_URL](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_url) regardless of the SITE_URL placeholder. Production must use SITE_URL. No cross-environment fallback; a Preview token belongs to the Preview database. This supersedes the prior fallback wording.

- Client IP comes from the first entry of `x-forwarded-for`, which Vercel sets and overwrites; `x-real-ip` is the fallback in local development.
- The stored key is `sha256(RATE_LIMIT_SALT || ip)`, so the table holds no readable addresses and cannot be reversed by enumerating the IPv4 space.
- Rows are purged lazily: each insert of a new window deletes rows older than the window, so no cron job is needed. A Vercel Cron job remains an option if the table grows.
- Limit: 10 creations per hour per key, one constant in one module.
- The token lives in the path (`/c/<token>`). Vercel's own request logs therefore contain the token; this is recorded as an accepted residual risk, not hidden.

### Storybook constraints

- `@storybook/nextjs-vite` cannot render async Server Components or provide server actions. Presentational components carry the stories; Server Components that compose them are covered by Playwright instead.
- The next-intl decorator needs `NextIntlClientProvider` plus a mocked `next/navigation` (`useRouter`, `usePathname`, `useParams`), because there is no app router in Storybook.
- The Vitest addon needs its own project entry in `vitest.config.ts`; stories are then run by the same `npm test` as the rest.
- Tailwind is loaded once in `.storybook/preview.tsx` by importing the global stylesheet, and the viewport addon carries one preset per viewport in doc-4 (360×800, 390×844, 768×1024, 1280×800, 1536×960), named as they are there.

### What this means in practice

- One language (TypeScript), one application deployment, plus a static Storybook project.
- New interface work follows a fixed order: story first, in every locale at every viewport in doc-4, then the page that composes it. Review happens in Storybook, not in the finished page.
- Numeral challenge ids are never exposed. The share token is separate from the id, so a challenge cannot be found by guessing or by walking through ids in order.
- A frozen challenge cannot be edited or revoked by creators, recipients or any public route. The only permitted post-creation write is deletion of the entire challenge and its dependent courses and ingredients by an authenticated, authorized operator for a verified privacy, abuse, safety or retention need (DRAFT-32). A removed link returns no content. DRAFT-37 covers requests, residual copies and restoration.
- The ingredient catalogue ships as `data/ingredients.json`, grouped by category, and is loaded by a seed script that upserts by a stable slug, so creator-added ingredients are never deleted by a reseed.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
### Product answers this decision relies on

Each of the eight answers recorded in doc-3 (Decisions, 11 December 2026) is used, none is treated as open:

| Answer in doc-3 | Where this decision uses it |
| --- | --- |
| Web application, phone-first | Server-side rendering, mobile-first styling, and stories rendered at every viewport in doc-4. |
| Shipped catalogue plus creator additions | Seeded JSON catalogue plus writable ingredient rows in Postgres. |
| No account, anyone may create | No authentication; origin checks and a salted-hash rate limiter on writes. |
| Frozen once the link is sent | No edits or user-facing deletion. Only exceptional operator removal of the entire challenge is permitted. |
| Anyone with the link, no expiry | Random share token, no identity or expiry logic, plus noindex so public hosts do not index challenge pages. |
| 1 to 10 courses per challenge | Validated in the server action and the schema. |
| Same ingredient in several courses | Schema keys ingredients per course, so repetition is allowed. |
| English, German, French, Italian | next-intl with four catalogues, also decorating every story. |

### Trade-offs accepted

- **A hosted database replaces a file.** Neon is a network dependency that SQLite was not, and its free tier suspends idle databases, so the first query after a quiet period can take a noticeable moment. Accepted for the Vercel deployment the Product Owner chose; the challenge page is kept to few queries and this is measured under the open risks.
- **The platform sees the token.** Vercel records request paths in its own logs, and the token is in the path. The application logs nothing itself and sets no-referrer and noindex, but the host retains the path for its retention window. Accepted as a residual risk; moving the token into a query string or an indirection would not remove it from platform logs either.
- **Two database environments, one engine.** Local development uses a Postgres container, hosted environments use Neon. The engine, driver and schema are shared, so drift is limited to connection strings, but nobody runs production-shaped data locally.
- **Migrations are manual.** Vercel builds do not migrate the schema, so a release requires a deliberate step with `DIRECT_URL`. Forgetting it surfaces as a runtime error rather than a failed deploy.
- **Serverless shapes the abuse controls.** There is no shared memory, so the rate limiter is a database counter with a lazy purge, costing a write per creation. A cache would add another vendor.
- **Vercel's free tier has terms and limits.** Hobby is free but non-commercial, with function and bandwidth caps. Fine for a personal application; a commercial turn means a paid plan, and that is a decision for later.
- **Storybook is a second build surface.** Its dependencies, config and stories must be maintained, or the stories rot and mislead. In exchange, base components are built and reviewed in isolation at every viewport in all four languages before any page exists, which is where this product's quality actually lives. Reviewing five viewports instead of one multiplies the stories to look at, and the trade is accepted because the alternative is finding the desktop break on the day the link is shared.
- **Two Vercel projects.** The app and its Storybook are deployed separately, so the published Storybook can lag `main`. It is a review tool, not a product surface.
- **Heavy dependencies.** Next.js plus Storybook is a large `node_modules`. Versions are pinned in the lockfile and upgraded deliberately, because the App Router and Storybook both change between majors.

### Follow-up work this makes necessary

- Create a hosted remote for this repository (GitHub), because it is local-only today with no remote, and Vercel deploys from git: nothing can be deployed until that exists. Then create the two Vercel projects and connect both to the remote.
- Provision Neon through the Vercel Marketplace with the `preview` and `main` branches, add the `db` service to `compose.yaml`, commit `.env.example`, and set the database variables in the app project; the Storybook project is a static build and needs none.
- Commission a design proposal before any component is built, so the component and page tickets have a design rather than inventing one each (DRAFT-1).
- Scaffold the Next.js application (Next 16, React 19, Tailwind 4, Node from `.nvmrc`), with `drizzle.config.ts`, the `drizzle/` migrations directory, `npm run db:migrate`, the ingredient seed script, and the `format` / `format:check` scripts the Definition of Done requires.
- Set up Storybook with `@storybook/nextjs-vite`, the accessibility, viewport and docs addons, the Tailwind preview, the next-intl and mocked-router decorator, and its project entry in `vitest.config.ts`.
- Build the first base components with stories before any page is written.
- Set the response headers (`Referrer-Policy`, `X-Robots-Tag`), implement the share token, the origin check and the salted-hash rate limiter, with tests.
- Add GitHub Actions CI: lint, format, type check, unit tests, stories and Playwright against a Postgres service container.
- Update `README.md` (Compose now has a `db` service; "Not set up yet" no longer lists the stack) and `AGENTS.md` with the stack, how to run the app, Storybook and migrations.
- Keep `docker/backlog` as it is; do not add a production application container. The development-only container, the Node pin and the npm settle window are decision-2.

All of the above, together with the design proposal and the toolchain work from decision-2, was filed as drafts on 13 December 2026, in promotion order. The board carries the current set; this list is the record of what the decision requires.

### Open risks

- **No remote means no deployment yet.** The repository has no git remote, so the git-based Vercel deployment described above cannot start until one exists. The stack does not change; the work is a remote plus project wiring, and it must happen before any ticket claims to be deployable.
- **Cold starts on both layers.** Neon's free tier suspends idle databases and Vercel Functions start cold; together, the first open of a shared link after a quiet period may feel slow, which directly contradicts the phone-first requirement. Measure on the first Preview deployment; if it is bad, the options are a paid Neon plan or a warm instance, not a different stack.
- **Vercel Hobby terms.** The free tier is non-commercial. If cooking-challenge ever accepts money or advertising, the plan changes. Nothing in the stack depends on the plan.
- **Analytics stay a technical default.** None are planned, which is why challenge pages forbid third-party assets. If the Product Owner ever wants product analytics, that rule is revisited rather than quietly broken. The default interface language is no longer open: English was confirmed on 13 December 2026, so this is not an unanswered product question.
- **A 10-per-hour creation cap is a guess.** It is one tunable constant, set high enough for personal use and low enough to blunt scripted abuse. Real traffic, if any, will show whether it is right.
- **Storybook maintenance and drift.** The component-first rule only pays off if stories stay current and the published Storybook matches `main`; otherwise it misleads the review it exists to support.
- **Shared links are public by design.** The token is the only secret, on a host reachable from the internet. Noindex and no-referrer reduce accidental exposure but do not remove it; anyone who receives a link can forward it, which the Product Owner accepted.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. **SvelteKit 2 with Svelte 5.** Rejected for ecosystem and agent familiarity: it produces smaller bundles and better phone performance, but it has a clearly smaller community and thinner representation in agent training than React, and this project leans on an agent writing the code with one human reviewing. The performance gain does not pay for the extra review burden.
2. **Django 5 with templates.** Rejected as a second language for a small application. It has the strongest translation toolchain (gettext `.po` files a translator can work on offline) and CSRF protection and form validation for free, but it splits the code between Python and JavaScript and offers HTML templates rather than components. Its decisive advantage, a Django admin screen to curate the ingredient catalogue, is not needed: the catalogue is a reviewed JSON file in git.
3. **A static site with client-side storage.** Rejected: a shared challenge has to be readable by someone else, which needs a server and persisted anonymous writes.
4. **SQLite in a container on a VPS.** This was the first choice, paired with Docker Compose. Rejected after the Product Owner chose Vercel: Vercel Functions have no persistent disk, so a file database cannot be deployed there, and keeping it would mean giving up the deployment target instead.
5. **Turso or libSQL, keeping SQLite's model on Vercel.** Rejected: it works with Vercel, but the queries here are trivial CRUD, so SQLite's model buys nothing, and it adds a second vendor beside the one Vercel already bundles. Neon through the Vercel Marketplace is the curated path with better Drizzle support.
6. **Firebase or Supabase as the backend.** Rejected: a whole backend platform for a handful of tables, and both lock the data into a vendor more tightly than a plain Postgres connection does.
7. **Chromatic or another hosted Storybook review service.** Rejected: Storybook as a second static Vercel project gives the same review of components and stories on every pull request without a further account or bill.
8. **Ruby on Rails.** Rejected: weaker internationalisation tooling than Django's gettext and less agent familiarity than Next.js, with no advantage over either on the brief.
9. **A separate API service plus a single-page front end.** Rejected: two deployables, two build pipelines and duplicated routing for an application this small, and the brief asks for a read-only view that server rendering already provides.
<!-- SECTION:ALTERNATIVES:END -->

