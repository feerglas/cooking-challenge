#!/bin/sh
# Only a fresh, disposable cluster. The operator fixture removes one
# fictional challenge before the browser checks its real HTTP response.
set -eu
id=$(docker compose run --rm -d --no-deps --name privacy-test-db \
  -e PGDATA=/tmp/privacy-fixture db)
trap 'docker stop "$id" >/dev/null' EXIT
url=postgres://postgres:postgres@privacy-test-db:5432/cooking_challenge
docker compose run --rm --no-deps -T \
  -e DATABASE_URL="$url" -e DIRECT_URL="$url" \
  -e SITE_URL=http://127.0.0.1:3190 \
  -e RATE_LIMIT_SALT=fictional-sharing-fixture \
  dev sh -ec '
    node --import tsx src/db/maintenance.fixture.ts
    npm run db:seed
    node --import tsx scripts/check-sharing.mjs
    npm test
  '
