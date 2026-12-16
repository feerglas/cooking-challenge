---
id: DRAFT-30
title: Verify hosting-provider cookies on the deployed domain before public launch
status: Draft
assignee:
  - '@developer'
created_date: '2026-12-16T17:57:33Z'
updated_date: '2026-12-16T17:57:37Z'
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
Before public launch, verify on the deployed domain that the site sets no cookies beyond the application's strictly necessary NEXT_LOCALE and any hosting-provider cookies that are disclosed and classified in the privacy page. The local HTTP evidence and application code in TASK-34 (comment #10, src/proxy.ts) show only NEXT_LOCALE, but Vercel platform or Preview Comments cookies can appear on a hosted deployment and were not checked there.

Check the deployed production responses (and, if relevant, preview) for /, /en, /de, /fr and /it and inspect any provider-set cookies, recording name, provider, purpose, attributes and classification against decision-5 and decision-6. If any non-essential cookie appears, record it and update the cookie inventory/privacy page or obtain an explicit Product Owner disposition before launch. Record the dated outcome in TASK-34/doc-7 F3 or the launch record. This is a verification-only draft; it changes no application code.

Owner: @developer. Order: before the F3 release hold clears and before public launch; after decision-5 and decision-6 are accepted. Not a precondition for TASK-34's In Review handoff.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Actual Set-Cookie headers from the deployed domain for /, /en, /de, /fr and /it are recorded with a dated result, distinguishing application, framework and hosting-provider cookies
- [ ] #2 Every observed cookie is classified against TASK-34 comment #10, decision-5 and decision-6; any non-essential cookie is recorded with the required follow-up or Product Owner disposition before launch
- [ ] #3 The outcome is recorded in the F3 launch record or doc-7 and no application code is changed by this check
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
<!-- COMMENTS:END -->
