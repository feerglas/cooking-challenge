---
id: TASK-40
title: Handle privacy requests and review challenge retention
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-17T08:37:01Z'
updated_date: '2026-12-17T09:30:59Z'
labels:
  - security
dependencies:
  - TASK-37
  - TASK-35
  - TASK-38
documentation:
  - decision-6
  - DRAFT-33
  - doc-7
  - TASK-37
  - TASK-38
  - TASK-39
type: docs
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Split from TASK-37. The Swiss controller needs a working procedure, including for existing submissions, without adding accounts or collecting excessive proof. Record when a non-expiring link still needs the data, especially for challenges saved before sharing exists. Non-expiry alone is not a retention justification. See https://www.edoeb.admin.ch/en/duty-to-provide-information and https://www.edoeb.admin.ch/en/knowing-and-asserting-my-rights.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Test intake, proportionate verification, access (generally free within 30 days; document exceptions and delay notices), correction, restriction, removal, objections and escalation using fictional requests. A forwarded link alone does not establish identity. Keep minimal case records with an owner and deletion date.
- [x] #2 For information about others, record categories, source, recipients and when notice is due under FADP 19(3)–(5): within one month or by earlier disclosure. Demonstrate a reachable person and an unidentifiable person; document evidence for any narrow Art. 20 exception, alternatives and reassessment. Do not collect identities just to notify. Stop unresolved sharing and escalate.
- [x] #3 Record purpose, necessity, review interval, next review date and controller responsibility per data category, including support email, audit metadata, logs and orphaned challenges. Delete or anonymise when no longer needed; propose any routine inactivity expiry for PO approval, never silently introduce it.
- [ ] #4 Rehearse removal with fictional records across live data, backup branches, snapshots and restores. Prevent reappearance after restore, document actual residual periods and tell requesters what remains. Supply verified facts to DRAFT-29 without reading production content.
- [ ] #5 Record a territory assessment for the intended EU audience and separately for the UK, including representation and triggered rights, complaint procedures and any specific legitimate-interest tests per decision-6. Resolve outstanding legal uncertainty with counsel before reliance.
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Apply decision-6 to a controller runbook with dated fictional intake, indirect-notice and retention cases. Exercise isolated recovery using TASK-37/38. Separate verified engineering facts from pending supplier, controller and counsel determinations. Do not inspect submissions or operate hosted systems.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T08:38:44Z

---

doc-7 20261215-01/F3 — Privacy procedures, indirect notice and retention review split from DRAFT-32. Unresolved obligations remain blockers.

---

author: @developer
created: 2026-12-17T09:10:38Z

---

17 Dec 2026: original DRAFT-32 is now TASK-37 (operator tool), original DRAFT-36 is TASK-38 (cleanup). See docs/privacy-operations.md for case UUID, expiry, residual copies and restore handoff. TASK-35 is open: PO confirmed Frankfurt, 6h history and no visible backups, not absence of provider recovery copies. Keep supplier/legal conclusions conditional, use fictional cases only. Do not claim production readiness.

---

author: @developer
created: 2026-12-17T09:18:27Z

---

PO promoted DRAFT-37 alongside the local placeholder implementation. doc-1/doc-7 checked: approved local batch starts while TASK-35 awaits evidence, relying on TASK-37/38 synthetic work only. No acceptance, production claims or F3 clearance. Agent reviews excepted for the batch.

---

author: @developer
created: 2026-12-17T09:30:59Z

---

20261215-01/F3 · Local TASK-40 procedure and dated tabletop in docs/privacy-requests.md. A–D exercise verification/refusal, access and delay, correction, objection, restrictions, indirect notice timing and exception escalation, private case closure and retention reviews. sh scripts/check-privacy.sh passed: PostgreSQL template clone, offline snapshot, branch and quarantined restore. Confirmed the old snapshot contains the fictional row; reapplied external case and verified zero challenge/child rows, intact catalogue and restricted restore login. This is a manual reconciliation requirement, not an automatic hosted safeguard. TASK-39 (former DRAFT-29) has the conditional facts; actual supplier copies, verified mailbox, operating permissions and counsel determinations remain open. No real requests or records accessed.

17 Dec 2026 · legal-privacy-29-37 working tree · isolated Compose PG17. db:migrate and db:seed passed. npm test initially 302 passed; new guard test then failed to load and typecheck due to duplicate Italian import name; corrected and reran: 304/304 incl. Storybook/axe, npm run typecheck passed. node --test scripts/ 73/73; lint, format:check, build-storybook, opt-in and normal npm run build, check-locale-routing.mjs, sh scripts/check-privacy.sh, git diff --check, IDE lints and backlog doctor passed. Hosted checks, paid design and agent reviews not run (F3, PO local batch exception); no PR, release or hosted activity.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the controller procedure and fictional request cases, linked the operator runbook and extended the isolated PostgreSQL recovery rehearsal.

AC1–3: dated tabletop A–D and retention calendar cover proportionate proof, remedies, deadlines, third-party notice and the action on loss of purpose. AC4 partial: synthetic removal and restore passed, actual copies and expiry remain unverified. AC5 partial: separate Swiss, EU and UK assessments and purpose-specific balancing recorded; no counsel clearance. See evidence comment for the full check results.

Read docs/privacy-requests.md and run sh scripts/check-privacy.sh. Expect three success lines including offline restore reconciliation and disposal of the test container. No real data, hosted deployment, PR or production assurance.
<!-- SECTION:FINAL_SUMMARY:END -->
