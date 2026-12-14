---
id: DRAFT-19
title: Add an on-demand UI Designer for visual mockups in OpenCode
status: Draft
assignee: []
created_date: '2026-12-14T11:38:45Z'
updated_date: '2026-12-14T11:40:29Z'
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
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner needs to see new visual choices before approving implementation. The existing ux role writes interaction specifications and checks built interfaces, but cannot inspect rendered screens. Add a specialist to the agent workflow, not to the application. This ticket covers the role, handoff, permissions, verification and documentation only. No production changes, actual product mockups, redesign, dark mode implementation, account changes, purchases or paid test calls.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 OpenCode resolves ui-designer as a subagent on opencode/gpt-6.3-astra (Console, outside Go); existing models, roles and review duties remain unchanged. No silent fallback or automatic credit purchase.
- [ ] #2 For a full draft, the developer calls ui-designer after ux and before architect for new screens, redesigns, new visual patterns or themes, and explicit PO requests. Routine reuse, minor fixes, backend work and outlines need no visual session. An explicit request rules out the small path.
- [ ] #3 Role instructions require responsive, self-contained HTML/CSS mockups under docs/design/ using the linked UX spec and existing visual patterns. Show relevant states and requested themes, name reusable styles, and flag conflicts with approved designs for the PO.
- [ ] #4 The role can read relevant project material, but can write only design artifacts under docs/design/. No application, Backlog or configuration edits, shell access or delegation. Verify allowed and denied operations without paid inference.
- [ ] #5 The developer uses Playwright in the dev container from TASK-5 to render a disposable fixture at the doc-4 widths. For real drafts the developer hands screenshots to ui-designer for inspection before PO review. Missing access, credits or inspection is reported, never recorded as a pass.
- [ ] #6 The developer links the mockup and viewing instructions from the draft. A required mockup missing or blocked prevents readiness. Promotion accepts the linked visual alongside UX. Built work is checked against it, with visual comparison by the PO where ux cannot see the render.
- [ ] #7 AGENTS.md, role instructions, team, workflow, setup and quality gates agree on routing, permissions, cost and PO handoff. Acceptance uses offline configuration, instructions and fixture checks, not model-generated output. Document a separately authorized live check.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with the evidence for each acceptance criterion and how to try the result; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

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
<!-- COMMENTS:END -->
