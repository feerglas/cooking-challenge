---
id: DRAFT-29
title: Run scheduled privacy cleanup in GitHub Actions
status: Draft
assignee:
  - '@developer'
created_date: '2026-12-17T14:53:19Z'
updated_date: '2026-12-17T15:35:31Z'
labels:
  - security
dependencies: []
documentation:
  - doc-7
  - TASK-37
  - TASK-38
  - TASK-44
  - TASK-45
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Run the existing cleanup independently of site traffic in GitHub Actions using only the dedicated worker login. No monitoring, alerts, email integration or new provider. Separate Preview and Production activation requires PO approval; use fictional data for rehearsal. Keep TASK-45 responsible for measured evidence before public claims.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An opt-in GitHub Actions schedule runs the one-shot cleanup with an isolated worker per environment and no web, seed or owner credential fallback.
- [x] #2 Prove isolation, expiry, safe repeat runs and manual recovery with disposable data. Document Preview-first activation and hosted verification limits.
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
Test isolated worker grants, wire an hourly default-branch workflow and document activation and evidence for TASK-45.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T14:53:20Z

---

doc-7 20261217-01/F1 — 17 Dec audit follow-up. Required before operational reliance and public clearance. Outline only; developer tracks, controller approves scope.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Done for the PO-approved implementation scope, 17 Dec 2026. AC1: scripts/privacy.test.mjs verified the hourly, main-only opt-in workflow and one worker secret; no monitoring or alerts. AC2: sh scripts/check-privacy.sh passed on disposable PostgreSQL with isolated grants, rejected wrong host and excess access, expiry, repeat and recovery. See docs/privacy-operations.md. PO transferred hosted activation and proof to TASK-45; no live run, retention guarantee or release clearance. Agent reviews waived, no UI. Combined checks passed: npm test 346/346, node --test scripts/ 76/76, lint, format:check, typecheck, build, resolved agent permissions, IDE diagnostics, git diff --check and backlog doctor.
<!-- SECTION:FINAL_SUMMARY:END -->
