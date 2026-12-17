---
id: DRAFT-35
title: Resolve Vercel Hobby and Neon Free processor agreements and privacy settings
status: Draft
assignee: []
created_date: '2026-12-17T07:41:50Z'
updated_date: '2026-12-17T08:06:47Z'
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
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Resolve the hosting/processor contractual and settings gaps found in TASK-34 revision (17 December 2026) before relying on the current Hobby/Free arrangement for personal data. This is tracked work with PO manual actions and developer documentation; no purchase, upgrade or production configuration change happens without PO approval.

Scope:
- Vercel Hobby processor agreement: obtain written confirmation whether a binding processor agreement (GDPR Art. 28 / Swiss FADP Art. 9, with Swiss/EU SCCs or DPF and security terms) applies to Hobby, given Terms §11.1 incorporates the DPA but DPA effective 31 Mar 2026 §1/§4.1 limit it to Pro/Enterprise plans. PO to send the prepared support question (TASK-34 comment #20, revised in this draft's comment #2) or answer it with Vercel; if no adequate DPA, PO decides between written coverage, Pro upgrade ($20/month + tax, included usage credit) or alternative hosting retaining the Next.js architecture. Record response/decision. No purchase/plan change made here.
- Sensitive-data clause (Vercel DPA Schedule 1 §6 prohibits sensitive data/special categories in Customer Data): the free-text notice (DRAFT-33) reduces but does not resolve that contractual prohibition, and Pro activates rather than removes it. Ask Vercel how incidental user-entered sensitive data is treated and what contractual protection/controls are available; assess remediation for potentially affected existing submissions without reading/exposing their content; record the PO decision or hosting/control change. Keep the separate Swiss-law sensitive-data counsel question open.
- Vercel Hobby AI model training: Hobby/trial Pro is opted in by default (March 17 2026 changelog); PO manually opts out in Team Settings → Data Preferences and in each Project Settings; confirm no project override and record evidence including that opt-out is prospective only and assess prior sharing; Hobby cannot opt out of Vercel product improvement usage.
- Vercel roles/logs/retention/subprocessors: Vercel is processor for Customer Data only where DPA applies and controller for Service-Generated Data/System Data under DPA §4.2, Privacy Notice and Terms §11.4; provider telemetry/device/IP data exists even with no application analytics; Hobby runtime-log observability retention is 1 hour but is not proof every provider copy/derived System Data is deleted then; provider-controlled purposes/recipients/transfers/retention must be confirmed (not promised); inspect current subprocessor list at security.vercel.com/subprocessors and record request paths/token exposure; update DRAFT-29/30.
- Neon Free: retain evidence that Databricks MCSA + DPA (with 2021 SCCs/DPF) + Security Addendum cover the Free self-service plan; PO/developer confirm actual project region (Console or hostname before .aws.neon.tech), plan settings, subprocessors and whether any manual snapshot exists, its expiration and any backup branches. Neon docs: manual snapshots never expire unless an expiration is set and deleted snapshots cannot be recovered; change history 6h/1GB Free; encrypted backups 30d; deleted project recoverable 7d. Record actual facts in DRAFT-29/DRAFT-30; do not expose credentials.
- Update DRAFT-29 and DRAFT-30 with confirmed facts; if Vercel Hobby cannot be contracted or sensitive-data risk cannot be controlled, track migration/upgrade/control as a launch blocker until PO decides.
Out of scope: making purchases, changing production env/secrets, deploying configuration changes, or giving legal advice.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Vercel Hobby processor-agreement question (including sensitive-data clause handling) is sent and the written response recorded; if no adequate DPA or sensitive-data control applies, PO decides between written coverage, Pro upgrade ($20/month + tax) or an alternative retaining the architecture before launch
- [ ] #2 Vercel Team and Project Data Preferences are confirmed opted out of AI model training, with evidence and prospective-only/prior-sharing assessment recorded; no production configuration changed without PO approval
- [ ] #3 Vercel roles (processor vs controller), provider telemetry/retention limits, request path/token log exposure and current subprocessor list are verified and recorded; provider retention is not overstated
- [ ] #4 Vercel sensitive-data clause remediation/existing-submission assessment is recorded (without reading/exposing content) and linked from DRAFT-33; Swiss counsel sensitive-data question remains separate
- [ ] #5 Neon Free MCSA/DPA/SCC/DPF/Security Addendum coverage, actual region, plan, subprocessor list, any manual snapshot/expiration and backup branches are verified without exposing credentials and recorded
- [ ] #6 Confirmed provider roles, transfers, retention and snapshot facts are reflected in DRAFT-29 and DRAFT-30; F3 remains open until PO decides and orders any resulting work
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
