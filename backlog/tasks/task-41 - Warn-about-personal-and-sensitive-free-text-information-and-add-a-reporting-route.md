---
id: TASK-41
title: >-
  Warn about personal and sensitive free-text information and add a reporting
  route
status: Done
assignee:
  - '@developer'
created_date: '2026-12-17T07:41:24Z'
updated_date: '2026-12-17T15:13:27Z'
labels:
  - frontend
  - security
dependencies:
  - TASK-39
  - TASK-40
documentation:
  - decision-6
  - doc-3
  - doc-4
  - doc-5
  - TASK-39
  - TASK-37
  - TASK-35
  - TASK-40
  - TASK-45
type: feature
ordinal: 41000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Provide the localized free-text warning, visible no-edit and forwarding reminders and fictional reporting exercises. A warning does not replace third-party notice, consent or provider permission. No new consent controls, personal data collection, bulk moderation or automatic inclusion of links in correspondence. The real monitored route and delivery test remain outstanding.

17 Dec PO split: original AC2 → TASK-45 AC4. See the transfer ledger for the complete outstanding scope. F3 remains open.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Before submission in all four languages, put the warning against entering personal or sensitive details about yourself or others in an “i” tooltip immediately after the creator heading. Keep the no-edit reminder visible. When sharing is offered, warn that anyone with the link can read and forward it.
- [x] #2 Demonstrate with fictional cases that reporting leads to TASK-40 assessment of indirect notice, earlier disclosure deadlines, exceptions and escalation, and TASK-37 removal where justified. Link the separate TASK-35 assessment internally without exposing submissions.
- [x] #3 Verify placement, accessible focus and contrast, no overflow and readable text at all doc-4 viewports in all locales. Include Storybook coverage for new components and in-context browser checks.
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
PO revision 17 Dec: use one localized footer link only, with a visually hidden new-tab description. Remove the return link from the legal document; keep four direct sections. Extract a content-agnostic Tooltip with caller-supplied label and text. Check multiple instances, keyboard, pointer, touch, clipping, layout, navigation and form state in four languages.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Security review comment #25 (revision/security/3) incorporated 17 Dec 2026: notice does not resolve provider sensitive-data prohibition; DRAFT-35 tracks contract/control remediation.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-17T07:41:29Z

---

doc-7 20261215-01/F3 — Tracked follow-up from TASK-34 revision (PO 17 Dec 2026): free-text personal/sensitive-data notice and reporting/removal route; required before F3 clears/public launch.

---

author: @developer
created: 2026-12-17T09:30:04Z

---

17 Dec 2026 · Local-only proposal after TASK-39 and TASK-40. The current creator note promises a link that is not returned yet; align this notice with actual behavior until sharing is enabled. Request PO promotion for local placeholder work while those dependencies are still in progress. No review pass, contact verification, release or F3 clearance implied.

---

author: @developer
created: 2026-12-17T09:32:41Z

---

17 Dec 2026 · PO promoted DRAFT-33 for local placeholder work under the combined batch exception. doc-1 and doc-7 checked. TASK-39 and TASK-40 are still in progress; the local page and fictional procedure are available. No review pass or independent release clearance implied. Keep the contact non-operational and links limited to local preview until verified. TASK-35 and F3 remain open.

---

author: @developer
created: 2026-12-17T09:39:30Z

---

20261215-01/F3 · 17 Dec 2026 · legal-privacy-29-37 working tree. In-context preview: node scripts/check-legal.mjs (includes check-creator-notice.mjs) passed en/de/fr/it × five doc-4 sizes plus 640×360. Both links usable by Tab/Enter and touch or pointer, minimum 44px, no referrer/opener, no extra submission, unchanged fictional payload, localized targets after switching. Minimum measured contrast 5.98:1 light, 9.44:1 dark. English link block before/after: 390px (16,712) 358×68 and 1280px (128,644) 1024×44. Captures .design-previews/task-41/{390,1280}-{warning,before,report,returned}.png. Normal build check passed: warning remains; no unavailable document links. See doc-5 and docs/privacy-requests.md; no claim this warning satisfies indirect notice or resolves TASK-35.

Checks: temporary PG17 migration and seed passed. npm test initially failed (server environment unavailable in browser harness, then upper links displaced the illustration control); mocked server-only switch in browser harness, retained real build checks, shortened intro and moved links next to submit. Unchanged picker tests and full rerun passed 313/313 incl. Storybook/axe, four-language validation, empty and multi-course checks. First sizing probe stopped after output; compact sizing probe passed. Initial formatting path glob corrected. node --test scripts/ 73/73, sh scripts/check-privacy.sh, check-locale-routing.mjs, build-storybook, npm run build (opt-in and normal), typecheck, lint, format:check, IDE diagnostics, git diff --check and backlog doctor passed. No existing data accessed. Not run: live mail (no verified address), hosted checks (no authorization), agent reviews and paid design (PO exception).

---

author: @developer
created: 2026-12-17T09:46:00Z

---

Lesson: Check the preferred prominence of the privacy warning and new-tab hint with the PO before finalizing the creator layout. The PO explicitly requests on-demand guidance and a visually hidden link hint; rechecking AC1 and AC4.

---

author: @developer
created: 2026-12-17T09:50:57Z

---

