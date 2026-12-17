---
id: DRAFT-34
title: Show a concise food-safety warning on the recipient challenge screen
status: Draft
assignee: []
created_date: '2026-12-17T07:41:36Z'
updated_date: '2026-12-17T08:40:29Z'
labels:
  - outline
  - frontend
dependencies:
  - DRAFT-10
  - DRAFT-29
documentation:
  - decision-6
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-10
  - DRAFT-29
  - DRAFT-30
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Keep the complete food-safety and allergy disclaimer in the privacy/legal document (DRAFT-29), and add a concise, visible safety warning on the recipient's read-only challenge screen when DRAFT-10 builds that view. The warning must not be hidden only in the legal page and must not be a generic blanket liability exclusion.

Required warning content, concise and localized in en/de/fr/it: challenges are user-generated; ingredients are not safety-verified; allergies, dietary restrictions and food safety always take precedence over the game rules; never use an unsafe or unsuitable ingredient merely to complete a challenge. Link to the full disclaimer section in DRAFT-29. Scope: present on every recipient challenge view and just-created view; phone-first at all five doc-4 viewports; accessible semantic text/alerts as appropriate without a modal; no mandatory acknowledgement checkbox; component-first with Storybook story across all viewports/locales if a new component is introduced. Update doc-5 design and DRAFT-10/DRAFT-15 tests as needed. Legal wording remains subject to architect/PO/Swiss-counsel review; do not overbroaden into a blanket liability exclusion (Swiss CO Art. 100).

Out of scope: implementing the warning in TASK-34, changing challenge creation/game rules, or replacing the full disclaimer in the legal document.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The recipient and just-created challenge views display a concise, visible, localized warning in all four locales stating challenges are user-generated, ingredients are not safety-verified, allergies/dietary restrictions/food safety always take precedence, and unsafe ingredients must never be used merely to complete a challenge
- [ ] #2 The warning includes a link to the full disclaimer section in the DRAFT-29 legal document and is not hidden only in the legal page
- [ ] #3 The warning meets doc-4 viewports, accessibility and four-locale layout rules; any new component has a Storybook story at all five viewports in all four locales
- [ ] #4 Update doc-5 and the DRAFT-15 test specification, and test both integrated DRAFT-10 views in Preview. No generic blanket liability exclusion. Later CI automation and production verification do not block this ticket.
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
created: 2026-12-17T07:41:41Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): concise visible recipient challenge-screen food-safety warning alongside the full legal-page disclaimer; required before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T08:39:55Z

---

The implemented DRAFT-10 view is a prerequisite, not a simultaneous draft requirement. Verify the warning in Preview on both variants; DRAFT-30 supplies the deployed checklist. Hold public sharing until verified.

---
<!-- COMMENTS:END -->
