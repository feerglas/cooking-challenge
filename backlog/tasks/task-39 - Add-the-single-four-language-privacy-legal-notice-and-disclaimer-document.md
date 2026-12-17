---
id: TASK-39
title: Add the single four-language privacy, legal-notice and disclaimer document
status: Done
assignee:
  - '@developer'
created_date: '2026-12-16T17:40:03Z'
updated_date: '2026-12-17T15:13:16Z'
labels:
  - frontend
dependencies:
  - TASK-36
  - TASK-40
documentation:
  - decision-6
  - decision-5
  - decision-1
  - doc-3
  - doc-4
  - doc-5
  - TASK-36
  - TASK-37
  - DRAFT-33
  - DRAFT-34
  - TASK-35
  - DRAFT-10
  - TASK-38
  - TASK-40
  - TASK-45
type: feature
ordinal: 39000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Provide a single draft document in en/de/fr/it with stable, independently reachable sections and recognizable navigation from every screen. Review scope is presentation, keyboard access, localization and navigation only. Decision-6 governs the content; draft placeholders and unresolved statements are not publication-ready. No residential details without explicit approval.

17 Dec PO split: original AC2–4 → TASK-45 AC3. See the transfer ledger for the complete outstanding scope. F3 remains open.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every existing screen including error states has recognizable localized navigation to one document with four independently reachable sections: privacy, legal notice, site liability and food safety/allergies. Keep anchors useful on language switch. No new banner, tracking or third-party assets.
- [x] #2 Verify all four languages, navigation, direct links, keyboard accessibility, doc-4 viewports and component-first Storybook coverage. No dependence on later reporting or recipient UI.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Developer design under PO exception: inherit site header, palette and focus styles; clearly marked local draft with readable sections, labeled contents links and stable fragments. Footer opens a named new tab to preserve the creator. Test direct URLs, language switching at a section, keyboard navigation, errors, field preservation, overflow and Storybook at five widths in four locales. No hosted publication or final identity claim.

PO revision 17 Dec: use one localized footer link only, with a visually hidden new-tab description. Remove the return link from the legal document; keep four direct sections. Extract a content-agnostic Tooltip with caller-supplied label and text. Check multiple instances, keyboard, pointer, touch, clipping, layout, navigation and form state in four languages.

PO revision 17 Dec: replace the sticky, numbered sidebar with plain wrapping section links above a single column of text. Check alignment, anchors and reflow in the four languages and six browser sizes.

PO 17 Dec: explicitly warn against unsafe ingredient combinations as well as individual ingredients in all four safety sections. Mirror the requirement in DRAFT-34.

PO revision 17 Dec: one shared logo and language header and one quieter 14 px regular-weight legal footer on all localized screens, including the legal page and both 404s wherever the document is available. Verify header and footer counts, translated destinations, keyboard language switches on missing pages, tap target and true 404 status.

PO revision 17 Dec 11:16 CET: remove legal visibility checks in every environment, including Production. PO confirms deployment protection for all environments, Production password-protected and PO-only. Verify with local simulations. Leave sharing and F3 unchanged; no deployment requested.
<!-- SECTION:PLAN:END -->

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

author: @developer
created: 2026-12-17T09:01:52Z

---

17 December 2026: PO authorizes developer-led design without paid design runs. Use clearly marked placeholders for controller and mailbox in local work only. Neither placeholder content nor unresolved factual claims may be published. TASK-35 holds provider evidence; DRAFT-10 is included in the batch but public sharing remains blocked.

---

author: @developer
created: 2026-12-17T09:18:27Z

---

PO promoted DRAFT-29 after the request to proceed with local placeholders. TASK-40 is former DRAFT-37. doc-1/doc-7 checked: local-only implementation with TASK-36 routing while provider and legal evidence is pending. No paid design runs or agent review passes. Keep publication gates, dependencies and F3 open.

---

author: @developer
created: 2026-12-17T09:30:58Z

---

