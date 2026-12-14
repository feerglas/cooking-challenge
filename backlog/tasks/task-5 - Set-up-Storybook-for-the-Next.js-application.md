---
id: TASK-5
title: Set up Storybook for the Next.js application
status: To Do
assignee: []
created_date: '2026-12-13T07:45:30Z'
updated_date: '2026-12-14T10:00:02Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 makes Storybook the place interface components are built and reviewed, and the Definition of Done requires a story for every new or changed component at every viewport in doc-4. Without this ticket no component ticket can pass that gate.

Setup covers the framework, the accessibility, viewport and docs addons with one preset per viewport in doc-4, the Tailwind stylesheet in the preview, and a decorator providing `NextIntlClientProvider` with a mocked `next/navigation`. Stories also run as tests through the Vitest addon. Publishing the static build belongs to the Vercel ticket.

Out of scope: the real components, which are the three component tickets that follow.

Order: after the scaffold, before any component.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 npm run storybook serves on port 6006 and npm run build-storybook writes storybook-static
- [ ] #2 .storybook/main.ts uses the @storybook/nextjs-vite framework, verified compatible with the application's pinned Next.js major (decision-1 as amended on 14 December 2026), and the docs addon is enabled
- [ ] #3 The viewport addon carries one preset per viewport in doc-4, named as the document names them
- [ ] #4 An Example component's story renders its translated text at all five presets, and a locale toolbar switches it between en, de, fr and it
- [ ] #5 A story that calls usePathname and useParams renders through a mocked next/navigation
- [ ] #6 The accessibility addon runs on the Example story and reports no violations
- [ ] #7 npm test runs stories through the Vitest addon and fails when a story throws
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:56Z

---

Verdict: pass

1. [suggestion] decision-1 requires the accessibility addon and the description names it, but no acceptance criterion checks it: AC #2 covers the docs addon, AC #3 the viewport addon. Add it to AC #2, because doc-2 item 4 depends on it.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #6 now requires the accessibility addon to run on the Example story and report no violations.

---
<!-- COMMENTS:END -->
