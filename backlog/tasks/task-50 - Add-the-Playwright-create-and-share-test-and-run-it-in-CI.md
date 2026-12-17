---
id: TASK-50
title: Add the Playwright create-and-share test and run it in CI
status: Done
assignee: []
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-17T17:07:54Z'
labels:
  - testing
dependencies:
  - TASK-25
  - TASK-42
  - TASK-26
  - TASK-43
documentation:
  - doc-3
  - doc-4
  - TASK-42
  - TASK-43
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
doc-4 asks the create-and-share flow to run at a phone and a laptop viewport, and no ticket provides the suite. Unit tests and Storybook stories cannot prove that a real browser can create a challenge, follow the link and read it back.

This ticket adds Playwright, one end-to-end spec that creates a challenge and opens the shared link, and the CI job that runs it against a production build with a Postgres service container.

Out of scope: tests for screens outside the create-and-share flow, visual regression, and changing the workflow checks beyond adding this job.

Order: after the creator flow, the share view, TASK-43 and the CI workflow, which it extends.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The spec creates a challenge, copies the returned link, opens it in a new context and sees the same courses and ingredients read-only
- [x] #2 It runs at 390x844 and 1280x800, the phone and laptop viewports in doc-4
- [x] #3 It runs against a production build in the Postgres-backed CI workflow, not the dev server
- [x] #4 CI runs it on pull requests and main, and a deliberately broken flow fails the job
- [x] #5 The spec switches the interface language and sees the translated copy, proving the locale switcher in the real app
- [x] #6 Cover the clean English-default link, localized switching with the same token, refresh, ignored legacy language cookies, no application cookie or preference writes, and opening and dismissing the safety tooltip on creator, just-created and recipient views. Check the creator also retains the privacy reminder and the footer leads to the full safety section.
- [x] #7 Storybook browser tests, route browser tests and this Playwright spec run in the e2e Compose service. Local and CI both use scripts/test-browser.sh. The GitHub runner does not install Playwright.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:20Z

---

Verdict: pass

1. [suggestion] AC #3 adds its own Postgres service container to CI, which DRAFT-11 AC #4 already provides. Say that it reuses that workflow and container, so the e2e job is not built twice.

---

author: @developer
created: 2026-12-13T10:05:19Z

---

1. [suggestion] Fixed: AC #3 now reuses the Postgres-backed CI workflow from DRAFT-11 instead of adding a second service container.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5a — E2E requires CI, creator and the promoted share view; relink after share promotion.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5e — Later work, not a prerequisite for starting the creator. The draft remains open.

---

author: @developer
created: 2026-12-17T07:42:55Z

---

TASK-34 revision (PO 17 Dec 2026): URL-only language change DRAFT-31 and decision-1 amendment affect this end-to-end flow. The Playwright spec must cover language switching preserving the page/token, refresh, legacy NEXT_LOCALE ignored, zero application cookies/storage, and unlocalized /c/<token> defaulting to English (DRAFT-10). Update the spec when implementing DRAFT-31/DRAFT-10; not implemented in TASK-34.

---

created: 2026-12-17T16:49:11Z

---

PO 17 Dec 2026: run the Playwright spec and the Storybook browser tests in one isolated e2e container, with Chromium baked into the image and a throwaway Postgres 17. CI uses that same container. The dev database stays untouched.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Playwright, the Storybook browser tests and the route browser tests run in the e2e Compose image, which bakes in Chromium and uses a throwaway Postgres 17. Local and CI both use npm run test:browser. The GitHub runner does not install Playwright. The spec runs against a production build at 390×844 and 1280×800: it creates a challenge, copies the link, opens it in a new context, switches language on the same token, reloads, ignores a legacy NEXT_LOCALE cookie, writes no application cookie or storage, and opens and dismisses the safety tooltips. The creator keeps the privacy reminder, and the footer opens the safety section. A deliberately broken heading failed the job with exit code 1 and was restored. npm run test:browser passed (243 browser tests, 3 Playwright tests). Lint, typecheck, 107 node tests and 79 script tests passed.
<!-- SECTION:FINAL_SUMMARY:END -->
