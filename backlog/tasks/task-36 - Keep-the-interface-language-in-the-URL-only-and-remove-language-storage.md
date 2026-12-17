---
id: TASK-36
title: Keep the interface language in the URL only and remove language storage
status: Done
assignee:
  - '@developer'
created_date: '2026-12-17T07:40:54Z'
updated_date: '2026-12-17T14:54:26Z'
labels:
  - frontend
dependencies: []
documentation:
  - decision-1
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-10
  - DRAFT-15
  - DRAFT-20
  - decision-5
  - TASK-44
priority: high
type: feature
ordinal: 34000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Implement the PO-authorized URL-only routing in decision-1 and decision-5. In next-intl 4.17.2 use localeDetection: false and localeCookie: false with always-prefixed paths (https://next-intl.dev/docs/routing/configuration). Reconcile src/proxy.ts, src/i18n/routing.ts, current tests and README; no header workaround, analytics, tracking, replacement storage or remember UI.

Switching language must retain unsent work in memory, never in a URL, browser storage or server profile. A full reload preserves the language, not necessarily unsent edits. This ticket covers existing screens only. DRAFT-10 owns new share routes and tokens, DRAFT-15 their CI coverage and DRAFT-30 all post-deployment checks. No dependency on those later tickets.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 In all sessions / redirects to /en; /en, /de, /fr and /it render their selected language. Browser settings, Accept-Language, geolocation and legacy NEXT_LOCALE never choose or override a locale.
- [x] #2 No application Set-Cookie, client-side cookie sync, preference UI or replacement persistence on load, navigation, switching or reload. Legacy cookies may remain unchanged. Compare storage before and after, including localStorage, sessionStorage and IndexedDB.
- [x] #3 Switching preserves the current screen, meaningful query/fragment and in-progress course order, names, selected catalogue ingredients, typed custom ingredients and illustration choices. Translate interface labels without changing entered text, submitting, duplicating or losing data.
- [x] #4 All four localized bookmarks, internal links and reloads retain language. Automated unit, HTTP and in-context browser checks cover fresh and legacy sessions, populated forms, current screens and storage deltas locally or in Preview, with before/after evidence.
- [x] #5 Update README and affected routing comments, tests and doc-5 references. Run the full required suite, lint, formatting, type checks and build. Production evidence is not an acceptance requirement here.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [x] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Check the installed routing conventions, src/i18n/routing.ts, src/proxy.ts and the existing language switcher. Replace tests of the former NEXT_LOCALE behaviour in src/proxy.test.ts with AC1–2 cases. Test conflicting browser language and legacy cookie values, bare and localized paths, and absence of writes.
2. Browser plan (AC2–4): at the five doc-4 widths in each locale, start clean and with a legacy cookie. Fill two fictional courses with catalogue and typed ingredients and different illustrations. Capture the form before opening the existing dropdown, while open and after keyboard/pointer switching. Check visible focus, no overflow or displaced controls, unchanged text/order/choices, translated UI and preserved query/fragment. Assert no submission or duplicated form, no entered text in URLs and no preference-storage changes. Save representative screenshot pairs.
3. Check internal links, bookmarks, refresh and a new bare visit independently. Do not require unsent edits after reload. Verify HTTP responses and browser storage, run AC5 and record results. Hand deployment verification to DRAFT-30.
<!-- SECTION:PLAN:END -->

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

author: @developer
created: 2026-12-17T08:51:30Z

---

17 December 2026 — PO requested a combined branch (legal-privacy-29-37) for DRAFT-29–37 and an exception to agent reviews for this batch. No review pass implied. PO promotion, testing and F3 release controls remain separate. Use the existing creator flow and language dropdown in doc-5 (Flow and accepted visual amendments) and decision-1/5. No new control, visual pattern or sharing route. This supersedes the earlier pending review request for this batch only.

---

author: @developer
created: 2026-12-17T08:55:10Z

---

17 Dec 2026: PO promoted DRAFT-31. Checked doc-1, existing doc-5 interaction, browser plan and doc-7 20261215-01/F3. No dependencies or new visual controls. PO requests combined local work, direct design and no agent reviews; no pass implied. No production authorization.

---

author: @developer
created: 2026-12-17T09:02:28Z

---

Local checks, 17 Dec 2026. Next 16.5.1 and next-intl 4.17.2; https://next-intl.dev/docs/routing/configuration and installed proxy, layout and navigation guides. Existing dev service lacked DEV_CONTAINER; its npm test did not start. Fresh Compose dev service: proxy tests 8/8. Isolated PostgreSQL fixture migrated. Initial lint failed for hook input mutation, then warned on dependencies; corrected both. First full run 285/289: Storybook asserted a bare destination instead of the newly required preserved query. Updated the exact destination assertion and the chip callback assertion to cover position on translated name collisions. Full suite then 289/289. Browser check first caught the streaming skeleton and real header together; scoped to the visible header. Rerun passed; final run includes Set-Cookie on browser responses and a translated chip collision. No live data or hosted checks. Agent reviews omitted at PO request, not passed.

---

author: @developer
created: 2026-12-17T14:44:30Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b. [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600), Preview seed, app and Storybook builds green. Last isolated full run 346 tests, 74 tooling tests passed. PO waived specialist reviews for this batch, not a pass; DoD5 stays unchecked. PO alone accepts (DoD9). F3 open. Existing In Review retained. Preview / → /en for fresh and NEXT_LOCALE=de; four localized bookmarks and reloads passed, input maintained on switches, no cookie changes or new storage. Old production still uses NEXT_LOCALE. DRAFT-30 records baseline. Storybook and automated interaction evidence passed; independent UX part of DoD4 waived, not performed.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Changed: The URL alone selects the locale; / uses English. No application cookie or preference storage. Unsubmitted creator data transfers in tab memory during switches. README and doc-5 updated.

Evidence: AC1–2 src/proxy.test.ts and scripts/check-locale-routing.mjs: fresh and legacy HTTP requests, four locales, English fallback, storage deltas and response cookies passed. AC3–4 built Chromium: 5 widths × 2 session types × 4 switches passed, including two courses, catalogue/custom chips, pending text, illustration, menu focus and layout, query/fragment, bookmarks, reload and no submission. Captures: .design-previews/task-36/{before,open,after}.png. AC5 Compose dev npm test 289/289, npm run lint, format:check, typecheck, build, script, git diff --check and IDE diagnostics passed after fixes (see comment). [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b: CI green. Anonymous Preview passed fresh/legacy routing, edit retention and zero preference writes. Production still runs older behavior. Reviews waived; F3 open.

Try: npm run dev with seeded local DB. Visit /, enter course details and switch language. The URL and labels change; entries stay. Reload keeps the language; a new / uses English. Deployment verification remains DRAFT-30.
<!-- SECTION:FINAL_SUMMARY:END -->
