---
id: TASK-17
title: Create the hosted remote and connect the Vercel projects
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-14T14:36:09Z'
labels:
  - infrastructure
  - process
dependencies:
  - TASK-4
  - TASK-5
documentation:
  - doc-3
  - decision-1
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repository has no git remote (`git remote -v` is empty), so nothing can reach Vercel. This ticket covers accounts and wiring, plus the one change to Workflow step 5 in AGENTS.md that the wiring makes necessary — hence the process label; the first green deployment is proven by the tickets that land the application and the Storybook build, not by this one.

Ownership is split because the accounts are the Product Owner's and the configuration is the agent's.

The Product Owner settled the branch question on 14 December 2026: from the first ticket promoted after this one, finished work goes on one branch per ticket with one pull request; Vercel builds the preview from that pull request, the final summary gives its link, and the pull request is merged to main only when the Product Owner moves the ticket to Done. This ticket records that workflow in Workflow step 5 of AGENTS.md, so production only ever deploys accepted work. This ticket itself still pushes main, because production has to exist before any preview can.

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
- [ ] #6 Workflow step 5 in AGENTS.md is rewritten to the accepted branch workflow: finished work goes on one branch per ticket with one pull request, Vercel builds the preview from the pull request and the final summary gives its link, the pull request is merged to main only after the Product Owner moves the ticket to Done, and the current sentences that commit work straight to the local main and forbid pushing are replaced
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Research repo state (.nvmrc, engines.node, scripts, AGENTS.md step 5) and sandbox Git/GitHub access. 2. Ask the Product Owner for the hosted repo URL, the two Vercel project names, and how the agent configures the projects (token or applied dashboard settings). 3. Rewrite Workflow step 5 in AGENTS.md to the accepted branch-per-ticket pull-request workflow. 4. Add the missing engines.node pin and a check tying it to .nvmrc if absent. 5. Add the README section naming both projects and the branch-to-environment mapping. 6. Run lint, format, type checks, tests and build in the dev container. 7. Add the remote, push main. 8. Reviews, final summary, In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Repo side built: step 5 rewritten in AGENTS.md (branch per ticket, one pull request, preview from it, agent merges to main only after Done); docs/workflow.md steps 4-5, docs/setup.md Git section and the removed 'Not set up yet' remote bullet, and a README Deployment section naming both projects and the branch mapping; toolchain tests gained the engines.node-matches-.nvmrc assertion. Checks in the dev container: format, lint, typecheck, node --test scripts/ (25 pass), npm test (9 pass), next build, build-storybook (storybook-static) all green. Waiting on the hosted repo URL to add the remote and push main; Product Owner creates both Vercel projects from the handed-over settings.
<!-- SECTION:NOTES:END -->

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

author: @developer
created: 2026-12-14T14:11:37Z

---

Decision recorded for the Product Owner, 14 December 2026: the open question is settled as branch-per-ticket. AC #6 added; the ticket carries the AGENTS.md change, and the branch rule takes effect with the first ticket promoted after this one, since no preview can exist before the projects do. Dependencies set to the scaffold (TASK-4) and Storybook (TASK-5), which are both Done.

---

author: @architect
created: 2026-12-14T14:19:27Z

---

Verdict: changes needed

1. [blocker] AC #6 has a branch pushed so Vercel builds a preview whose link the final summary gives, but AC #4 and the hosting row of decision-1 promise previews for pull requests, and the amended text never opens one; it also names no actor or trigger for the merge to main. Pin one mechanism: a pull request per ticket branch, merged at Done, or a plain branch push whose preview this ticket proves by pushing a test branch while it configures the projects.
2. [blocker] AC #6 changes AGENTS.md, but the draft carries no process label. Workflow step 6 says this file changes only through a draft labelled process, and TASK-11 one day earlier set that precedent; its scope note reads: it touches AGENTS.md, hence the process label. Add the label to this draft or split AC #6 into a process draft of its own; either way the settlement recorded in comment #5 stands.
3. [suggestion] The first description paragraph still says this ticket covers accounts and wiring only, which AC #6 contradicts. The third paragraph explains the inclusion, so extend the scope sentence to name the AGENTS.md change rather than leave the boundary statement false.
4. [suggestion] AC #6 should require the rewritten step 5 to replace the current commit-to-the-local-repository and never-push-unless-an-accepted-ticket-says-so sentences; left in place beside the branch rule they would make step 5 forbid what it also requires.

---

author: @developer
created: 2026-12-14T14:20:50Z

---

Architect review of 14 December 2026 answered, finding by finding:
1. Fixed: AC #6 pins the pull request as the mechanism — one branch and one pull request per ticket, the preview builds from the pull request (matching AC #4 and the hosting row of decision-1), and the merge to main happens only after the Product Owner moves the ticket to Done. The plain-branch-push alternative was not taken because AC #4 already promises previews for pull requests.
2. Fixed: the draft carries the process label alongside infrastructure, following the TASK-11 precedent of one ticket labelled process for the AGENTS.md change it touches. No split: the branch rule needs the previews this ticket wires, so a separate process ticket would have to be promoted and finished in the same window to take effect with the next ticket.
3. Fixed: the scope sentence now names the Workflow step 5 change instead of claiming accounts and wiring only.
4. Fixed: AC #6 requires the rewrite to replace the sentence that commits work straight to the local main and the rule that forbids pushing, not to keep them beside the branch workflow.

---

author: @architect
created: 2026-12-14T14:22:54Z

---

Verdict: pass

---
<!-- COMMENTS:END -->
