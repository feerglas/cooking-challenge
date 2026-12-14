---
id: DRAFT-1
title: Create the hosted remote and connect the Vercel projects
status: Draft
assignee: []
created_date: '2026-12-13T07:08:40Z'
updated_date: '2026-12-13T07:26:51Z'
labels:
  - infrastructure
dependencies: []
documentation:
  - doc-3
  - decision-1
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repository has no git remote (`git remote -v` is empty) and every ticket in decision-1 assumes deployments from git, so nothing can reach Vercel until a hosted remote exists. This ticket covers the accounts and wiring only: the Product Owner creates the GitHub repository and the Vercel projects, because both are their accounts, and the agent prepares whatever can be prepared in the repository.

Decision-1 records the target: one Vercel project for the application and a second static project for Storybook, Production from `main`, Preview from pull requests.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 git remote -v lists a hosted origin and main is pushed to it
- [ ] #2 One Vercel project serves the application and a second serves the Storybook static build, both connected to that repository
- [ ] #3 A push to main produces a Production deployment and a pull request produces a Preview deployment
- [ ] #4 README names both projects and explains how a change reaches production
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
