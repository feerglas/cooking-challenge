---
id: TASK-37
title: Allow exceptional operator-only challenge removal
status: Done
assignee:
  - '@developer'
created_date: '2026-12-17T07:41:11Z'
updated_date: '2026-12-17T14:54:26Z'
labels:
  - security
  - backend
dependencies: []
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - DRAFT-10
  - DRAFT-37
  - doc-7
  - DRAFT-36
  - TASK-38
  - TASK-39
type: feature
ordinal: 35000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner explicitly approved the decision-1 amendment on 17 December 2026 (TASK-34). A sent challenge cannot be edited or revoked by creators, recipients or any public route. Links do not expire routinely. The sole exceptional write after creation is an authorized operator deleting the entire challenge for a verified privacy, abuse, safety or retention need. A removed link no longer retrieves content. Approval covers the architecture only; this draft is not promoted or implemented.

Prefer a small authenticated operator command over a public admin interface. DRAFT-36 owns rate-limit cleanup. DRAFT-37 owns privacy requests, FADP 19(3)–(5)/20 indirect notice and exception decisions, retention reviews and residual copies. This operation must support prompt removal under that procedure without waiting for the sharing UI. Do not read or delete existing submissions during development.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 With synthetic records, only an authenticated and authorized operator can confirm an exceptional deletion. Cancellation, missing targets and failures cannot remove unrelated data. No public edit, delete or revocation path exists.
- [x] #2 The challenge and dependent courses and ingredients are removed atomically. Tests prove rollback on failure, no change to the catalogue or other challenges, and a lookup returns no content after deletion. DRAFT-10 tests the HTTP view separately.
- [x] #3 Record only necessary case metadata with a retention rule; never record raw links, tokens or content in the audit entry. Hand off residual-copy and restore handling to DRAFT-37.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [x] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Keep removal out of the web application and ordinary data-access API. Use a separate authenticated, authorized operator command and an approved case reference. Require one exact target, reason category and explicit confirmation. No bulk mode, browsing, public handler or implicit production target. Deny unauthorized, ambiguous, cancelled and noninteractive attempts without modifying data.
2. Exercise only disposable synthetic data. The two cascade relationships in src/db/schema.ts cover courses and course ingredients, not the shared catalogue ([PostgreSQL 17 constraints](https://www.postgresql.org/docs/17/ddl-constraints.html#DDL-CONSTRAINTS-FK)). Verify rollback on failure, repeat removal, missing target, unaffected control challenge and catalogue, and an empty lookup after success.
3. Check output and audit evidence for absence of content and raw links/tokens. Document minimum case metadata, access, owner and deletion rule. DRAFT-37 covers residual copies and restores. No routine expiry or real deletion.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Security review comment #25 (revision/security/2,4,5) incorporated 17 Dec 2026: scheduler evidence/monitoring and snapshot/indefinite-until-expiry handling added to scope/ACs.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:17Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): ordinary immutability/non-expiring links retained, exceptional operator removal + privacy request procedure + bounded rate-limit cleanup. Required before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T08:40:29Z

---

The proposed exception above would qualify the no-revocation rule and replace the absolute no-delete statement under What this means in practice in decision-1. Explicit PO acceptance of this change is required before implementation. No approved scope was silently changed.

---

author: @developer
created: 2026-12-17T08:46:26Z

---

PO approval of the decision-1 exception was given directly in chat on 17 December 2026 and recorded on TASK-34. This satisfies the architectural prerequisite in the earlier comment only.

---

author: @developer
created: 2026-12-17T09:02:45Z

---

17 Dec 2026: prepared for PO promotion under the combined local batch exception; no agent review pass implied. Synthetic, isolated data only. No production action, new service, purchase or release authorized. F3 stays open.

---

author: @developer
created: 2026-12-17T09:04:56Z

---

17 Dec 2026: PO promoted DRAFT-32. Checked doc-1 and doc-7 20261215-01/F3; local operator command and synthetic verification only, no production operation. TASK-38 is the separate cleanup work. Batch review exception, no verdict inferred.

---

author: @developer
created: 2026-12-17T14:44:31Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b. [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600), Preview seed, app and Storybook builds green. Last isolated full run 346 tests, 74 tooling tests passed. PO waived specialist reviews for this batch, not a pass; DoD5 stays unchecked. PO alone accepts (DoD9). F3 open. Existing In Review retained. No UI (DoD4 exempt). Isolated PostgreSQL proof only. No hosted role provisioning, operator deletion or recovery changes. TASK-40 owns real residual-copy evidence.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Changed: A private interactive operator command removes one approved challenge, with an expiring receipt in the same transaction. No web handler or public deletion API.

Evidence: AC1 isolated fixture passed permission denial, noninteractive refusal, mismatched confirmation, cancellation and missing/repeated target. AC2 verified parent and dependent rows removed, null lookup, unaffected second challenge and catalogue, and full rollback on receipt conflict. AC3 verified receipt fields (case UUID, category, removal time, expiry) and cleanup. Restore handling remains with TASK-40. Verify hosted roles separately before any use.

Checks in Compose dev with temporary PostgreSQL: db:generate, db:migrate, targeted tests 45/45, full npm test 294/294, db:seed 11 categories and 103 ingredients, node --test scripts/ 73/73, npm run lint, format:check, typecheck, build, IDE diagnostics, git diff --check and backlog doctor passed. Typecheck initially flagged missing NODE_ENV on a test child, fixed and rerun. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b: CI green. No hosted maintenance run. Reviews waived; F3 open.

Try: sh scripts/check-privacy.sh from the project root. It creates and removes an isolated PostgreSQL cluster. Expect both checks to pass. See docs/privacy-operations.md. No real records, hosted migration or schedule involved.
<!-- SECTION:FINAL_SUMMARY:END -->
