---
id: DRAFT-32
title: >-
  Add operator-only challenge removal, retention cleanup and privacy-request
  handling
status: Draft
assignee: []
created_date: '2026-12-17T07:41:11Z'
updated_date: '2026-12-17T08:06:16Z'
labels:
  - outline
  - security
  - backend
dependencies: []
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - DRAFT-10
  - DRAFT-29
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Reconcile the product preference for non-expiring share links and ordinary user-facing immutability with Swiss FADP Art. 6(4) (destroy/anonymise when no longer required), Art. 25 access and Art. 30-32 correction/deletion rights (and GDPR/UK rights if territorial scope is ever established). The PO prefers to retain ordinary immutability and non-expiring links while allowing exceptional administrative removal for legitimate privacy, abuse and safety requests; inactivity-based expiration is an alternative requiring explicit PO approval.

Scope:
1. Add an operator-only exceptional removal mechanism: authenticated operator action (not exposed to creators/recipients/public routes) that deletes a challenge and its courses/ingredients in one transaction (existing cascade), with a confirmation and minimal audit record not containing challenge content. Public/creator/recipient update and delete paths remain absent and tested. Amend DRAFT-10 AC #3 so "no code path updates or deletes" becomes "no user-facing path updates or deletes; operator-only exceptional removal is tracked here" and preserve ordinary immutability/non-expiry.
2. Removal procedure must cover residual copies, not just live rows: Neon Free change history 6h/1GB; Neon encrypted backups retained 30 days for Neon's own recovery; deleted Neon project recoverable for 7 days then permanent; manual Neon snapshots never expire unless an expiration is set and deleted snapshots cannot be recovered (https://neon.com/docs/guides/backup-restore) — inventory any snapshot/expiration, delete or expire affected snapshots and handle backup branches where feasible, and disclose actual residual retention (including indefinite snapshot retention when present) in the procedure/privacy document. Vercel Hobby runtime logs retain request paths/tokens for 1h as the observability limit; provider copies must not be promised deleted unless verified.
3. Write a documented privacy-request handling procedure: controller contact (real name + dedicated email from PO), how requests are received, proportionate identity/authority verification, what can be corrected/deleted/restricted, response target (FADP Art. 25(7) 30 days), exceptional removal, and the residual copies above. Do not inspect or expose existing user content during this ticket.
4. Fix rate-limit retention: current `consumeRateLimit` lazily deletes rows only on a permitted creation, so rows persist indefinitely without further creations; salted IP hashes are pseudonymous personal data. Implement a predictable maximum retention (proposed 48h worst case, target 2h; publish 48h only when the deployed mechanism supports it) with cleanup on every creation plus a reliable scheduled backstop independent of visitor writes (Vercel Hobby cron is once/day with timing limits; hourly needs Pro or external scheduler — decide/document), deployed scheduler evidence, stale-row/failure monitoring and a defined missed-run response (e.g. alert/remediation) in tests/runbook. Until deployed evidence exists, describe the cap as a target subject to verification, never as already guaranteed.
5. Retention policy: challenges retained for non-expiring links until operator removal/request, with stated criteria; rate-limit rows bounded as above; document actual backup/log/restore/snapshot periods in the privacy/legal document (DRAFT-29). Any inactivity-based expiration requires PO approval and is out of scope until then.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 An authenticated operator-only removal action deletes a challenge and all related rows in one transaction; no creator, recipient or public route can update/delete; DRAFT-10 AC #3 is reconciled and tests cover both
- [ ] #2 Rate-limit rows have a documented maximum retention (48h worst case only when deployed scheduler evidence supports it; 2h target), cleanup runs on writes and via a scheduled backstop independent of creations, and deployed scheduler evidence, stale-row/failure monitoring and missed-run response are recorded and tested
- [ ] #3 A privacy-request handling procedure documents contact, verification, correction/deletion/restriction, 30-day response target, snapshot/backup-branch handling and residual backup/log/history/snapshot retention; no production user content is read or exposed during this ticket
- [ ] #4 Retention criteria for challenges, rate-limit rows, logs, history, backups, deleted-project recovery and any manual snapshot/expiration are documented and reflected in the DRAFT-29 privacy/legal document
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
Security review comment #25 (revision/security/2,4,5) incorporated 17 Dec 2026: scheduler evidence/monitoring and snapshot/indefinite-until-expiry handling added to scope/ACs.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:17Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): ordinary immutability/non-expiring links retained, exceptional operator removal + privacy request procedure + bounded rate-limit cleanup. Required before F3 clears/public launch.

---
<!-- COMMENTS:END -->
