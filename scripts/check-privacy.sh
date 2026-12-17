#!/bin/sh
# A new cluster is required: these checks create three temporary logins.
set -eu
id=$(docker compose run --rm -d --no-deps --name privacy-test-db \
  -e PGDATA=/tmp/privacy-fixture db)
trap 'docker stop "$id" >/dev/null' EXIT
docker compose run --rm --no-deps -T \
  -e DATABASE_URL=postgres://postgres:postgres@privacy-test-db:5432/cooking_challenge \
  -e DIRECT_URL=postgres://postgres:postgres@privacy-test-db:5432/cooking_challenge \
  dev node --import tsx src/db/maintenance.fixture.ts
