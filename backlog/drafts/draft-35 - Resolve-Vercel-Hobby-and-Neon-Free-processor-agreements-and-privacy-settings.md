---
id: DRAFT-35
title: Resolve Vercel Hobby and Neon Free processor agreements and privacy settings
status: Draft
assignee: []
created_date: '2026-12-17T07:41:50Z'
updated_date: '2026-12-17T08:39:25Z'
labels:
  - outline
  - security
  - infrastructure
dependencies: []
documentation:
  - decision-5
  - decision-6
  - doc-7
  - DRAFT-29
  - DRAFT-30
  - DRAFT-37
priority: high
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Establish whether the actual hosting arrangements can support the Swiss public service. Start promptly: exposure already exists. Keep a dated internal register of purpose, contracting entity, role, plan, data, actual subprocessors and processing/support countries, retention, applicable safeguards and evidence per flow. Use it for DRAFT-29, DRAFT-30 and DRAFT-37. The legal notice must not reproduce this investigation. Do not inspect existing submissions or disclose secrets.

Vercel: use comment #2 for the PO support request. The [terms](https://vercel.com/legal/terms) incorporate a [DPA](https://vercel.com/legal/dpa) limited in §§1/4.1 to Pro and Enterprise. Confirm Hobby coverage under FADP 9 and GDPR 28 where applicable. Distinguish controller telemetry under §4.2 from processing on our behalf, and the runtime log console window from actual deletion. Assess path/token exposure once sharing exists. Schedule 1 §6 sensitive-data restrictions require separate resolution even on Pro. Neither a warning nor a plan purchase is sufficient by itself.

Neon: verify [platform terms](https://neon.com/platform-terms), [Databricks DPA](https://www.databricks.com/legal/dpa) and applicable security terms for the actual Free account. Validate history limits, underlying recovery copies, deleted-project recovery, manual snapshot expiries and backup branches separately. Verify any Swiss-US DPF coverage or Swiss-adjusted SCCs per recipient, not just the region on the console.

If a term cannot be confirmed, identify documented alternative controls or hosting with costs and trade-offs. Any necessary change requires separate PO authorization, tracked implementation and verification. Keep F3 blocked unless resolved; no reliance on silence, a PO choice or risk acceptance. No support message, purchase, migration, configuration change or production access is authorized by this outline.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Record written provider coverage and applicable terms for actual processing. Obtain the Hobby support response if relying on Hobby. If unavailable or inadequate, record a separately authorized, implemented and verified compliant alternative before treating coverage as resolved.
- [ ] #2 Confirm Vercel team and project AI training opt-out using redacted PO evidence if retained; account for prospective effect, prior sharing and distinct service-improvement terms. Verify equivalent settings for any replacement.
- [ ] #3 Document provider roles, logging, telemetry, real data flows, retention and processing countries including remote support. For each foreign disclosure verify adequacy or the particular safeguard or exception under FADP 16–19. No generic vendor list or assumed deletion date.
- [ ] #4 Obtain a supported resolution of incidental sensitive data and assess prior submissions without reading them. Record verified controls, remediation or provider replacement; legal treatment is separate from contractual permission. Keep unresolved use blocked.
- [ ] #5 Verify Neon Free coverage, actual project region, subprocessors, history and recovery periods, snapshots and branches. Record source, date, owner and reassessment trigger for each finding.
- [ ] #6 Supply verified disclosures to DRAFT-29, DRAFT-30 and DRAFT-37 without waiting for those tickets. Link evidence for completed remedies or keep the affected gate open; no release authority follows from this ticket.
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
created: 2026-12-17T07:41:56Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): resolve Vercel Hobby DPA gap/support question, AI-training opt-out settings, Neon region/DPA verification and provider disclosures before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T08:06:47Z

---

Revised Vercel support question for the Product Owner to send (17 December 2026; extends and supersedes the question in TASK-34 comment #20 by adding the sensitive-data clause). Do not include credentials or user content.

"Subject: Data processing terms for Vercel Hobby — Swiss FADP / GDPR and sensitive data

We run a small, non-commercial personal project on the Vercel Hobby plan from Switzerland. Your Terms of Service §11.1 incorporates Vercel's Data Processing Addendum by reference, but the DPA effective 31 March 2026 (§1 and §4.1) says it applies to Customers on Enterprise and Pro plans only. Please confirm in writing:
1. Does a binding data processing agreement (GDPR Article 28 terms and Swiss FADP Article 9 processor obligations, including Swiss/EU standard contractual clauses or Swiss-US DPF coverage) apply to Hobby customers? If not, what terms govern Customer Data on Hobby and will you execute a DPA/SCCs covering data originating from Switzerland?
2. How does Vercel treat Customer Data that may incidentally contain special-category/sensitive personal data (e.g. a user typing an allergy or health note into a free-text form) given DPA Schedule 1 §6 prohibits Customers from including sensitive data? Does upgrading to Pro change that clause, and what contractual or technical controls do you offer?
3. For Hobby, clarify Vercel's role and retention for request/runtime logs (including request paths that contain a share token), Service-Generated Data/System Data, backups and any AI model-training use: is the one-hour runtime-log limit only console/observability retention, and what other retention periods apply? How do we confirm Team and Project Data Preferences are opted out of AI model training?
4. Please confirm the current effective subprocessor list and processing locations applicable to Hobby."

---
<!-- COMMENTS:END -->
