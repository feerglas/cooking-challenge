#!/bin/sh
# Playwright UI inside the same e2e image as the headless suite.
# Bound to every interface so the published host port can reach it;
# the wrapper publishes that port on 127.0.0.1 only.
set -eu

. scripts/e2e-prepare.sh

# Pin the live-preview server to 9324 before Playwright binds it.
export NODE_OPTIONS="--import /workspace/scripts/e2e-ui-ports.mjs${NODE_OPTIONS:+ $NODE_OPTIONS}"

exec playwright test -c e2e/playwright.config.ts \
  --ui --ui-host=0.0.0.0 --ui-port=9323
