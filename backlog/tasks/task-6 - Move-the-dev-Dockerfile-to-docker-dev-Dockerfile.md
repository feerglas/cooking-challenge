---
id: TASK-6
title: Move the dev Dockerfile to docker/dev/Dockerfile
status: To Do
assignee: []
created_date: '2026-12-14T11:22:02Z'
updated_date: '2026-12-14T11:22:12Z'
labels:
  - small
dependencies: []
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The board image already follows a layout convention: compose builds it from docker/backlog/Dockerfile. The development container is the outlier: its Dockerfile.dev sits at the repository root. The Product Owner wants the layout consistent, so the file moves to docker/dev/Dockerfile.

What moves and what must not: the file moves unchanged (git mv keeps the history readable), and compose.yaml's dev service only changes its dockerfile: entry to the new path while keeping the repository root as the build context — the Dockerfile COPYs .nvmrc from the context, so narrowing the context to docker/dev would break the build. The image name dev-agents-dev:26.15.0 stays; nothing about the built image changes.

Current documentation that names the old path is updated (README.md and docs/setup.md). Historical records are preserved as history: the accepted decision-2 and the TASK-3 and TASK-5 ticket comments keep saying Dockerfile.dev, and this ticket does not correct them — the rename is recorded here instead.

Coordinate with DRAFT-19 if both are promoted: both touch the dev service in compose.yaml.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The dev image builds from docker/dev/Dockerfile with the file content unchanged from the moved Dockerfile.dev, and Dockerfile.dev no longer exists at the repository root
- [ ] #2 compose.yaml's dev service keeps the repository root as its build context and names docker/dev/Dockerfile as its dockerfile
- [ ] #3 docker compose build dev succeeds and the rebuilt container behaves exactly as before: node -v prints v26.15.0 and the toolchain test and full test suite pass inside it
- [ ] #4 README.md and docs/setup.md name the new path, and a repository search finds Dockerfile.dev only in historical records
- [ ] #5 Historical records stay untouched: no accepted decision record and no other ticket's comments or summaries are edited (this ticket's own record is the only backlog file that changes)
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
