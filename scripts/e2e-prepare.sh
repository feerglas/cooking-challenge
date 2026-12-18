#!/bin/sh
# Shared setup for the headless browser suite and Playwright UI.
# Chromium is already in the image at /ms-playwright. The e2e service
# sets PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD so this install does not fetch
# another copy.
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

drizzle-kit migrate
tsx scripts/seed.ts
npm run build
