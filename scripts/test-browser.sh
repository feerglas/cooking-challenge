#!/bin/sh
# Storybook browser tests, route browser tests and the Playwright
# create-and-share spec. The same command is the local entry and the
# CI job: it builds the dev image, the e2e image that extends it, and
# runs one throwaway container against a throwaway Postgres 17.
# The developer's db service is not started or removed.
set -eu

cd "$(dirname "$0")/.."

cleanup() {
  docker compose --profile e2e rm -sf e2e-db >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker compose build dev
docker compose --profile e2e build e2e
docker compose --profile e2e rm -sf e2e-db >/dev/null 2>&1 || true
docker compose --profile e2e up -d --wait e2e-db
docker compose --profile e2e run --rm e2e
