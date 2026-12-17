---
id: DRAFT-33
title: >-
  Warn about personal and sensitive free-text information and add a reporting
  route
status: Draft
assignee: []
created_date: '2026-12-17T07:41:24Z'
updated_date: '2026-12-17T08:39:26Z'
labels:
  - outline
  - frontend
  - security
dependencies:
  - DRAFT-29
  - DRAFT-37
documentation:
  - decision-6
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-29
  - DRAFT-32
  - DRAFT-35
  - DRAFT-37
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Before submission explain the free-text risk in the creator flow. DRAFT-37 owns request intake and the FADP 19(3)–(5)/20 notice or exception assessment for people named by others. The creator warning is neither third-party notice nor consent. DRAFT-32 supplies exceptional removal; DRAFT-35 owns contractual suitability and prior-submission assessment. Never imply the warning resolves a provider prohibition.

Give minimal reporting instructions and a monitored route. Do not invite medical details or automatically include the full link or personal text in email, analytics or logs. No bulk moderation, new field caps or mandatory checkbox. Use copy appropriate to the available features; DRAFT-10 activates sharing-specific wording when that feature ships.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Before submission, show concise text in all four languages: enter no personal or sensitive details about yourself or others; challenges cannot ordinarily be edited. When sharing is offered, warn that anyone with the link can read and forward it.
- [ ] #2 Provide working localized links to the privacy section and reporting/removal route. Ask only for minimum case information, never unnecessary identity or health details. No consent checkbox or dialog.
- [ ] #3 Demonstrate with fictional cases that reporting leads to DRAFT-37 assessment of indirect notice, earlier disclosure deadlines, exceptions and escalation, and DRAFT-32 removal where justified. Link the separate DRAFT-35 assessment internally without exposing submissions.
- [ ] #4 Verify placement, accessible focus and contrast, no overflow and readable text at all doc-4 viewports in all locales. Include Storybook coverage for new components and in-context browser checks.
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
