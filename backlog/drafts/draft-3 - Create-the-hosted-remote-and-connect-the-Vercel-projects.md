---
id: DRAFT-3
title: Create the hosted remote and connect the Vercel projects
status: Draft
assignee: []
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-13T17:19:19Z'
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
The repository has no git remote (`git remote -v` is empty), so nothing can reach Vercel. This ticket covers accounts and wiring only; the first green deployment is proven by the tickets that land the application and the Storybook build, not by this one.

Ownership is split because the accounts are the Product Owner's and the configuration is the agent's.

Out of scope: the Neon database, application code, Storybook content, and any custom domain.

Order: after the scaffold and Storybook, so the first deployment has something to build; before the database ticket, because the Vercel projects hold its environment variables.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The Product Owner creates the hosted repository and the two Vercel projects; the agent adds the remote, pushes main and configures both projects
- [ ] #2 Both projects are connected to the repository; the app project uses the default Next.js build and the Storybook project uses npm run build-storybook with storybook-static as output
- [ ] #3 Both projects build on Node 26.15.0 from .nvmrc and engines.node, and a build attempted with another version fails
- [ ] #4 Preview deployments are enabled for pull requests on both projects
- [ ] #5 README names both projects and the branch-to-environment mapping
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
created: 2026-12-13T09:59:47Z

---

Verdict: changes needed

1. [blocker] The acceptance criteria need artifacts from tickets that come later in the advertised order: AC #2 needs the Next.js scaffold (DRAFT-5) and npm run build-storybook (DRAFT-6), AC #3 needs .nvmrc (DRAFT-2) and engines.node (DRAFT-5). At position 3 the ticket cannot be finished as written, and dependencies is empty, so doc-1 item 6 cannot be checked. Either move it after DRAFT-5 and DRAFT-6, or split it: remote and projects now, first green build in the scaffold and Storybook tickets.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [blocker] Fixed: the ticket moved after the scaffold and Storybook, now promotion position 6, so AC #2 and #3 have their inputs.
Dependencies are still not set as IDs. I tested promotion on a copy of the board: a draft dependency on DRAFT-18 stayed DRAFT-18 after that draft became TASK-3, so a draft-level link dangles. The order is therefore in the description and the README table; set the real dependencies when promoting, when task IDs exist.

---

author: @architect
created: 2026-12-13T10:12:08Z

---

Verdict: pass

---

author: @setup
created: 2026-12-13T17:19:19Z

---

Open question for the Product Owner, to settle before this draft is promoted.

Today the agent commits finished work to main before the Product Owner accepts it (AGENTS.md, Workflow step 5). Once main deploys to production, work that is not yet accepted would go live.

Proposal: one branch per ticket, pushed so that Vercel builds a preview. The final summary gives the preview link, and the branch is merged to main when the Product Owner moves the ticket to Done. If accepted, this ticket needs an acceptance criterion for it and a change to Workflow step 5 in AGENTS.md.

---
<!-- COMMENTS:END -->
