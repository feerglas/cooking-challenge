---
id: TASK-45
title: Resolve outstanding privacy and release checks from TASK-44
status: To Do
assignee:
  - '@developer'
created_date: '2026-12-17T15:09:08Z'
updated_date: '2026-12-17T15:34:15Z'
labels:
  - security
  - privacy
dependencies: []
references:
  - docs/privacy-operations.md
documentation:
  - TASK-44
  - TASK-35
  - TASK-39
  - TASK-40
  - TASK-41
  - TASK-42
  - decision-5
  - decision-6
  - doc-7
priority: high
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Single follow-up for the remaining 14 acceptance items from TASK-35, TASK-39, TASK-40, TASK-41 and TASK-44. Preserve their full requirements as recorded on 17 Dec 2026; the list below identifies the outstanding evidence, not a waiver or a second implementation of existing work. Use TASK-44’s 16:04–16:06 CET Production and Preview results as the baseline. Developer maintains one dated evidence record per item with responsible party, revision or configuration, outcome, evidence and next action. Reuse valid earlier results and repeat affected checks after changes.

PO supplies redacted provider evidence, an operational contact and legal decisions. Developer coordinates verification. The PO assigned activation and hosted proof of the 17 Dec GitHub Actions cleanup to this ticket after the DRAFT-29 implementation. Follow docs/privacy-operations.md, Preview first and Production only after separate approval. Verify the DRAFT-30 private resolver handoff with authorized fictional data. Monitoring and alerts are excluded. No public release, access change, new deployment, provider purchase, Production submission, data lookup, deletion or migration authorized. Keep F3 open until all required work and separate release checks pass. Source tickets keep their current scope unless the PO explicitly approves a split after promotion.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 TASK-35 AC1–6: PO and developer verify written provider coverage, training opt-out scope and history, actual recipients, logs, transfers, safeguards, Neon recovery and branches, incidental sensitive input and prior processing without reading submissions. Supply dated evidence and any verified remedies to the relevant notices, procedures and verification record.
- [ ] #2 TASK-40 AC4–5: controller and developer verify actual residual-copy periods and rehearse removal and recovery with authorized fictional records, including prevention of reappearance. Record separate EU and UK assessments, applicable rights, representation, complaint and legal-basis decisions with counsel where unresolved.
- [ ] #3 TASK-39 AC2–4: publish-ready wording in en/de/fr/it matches the verified data flows, purposes, retention, controller, contact, destination countries, safeguards and applicable rights. Resolve address requirements, remove placeholders, preserve safety and mandatory liability and record PO and counsel clearance outside the public text.
- [ ] #4 TASK-41 AC2: verify the single localized footer route leads to minimal reporting instructions and a working contact mailbox for the controller. Record a fictional delivery and handling test without personal data. Retain the hidden new-tab hint, no duplicate form links and no consent prompt.
- [ ] #5 TASK-44 AC1 and TASK-42 asset retest: verify ordinary traffic on both hosts of a fresh protected Preview. Resolve and retest vercel.live feedback.js, including the 204 request. No suppression headers. Repeat clean and legacy sessions, fictional Preview creation, clipboard and read-only sharing with all locales, checking assets, headers, storage and token privacy. Keep Production read-only.
- [ ] #6 TASK-44 AC3: reconcile deployed behavior with provider settings, notices, prior processing, reporting and retention. Link measured evidence for hosted roles, GitHub Actions cleanup, recovery and safe case matching before operational claims. Repeat the TASK-44 comment #6 checklist as amended by this criterion and record Phase B evidence in doc-7 before public sharing; no unverified 48-hour claim.
- [ ] #7 Trace all 14 original items to evidence and explicit outcomes without counting an untested, failed or blocked item as passed. Distinguish completed testing from operational or legal clearance. Record remaining release conditions under 20261215-01/F3; closing this tracker alone does not authorize public access.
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
created: 2026-12-17T15:09:09Z

---

doc-7 20261215-01/F3 — Consolidated verification follow-up requested by the PO on 17 Dec 2026. No approved acceptance criteria, source statuses or release permissions changed.

---

author: @developer
created: 2026-12-17T15:11:43Z

---

Transfer ledger · 17 Dec 2026 · PO explicitly approved transferring all 14 unfinished requirements after promotion. TASK-45 now owns every item below, not merely a summary. Preserve the original IDs for evidence and retests. Record an outcome and dated proof for each under AC7. No item transferred as passed. TASK-35 is archived as superseded, not Done; its original provider register and comments remain evidence. TASK-39/40/41/44 retain only their completed portions for PO review. The F3 public hold remains open.

Historical references in the original text: DRAFT-29 was TASK-39 (legal), DRAFT-30 was TASK-44 (verification), DRAFT-37 was TASK-40 (requests). The new hosted maintenance and matching outlines are separate. TASK-41 includes the monitored mailbox and actual delivery test. TASK-44 comment #6 remains the Phase B checklist. No provider changes, submissions, publication or release authorized by this transfer.

