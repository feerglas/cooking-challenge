---
id: DRAFT-30
title: Verify deployed privacy behaviour in creator and sharing phases
status: Draft
assignee:
  - '@developer'
created_date: '2026-12-16T17:57:33Z'
updated_date: '2026-12-17T10:29:36Z'
labels:
  - outline
  - security
dependencies:
  - TASK-36
documentation:
  - decision-5
  - decision-6
  - decision-1
  - doc-7
  - TASK-35
  - TASK-38
  - TASK-42
  - TASK-43
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Own production verification, not implementation. Baseline: TASK-34 comment #20 found automatic NEXT_LOCALE and legacy routing, no other observed create-screen cookies, empty local/session storage and first-party requests. Do not confuse that sample with the target. Recheck the actual revision, route set and provider configuration after each controlled deployment. Use only synthetic data in Preview; no live submissions or viewing existing user content. If protection affects the evidence, distinguish its cookies from the application and keep any untested public claim open.

Phase A: verify the deployed creator routes after an authorized TASK-36 rollout. Do not require TASK-42 or production proof from TASK-36 itself. Repeat the relevant checks as notices, cleanup or providers change. Record unavailable features as not deployed, not passed.

Phase B: when TASK-42 and TASK-43 are deployed under restriction, repeat this checklist for the actual recipient and just-created views in the F3 release record. The developer owns the evidence even if this ticket has closed. Use a separately authorized synthetic production fixture only if needed; otherwise record missing evidence and keep public sharing blocked. No new application code or release authorization here.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Phase A: record revision, date, domain, HTTP and browser evidence for / and all locales in clean and legacy sessions. Verify English default, no cookie writes, preserved input on switches, refresh, bookmarks, navigation and no new preference storage; cover creation with test data in Preview.
- [ ] #2 Compare HTTP Set-Cookie, browser cookies including HttpOnly, localStorage, sessionStorage, IndexedDB and contacted hosts. Distinguish existing cookies, framework, protection, toolbar, analytics and provider injections by source, purpose, attributes and classification. Resolve non-exempt behaviour before public clearance; no risk waiver replaces consent.
- [ ] #3 Record production access, region and settings, provider facts against TASK-35, and any remediation for existing submissions without reading them. Where deployed, verify actual notices, reporting links and scheduler runs, stale-row alerts and missed-run handling before publishing any retention bound. Document omissions with owner and blocked gate.
- [ ] #4 Provide a reusable phase B checklist for the F3 record: clean and localized links, legacy cookie ignored, same token through switching and refresh, storage and network checks, not-found and removed content, safety tooltip on creator and both challenge views, and legal footer access to #safety. Applying it is mandatory before public sharing, not for finishing phase A.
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

author: @developer
created: 2026-12-17T09:10:38Z

---

17 Dec 2026: TASK-38 exercised the worker and independent monitor only against synthetic PostgreSQL. Before any published bound, require a separately approved host, verified least privileges, independent process supervision, external alert delivery, actual timing and recovery. TASK-37 also needs verified operator access separation before use. No production changes made.

---
<!-- COMMENTS:END -->
