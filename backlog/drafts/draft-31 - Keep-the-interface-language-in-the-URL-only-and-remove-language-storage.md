---
id: DRAFT-31
title: Keep the interface language in the URL only and remove language storage
status: Draft
assignee: []
created_date: '2026-12-17T07:40:54Z'
updated_date: '2026-12-17T08:38:44Z'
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
priority: high
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Implement the PO-authorized URL-only routing in decision-1 and decision-5. In next-intl 4.17.2 use localeDetection: false and localeCookie: false with always-prefixed paths (https://next-intl.dev/docs/routing/configuration). Reconcile src/proxy.ts, src/i18n/routing.ts, current tests and README; no header workaround, analytics, tracking, replacement storage or remember UI.

Switching language must retain unsent work in memory, never in a URL, browser storage or server profile. A full reload preserves the language, not necessarily unsent edits. This ticket covers existing screens only. DRAFT-10 owns new share routes and tokens, DRAFT-15 their CI coverage and DRAFT-30 all post-deployment checks. No dependency on those later tickets.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 In all sessions / redirects to /en; /en, /de, /fr and /it render their selected language. Browser settings, Accept-Language, geolocation and legacy NEXT_LOCALE never choose or override a locale.
- [ ] #2 No application Set-Cookie, client-side cookie sync, preference UI or replacement persistence on load, navigation, switching or reload. Legacy cookies may remain unchanged. Compare storage before and after, including localStorage, sessionStorage and IndexedDB.
- [ ] #3 Switching preserves the current screen, meaningful query/fragment and in-progress course order, names, selected catalogue ingredients, typed custom ingredients and illustration choices. Translate interface labels without changing entered text, submitting, duplicating or losing data.
- [ ] #4 All four localized bookmarks, internal links and reloads retain language. Automated unit, HTTP and in-context browser checks cover fresh and legacy sessions, populated forms, current screens and storage deltas locally or in Preview, with before/after evidence.
- [ ] #5 Update README and affected routing comments, tests and doc-5 references. Run the full required suite, lint, formatting, type checks and build. Production evidence is not an acceptance requirement here.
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
