#!/bin/sh
# Runs the test suite, the dev-image build and the database commands in
# whichever environment calls it (TASK-9), the way scripts/dev-server.sh
# routes the servers.
#
# `npm test`, `npm run build:dev`, `npm run db:migrate` and `npm run
# db:generate` all route through this script. The dev Compose service
# marks everything it runs with DEV_CONTAINER (see compose.yaml), so:
#
#   - inside that container the marker is set: `npm test` installs the
#     Playwright browser once — into the named volume, the TASK-5 fix —
#     and then runs Vitest directly, without nesting another container;
#     `npm run build:dev` refuses, because the container has no Docker
#     daemon and the image cannot build itself; `db:migrate` and
#     `db:generate` run drizzle-kit directly, the first refusing early
#     when DIRECT_URL is not set;
#   - anywhere else — the repository root on the host, say — the three
#     runnable commands start a one-off dev container and exit with its
#     result, and `npm run build:dev` builds the image with
#     `docker compose build dev`, because the host's Node is not trusted
#     for application work (decision-2).
#
# `db:migrate` is the deliberate pre-release step (decision-1): apply the
# committed migrations in drizzle/ against DIRECT_URL — Neon's preview
# branch first, main second, never during a Vercel build, never
# concurrently. The sandbox's network is closed, so a hosted migration
# runs from the Product Owner's machine.
#
# There is no pretest hook: the browser install happens only on the
# in-container path below, so no environment outside the container ever
# downloads a browser.
#
# Run inside the dev container through npm:
#   docker compose run --rm dev npm test
#   docker compose run --rm dev npm run build:dev   (refused: no daemon)

set -eu

case "${1:-}" in
  test|build:dev|db:migrate|db:generate)
    ;;
  *)
    echo "usage: npm test | npm run build:dev | npm run db:migrate | npm run db:generate" >&2
    exit 2
    ;;
esac
name="$1"
shift

if [ "${DEV_CONTAINER:-}" = "1" ]; then
  # Already in the dev container.
  case "$name" in
    test)
      # Populate the browser cache before the suite needs it; with the
      # cache warm this is a fast no-op. `set -e` keeps a failed install
      # from running the suite, exactly as the pretest hook did.
      playwright install chromium
      exec vitest run "$@"
      ;;
    build:dev)
      echo "npm run build:dev: the dev image cannot build itself — there is no Docker daemon inside the dev container. Run it from outside, on the host." >&2
      exit 1
      ;;
    db:migrate)
      # Refuse before drizzle-kit can fail on an empty connection
      # string: name the variable and the two places it comes from.
      if [ -z "${DIRECT_URL:-}" ]; then
        echo "npm run db:migrate: DIRECT_URL is not set — copy .env.example to .env.local, or point DIRECT_URL at the branch being migrated." >&2
        exit 1
      fi
      exec drizzle-kit migrate "$@"
      ;;
    db:generate)
      exec drizzle-kit generate "$@"
      ;;
  esac
fi

# Anywhere else: run the command in a one-off dev container. `compose
# run` forwards stdio and exits with the container's result; extra
# caller arguments reach the container through npm's `--`.
case "$name" in
  test)
    exec docker compose run --rm dev npm test -- "$@"
    ;;
  build:dev)
    exec docker compose build dev
    ;;
  db:migrate|db:generate)
    exec docker compose run --rm dev npm run "$name" -- "$@"
    ;;
esac
