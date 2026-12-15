---
id: DRAFT-22
title: Scope the Vercel CLI auth volume to vercel-only runs
status: Draft
assignee: []
created_date: '2026-12-15T08:11:09Z'
labels:
  - outline
  - security
dependencies: []
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The TASK-22 security review (15 December 2026, comment #5) found a hardening gap in the accepted design: compose.yaml mounts the vercel-cli volume — the Vercel CLI's auth.json, a token with account-wide access — into every run of the dev service, so any code executing in a dev container (npm test, next build, a compromised dependency) can read it. The exposure is bounded today by the settle window, npm 11 denying install scripts by default, and, in agent sessions, the sandbox network policy blocking egress to hosts it does not allow; TASK-22 kept the single dev service because its accepted specification pinned the CLI as runnable through the dev container like everything else. This ticket proposes the scoping the review suggested — a dedicated compose service (same image, DEV_CONTAINER marker, the auth volume mounted) used only by vercel login, link and the env pulls, so the token is absent from every unrelated dev-container run — or an equivalent per-run volume override. It amends decision-1's TASK-22 paragraph and the README/setup wording, which are deliberately service-agnostic today. The Product Owner decides whether the extra service definition and the small divergence from the recorded single-container shape are worth the reduced exposure.
<!-- SECTION:DESCRIPTION:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->