- TASK-35 original AC1 → TASK-45 AC1 · OPEN: Record written provider coverage and applicable terms for actual processing. Obtain the Hobby support response if relying on Hobby. If unavailable or inadequate, record a separately authorized, implemented and verified compliant alternative before treating coverage as resolved.
- TASK-35 original AC2 → TASK-45 AC1 · OPEN: Confirm Vercel team and project AI training opt-out using redacted PO evidence if retained; account for prospective effect, prior sharing and distinct service-improvement terms. Verify equivalent settings for any replacement.
- TASK-35 original AC3 → TASK-45 AC1 · OPEN: Document provider roles, logging, telemetry, real data flows, retention and processing countries including remote support. For each foreign disclosure verify adequacy or the particular safeguard or exception under FADP 16–19. No generic vendor list or assumed deletion date.
- TASK-35 original AC4 → TASK-45 AC1 · OPEN: Obtain a supported resolution of incidental sensitive data and assess prior submissions without reading them. Record verified controls, remediation or provider replacement; legal treatment is separate from contractual permission. Keep unresolved use blocked.
- TASK-35 original AC5 → TASK-45 AC1 · OPEN: Verify Neon Free coverage, actual project region, subprocessors, history and recovery periods, snapshots and branches. Record source, date, owner and reassessment trigger for each finding.
- TASK-35 original AC6 → TASK-45 AC1 · OPEN: Supply verified disclosures to DRAFT-29, DRAFT-30 and DRAFT-37 without waiting for those tickets. Link evidence for completed remedies or keep the affected gate open; no release authority follows from this ticket.
- TASK-40 original AC4 → TASK-45 AC2 · OPEN: Rehearse removal with fictional records across live data, backup branches, snapshots and restores. Prevent reappearance after restore, document actual residual periods and tell requesters what remains. Supply verified facts to DRAFT-29 without reading production content.
- TASK-40 original AC5 → TASK-45 AC2 · OPEN: Record a territory assessment for the intended EU audience and separately for the UK, including representation and triggered rights, complaint procedures and any specific legitimate-interest tests per decision-6. Resolve outstanding legal uncertainty with counsel before reliance.
- TASK-39 original AC2 → TASK-45 AC3 · OPEN: State required and optional input and consequences; distinguish automatically processed IP/request data, stored salted hash/window/count, saved challenges and tokens, reporting correspondence, provider logs and telemetry. Explain each purpose, actual recipients, retention criteria and residual copies; no manual input is not no processing.
- TASK-39 original AC3 → TASK-45 AC3 · OPEN: Name the controller and usable contact route, actual destination countries and relevant safeguards or exceptions per flow. Explain applicable rights, indirect collection and complaint routes under decision-6. Include any applicable representative, legal bases, legitimate interests and distinct objection notice. Check every factual claim against evidence available at publication.
- TASK-39 original AC4 → TASK-45 AC3 · OPEN: Preserve mandatory liability without a blanket exclusion. Include complete safety and allergy guidance. Record PO and counsel clearance of final wording separately from public copy and resolve any required address before publication.
- TASK-41 original AC2 → TASK-45 AC4 · OPEN: Provide a single localized footer link to the document containing privacy and reporting/removal instructions. No duplicate links in the form. Visually hide the new-tab hint but associate it with the footer link for screen readers. Ask only for minimum case information, never unnecessary identity or health details. No consent checkbox or dialog.
- TASK-44 original AC1 → TASK-45 AC5 · OPEN: Phase A: record date/time, deployment ID or SHA, domains, access mode and browser version. Compare HTTP redirects/headers and Chromium visits to /, /en, /de, /fr, /it and their legal pages. In clean and pre-existing NEXT_LOCALE=de sessions with a different browser language, require English at /, explicit locales retained on bookmarks, internal links and refresh, edits retained on switches only, and no application cookie or preference writes. Exercise fictional creation only in Preview.
- TASK-44 original AC3 → TASK-45 AC6 · OPEN: Compare observed regions, access, project settings and actual data flows with TASK-35; account for prior submissions without reading them. Verify localized warnings, legal/reporting destinations, a monitored contact and documented retention against TASK-39–41. For any operational claim require evidence of TASK-37 role separation and TASK-38 scheduler, independent alerts, missed-run recovery and timing. Never publish a 48h limit from local tests. Mark unavailable features not deployed, not passed; assign missing evidence and keep affected gates blocked.

---

author: @developer
created: 2026-12-17T15:29:58Z

---

17 Dec 2026 · PO removed cleanup monitoring, missed-run checks and alerting from all criteria. Supersedes those requirements in historical comments, plans and linked checklists. Keep scheduled cleanup, manual recovery and evidence of actual timing. Contact mailbox is for privacy requests only. No 48-hour guarantee.

---

author: @developer
created: 2026-12-17T15:34:15Z

---

doc-7 20261217-01/F1 · PO chat 17 Dec: GitHub Actions cleanup only. TASK-45 owns activation and redacted evidence after the DRAFT-29 implementation. No hosted changes authorized yet. See the archived Run scheduled privacy cleanup in GitHub Actions draft and operator runbook.

---

author: @developer
created: 2026-12-17T15:34:15Z

---

doc-7 20261217-01/F2 · DRAFT-30 fictional matching and refusal rehearsal passed locally. Verify role separation and the safe handoff before operational reliance. Never treat a fingerprint as authority. No real lookup authorized.

---
<!-- COMMENTS:END -->
