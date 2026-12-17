---
id: DRAFT-29
title: Add the single four-language privacy, legal-notice and disclaimer document
status: Draft
assignee: []
created_date: '2026-12-16T17:40:03Z'
updated_date: '2026-12-17T08:06:05Z'
labels:
  - outline
  - frontend
dependencies: []
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - doc-4
  - doc-5
  - DRAFT-31
  - DRAFT-32
  - DRAFT-33
  - DRAFT-34
  - DRAFT-35
  - DRAFT-10
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Decision-6 (revised proposed, 17 December 2026; amended for security review) requires one well-structured privacy and legal document in all four locales, reachable from every screen through clearly recognizable navigation links, with four independently identifiable and directly accessible sections: privacy policy, legal notice/Impressum, website liability disclaimer, and food-safety/allergy disclaimer. Decision-5 records no application cookies/storage, no cookie banner or CMP, and no application-level analytics/third-party tracking. This outline is the build work that follows; it is not ready to promote until the Product Owner accepts the revised decision-6/decision-5 and answers the recorded open questions.

Content per decision-6:
- Controller: the Product Owner as a private individual in Switzerland; real name and dedicated contact email supplied separately. Do not publish residential details without explicit PO approval; complete physical address is subject to the UWG Art. 3(1)(s)/Swiss-counsel question.
- Privacy section: data and purposes (free-text course names and custom ingredient names, chosen catalogue ingredients, illustrations, creation time, share token, salted IP hash; no accounts, application analytics, application tracking or NEXT_LOCALE cookie after DRAFT-31); mandatory vs optional inputs and consequences of not providing; legal bases assessed Swiss-first under FADP Art. 6/31 for service delivery, operational logging and abuse prevention separately (no GDPR Art. 6 import; EU/UK Art. 6(1)(f) only if Art. 3(2) ever applies); retention (ordinary immutable/non-expiring challenges plus exceptional operator removal via DRAFT-32; rate-limit rows proposed hard cap 48h target 2h only once deployed cleanup/scheduler evidence supports it, otherwise stated as target subject to DRAFT-32; residual Vercel Hobby runtime-log observability limit 1h but NOT a guarantee all provider copies/derived data are deleted; Neon Free change history 6h/1GB; Neon encrypted backups 30 days; deleted Neon project recovery 7 days; any manual Neon snapshot never expires unless an expiration is set and deleted snapshots cannot be recovered — DRAFT-35 inventories any snapshot/expiration and DRAFT-32 covers its handling; no application logs); recipients/processors and roles: Vercel Inc. (US) is processor for Customer Data only where its DPA applies (Hobby DPA gap recorded in DRAFT-35) and controller of Service-Generated Data/System Data under DPA §4.2, Privacy Notice and Terms §11.4 with provider-controlled purposes, recipients, transfers and retention; Neon LLC/Databricks Inc. (US) as database processor and its subprocessors; transfers under Swiss-US DPF/recognised EU SCCs/UK IDTA; rights (FADP Art. 25 access, Art. 32 correction/deletion/restriction, limited portability; GDPR/UK rights only if applicable); complaint route FDPIC (CNIL/Garante/ICO only where EU/UK law applies); hosting-provider storage check per decision-5 and DRAFT-30.
- Sensitive free text: course/ingredient names may contain own/third-party personal or health/allergy data (sensitive under FADP Art. 5(c); GDPR Art. 9/14 if applicable). Add short contextual notice before submission and reporting/removal route (DRAFT-33/DRAFT-32), no mandatory checkbox/consent dialog; note Vercel DPA Schedule 1 §6 prohibits sensitive data in Customer Data, that the notice reduces but does not resolve that contractual prohibition, that Pro activates rather than removes it, and that DRAFT-35 tracks the support question/decision and assessment/remediation for potentially affected existing submissions without reading content; Swiss-law sensitive-data question remains separate counsel question.
- Legal notice/Impressum section: real name and dedicated email (conservative choice); no general Swiss Impressum found; German MStV §18 not applicable absent German establishment under §1(7)/DDG §§2-3; physical address only if PO/counsel confirm required and PO approves publication.
- Disclaimers: precise liability disclaimer preserving mandatory liability under Swiss CO Art. 100/101 (no generic blanket as-is/no-liability exclusion) and complete food-safety/allergy disclaimer; concise visible recipient-screen warning tracked by DRAFT-34.
- Clearly recognizable navigation links to the document/sections on every screen (localized labels such as Privacy, Legal notice, Disclaimers; not unrelated labels); no separate legal-notice or disclaimer pages unless counsel later requires; no cookie banner/CMP; no application analytics/third-party assets.

Provider/open facts (DRAFT-35): resolve Vercel Hobby DPA gap and sensitive-data clause, send revised support question or decide Pro ($20/month + tax) / alternative; confirm Vercel AI-training opt-out in Team and Project Data Preferences (prospective; assess prior sharing); confirm Neon Free DPA/SCC/DPF/security coverage, actual region, manual snapshot/expiration and subprocessors. Final wording is subject to PO acceptance and Swiss-counsel review; engineering assessment, not legal advice. Do not build from TASK-34; order after PO acceptance and before F3 clears/public launch. This outline's UX design, any required mockup and full specification/review happen when it reaches the front of the queue.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 One privacy and legal document is available in all four locales, reachable from every screen through clearly recognizable navigation links, with four independently identifiable and directly accessible sections; no cookie banner/CMP and no separate legal-notice or disclaimer page exist
- [ ] #2 The privacy section covers controller real name and dedicated email, data/purposes, mandatory/optional inputs and consequences, Swiss-first legal bases assessed separately for service/logging/abuse, retention and residual copies (including provider roles/telemetry and any manual snapshot), Vercel/Neon processors, transfers, rights and complaint route per decision-6, with no application analytics/tracking or NEXT_LOCALE cookie
- [ ] #3 The document carries the legal notice/Impressum and precise liability and food-safety/allergy disclaimers; no residential address is published without explicit PO approval; no generic blanket liability exclusion is used
- [ ] #4 The notice/reporting link (DRAFT-33), sensitive-data contractual limitation and existing-submission assessment (DRAFT-35), operator removal/bounded cleanup and snapshot handling (DRAFT-32), confirmed provider facts (DRAFT-35) and recipient warning link (DRAFT-34) are reflected; page meets doc-4/accessibility/component-first Storybook rules; legal wording is reviewed with PO/Swiss counsel before publication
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
created: 2026-12-16T17:40:20Z

---

doc-7 20261215-01/F3 — Build work required by TASK-34 decision-6 (proposed): data-privacy page with site-liability and food-safety/allergy disclaimers, all four locales, reachable from every screen. Not ready to promote until the Product Owner accepts decision-5/decision-6, answers the open questions in decision-6 and orders the work before public launch.

---

author: @developer
created: 2026-12-17T07:49:09Z

---

Revised per PO return 17 Dec 2026 (TASK-34 comment #18): single four-language privacy/legal document with privacy policy, legal notice/Impressum, liability disclaimer and food-safety/allergy disclaimer sections, recognizable navigation, controller real name + dedicated email, Swiss-first legal bases, retention/deletion and provider facts; address publication needs PO approval. Not promoted; awaiting PO acceptance of revised decision-6/5 and open questions (TASK-34 comment #21).

---
<!-- COMMENTS:END -->
