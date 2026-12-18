#!/bin/sh
# Storybook browser tests, route browser tests and the Playwright
# create-and-share spec. The same command is the local entry and the
# CI job: it builds the dev image, the e2e image that extends it, and
# runs one throwaway container against a throwaway Postgres 17.
# The developer's db service is not started or removed.
#
# `npm run test:cli` runs the suite headless. `npm run test:watch`
# starts Playwright UI at http://127.0.0.1:9323 in that same container.
#
# Provenance is off because BuildKit writes a new attestation into the
# image manifest on every build, even when every layer is cached. The
# e2e image is FROM that manifest, so a new attestation made the
# Chromium install layer run again.
set -eu

cd "$(dirname "$0")/.."

mode=${1:-cli}
case "$mode" in
  cli|watch) ;;
  *)
    echo "usage: sh scripts/test-browser.sh [cli|watch]" >&2
    exit 2
    ;;
esac

cleanup() {
  docker compose --profile e2e rm -sf e2e-db >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker compose build --provenance=false dev
docker compose --profile e2e build --provenance=false e2e
docker compose --profile e2e rm -sf e2e-db >/dev/null 2>&1 || true
docker compose --profile e2e up -d --wait e2e-db

if [ "$mode" = watch ]; then
  printf 'Playwright UI: http://127.0.0.1:9323\n'
  printf 'Open that address. The 0.0.0.0 URL Playwright prints is only the bind address inside the container.\n'
  docker compose --profile e2e run --rm \
    --publish 127.0.0.1:9323:9323 \
    --publish 127.0.0.1:9324:9324 \
    e2e sh scripts/e2e-watch.sh
else
  docker compose --profile e2e run --rm e2e
fi
