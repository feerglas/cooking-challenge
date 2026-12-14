---
id: DRAFT-4
title: Set up Storybook for the Next.js application
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:52Z'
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
decision-1 makes Storybook the place interface components are built and reviewed, and the Definition of Done now requires a story for every new or changed component. Without this ticket no component ticket can pass that gate.

Setup covers the framework `@storybook/nextjs-vite`, the accessibility, viewport and docs addons, the Tailwind stylesheet imported once in the preview, and a decorator that provides `NextIntlClientProvider` with a mocked `next/navigation`. Stories are also run as tests through the Vitest addon, and the static build is what the second Vercel project publishes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 npm run storybook serves on port 6006 and npm run build-storybook writes a static build
- [ ] #2 A sample story renders at every viewport in doc-4 and can be switched between all four locales
- [ ] #3 The accessibility addon reports no violations for the sample story
- [ ] #4 npm test runs stories through the Vitest addon and fails when a story throws
- [ ] #5 README explains how to add a component together with its story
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
