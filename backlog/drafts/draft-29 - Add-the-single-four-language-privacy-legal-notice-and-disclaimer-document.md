---
id: DRAFT-29
title: Add the single four-language privacy, legal-notice and disclaimer document
status: Draft
assignee: []
created_date: '2026-12-16T17:40:03Z'
updated_date: '2026-12-17T08:39:25Z'
labels:
  - outline
  - frontend
dependencies:
  - DRAFT-31
  - DRAFT-35
  - DRAFT-37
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
  - DRAFT-36
  - DRAFT-37
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Provide one readable legal document in English, German, French and Italian. Decision-6 is the content specification. DRAFT-35 provides verified provider facts, DRAFT-37 the rights process and retention criteria, and DRAFT-31 the application language behaviour. Include only features actually operating when published. Confirm controller identity and monitored email privately. Resolve postal address, scope, sensitive data, retention and final wording with the PO and counsel before publication. No residential details without explicit approval.

Use short plain-language sections and stable localized anchors. No ticket references, vendor negotiations, provisional contracts, proposed cleanup limits or unverified cookie-free claims in public copy. DRAFT-33 adds contextual warnings and links here. DRAFT-34 links to the full food warning. DRAFT-10 adds sharing-specific disclosures before the first public share; these future screens do not block the initial document.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every existing screen including error states has recognizable localized navigation to one document with four independently reachable sections: privacy, legal notice, site liability and food safety/allergies. Keep anchors useful on language switch. No new banner, tracking or third-party assets.
- [ ] #2 State required and optional input and consequences; distinguish automatically processed IP/request data, stored salted hash/window/count, saved challenges and tokens, reporting correspondence, provider logs and telemetry. Explain each purpose, actual recipients, retention criteria and residual copies; no manual input is not no processing.
- [ ] #3 Name the controller and usable contact route, actual destination countries and relevant safeguards or exceptions per flow. Explain applicable rights, indirect collection and complaint routes under decision-6. Include any applicable representative, legal bases, legitimate interests and distinct objection notice. Check every factual claim against evidence available at publication.
- [ ] #4 Preserve mandatory liability without a blanket exclusion. Include complete safety and allergy guidance. Record PO and counsel clearance of final wording separately from public copy and resolve any required address before publication.
- [ ] #5 Verify all four languages, navigation, direct links, keyboard accessibility, doc-4 viewports and component-first Storybook coverage. No dependence on later reporting or recipient UI.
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
