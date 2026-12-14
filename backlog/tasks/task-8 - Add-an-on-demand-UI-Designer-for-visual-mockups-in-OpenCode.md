---
id: TASK-8
title: Add an on-demand UI Designer for visual mockups in OpenCode
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-14T11:38:45Z'
updated_date: '2026-12-14T11:58:44Z'
labels:
  - process
  - agents
dependencies:
  - TASK-5
references:
  - AGENTS.md
  - .opencode/agents/ux.md
  - docs/team.md
documentation:
  - doc-1
  - doc-2
  - doc-4
type: enhancement
ordinal: 8000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner needs to see new visual choices before approving implementation. The existing ux role writes interaction specifications and checks built interfaces, but cannot inspect rendered screens. Add a specialist to the agent workflow, not to the application. This ticket covers the role, handoff, permissions, verification and documentation only. No production changes, actual product mockups, redesign, dark mode implementation, account changes, purchases or paid test calls.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 OpenCode resolves ui-designer as a subagent on opencode/gpt-6.3-astra (Console, outside Go); existing models, roles and review duties remain unchanged. No silent fallback or automatic credit purchase.
- [x] #2 For a full draft, the developer calls ui-designer after ux and before architect for new screens, redesigns, new visual patterns or themes, and explicit PO requests. Routine reuse, minor fixes, backend work and outlines need no visual session. An explicit request rules out the small path.
- [x] #3 Role instructions require responsive, self-contained HTML/CSS mockups under docs/design/ using the linked UX spec and existing visual patterns. Show relevant states and requested themes, name reusable styles, and flag conflicts with approved designs for the PO.
- [x] #4 The role can read relevant project material, but can write only design artifacts under docs/design/. No application, Backlog or configuration edits, shell access or delegation. Verify allowed and denied operations without paid inference.
- [x] #5 The developer uses Playwright in the dev container from TASK-5 to render a disposable fixture at the doc-4 widths. For real drafts the developer hands screenshots to ui-designer for inspection before PO review. Missing access, credits or inspection is reported, never recorded as a pass.
- [x] #6 The developer links the mockup and viewing instructions from the draft. A required mockup missing or blocked prevents readiness. Promotion accepts the linked visual alongside UX. Built work is checked against it, with visual comparison by the PO where ux cannot see the render.
- [x] #7 AGENTS.md, role instructions, team, workflow, setup and quality gates agree on routing, permissions, cost and PO handoff. Acceptance uses offline configuration, instructions and fixture checks, not model-generated output. Document a separately authorized live check.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with the evidence for each acceptance criterion and how to try the result; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Ready: PO promoted, TASK-5 Done, scope and seven criteria checked. Add the on-demand Console role with a narrow file policy; verify resolved configuration offline.
2. Use existing dev Playwright for local previews at doc-4 widths, test a disposable fixture and hand off screenshots for inspection.
3. Align routing, gates and docs; run full checks, get independent reviews and commit only TASK-8. No live inference or account changes.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The concurrent TASK-6 commit 878cc4c included the TASK-8 role count in README.md and the model and UI Designer instructions in docs/setup.md. The remaining changes are in the TASK-8 commit.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-14T11:39:31Z

---

Verdict: changes needed

1. [blocker] Dependencies / AC #5: TASK-5 introduced the project’s Playwright dependency, Chromium install and dev-container browser libraries (7116bed), but it is still In Review and is not listed as a prerequisite. Add TASK-5 as a dependency so doc-1 item 6 keeps this preview work from starting before its tooling is accepted.
2. [suggestion] AC #4–5: Name who runs the preview and who inspects the screenshots. The OpenCode sandbox has no Node or npm (docs/setup.md), so a developer-run preview in the dev container with a screenshot handoff would avoid giving the designer broad shell access.
3. [suggestion] AC #3 and #7: Specify that offline acceptance checks the role instructions and a disposable fixture, not model-generated output. Otherwise a reviewer could require a paid call to prove #3 despite the explicit exclusion in the description.

---

author: @developer
created: 2026-12-14T11:39:50Z

---

1. Fixed: TASK-5 is an explicit dependency; wait for its acceptance before starting.
2. Fixed: the developer runs Playwright in dev and hands screenshots to ui-designer; the role has no shell.
3. Fixed: acceptance tests configuration, instructions and a disposable fixture offline; no paid generation.

---

author: @developer
created: 2026-12-14T11:39:50Z

---

Lesson: Check which ticket supplies preview tooling and specify the offline test and screenshot handoff before requesting review.

---

author: @architect
created: 2026-12-14T11:40:29Z

---

Verdict: pass

---

author: @security
created: 2026-12-14T11:53:04Z

---

Verdict: pass

1. [suggestion] docs/setup.md:41 — Calling the PNGs “local, ignored images” could lead someone to include private content without realizing that live inspection sends image content to the Console model. Distinguish local storage and offline rendering from hosted inspection, and remind the developer to check for fictional data only before handoff.

---

author: @architect
created: 2026-12-14T11:53:14Z

---

Verdict: pass

1. [suggestion] .opencode/agents/ux.md:41,63–65 asks UX to flag visual work but limits the reply to a document ID and question count, even when reusing an unchanged specification. Allow a “visual required” flag in that reply so the developer gets the signal without changing a shared design.

---

author: @reviewer
created: 2026-12-14T11:53:24Z

---

Verdict: pass

1. [suggestion] scripts/preview-design.test.mjs:25–44 checks PNG dimensions but would also pass if the renderer stopped loading the fixture and captured a blank page. Render two different solid backgrounds and assert the PNGs differ at each width to catch that regression without a new dependency.

---

author: @developer
created: 2026-12-14T11:54:17Z

---

Security #5.1 — Fixed: setup distinguishes offline rendering from hosted image inspection and requires checking for fictional data before sending.
Architect #6.1 — Fixed: UX returns a visual-required flag even when reusing an unchanged design.
Reviewer #7.1 — Fixed: the fixture now verifies that different backgrounds produce different PNGs at every width.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Added the on-demand UI Designer, offline preview tools and the visual approval workflow. No product UI or account changes.

Evidence: #1/#4 opencode debug agents | docker compose run --rm -T dev node scripts/check-ui-designer.mjs passed: Console Astra subagent, four existing roles and resolved permission examples (policy simulation). #2/#3 checked AGENTS.md routing, exclusions and UI instructions for standalone HTML, states, themes, reusable styles and conflicts. #5 node --test scripts/preview-design.test.mjs passed 2/2, including PNG dimensions and different backgrounds at all five widths. #6/#7 checked UX and architect instructions, doc-1/2, checklist, team, workflow, gates and setup for inspection, linked PO acceptance, cost and live checks. All three reviews passed; suggestions addressed.

The Mac dev container lacked Chromium; in the OpenCode sandbox dev container node --test scripts/ passed 12/12, npm test 9/9 including four locales, npm run lint, npm run format:check, npm run typecheck and npm run build passed. git diff --check clean. No component changes. Paid Astra not run: excluded; opencode models currently lists no Console Astra.

Try it: sbx exec -it cooking-challenge bash, then run the two offline commands in docs/setup.md → UI Designer. Expect permission confirmation and two passing fixture tests. Use a fresh chat for future drafts; live inspection requires separate authorization and Console access.
<!-- SECTION:FINAL_SUMMARY:END -->
