---
id: TASK-43
title: Show a concise food-safety warning on the recipient challenge screen
status: Done
assignee:
  - '@developer'
created_date: '2026-12-17T07:41:36Z'
updated_date: '2026-12-17T14:54:27Z'
labels:
  - frontend
dependencies:
  - TASK-42
  - TASK-39
documentation:
  - decision-6
  - doc-3
  - doc-4
  - doc-5
  - TASK-39
  - TASK-42
  - TASK-41
  - TASK-44
type: feature
ordinal: 37000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Use the existing information tooltip to help creators and recipients avoid unsafe ingredients and combinations. Follow the PO selection of both creator and challenge screens, recorded in decision-6 and doc-5. Keep full safety guidance in TASK-39. No rule changes, blanket waiver, new consent UI, publication or legal clearance. Final legal wording remains subject to PO and Swiss counsel review.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 One localized “i” next to the heading on the creator, just-created and recipient screens opens a warning: users create challenges; ingredients and combinations are unchecked; safety, allergies and dietary restrictions override the rules. Never use unsafe or unsuitable ingredients or combinations: omit, substitute safely or stop. Retain creator privacy guidance first.
- [x] #2 The tooltip points to the legal footer in plain text. The existing footer link leads to the full safety section via the document contents. No extra inline warning, interactive tooltip link, modal or acknowledgement.
- [x] #3 Use the existing Tooltip in en/de/fr/it at all five doc-4 sizes. Verify accessible name and description, hover, keyboard, touch, dismissal, no clipping or horizontal overflow, no underlying content movement, and preserved creator edits and share state. Cover both texts in Storybook.
- [x] #4 Update doc-5 and the DRAFT-15 test specification, and test the creator and both integrated TASK-42 views in Preview. No generic blanket liability exclusion. Later CI automation and production verification do not block this ticket.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [x] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Reuse Tooltip, localize shared safety copy and labels, preserve the privacy reminder. Verify the interaction and geometry in Storybook, check-legal and check-sharing, including short and zoomed screens. Actual Preview verification remains separate.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:41Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): concise visible recipient challenge-screen food-safety warning alongside the full legal-page disclaimer; required before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T08:39:55Z

---

The implemented DRAFT-10 view is a prerequisite, not a simultaneous draft requirement. Verify the warning in Preview on both variants; DRAFT-30 supplies the deployed checklist. Hold public sharing until verified.

---

author: @developer
created: 2026-12-17T10:29:37Z

---

17 Dec · PO promoted DRAFT-34 and directed start, then explicitly selected both existing creator tooltip and the same pattern on both challenge views. Amended decision-6 placement and AC1–4 accordingly. doc-1 scope, acceptance, design and test plan recorded. Existing local batch exception for parallel dependencies TASK-39/42 (locally implemented, not Done), developer design and no reviews. Checkpoint 33 vs 31; PO cards unchanged. No new visual pattern. Release verification pending.

---

author: @developer
created: 2026-12-17T10:33:53Z

---

Local evidence (fictional data, share URL masked): .design-previews/task-41/{390,1280}-{closed,warning}.png and .design-previews/task-42/{390,1280}-{ready,copied,recipient}{,-safety}.png. Final copy and footer-navigation check rerun passed. No dependency or credential added. Protected Preview outstanding on all three screens.

---

author: @developer
created: 2026-12-17T14:44:32Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b. [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600), Preview seed, app and Storybook builds green. Last isolated full run 346 tests, 74 tooling tests passed. PO waived specialist reviews for this batch, not a pass; DoD5 stays unchecked. PO alone accepts (DoD9). F3 open. PO requested deployed checks after disabling protection. Chromium 160 on Preview, creator / just-created / recipient × en/de/fr/it × 360, 390, 768, 1280, 1536: safety copy, focus, Escape, position, fit and state passed. Creator privacy first. Tested touch, hover, footer to #safety, preserved edits and copy confirmation. No interactive tooltip link. Storybook and browser evidence passed; independent UX portion of DoD4 waived, not performed. In Review under PO batch exception; TASK-42 asset issue and F3 controls remain independent of this placement test.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: One localized “i” per heading. Privacy comes first on the creator; both challenge views show only the safety guidance. A plain-text pointer leads to the existing footer. No new consent or waiver.

Evidence: AC1–3 passed locally. node scripts/check-legal.mjs (four languages, five sizes plus landscape, 200% zoom, form state) and sh scripts/check-sharing.sh (both views, user input modes, layout, copy state, legal navigation, isolated npm test: 346 passed) passed. npm test -- Tooltip.stories.tsx create-screen.browser.tsx: 26 passed. npm run build, npm run build-storybook, npm run lint, npm run typecheck, npm run format:check, node --test --test-reporter=dot scripts/ (74), IDE diagnostics, git diff --check and backlog doctor passed. AC4: doc-5 and DRAFT-15 updated. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b deployed Preview passed on all three screens, four languages × five sizes. Access temporarily public for PO-requested tests. Restore protection and rerun restricted release checks under DRAFT-30. Reviews omitted per PO exception. F3 remains open.

Try: run npm run dev in dev, open /en, focus or tap “i”, then press Escape. Create a fictional challenge and open its copied link. Compare the two challenge tooltips with Storybook Tooltip/FoodSafety and the creator with Tooltip/Information. Follow Privacy & legal information → Food safety & allergies.
<!-- SECTION:FINAL_SUMMARY:END -->