20261215-01/F3 · Local TASK-39 evidence only. See doc-5 local legal design and README. Browser checks initially exposed HTTP 200 from the shared loading boundary; scoped it to (creator). Next 16.5.1 renders pre-stream 404 with a JS error shell (https://nextjs.org/docs/app/api-reference/file-conventions/not-found); confirmed actual HTTP 404, noindex and functional localized link after hydration. Normal build verified hidden; explicit local preview passed node scripts/check-legal.mjs at all 5 doc-4 sizes + 640×360 × 4 locales, dark/light samples, CSS 200% reflow, touch/pointer, keyboard, Escape focus, anchored links and reload, preserved creator fields, catalogue failure, no new cookies/storage or third-party requests. English before/open/dismiss geometry unchanged: 390 width header 117, heading y213, scroll 0, height 4674 px; 1280 width 65/161/0/2880. See .design-previews/task-39/{390,1280}-{before,open,safety,translated}.png. Static Storybook shows a local-only note for this provisional document.

Safety references: https://www.fda.gov/food/food-labeling-nutrition/food-allergies and https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety . Controller name and monitored mailbox absent; no residential address approved. Actual retention, prior submissions, supplier roles, telemetry, destination countries and safeguards, rights/representation and final text/translation clearance unresolved. TASK-40 replaces the former DRAFT-37 in the description. DRAFT-33 covers the creator notice; DRAFT-10 must revise the notice when sharing actually becomes available. Keep F3 open.

17 Dec 2026 · legal-privacy-29-37 working tree · isolated Compose PG17. db:migrate and db:seed passed. npm test initially 302 passed; new guard test then failed to load and typecheck due to duplicate Italian import name; corrected and reran: 304/304 incl. Storybook/axe, npm run typecheck passed. node --test scripts/ 73/73; lint, format:check, build-storybook, opt-in and normal npm run build, check-locale-routing.mjs, sh scripts/check-privacy.sh, git diff --check, IDE lints and backlog doctor passed. Hosted checks, paid design and agent reviews not run (F3, PO local batch exception); no PR, release or hosted activity.

---

author: @developer
created: 2026-12-17T09:46:00Z

---

17 Dec 2026: PO requests that all normal local builds include the draft, without any opt-in flag, and reports enabling Vercel deployment protection. Recheck the local app and static Storybook; no evidence yet of hosted scope or clearance to publish the contact placeholders. Keep F3 open.

---

author: @developer
created: 2026-12-17T09:50:57Z

---

17 Dec 2026 · PO revision · legal-privacy-29-37 working tree. Isolated PG17 db:migrate and db:seed passed. npm test passed 313/313 including accessibility and route tests (also after Storybook config cleanup); node --test scripts/ 73/73. npm run build and npm run build-storybook passed both locally and with simulated Vercel production settings. Local static Storybook includes the legal copy; hosted simulation omitted the draft chunk. See https://storybook.js.org/docs/api/main-config/main-config-vite-final . npm run lint, typecheck, format:check, IDE diagnostics, git diff --check and backlog doctor passed. node scripts/check-locale-routing.mjs passed fresh and legacy. node scripts/check-legal.mjs passed simulated hosted suppression. First local run failed because the new test expected legacy CSS clip; confirmed Tailwind uses clip-path: inset(50%) and checked it, absolute positioning, 1×1 size and hidden overflow. Full rerun passed en/de/fr/it × five doc-4 viewports + 640×360, including error navigation. No live deployment or account checks (scope unverified), mail test (no mailbox), paid mockups or reviews (PO exception). F3 remains open.

AC1/5: normal local builds now include the four anchors and footer. Same keyboard, touch, zoom, locale, navigation and storage checks; unchanged legal heading y before/open/dismiss at 390 (213px) and 1280 (161px). See .design-previews/task-39/{390,1280}-{before,open,safety,translated}.png. The PO reports Vercel protection; this is not a verification of production coverage (https://vercel.com/docs/deployment-protection).

---

author: @developer
created: 2026-12-17T09:53:32Z

---

Lesson: Apply the screen-reader-only convention to the footer too and verify that the document contains no redundant return control.

---

author: @developer
created: 2026-12-17T09:56:33Z

---

17 Dec 2026 · PO footer-only revision · legal-privacy-29-37 working tree. npm test -- --project route --project "storybook*" passed 229/229 incl. axe, multiple independent instances and hidden description. npm test -- legal-preview.test.ts passed 2/2. npm run build, build-storybook, lint, typecheck, format:check, IDE diagnostics and git diff --check passed. node scripts/check-legal.mjs passed all four languages × five doc-4 widths plus 640×360: exactly one footer entry, visually clipped description, keyboard/pointer/touch, intact input, section links and reloads, no #contents return link, 200% reflow, localized errors. No form submission. Disposable DB startup was blocked; used the existing local catalogue read-only for built-page checks. Full database-writing suite not run to avoid changing existing data. No live mailbox, deployment or provider checks; no agent or paid design reviews under PO exception. F3 stays open.

---

author: @developer
created: 2026-12-17T09:57:20Z

---

Lesson: Start informational pages with a single reading column and avoid extra navigation panels unless requested.

---

author: @developer
created: 2026-12-17T09:58:40Z

---

17 Dec 2026 · TASK-39 single-column revision. npm test -- LegalDocument.stories.tsx legal-preview.test.ts passed 6/6. npm run build and node scripts/check-legal.mjs passed in all four languages × six viewports including 640×360. Verified static section links above text with matching width and left edge, keyboard and touch navigation, 200% link visibility, anchors on language changes, field preservation and localized errors. See .design-previews/task-39/{390,1280}-{before,open,safety,translated}.png. npm run lint, typecheck, format:check, IDE diagnostics, git diff --check and backlog doctor passed. Full suite not run for this layout-only revision; no hosted checks or paid reviews. See doc-5.

---

author: @developer
created: 2026-12-17T10:01:17Z

---

17 Dec 2026 · PO wording update: #safety now explicitly includes unsafe ingredient combinations and safe alternatives in en/de/fr/it. DRAFT-34 AC1 requires this in both future TASK-42 views. General handling guidance: https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety . npm test -- LegalDocument.stories.tsx legal-preview.test.ts (including visible localized safety text), npm run build, typecheck, format:check, IDE diagnostics, git diff --check and backlog doctor passed. No deployment or change to legal clearance.

---

author: @developer
created: 2026-12-17T10:16:26Z

---

17 Dec 2026 · PO revision. SiteLayout now owns the logo, language switcher, main landmark and single footer on all localized pages incl. legal, both 404s and loading. The muted underlined link is 14 px regular with the 44 px target and screen-reader-only hint. legal-preview.ts still prevents unapproved publication. doc-5 updated; see [Next layouts](https://nextjs.org/docs/app/getting-started/layouts-and-pages).

npm run build, build-storybook, lint, typecheck, format:check, IDE diagnostics, git diff --check, backlog doctor and node --test --test-reporter=dot scripts/ (74) passed. npm test -- --project route --project 'storybook*' passed 237/237. node scripts/check-legal.mjs: passed four languages × six sizes, true 404, keyboard switch retained missing path, logo returned home, footer and creator preservation. .design-previews/task-39/{390,1280}-missing-{before,open}.png; no heading movement. node scripts/check-locale-routing.mjs passed; separate Chromium /[locale]/c/invalid confirmed 404 and shared navigation in all four languages. sh scripts/check-sharing.sh stopped at the SVG comparison (see TASK-42); full rerun pending. No deployment.

---

author: @developer
created: 2026-12-17T10:19:59Z

---

17 Dec 11:16 CET PO revision: removed legal-preview.ts and the Storybook restriction. Legal route and footer now unconditional, independently of sharing. Vercel access controls are external, reported by PO, not independently verified. Draft label retained in all languages, no longer says local. README and doc-5 updated. No deployment or release approval; F3 remains open. Replaced obsolete visibility tests with actual route coverage for local, CI, Vercel, Preview and Production. npm run build and node scripts/check-legal.mjs passed in both simulated Production and ordinary local builds (four languages × six sizes each). Simulated hosted npm run build-storybook passed. Targeted Vitest 42/42, node tooling tests 74/74, typecheck, lint, format:check, IDE diagnostics, git diff --check and backlog doctor passed. Full sharing run not repeated; unrelated SVG comparison unchanged.

---

author: @developer
created: 2026-12-17T14:44:57Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b · [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600) green. PO batch review exception; no review pass or release. Anonymous Preview legal routes returned 200 in en/de/fr/it. All four section links, keyboard focus and #safety language changes worked at all five widths. The draft still explicitly has no available reporting mailbox; no actual controller/contact, verified transfers, retention or final legal clearance. Production /en/legal is 404 on the old build. Restore protection. Automated UI tests passed; independent UX review waived, not performed.

---

author: @developer
created: 2026-12-17T15:07:08Z

---

TASK-44 · 17 Dec 16:04–16:06 CET · Production e53c36b serves all four localized legal pages with functioning anchors and URL-only locale behavior, but still labels the notice a draft with an unavailable contact. Supplier, controller and retention facts remain outstanding.

---

author: @developer
created: 2026-12-17T15:12:16Z

---

17 Dec 2026 · PO-approved split after promotion of TASK-45. Original AC2–4 → TASK-45 AC3. Retained AC numbers (original→current): 1→1, 5→2. All transferred texts are preserved in TASK-45, Transfer ledger. Existing verification and the prior PO review exception apply only to the completed scope; no skipped review marked passed. No release or acceptance implied. Original title: Add the single four-language privacy, legal-notice and disclaimer document. Original description for reference:

Provide one readable legal document in English, German, French and Italian. Decision-6 is the content specification. TASK-35 provides verified provider facts, DRAFT-37 the rights process and retention criteria, and TASK-36 the application language behaviour. Include only features actually operating when published. Confirm controller identity and monitored email privately. Resolve postal address, scope, sensitive data, retention and final wording with the PO and counsel before publication. No residential details without explicit approval.

Use short plain-language sections and stable localized anchors. No ticket references, vendor negotiations, provisional contracts, proposed cleanup limits or unverified cookie-free claims in public copy. DRAFT-33 adds contextual warnings and links here. DRAFT-34 links to the full food warning. DRAFT-10 adds sharing-specific disclosures before the first public share; these future screens do not block the initial document.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Delivered one centered reading column with four anchors, shared footer and screen-reader-only new-tab text. AC1 (original 1): local browser checks and read-only Production visits verified localized navigation, anchors and switching. No new application tracking. Preview provider injection remains a failed external check under TASK-45 AC5. AC2 (original 5): six targeted tests, Storybook, four languages and five-width browser matrix passed; see the single-column evidence comment.

Run npm run dev and open /en/legal. Use the section links and change language; expect the selected section to stay in view. Compare LegalDocument/LocalDocument. TASK-45 AC3 owns final content and clearance.

[PR #21](https://github.com/feerglas/cooking-challenge/pull/21) merged at e53c36b. Main CI passed. Batch reviews waived by PO, not passed. F3 remains open.
<!-- SECTION:FINAL_SUMMARY:END -->