17 Dec 2026 · PO revision · legal-privacy-29-37 working tree. Isolated PG17 db:migrate and db:seed passed. npm test passed 313/313 including accessibility and route tests (also after Storybook config cleanup); node --test scripts/ 73/73. npm run build and npm run build-storybook passed both locally and with simulated Vercel production settings. Local static Storybook includes the legal copy; hosted simulation omitted the draft chunk. See https://storybook.js.org/docs/api/main-config/main-config-vite-final . npm run lint, typecheck, format:check, IDE diagnostics, git diff --check and backlog doctor passed. node scripts/check-locale-routing.mjs passed fresh and legacy. node scripts/check-legal.mjs passed simulated hosted suppression. First local run failed because the new test expected legacy CSS clip; confirmed Tailwind uses clip-path: inset(50%) and checked it, absolute positioning, 1×1 size and hidden overflow. Full rerun passed en/de/fr/it × five doc-4 viewports + 640×360, including error navigation. No live deployment or account checks (scope unverified), mail test (no mailbox), paid mockups or reviews (PO exception). F3 remains open.

AC1/4: hover across button and panel, focus, Tab, activation, Escape, second tap, outside dismissal, geometry and payload checked. CSS 200% tooltip fit at all five doc-4 sizes, normal scale also in short landscape. Minimum measured foreground contrast 5.53:1 light, 6.65:1 dark. Both links kept the hidden accessible description, correct targets and isolation. English link block: 390 (16,668) 358×44; 1280 (128,616) 1024×44. See .design-previews/task-41/{390,1280}-{closed,warning,before,report,returned}.png and doc-5. No claim of end-to-end assistive device or mailbox testing.

---

author: @developer
created: 2026-12-17T09:53:31Z

---

Lesson: Check repeated navigation across the whole screen, including the shared footer, and keep contextual text outside reusable controls.

---

author: @developer
created: 2026-12-17T09:56:33Z

---

17 Dec 2026 · PO footer-only revision · legal-privacy-29-37 working tree. npm test -- --project route --project "storybook*" passed 229/229 incl. axe, multiple independent instances and hidden description. npm test -- legal-preview.test.ts passed 2/2. npm run build, build-storybook, lint, typecheck, format:check, IDE diagnostics and git diff --check passed. node scripts/check-legal.mjs passed all four languages × five doc-4 widths plus 640×360: exactly one footer entry, visually clipped description, keyboard/pointer/touch, intact input, section links and reloads, no #contents return link, 200% reflow, localized errors. No form submission. Disposable DB startup was blocked; used the existing local catalogue read-only for built-page checks. Full database-writing suite not run to avoid changing existing data. No live mailbox, deployment or provider checks; no agent or paid design reviews under PO exception. F3 stays open.

---

author: @developer
created: 2026-12-17T14:44:58Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b · [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600) green. PO batch review exception; no review pass or release. Preview: four languages, five widths. Creator tooltip, single footer, keyboard/touch, new-tab description, retained form and reporting navigation passed. Forwarding notice and no duplicate form links or consent controls confirmed. The legal page says reports cannot yet be sent. AC2 remains incomplete until a real monitored route and delivery test exist. No test mail sent. Automated UI tests passed; independent UX review waived, not performed.

---

author: @developer
created: 2026-12-17T15:07:09Z

---

TASK-44 · 17 Dec 16:04–16:06 CET · Privacy, sharing, safety and footer navigation passed on Production in all four languages. The document says reports cannot yet be sent. Verify monitored delivery before relying on this route.

---

author: @developer
created: 2026-12-17T15:12:18Z

---

17 Dec 2026 · PO-approved split after promotion of TASK-45. Original AC2 → TASK-45 AC4. Retained AC numbers (original→current): 1→1, 3→2, 4→3. All transferred texts are preserved in TASK-45, Transfer ledger. Existing verification and the prior PO review exception apply only to the completed scope; no skipped review marked passed. No release or acceptance implied. Original title: Warn about personal and sensitive free-text information and add a reporting route. Original description for reference:

Before submission explain the free-text risk in the creator flow. TASK-40 owns request intake and the FADP 19(3)–(5)/20 notice or exception assessment for people named by others. The creator warning is neither third-party notice nor consent. TASK-37 supplies exceptional removal; TASK-35 owns contractual suitability and prior-submission assessment. Never imply the warning resolves a provider prohibition.

Give minimal reporting instructions and a monitored route. Do not invite medical details or automatically include the full link or personal text in email, analytics or logs. No bulk moderation, new field caps or mandatory checkbox. Use copy appropriate to the available features; DRAFT-10 activates sharing-specific wording when that feature ships.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the creator warning in the shared tooltip plus forwarding and no-edit reminders. AC1 and AC3 (original 1 and 4): 231 targeted tests and the browser matrix verified copy, keyboard and pointer behavior, layout and contrast. AC2 (original 3): fictional exercises in docs/privacy-requests.md and isolated removal tests cover escalation. Live reporting was not verified and moved to TASK-45 AC4.

Run npm run dev and open /en. Focus the “i”, dismiss with Escape, and follow the footer to Legal notice. Returning preserves edits. Compare Tooltip/Information and Tooltip/Multiple.

[PR #21](https://github.com/feerglas/cooking-challenge/pull/21) merged at e53c36b. Main CI passed. Batch reviews waived by PO, not passed. F3 remains open.
<!-- SECTION:FINAL_SUMMARY:END -->
