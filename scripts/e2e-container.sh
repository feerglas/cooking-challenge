#!/bin/sh
# Runs inside the e2e container (scripts/test-browser.sh). Chromium is
# already in the image. This script installs the workspace dependencies
# into the container's own node_modules volume, runs the browser
# suites, then the production-build Playwright spec against the
# throwaway database the wrapper started.
set -eu

sans=$(fc-match -f '%{family}' sans-serif)
system=$(fc-match -f '%{family}' system-ui)
serif=$(fc-match -f '%{family}' serif)
mono=$(fc-match -f '%{family}' monospace)
printf 'sans-serif=%s\nsystem-ui=%s\nserif=%s\nmonospace=%s\n' \
  "$sans" "$system" "$serif" "$mono"
test "$sans" = "Liberation Sans"
test "$system" = "Liberation Sans"
test "$serif" = "Liberation Serif"
test "$mono" = "Liberation Mono"

npm ci
export PATH="/workspace/node_modules/.bin:${PATH}"

vitest run \
  --project storybook \
  --project storybook-de \
  --project storybook-fr \
  --project storybook-it \
  --project route

drizzle-kit migrate
tsx scripts/seed.ts
npm run build
playwright test -c e2e/playwright.config.ts
