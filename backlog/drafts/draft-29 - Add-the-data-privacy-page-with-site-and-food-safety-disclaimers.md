---
id: DRAFT-29
title: Add the data-privacy page with site and food-safety disclaimers
status: Draft
assignee: []
created_date: '2026-12-16T17:40:03Z'
updated_date: '2026-12-16T17:47:32Z'
labels:
  - outline
  - frontend
dependencies: []
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - doc-4
  - doc-5
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-6 (proposed, 16 December 2026) requires one data-privacy page, in all four locales and reachable from every screen, carrying both the privacy information and the site-liability and food-safety/allergy disclaimers. decision-5 records that no cookie banner or consent management is built. This outline is the build work that follows; it is not ready to promote until the Product Owner accepts the two decision records, answers decision-6's open questions (controller contact address, legal bases, and whether a separate imprint/legal notice is needed) and orders the work.

Page content, per decision-6: controller identity and contact; data and purposes (free-text course and custom ingredient names, chosen catalogue ingredients, illustrations, creation time, share token, salted IP hash, NEXT_LOCALE); legal bases; retention (indefinite challenges and links, lazy rate-limit purge, cookie until cleared); recipients/processors Vercel and Neon and any transfer safeguard; rights and complaint to CNIL/Garante/ICO; NEXT_LOCALE information under ePrivacy. Disclaimers on the same page: liability for the site as a private-person service offered as-is, and a food-safety/allergy warning that challenges are a game, not dietary guidance, and the cook checks allergens and food safety.

Explicit no in decision-6: no separate legal-notice/imprint page is built on the recorded evidence (open question whether private-person status removes such a duty, notably in Germany); no separate disclaimer page or cookie banner (decision-5). Out of scope: analytics, third-party assets, consent management and legal advice.

Order: after the Product Owner accepts decision-6 and orders the work; before public creation/launch (doc-7 20261215-01/F3). This is an outline; ux design, a ui-designer mockup and full specification/review happen when it reaches the front of the queue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The data-privacy page is available in all four locales and reachable from every screen, with no cookie banner and no separate legal-notice or disclaimer page
- [ ] #2 The page covers controller identity and contact, data and purposes, legal bases, whether providing data is mandatory or optional and the consequences of not providing it, retention, recipients and transfers, rights and complaint route, and NEXT_LOCALE cookie information per decision-6
- [ ] #3 The page carries both disclaimers: liability for the site as a private-person service, and food-safety and allergy warnings for the challenges
- [ ] #4 The page meets the doc-4 viewports, accessibility and component-first Storybook rules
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
created: 2026-12-16T17:40:20Z

---

doc-7 20261215-01/F3 — Build work required by TASK-34 decision-6 (proposed): data-privacy page with site-liability and food-safety/allergy disclaimers, all four locales, reachable from every screen. Not ready to promote until the Product Owner accepts decision-5/decision-6, answers the open questions in decision-6 and orders the work before public launch.

---
<!-- COMMENTS:END -->
