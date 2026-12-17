---
id: DRAFT-31
title: Keep the interface language in the URL only and remove language storage
status: Draft
assignee: []
created_date: '2026-12-17T07:40:54Z'
updated_date: '2026-12-17T08:19:26Z'
labels:
  - frontend
  - outline
dependencies: []
documentation:
  - decision-1
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-10
  - DRAFT-15
  - DRAFT-20
  - DRAFT-30
  - decision-5
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Product Owner decision of 17 December 2026 (TASK-34, decision-1 amendment): the URL is the sole source of the interface language. Remove all language-preference storage rather than manage it: no NEXT_LOCALE cookie, no replacement cookie, localStorage, sessionStorage, IndexedDB, server-side visitor preference or other persistence, and no remember-language checkbox or preference UI. This supersedes decision-1's cookie remembering the chosen locale; the Product Owner authorized the decision-1 amendment and this separate implementation draft.

Required behaviour:
- `/` redirects to `/en`; `/en`, `/de`, `/fr`, `/it` display their language. A visit without an explicit language always defaults to English, including during an existing browser session. No automatic language detection through browser settings, Accept-Language, geolocation or other mechanisms.
- The LocaleSwitcher remains on every screen; switching changes the URL while preserving the current page and applicable context (including challenge pages/tokens and query where applicable). Refreshing a localized URL preserves its language; internal navigation preserves the active language through localized URLs; bookmarks and explicitly localized shared links retain their language.
- An unlocalized shared link `/c/<token>` defaults to English while preserving the challenge identifier (redirect to `/en/c/<token>` or equivalent), and localized `/de/c/<token>` links retain their language. DRAFT-10 must implement/verify this route behaviour; no locale cookie or storage is used.
- Existing legacy `NEXT_LOCALE` cookies from earlier deployments must no longer influence routing; the app does not need to delete the cookie but must ignore it and set no replacement.
- Installed next-intl is 4.17.2. Official docs and installed middleware code confirm `localeDetection: false` disables locale resolution from cookie and Accept-Language, and `localeCookie: false` disables middleware Set-Cookie and navigation/Link/router cookie syncing; `localePrefix` remains 'always' so `/` still redirects to defaultLocale `/en`. Configure `src/i18n/routing.ts` accordingly, revise `src/proxy.ts` comments/logic and tests, and keep LocaleSwitcher's next-intl router usage (router.push(pathname, {locale: target})) without cookie writes. Do not leave a manual Accept-Language workaround that implies detection still exists; tests must prove the header cannot change locale.

Affected existing tests/tickets/specs to update in this implementation: src/i18n/routing.ts, src/proxy.ts, src/proxy.test.ts (replace cookie-honouring/set-cookie assertions with no-cookie/legacy-ignored assertions plus all-locale HTTP/browser coverage), create-screen browser tests and DRAFT-15 Playwright flow (switching, refresh, navigation, share link), DRAFT-10 share-link locale/route and DRAFT-20 prefill path; doc-5 lines 26/32 (remembered choice wording), README line 75, DRAFT-30 deployment verification; keep TASK-4 as historical record (do not rewrite its summary). The implementation must prove via automated tests, actual HTTP responses in all four locales and browser behaviour (client-side switching, refresh, legacy cookie, storage empty) that zero application cookies and no application-managed persistent preferences exist. No analytics or third-party assets are introduced.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The URL is the sole source of the interface language: / redirects to /en; /en, /de, /fr and /it display their language; Accept-Language and other automatic detection never choose the language
- [ ] #2 No application cookie or persistence exists: middleware responses set no NEXT_LOCALE or other app cookie, legacy NEXT_LOCALE cookies are ignored on every route, and no localStorage, sessionStorage, IndexedDB or server-side visitor preference stores language; no remember-language UI exists
- [ ] #3 src/i18n/routing.ts sets localeDetection:false and localeCookie:false (next-intl 4.17.2), and src/proxy.ts/comments/tests are updated consistently without a misleading Accept-Language workaround
- [ ] #4 LocaleSwitcher keeps the current page/context and updates the URL with no cookie sync; refreshes, internal navigation, bookmarks and localized links preserve language; unlocalized /c/<token> defaults to English preserving token and localized /de/c/<token> retains language
- [ ] #5 Automated unit, HTTP and browser tests prove all four locales, legacy-cookie ignoring, no Set-Cookie, switcher/refresh/navigation/shared-link behaviour and empty browser storage; full test suite, lint, format, type checks and build pass
- [ ] #6 doc-5, README line 75, DRAFT-10/DRAFT-15/DRAFT-20 references and DRAFT-30 verification are reconciled and the deployment verification records zero application cookies/storage after release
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
created: 2026-12-17T07:49:09Z

---

doc-7 20261215-01/F3 — Tracked launch-blocker implementation draft from TASK-34 revision (PO 17 Dec 2026): URL-only language, remove all language storage, update tests/specs, deploy and verify with DRAFT-30. Not implemented in TASK-34; F3 remains open.

---

author: @developer
created: 2026-12-17T08:19:26Z

---

TASK-34 revision handoff: labelled outline until its full specification, UX functional-design review of the URL-only language behaviour and draft-stage review trail are completed; not presented as ready to promote yet. PO decision-1 amendment and DRAFT-30 verification still define the intended behaviour.

---
<!-- COMMENTS:END -->
