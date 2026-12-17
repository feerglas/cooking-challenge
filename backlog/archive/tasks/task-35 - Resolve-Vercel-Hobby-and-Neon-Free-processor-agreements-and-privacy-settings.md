---
id: TASK-35
title: Resolve Vercel Hobby and Neon Free processor agreements and privacy settings
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-17T07:41:50Z'
updated_date: '2026-12-17T15:12:41Z'
labels:
  - security
  - infrastructure
  - superseded
dependencies: []
documentation:
  - decision-5
  - decision-6
  - doc-7
  - DRAFT-37
  - TASK-39
  - TASK-44
  - TASK-45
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
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Compare the current creator and rate-limit data paths against decision-6. Keep future sharing separate. For each flow record the evidence source, date, owner, outstanding question and trigger for reassessment. Do not retrieve live submissions.
2. While Vercel is pending, gather redacted team/project preference evidence and Neon region, history, branches and snapshot expiry settings from the PO. Separate account settings from contract terms and actual deletion. Check provider primary sources against the actual plans.
3. Match each support answer to comment #2 and AC1–5. Keep unsupported items open. Give DRAFT-37, DRAFT-29 and DRAFT-30 only verified facts; escalate changes, costs and remaining gaps to the PO. No provider changes or release.
<!-- SECTION:PLAN:END -->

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

author: @developer
created: 2026-12-17T08:51:30Z

---

17 December 2026 — PO reports sending the Vercel request in comment #2. Reply pending. No need to resend. No contractual coverage, settings or retention periods confirmed. Keep correspondence private; record dated, redacted conclusions per question when available.

---

author: @developer
created: 2026-12-17T08:51:30Z

---

17 December 2026 — PO requested a combined branch (legal-privacy-29-37) for DRAFT-29–37 and an exception to agent reviews for this batch. No review pass implied. PO promotion, testing and F3 release controls remain separate.

---

author: @developer
created: 2026-12-17T08:55:10Z

---

17 Dec 2026: PO promoted DRAFT-35. Ready for the scoped evidence investigation under the batch review exception (no pass implied); a supplier answer is an output dependency, not a prerequisite to investigate. doc-7 20261215-01/F3 remains open; no changes to hosting or live data. Vercel reply and redacted account settings pending.

---

author: @developer
created: 2026-12-17T08:59:14Z

---

Provider register · 17 Dec 2026 09:58 CET (08:58 UTC) · PO console check reported in chat; developer checked public sources, not the accounts. No settings changed. Recheck on supplier reply, change of plan/region/terms/subprocessor, restore, new branch, change of access or before release.

1. Delivery and creation — Vercel Hobby, Vercel Inc. Request IP, path, time and browser data; on submission course/ingredient text and illustration choices pass through server actions (src/challenges/actions.ts, create.ts). App hashes the client IP for abuse controls; this does not mask provider traffic. Sharing routes are not deployed yet; reassess token-bearing paths before sharing. [Terms](https://vercel.com/legal/terms) vs [DPA](https://vercel.com/legal/dpa) §§1, 4.1–2 and Schedule 1 §6: no confirmed Hobby processor coverage or permission for incidental sensitive input. Logs, runtime and support locations, recipients, retention and applicable Swiss transfer basis await written evidence (comment #2). Without inspecting prior submissions, assume free text could have contained personal or sensitive data. Escalate unresolved exposure to the controller; a warning or plan upgrade alone cannot clear it.

2. Vercel telemetry and training — PO reports already opted out at check time. Exact effective start and earlier sharing unknown. Confirm team-wide vs project scope/inheritance before closing AC2. [Vercel instructions](https://vercel.com/changelog/updates-to-terms-of-service-march-2026): prospective model training opt-out is separate from non-training product improvement and service-generated data. Do not infer no logging or no prior use.

3. Database — PO reports Neon Free, AWS Frankfurt, Germany (aws-eu-central-1), production and preview branches, 6h history and no visible backups. DB stores challenge content, token, timestamp and separate salted IP hash/window/count (src/db). [Neon Schedule](https://neon.com/platform-terms) §§1,3 and Exhibit A → [Databricks, Inc. MCSA](https://www.databricks.com/legal/mcsa) → [DPA](https://www.databricks.com/legal/dpa) for processing on behalf; [provider explanation](https://neon.com/faqs/neon-dpa-gdpr-compliance). Public terms support incorporation for self-service, not proof of actual account terms or all flows. [Subprocessors](https://neon.com/faqs/neon-subprocessors-list) include Grafana Labs (US); confirm actual data, support destinations and Swiss safeguards per recipient. Region alone is insufficient. Confirm branch ancestry, preview isolation and reset/expiry practices without querying content.

4. Recovery — [Free history](https://neon.com/docs/postgres/backup-restore/history-window) up to 6h/1 GB, [manual snapshots](https://neon.com/docs/guides/backup-restore) can persist without expiry, [provider recovery versions](https://neon.com/docs/security/security-overview) retained 30 days, [deleted project recovery](https://neon.com/docs/manage/projects) 7 days. Distinct mechanisms, not a single deletion guarantee. No user-visible backup reported; no inference about other copies.

Handoff: developer tracks evidence gaps for DRAFT-37, DRAFT-29 and DRAFT-30. PO supplies supplier response and confirms settings; legal/transfer applicability remains open. doc-7 20261215-01/F3 stays open. No release, provider changes or access to submissions.

---

author: @developer
created: 2026-12-17T14:44:56Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b · [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600) green. PO batch review exception; no review pass or release. Production and Preview creator requests showed fra1::iad1 in x-vercel-id. Treat function processing separately from the reported Neon Frankfurt location; evidence of one route is not a full inventory or confirmation of project settings. Preview injected vercel.live feedback.js. Reassess delivery/logs, recipients, prior processing and transfers including token-bearing paths with the supplier. No contact with suppliers or access to account settings. Vercel reply, team/project scope, contractual and residual-copy evidence outstanding. See DRAFT-30. DoD2–4 exempt for non-code research.

---

author: @developer
created: 2026-12-17T15:07:08Z

---

TASK-44 · 17 Dec 16:04–16:06 CET · Reconcile dynamic creator fra1::iad1 and the remaining Preview-only vercel.live contact with provider processing and transfer evidence. Production creator and legal pages contacted their own host only. No inference about server-side recipients or prior data.

---

author: @developer
created: 2026-12-17T15:12:41Z

---

17 Dec 2026 · Superseded by TASK-45 with explicit PO approval after promotion. All six original requirements remain open under TASK-45 AC1 and are copied verbatim in its transfer ledger. Preserve this register, support request, training opt-out and Neon evidence for follow-up. Archival is not acceptance, processor clearance or removal of the F3 public-release hold.

---
<!-- COMMENTS:END -->
