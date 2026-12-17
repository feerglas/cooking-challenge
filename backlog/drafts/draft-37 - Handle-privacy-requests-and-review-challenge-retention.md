---
id: DRAFT-37
title: Handle privacy requests and review challenge retention
status: Draft
assignee: []
created_date: '2026-12-17T08:37:01Z'
updated_date: '2026-12-17T08:40:29Z'
labels:
  - outline
  - security
dependencies:
  - DRAFT-32
  - DRAFT-35
  - DRAFT-36
documentation:
  - decision-6
  - DRAFT-29
  - DRAFT-33
  - doc-7
type: docs
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Split from DRAFT-32. The Swiss controller needs a working procedure, including for existing submissions, without adding accounts or collecting excessive proof. Record when a non-expiring link still needs the data, especially for challenges saved before sharing exists. Non-expiry alone is not a retention justification. See https://www.edoeb.admin.ch/en/duty-to-provide-information and https://www.edoeb.admin.ch/en/knowing-and-asserting-my-rights.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Test intake, proportionate verification, access (generally free within 30 days; document exceptions and delay notices), correction, restriction, removal, objections and escalation using fictional requests. A forwarded link alone does not establish identity. Keep minimal case records with an owner and deletion date.
- [ ] #2 For information about others, record categories, source, recipients and when notice is due under FADP 19(3)–(5): within one month or by earlier disclosure. Demonstrate a reachable person and an unidentifiable person; document evidence for any narrow Art. 20 exception, alternatives and reassessment. Do not collect identities just to notify. Stop unresolved sharing and escalate.
- [ ] #3 Record purpose, necessity, review interval, next review date and controller responsibility per data category, including support email, audit metadata, logs and orphaned challenges. Delete or anonymise when no longer needed; propose any routine inactivity expiry for PO approval, never silently introduce it.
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

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T08:38:44Z

---

doc-7 20261215-01/F3 — Privacy procedures, indirect notice and retention review split from DRAFT-32. Unresolved obligations remain blockers.

---
<!-- COMMENTS:END -->
