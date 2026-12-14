#!/bin/sh
# Runs the test suite and the dev-image build in whichever environment
# calls it (TASK-9), the way scripts/dev-server.sh routes the servers.
#
# `npm test` and `npm run build:dev` both route through this script. The
# dev Compose service marks everything it runs with DEV_CONTAINER (see
# compose.yaml), so:
#
#   - inside that container the marker is set: `npm test` installs the
#     Playwright browser once — into the named volume, the TASK-5 fix —
#     and then runs Vitest directly, without nesting another container;
#     `npm run build:dev` refuses, because the container has no Docker
#     daemon and the image cannot build itself;
#   - anywhere else — the repository root on the host, say — `npm test`
#     runs the suite in a one-off dev container and exits with its
#     result, and `npm run build:dev` builds the image with
#     `docker compose build dev`, because the host's Node is not trusted
#     for application work (decision-2).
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
  test|build:dev)
    ;;
  *)
    echo "usage: npm test | npm run build:dev" >&2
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
  esac
fi

# Anywhere else: run the command in a one-off dev container. `compose
# run` forwards stdio and exits with the container's result; extra
# caller arguments reach Vitest through npm's `--`.
case "$name" in
  test)
    exec docker compose run --rm dev npm test -- "$@"
    ;;
  build:dev)
    exec docker compose build dev
    ;;
esac
