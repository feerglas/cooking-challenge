---
id: DRAFT-30
title: Verify hosting-provider cookies on the deployed domain before public launch
status: Draft
assignee:
  - '@developer'
created_date: '2026-12-16T17:57:33Z'
updated_date: '2026-12-17T07:59:10Z'
labels:
  - outline
  - security
dependencies: []
documentation:
  - decision-5
  - decision-6
  - decision-1
  - doc-7
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
--------------------------------------------------
Before and after the URL-only language implementation (DRAFT-31, decision-1 amendment 17 December 2026), verify on the actual deployed application that it sets zero application cookies and manages no persistent visitor preferences, and inspect any hosting-provider storage or requests.

Baseline recorded 17 December 2026 (TASK-34 comment #20): production at https://cooking-challenge.vercel.app still sets `NEXT_LOCALE=<locale>` on `/`, `/en`, `/de`, `/fr` and `/it`; a fresh browser at `/` gets redirected to `/en` with that cookie; switching to Deutsch changes the URL to `/de` and overwrites the cookie; localStorage/sessionStorage are empty; only cooking-challenge.vercel.app was contacted on the create screen. A legacy `NEXT_LOCALE=de` cookie makes `/` redirect to `/de` currently. This baseline is the pre-fix state and is NOT the expected result after DRAFT-31.

Required verification after DRAFT-31 ships (use Preview/test data; do not read or expose existing user-submitted content; create challenges only in a preview/test environment or with explicit PO approval):
- Initial visits in fresh browser contexts to `/`, `/en`, `/de`, `/fr`, `/it`: `/` must redirect to `/en` regardless of browser language or legacy `NEXT_LOCALE`; localized URLs preserve their language; HTTP responses must have no application `Set-Cookie`; legacy `NEXT_LOCALE` must not influence routing and no replacement cookie/storage is written.
- Client-side language switching on every screen, internal navigation, page refreshes, bookmarks/localized links, and (once implemented by DRAFT-10) unlocalized shared links `/c/<token>` defaulting to English while preserving the token; localized shared links preserve language; switching preserves the current page/token/context. No remember-language checkbox or preference UI exists.
- Inspect cookies via HTTP headers and `document.cookie`, and browser storage (`localStorage`, `sessionStorage`, `IndexedDB`) before/after switching, navigation, refresh, challenge creation and shared-link view. Expected result: zero application-set cookies and no application-managed persistent visitor preferences.
- Record every network host contacted (including third-party requests) and inspect provider-injected functionality: Vercel platform/Preview toolbar, Preview Comments, Vercel Web Analytics/Speed Insights if enabled, and any hosting-provider cookies. Distinguish application, framework and hosting-provider cookies/storage with name, provider, purpose, attributes and classification; any unexpected storage or tracking must be investigated and classified. A PO risk acceptance cannot replace a legally required consent mechanism.
- Inspect production configuration (Vercel project/function region, analytics/toolbar settings, hosting provider cookies) and assess current publicly accessible status and any existing submissions for remediation without inspecting or exposing their contents.
Record a dated outcome and evidence in TASK-34/doc-7 F3 or the launch record. This is a verification draft and changes no application code.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 HTTP responses and browser evidence in fresh contexts for /, /en, /de, /fr and /it, with legacy NEXT_LOCALE cookies, language switching, navigation, refreshes, bookmarks/localized links and unlocalized /c/<token> links are recorded and show zero application Set-Cookie, legacy cookies ignored, and no replacement cookie/storage
- [ ] #2 Browser storage (cookies, localStorage, sessionStorage, IndexedDB) and all network hosts are recorded before/after switching, navigation, refresh, challenge creation and shared-link view (preview/test data), with zero application-managed persistent preferences and any unexpected storage or third-party tracking recorded and classified
- [ ] #3 Provider-injected functionality and cookies (Vercel platform/Preview toolbar/analytics) and production configuration are inspected; application, framework and hosting-provider storage are distinguished and any non-essential storage is classified and resolved or explicitly recorded for PO decision without replacing legally required consent
- [ ] #4 Current public deployment status and existing submissions are assessed for remediation without reading or exposing user content; the dated outcome is recorded in the F3/launch record
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-16T17:57:37Z

---

doc-7 20261215-01/F3 — Tracked pre-launch check from TASK-34 comment #10, decision-5/decision-6 Consequences and tech-lead review build/tech-lead/2: verify hosting-provider cookies on the deployed domain before public launch. Owner @developer; not a precondition for TASK-34 In Review; F3 remains open.

---

author: @developer
created: 2026-12-17T07:49:09Z

---

Revised per PO return 17 Dec 2026 (TASK-34 comment #18/#20): expanded verification covers initial visits, language switching, navigation/refresh, legacy NEXT_LOCALE, browser storage, challenge creation/shared-link view (preview/test data), third-party network requests, provider-injected functionality/cookies and production configuration; expected zero application cookies/storage after DRAFT-31. Baseline currently still sets NEXT_LOCALE (comment #20).

---
<!-- COMMENTS:END -->
