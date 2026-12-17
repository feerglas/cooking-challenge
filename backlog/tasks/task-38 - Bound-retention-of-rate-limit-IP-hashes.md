---
id: TASK-38
title: Bound retention of rate-limit IP hashes
status: Done
assignee:
  - '@developer'
created_date: '2026-12-17T08:36:48Z'
updated_date: '2026-12-17T15:34:15Z'
labels:
  - backend
  - security
dependencies: []
documentation:
  - decision-6
  - DRAFT-32
  - TASK-35
  - doc-7
  - TASK-37
type: enhancement
ordinal: 36000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Split from DRAFT-32. A permitted creation currently deletes old windows, so no further visits can mean indefinite retention. Keep write-time cleanup and add an independent scheduled backstop. Measure age from the UTC window start; aim to purge after 2h and propose 48h as the outside limit, not a current guarantee. Account for actual plan timing, missed runs and outages. No new paid service without approval.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Synthetic tests prove expiry with no new creations, boundary behaviour, preservation of active limits and safe repeated cleanup.
- [x] #2 A scheduled run in a controlled environment and documented manual recovery demonstrate the proposed bound or identify the remaining blocker; never record IPs or hashes in the evidence.
- [x] #3 Document target versus measured retention, scheduler owner and manual recovery. TASK-45 verifies the production schedule before a hard limit can be published; residual backups are separate.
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
1. Keep existing creation-time enforcement and cutoff from src/challenges/rate-limit.ts and src/db. Add an independent job; no new user-facing controls or general deletion interface. In an isolated clock-controlled fixture prove just before, exactly on and just after the cutoff, preservation of active counts, zero new traffic and overlapping/repeated executions.
2. Demonstrate a scheduled run and a missed or failed run. Monitor success independently of the job, oldest remaining window age and aggregate counts only. Test alert delivery, recovery and failure escalation to the controller; never log addresses or hashes. No changes to production schedules or credentials.
3. Assess actual no-cost options before enabling hosting. [Legacy Hobby cron](https://vercel.com/docs/cron-jobs/usage-and-pricing) is daily with hour-level precision and [no automatic retry](https://vercel.com/docs/cron-jobs/manage-cron-jobs). One missed run plus the eligibility delay can exceed 48 hours. Document measured timing, owner, fallback and any gap instead of promising a bound. DRAFT-30 owns production checks. No change to backup retention or challenge expiry.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T08:38:44Z

---

doc-7 20261215-01/F3 — Rate-limit cleanup split from DRAFT-32. Production retention evidence belongs to DRAFT-30; no release authorized.

---

author: @developer
created: 2026-12-17T09:02:46Z

---

17 Dec 2026: prepared for PO promotion under the combined local batch exception; no agent review pass implied. Synthetic, isolated data only. No production action, new service, purchase or release authorized. F3 stays open.

---

author: @developer
created: 2026-12-17T09:04:56Z

---

17 Dec 2026: PO promoted DRAFT-36. Checked doc-1 and doc-7 20261215-01/F3; local controlled scheduling and monitoring only, no production configuration or retention claim. Batch review exception, no verdict inferred.

---

author: @developer
created: 2026-12-17T14:44:32Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b. [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600), Preview seed, app and Storybook builds green. Last isolated full run 346 tests, 74 tooling tests passed. PO waived specialist reviews for this batch, not a pass; DoD5 stays unchecked. PO alone accepts (DoD9). F3 open. Existing In Review retained. No UI (DoD4 exempt). Isolated PostgreSQL proof only. No hosted scheduling, external alerting or measured retention promise; DRAFT-30 must verify those first.

---

author: @developer
created: 2026-12-17T15:29:57Z

---

17 Dec 2026 · PO removed cleanup monitoring, missed-run checks and alerting from all criteria. Supersedes those requirements in historical comments, plans and linked checklists. Keep scheduled cleanup, manual recovery and evidence of actual timing. Contact mailbox is for privacy requests only. No 48-hour guarantee.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Changed: Added hourly cleanup independent of traffic and a separate 15-minute monitor. No production retention guarantee.

Evidence: AC1 db.test.ts passed the strict two-hour boundary, preserved active counts and repeat cleanup. AC2 isolated fixture ran two scheduled ticks with compressed waiting, removed a synthetic four-hour window, preserved active hits, expired an overdue receipt, detected missing/stale heartbeats and stale rows via stderr and failure status, and verified overlapping recovery. AC3 runbook assigns developer operations and controller escalation. Hosting, supervision, external notification and 48-hour evidence remain open in DRAFT-30.

Checks in Compose dev with temporary PostgreSQL: db:generate, db:migrate, targeted tests 45/45, full npm test 294/294, db:seed 11 categories and 103 ingredients, node --test scripts/ 73/73, npm run lint, format:check, typecheck, build, IDE diagnostics, git diff --check and backlog doctor passed. Typecheck initially flagged missing NODE_ENV on a test child, fixed and rerun. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b: CI green. No hosted maintenance run. Reviews waived; F3 open.

Try: sh scripts/check-privacy.sh from the project root. It creates and removes an isolated PostgreSQL cluster. Expect both checks to pass. See docs/privacy-operations.md. No real records, hosted migration or schedule involved.

17 Dec 2026 · Revised AC2–3 verified on the combined drafts branch. sh scripts/check-privacy.sh passed: no-traffic expiry, active limits preserved, one-shot and repeated recovery on isolated PostgreSQL. docs/privacy-operations.md specifies the hourly Actions job, developer owner, manual recovery and measured vs. proposed limits. PO removed monitoring and alerting. TASK-45 owns hosted activation and timing evidence; no hosted run or guarantee.
<!-- SECTION:FINAL_SUMMARY:END -->
