---
id: DRAFT-3
title: Scaffold the Next.js application
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:52Z'
labels:
  - scaffold
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 fixes the application stack but the folder holds no application code. This ticket creates the skeleton every later ticket builds on: Next.js 15 on the App Router with TypeScript, React 19 and Tailwind CSS 4, the locale segment in the route tree, and the scripts that the Definition of Done expects.

Layout to create: `src/app/[locale]/` for routes, `src/components/` for presentational components, `src/db/` for the data-access module, `messages/` for the four catalogues, `data/` for the ingredient catalogue, and a committed `.env.example` beside a git-ignored `.env.local`.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 npm run dev serves a placeholder page
- [ ] #2 npm run lint, npm run typecheck, npm test and npm run build all pass
- [ ] #3 Routes live under src/app/[locale] and a bare request resolves to a locale
- [ ] #4 A deliberate type error fails npm run typecheck and a deliberate lint error fails npm run lint
- [ ] #5 package.json declares Node 22 in engines and a git-ignored .env.local beside the committed .env.example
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
