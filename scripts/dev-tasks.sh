#!/bin/sh
# Runs the test suite, the dev-image build and the database commands in
# whichever environment calls it (TASK-9), the way scripts/dev-server.sh
# routes the servers.
#
# `npm test`, `npm run build:dev`, `npm run db:migrate`, `npm run
# db:seed`, `npm run db:generate`, `npm run db:migrate:preview`, `npm run
# db:migrate:prod`, `npm run env:pull:preview` and `npm run
# env:pull:prod` all route through this script. The dev Compose service
# marks everything it runs with DEV_CONTAINER (see compose.yaml), so:
#
#   - inside that container the marker is set: `npm test` runs the node
#     Vitest project directly, without nesting another container and
#     without installing a browser. Storybook, route and Playwright
#     tests run in the e2e image (`npm run test:cli`);
#     `npm run build:dev` refuses, because the container has no Docker
#     daemon and the image cannot build itself; `db:migrate` and
#     `db:generate` run drizzle-kit directly, the first refusing early
#     when DIRECT_URL is not set; `db:migrate:preview` and
#     `db:migrate:prod` do the same but take DIRECT_URL from their own
#     env file alone — .env.preview and .env.prod, the hosted reference
#     beside .env.local (TASK-22) — refusing when the file is missing or
#     lacks DIRECT_URL, never falling back to the ambient local value;
#     `env:pull:preview` and `env:pull:prod` run the Vercel CLI inside
#     the vercel service — the only one mounting the compose vercel-cli
#     volume that keeps the one-time login alive across one-off
#     containers — and refuse when the VERCEL_CONTAINER marker is
#     absent, because the plain dev service never sees the token
#     (TASK-23);
#   - anywhere else — the repository root on the host, say — every
#     runnable command starts a one-off dev container and exits with
#     its result, the two env pulls starting the one-off vercel
#     container instead (TASK-23), and `npm run build:dev` builds the
#     image with `docker compose build dev`, because the host's Node is
#     not trusted for application work (decision-2).
#
# Migrations are a deliberate pre-release step (decision-1): Neon's
# preview branch first, then main, never during a Vercel build, never
# concurrently. The hosted branches migrate through `db:migrate:preview`
# and `db:migrate:prod`, each reading DIRECT_URL from its env file: from
# the repository root the command starts a one-off dev container, and
# from an agent session it runs inside the dev container once the Neon
# host is allowed in the sandbox network policy. The two files are
# written by `env:pull:preview` and `env:pull:prod` after the one-time
# `vercel login` and `vercel link`; hand-copying from the Neon branch
# pages remains the fallback.
#
# There is no pretest hook, and `npm test` does not download a browser.
# Chromium for the browser suites is baked into the e2e image.
#
# Run inside the dev container through npm:
#   docker compose run --rm dev npm test
#   docker compose run --rm dev npm run build:dev   (refused: no daemon)

set -eu

case "${1:-}" in
  test|build:dev|db:migrate|db:seed|db:generate|db:migrate:preview|db:migrate:prod|env:pull:preview|env:pull:prod)
    ;;
  *)
    echo "usage: npm test | npm run build:dev | npm run db:migrate | npm run db:seed | npm run db:generate | npm run db:migrate:preview | npm run db:migrate:prod | npm run env:pull:preview | npm run env:pull:prod" >&2
    exit 2
    ;;
esac
name="$1"
shift

