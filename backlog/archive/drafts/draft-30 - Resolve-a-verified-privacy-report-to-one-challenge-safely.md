---
id: DRAFT-30
title: Resolve a verified privacy report to one challenge safely
status: Draft
assignee:
  - '@developer'
created_date: '2026-12-17T14:53:21Z'
updated_date: '2026-12-17T15:35:31Z'
labels:
  - security
dependencies: []
documentation:
  - doc-7
  - TASK-37
  - TASK-40
  - TASK-44
  - TASK-45
type: enhancement
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Close the handoff between TASK-40 intake and TASK-37 removal. The controller and developer need an authorized, minimal way to identify exactly one record without browsing submissions. Rehearse unique, ambiguous, no-match and refusal cases with fictional data; escalate rather than guess. No live lookup, removal or new public endpoint authorized.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An authorized operator can resolve a locally computed exact fingerprint to only one UUID without browsing challenges or granting deletion rights.
- [x] #2 Rehearse single, ambiguous, absent and refused cases on disposable data; never add a public endpoint or perform a live lookup.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Add isolated SQL resolution and a private interactive handoff, exercise fictional cases and document authorization and escalation.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T14:53:21Z

---

doc-7 20261217-01/F2 — 17 Dec audit follow-up. Required before operational reliance and public clearance. Outline only; developer tracks, controller approves scope.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Done for the authorized fictional scope, 17 Dec 2026. AC1: isolated resolver accepts only one exact local fingerprint and returns one internal ID without browsing or removal rights. AC2: sh scripts/check-privacy.sh passed unique handoff, ambiguous input, no match, refusal and separate removal on disposable PostgreSQL. See docs/privacy-operations.md. No public endpoint or live lookup. TASK-45 retains operational proof. Agent reviews waived, no web UI. Combined checks passed: npm test 346/346, node --test scripts/ 76/76, lint, format:check, typecheck, build, resolved agent permissions, IDE diagnostics, git diff --check and backlog doctor.
<!-- SECTION:FINAL_SUMMARY:END -->
