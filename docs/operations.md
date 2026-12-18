# Development and deployment

## Local setup

`docker compose up --build` starts only `db` and `dev`. Use `docker compose up --build storybook` for the standalone component library. Ports 3000, 6006 and 5432 are published on loopback. The `vercel` profile service is for explicit commands only. See [tests](testing.md) for the separate disposable environment.

The image pins Node by version and digest. Keep `.nvmrc` and `Dockerfile` in sync. `package.json` `engines.node` names the Vercel major (`26.x`): Vercel only offers major Node lines and rolls patches automatically. Installations use `npm ci`. `.npmrc` requires a matching engine and a three-day release age for newly resolved packages. Locked installs do not recheck ages. Review lockfile diffs, including automated updates. Dependabot groups npm, Actions, Docker and Compose monthly.

For repository-wide formatting or dependency changes, run from the root after building `dev`. The anonymous dependency mount keeps Linux packages off the host. Use this full-tree mount only with trusted local commands; it includes ignored files.

```sh
docker compose run --rm --no-deps -v "$PWD:/workspace" -v /workspace/node_modules dev npm run format
```

Replace `npm run format` with `npm install <package>` when updating packages, then rebuild. Neither the running dev server nor `./check` needs host `node_modules`.

## PostgreSQL

The app uses `DATABASE_URL` for queries and seeding. Drizzle migrations use `DIRECT_URL`. Compose fixes both to the local `db` service. `.env.example` supplies development defaults for `SITE_URL` and `RATE_LIMIT_SALT`; `.env.local` can override these. Never paste hosted credentials there.

PostgreSQL 17 keeps development data on `cooking-challenge-data`. For an existing installation, put `DB_VOLUME=<existing volume name>` and `DB_EXTERNAL=true` on separate lines of an ignored root `.env` to reuse its data. `CLI_VOLUME` and `CLI_EXTERNAL` work the same way for the optional CLI login. A repository backup does not include Docker volumes. Never mount one data directory in two running PostgreSQL servers.

```sh
docker compose exec db psql -U postgres -d cooking_challenge
docker compose run --rm dev npm run db:migrate
docker compose run --rm dev npm run db:seed
docker compose run --rm --no-deps dev npm run db:generate
```

Local startup migrates and seeds automatically. Repeat seeding updates existing catalogue records by slug. Review generated SQL against `src/db/schema.ts`; hand-authored triggers, private functions and grants require separate review. Do not edit applied migrations. Test against a new database and the previous schema before release.

## Hosting

Two Vercel projects build the same Git repository. `cooking-challenge` runs `npm run build`. `cooking-challenge-storybook` runs `npm run build-storybook` and publishes `storybook-static` without app secrets. Pull requests produce previews. **Pushing `main` can deploy both projects immediately, independently of GitHub Actions.** Keep access protected and review [open launch conditions](../TODO.md) before pushing.

Neon separates `preview` and `main`. Each app environment needs pooled `DATABASE_URL`, unpooled `DIRECT_URL`, canonical HTTPS `SITE_URL` and a private `RATE_LIMIT_SALT`. Preview share links instead use the deployment's `VERCEL_URL`. Verify the actual branch, origin, forwarding headers and protection before testing.

The optional container runs only the pinned native Linux Vercel CLI. `.vercel/repo.json` links the app. Only the CLI service mounts its account login. If needed, authenticate via `docker compose run --rm --build vercel login`. For authorized environment pulls, mount only a pre-created, private destination file. Example for Preview:

```sh
touch .env.preview && chmod 600 .env.preview
docker compose run --rm -v "$PWD/.env.preview:/workspace/.env.preview" vercel env pull .env.preview --environment=preview
```

For Production use `.env.prod` and `--environment=production`. Check sensitive values privately: the provider may omit them. Manual configuration is also possible. Never commit environment files or share their contents.

## Release procedure

1. Run `./check`. Confirm access protection, backups and rollback revision. Changes must be compatible with the currently running version until cutover.
2. If the schema changed, manually migrate Preview before testing it. Only after verification and authorization, migrate Production. Never run both concurrently or in a build. Each command reads only the explicitly mounted environment file:

   ```sh
   docker compose run --rm --no-deps -v "$PWD/.env.preview:/workspace/.env.preview:ro" dev npm run db:migrate:preview
   docker compose run --rm --no-deps -v "$PWD/.env.prod:/workspace/.env.prod:ro" dev npm run db:migrate:prod
   ```

3. GitHub Actions checks same-repository pull requests from owners, members or collaborators, plus same-repository Dependabot updates. After successful checks, trusted human changes seed Preview using `PREVIEW_DATABASE_URL`; `main` pushes seed Production with `PROD_DATABASE_URL`. Both repository secrets are the respective pooled app URLs. Forks do not run these jobs. Dependabot never receives a preview seed. Do not put migration or private maintenance credentials in this workflow.
4. Confirm the correct revision, catalogue and access policy on both deployed projects. If a deployment fails, keep access restricted, restore the last known compatible app version and reconcile database changes separately. Redeploying does not undo a migration or a seed. A database restore must follow the [removal reconciliation procedure](privacy-requests.md#recovery-and-requester-communication).

The [private cleanup workflow](privacy-operations.md#github-actions-cleanup) is separate, opt-in and not enabled by deploying the app.
