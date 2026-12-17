---
id: DRAFT-33
title: >-
  Warn about personal and sensitive free-text information and add a reporting
  route
status: Draft
assignee: []
created_date: '2026-12-17T07:41:24Z'
updated_date: '2026-12-17T08:06:25Z'
labels:
  - outline
  - frontend
  - security
dependencies: []
documentation:
  - decision-6
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-29
  - DRAFT-32
  - DRAFT-35
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Course names and custom ingredient names are unrestricted free text and may contain the creator's or a third party's personal data or health/allergy information (sensitive personal data under FADP Art. 5(c)(2); special-category data under GDPR Art. 9 if ever applicable; Art. 14 information for third-party data). Rather than adding mandatory checkboxes or consent dialogs, add a short contextual notice before submission and a practical reporting/removal route.

Scope:
- On the create screen before the submit action, add concise, visible, localized (en/de/fr/it) copy in all four locales: do not enter personal or sensitive information (names, contact details, health/allergy details of yourself or others); anyone who has a share link can read and forward its contents; challenges cannot ordinarily be edited after creation.
- Link clearly to the privacy/legal document (DRAFT-29) and the dedicated contact/reporting route; no mandatory checkbox or consent dialog unless Swiss counsel advises one is legally required.
- Provide a practical reporting/removal procedure (contact email/route, how to report a link or request removal, what information is needed) and connect it to the operator-only removal mechanism in DRAFT-32. The notice reduces but does NOT resolve the Vercel DPA Schedule 1 §6 prohibition on sensitive data in Customer Data (and upgrading to Pro does not remove it); DRAFT-35 tracks the provider-contract question, remediation assessment and any hosting/control change, while the Swiss-law sensitive-data question remains separate counsel advice. Assess/remediate potentially affected existing submissions without reading or exposing content.
- Keep the interaction lightweight on phone-first viewports (doc-4), accessible (visible focus, 16px body, no overflow in all four languages, no colour-only meaning) and component-first with a Storybook story if a new component is introduced. Update doc-5 and DRAFT-10/15/20 where affected; use wording reviewed by architect/tech-lead and PO.

Out of scope: adding field caps or blocking content, mandatory consent checkboxes, bulk moderation, and implementing changes in TASK-34.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The create screen shows a concise localized notice before submission in all four locales telling users not to enter personal or sensitive information, that anyone with a share link can read and forward contents, and that challenges cannot ordinarily be edited after creation
- [ ] #2 The notice links to the privacy/legal document and a practical reporting/removal route; no mandatory checkbox or consent dialog is added unless counsel requires it
- [ ] #3 A reporting/removal procedure is documented and connects to the operator-only removal mechanism in DRAFT-32 without exposing existing user content
- [ ] #4 The notice meets doc-4 viewports and accessibility requirements, uses four catalogues, and any new component has a Storybook story at all viewports in all four locales
- [ ] #5 A reporting/removal procedure is documented and connects to the operator-only removal mechanism in DRAFT-32 without exposing existing user content, and records the relationship to DRAFT-35's Vercel sensitive-data contract question and existing-submission assessment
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

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Security review comment #25 (revision/security/3) incorporated 17 Dec 2026: notice does not resolve provider sensitive-data prohibition; DRAFT-35 tracks contract/control remediation.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:29Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): free-text personal/sensitive-data notice and reporting/removal route; required before F3 clears/public launch.

---
<!-- COMMENTS:END -->
