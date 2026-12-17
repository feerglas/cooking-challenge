#!/bin/sh
# Runs inside the e2e container (scripts/test-browser.sh). Chromium is
# already in the image. This script installs the workspace dependencies
# into the container's own node_modules volume, runs the browser
# suites, then the production-build Playwright spec against the
# throwaway database the wrapper started.
set -eu

. scripts/e2e-prepare.sh

vitest run \
  --project storybook \
  --project storybook-de \
  --project storybook-fr \
  --project storybook-it \
  --project route

playwright test -c e2e/playwright.config.ts