if [ "${DEV_CONTAINER:-}" = "1" ]; then
  # Already in the dev container.
  case "$name" in
    test)
      # Node tests only. Browser projects need the e2e image
      # (`npm run test:cli`), which is the container CI uses too.
      # Host `db` is the development database. Refuse it here so a test
      # run cannot wipe the data `npm run dev` is using. The repository
      # root wrapper points this at test-db; CI points it at the job's
      # own Postgres, whose host is localhost.
      db_host=$(printf '%s' "${DATABASE_URL:-}" | sed -n 's#^[a-zA-Z][a-zA-Z0-9+.-]*://[^@]*@\([^:/]*\).*#\1#p')
      if [ "$db_host" = "db" ]; then
        echo "npm test: refusing to use the development database (host db). From the repository root, npm test starts the throwaway test-db and passes its URL in. e2e uses e2e-db. Neither test suite connects to db." >&2
        exit 1
      fi
      exec vitest run --project node "$@"
      ;;
    build:dev)
      echo "npm run build:dev: the dev image cannot build itself — there is no Docker daemon inside the dev container. Run it from outside, on the host." >&2
      exit 1
      ;;
    db:migrate)
      # Refuse before drizzle-kit can fail on an empty connection
      # string: name the variable and where it comes from.
      if [ -z "${DIRECT_URL:-}" ]; then
        echo "npm run db:migrate: DIRECT_URL is not set — copy .env.example to .env.local. The hosted branches migrate through npm run db:migrate:preview and npm run db:migrate:prod, which read .env.preview and .env.prod (see README)." >&2
        exit 1
      fi
      exec drizzle-kit migrate "$@"
      ;;
    db:seed)
      # TASK-20: the TypeScript seed CLI runs through the pinned tsx
      # runner inside the dev container, with the pooled DATABASE_URL the
      # dev service exports from .env.local.
      exec tsx scripts/seed.ts "$@"
      ;;
    db:migrate:preview|db:migrate:prod)
      # The hosted migrations (decision-1, TASK-22): DIRECT_URL comes
      # from the command's own env file alone, so a missing or partial
      # file refuses here instead of quietly migrating the local
      # database the ambient DIRECT_URL — the one the dev service
      # exports from .env.local — points at. The last assignment in
      # the file wins, and one pair of double quotes, vercel env
      # pull's format, is stripped; a bare value, .env.example's
      # format, works as is.
      case "$name" in
        db:migrate:preview) file=.env.preview ;;
        db:migrate:prod) file=.env.prod ;;
      esac
      if [ ! -f "$file" ]; then
        echo "npm run $name: $file is missing — write it with npm run env:pull:${name#db:migrate:}, or copy the four hosted variables into it by hand; see README." >&2
        exit 1
      fi
      direct_url=$(sed -n 's/^DIRECT_URL=//p' "$file" | tr -d '\r' | tail -n 1)
      direct_url=${direct_url#'"'}
      direct_url=${direct_url%'"'}
      if [ -z "$direct_url" ]; then
        echo "npm run $name: $file has no DIRECT_URL — the file is incomplete. This command takes DIRECT_URL from $file alone and refuses rather than fall back to the local value: complete the file and run it again." >&2
        exit 1
      fi
      DIRECT_URL="$direct_url" exec drizzle-kit migrate "$@"
      ;;
    db:generate)
      exec drizzle-kit generate "$@"
      ;;
    env:pull:preview|env:pull:prod)
      # TASK-23: pulls run only in the vercel service, the one service
      # mounting the CLI's auth volume. Inside the plain dev service
      # there is no login state, so refuse naming the vercel service
      # instead of failing on a missing token; the VERCEL_CONTAINER
      # marker distinguishes the two, never a probe of the mounted path.
      if [ "${VERCEL_CONTAINER:-}" != "1" ]; then
        echo "npm run $name: this dev container carries no Vercel login state — env pulls run in the vercel service. Run it from the repository root (the wrapper starts the one-off vercel container), or docker compose run --rm vercel npm run $name." >&2
        exit 1
      fi
      # Write the hosted env files from the linked project's variables
      # (TASK-22): the Neon integration's DATABASE_URL and DIRECT_URL,
      # TASK-18's hand-set SITE_URL and RATE_LIMIT_SALT. --environment
      # selects the Vercel environment — production, not prod — and
      # --yes overwrites without a prompt while keeping whatever the
      # file already holds for keys Vercel cannot return: Secret
      # values are write-only, so a pull leaves them as they are or
      # writes a placeholder; README says how to check. Requires the
      # one-time `vercel login`, kept on the compose vercel-cli volume
      # of the vercel service, and the one-time `vercel link`, whose
      # .vercel/repo.json is committed.
      case "$name" in
        env:pull:preview)
          exec vercel env pull .env.preview --environment=preview --yes "$@"
          ;;
        env:pull:prod)
          exec vercel env pull .env.prod --environment=production --yes "$@"
          ;;
      esac
      ;;
  esac
fi

# Anywhere else: run the command in a one-off dev container. `compose
# run` forwards stdio and exits with the container's result; extra
# caller arguments reach the container through npm's `--`.
case "$name" in
  test)
    # A throwaway database, removed when this command exits. Not `db`
    # and not `e2e-db`. `exec` is intentionally not used: the EXIT trap
    # has to run after the suite.
    cleanup_test_db() {
      docker compose --profile test rm -sf test-db >/dev/null 2>&1 || true
    }
    trap cleanup_test_db EXIT
    docker compose --profile test up -d --wait test-db
    docker compose run --rm \
      -e DATABASE_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge \
      -e DIRECT_URL=postgres://postgres:postgres@test-db:5432/cooking_challenge \
      dev npm test -- "$@"
    ;;
  build:dev)
    exec docker compose build dev
    ;;
  db:migrate|db:seed|db:generate|db:migrate:preview|db:migrate:prod)
    exec docker compose run --rm dev npm run "$name" -- "$@"
    ;;
  env:pull:preview|env:pull:prod)
    # The only routed command that needs the CLI's auth state (TASK-23):
    # it starts the one-off vercel container, where the login volume
    # lives, instead of a dev one.
    exec docker compose run --rm vercel npm run "$name" -- "$@"
    ;;
esac
