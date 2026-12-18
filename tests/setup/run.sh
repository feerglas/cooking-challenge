#!/bin/sh
set -eu
export PATH="$PWD/node_modules/.bin:$PATH"
suite=$1
shift

database() {
  export DATABASE_URL="postgres://postgres:postgres@$1:5432/cooking_challenge"
  export DIRECT_URL="$DATABASE_URL"
}

run() {
  group=$1
  shift
  case "$group" in
    static)
      npm run format:check
      npm run lint
      npm run typecheck
      ;;
    unit|infra) vitest run --project "$group" "$@" ;;
    integration)
      database test-db
      vitest run --project integration --no-file-parallelism "$@"
      ;;
    browser)
      vitest run --project 'stories-*' --project routes "$@"
      ;;
    e2e|watch)
      database e2e-db
      drizzle-kit migrate
      npm run db:seed
      npm run build
      if [ "$group" = watch ]; then
        set -- --ui --ui-host=0.0.0.0 --ui-port=9323 "$@"
        export NODE_OPTIONS="--import=$PWD/tests/setup/ui-port.mjs"
      fi
      playwright test -c tests/e2e/playwright.config.ts "$@"
      ;;
    *) exit 2 ;;
  esac
}

if [ "$suite" = all ]; then
  for group in static infra unit integration browser e2e; do
    (run "$group")
  done
  npm run build-storybook
else
  run "$suite" "$@"
fi
