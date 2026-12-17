---
id: TASK-29
title: Add a Technical Lead to check end-to-end delivery across tickets
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-15T11:53:37Z'
updated_date: '2026-12-17T15:26:05Z'
labels:
  - process
  - agents
dependencies: []
references:
  - AGENTS.md
  - .opencode/agents/
  - docs/workflow.md
  - docs/team.md
documentation:
  - doc-1
  - doc-2
  - doc-3
  - doc-7
priority: high
type: enhancement
ordinal: 26000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The team completed schema, migration and local seeding work without assigning hosted catalogue initialization until the Product Owner noticed. Add a fresh, independent completeness check that follows a real user outcome across decisions, tickets and releases. It should catch missing work, not duplicate architecture or code review. Scope: OpenCode role, workflow, gates, documentation and checks. No product code, deployments, account changes or automatic changes to approved tickets. The first audit reports findings separately; fixing them is not part of this ticket.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 OpenCode resolves tech-lead on opencode-go/deepseek-v4.1-flash#high for reviews and audits. It reads project and Backlog material and researches public sources under the shared web rules. No edits, delegation, approvals, status changes or execution of changes. It authors the review; the developer posts its exact verdict and findings as one attributed @tech-lead comment.
- [x] #2 A fresh tech-lead session reviews full drafts and linked decisions after the architect and built work after applicable specialist reviews, before PO handoff. For standalone proposals the developer supplies a tracking draft or task before review for the verdict, response and re-review. Preserve the two-round escalation rules. Outlines wait; genuinely small work retains its existing path with the developer checking completeness.
- [x] #3 Each review assumes all stated criteria passed and asks what would still fail for a user. Trace prerequisites and downstream consumers against the brief, decisions, board and evidence, including fresh installs, data, configuration, release order, local/CI/Preview/Production differences, manual PO actions, failure and recovery as applicable.
- [x] #4 Findings identify evidence, user impact, owner and next action. Necessary excluded work must have a tracked destination and order; flag missing ownership, stale IDs and contradictions. Block readiness or release when a required outcome is uncovered; distinguish safe later work. The developer tracks follow-ups and escalates scope decisions to the PO.
- [x] #5 An initial cross-ticket audit before the next feature, then every five completed tickets or on PO request, reports gaps and affected IDs without editing the audited tickets. Document how to invoke it and track the last audit so it is not repeated unnecessarily.
- [x] #6 AGENTS.md, role instructions, team, workflow, setup, quality gates, doc-1, doc-2 and the board checklist agree on ownership and review timing. Keep existing specialist duties, models and PO-only acceptance intact.
- [x] #7 Offline checks verify model, effort and permissions, including denial of Backlog edits even when combined with a comment. Controlled acceptance examples cover local-only seeding without a hosted owner (block), hosted ownership with an unresolved dependency (flag ordering, not ownership) and an owned, ordered and verified release (no seed finding).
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
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add the read-only DeepSeek high subagent, update dispatch, approval gates and audit checkpoint guidance.
2. Check resolved routing and permissions, exercise three controlled releases and run the initial audit separately.
3. Run project checks and independent specialist and completeness reviews, then hand off via PR.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T11:55:10Z

---

Verdict: changes needed

1. [blocker] AC #2: A standalone proposal with no linked ticket has nowhere to record the verdict, developer response or second review required by docs/team.md:19–22. Backlog.md 1.57.4 has no decision comment command (backlog decision edit --help), so require the developer to supply a tracking draft or task for that discussion before requesting review.
2. [suggestion] AC #1/#7: Include a negative check for a review comment combined with a status or specification change in one command. Backlog accepts both together, and [OpenCode permissions](https://opencode.ai/docs/permissions/) match command text, so allowing a comment prefix alone would not enforce the write limit.
3. [suggestion] AC #5/#7: Use a controlled example for the covered release. TASK-27 owns hosted seeding but its dependency graph still reports DRAFT-11 as unknown, so a live review should flag stale ordering under AC #4 without reporting a missing seed owner.

---

author: @developer
created: 2026-12-15T11:55:30Z

---

1. Fixed: standalone proposals require a tracking ticket for all review rounds.
2. Fixed: the lead is read-only; the developer records its verdict verbatim. Include a mixed comment and edit denial check.
3. Fixed: use three controlled cases and distinguish missing ownership from broken ordering.

---

author: @developer
created: 2026-12-15T11:55:30Z

---

Lesson: Specify where a read-only reviewer records findings and how its verdict reaches the board for each review type.

---

author: @architect
created: 2026-12-15T11:56:24Z

---

Verdict: pass

References: [OpenCode permissions](https://opencode.ai/docs/permissions/), [model variants](https://opencode.ai/docs/models/#variants), [Go model availability](https://opencode.ai/docs/console/go/).

---

author: @architect
created: 2026-12-15T12:09:03Z

---

Verdict: pass

1. [suggestion] doc-7, “Before the affected work”: DRAFT-15 mentions DRAFT-11 only in historical comments (lines 61 and 70). Its active order names the CI workflow but dependencies are empty; point the developer at the missing dependency on TASK-26 rather than old comments, so future audits can verify the order.

References: [OpenCode subagents and model variants](https://opencode.ai/docs/agents/), [permission precedence](https://opencode.ai/docs/permissions/).

---

author: @reviewer
created: 2026-12-15T12:09:09Z

---

Verdict: pass

1. [suggestion] scripts/check-ui-designer.mjs:102–104: Add a denial case using the actual attributed prefix `--comment-author @tech-lead --comment test -s Done`. The current cases start with `--comment test`, so an accidental [OpenCode permission](https://opencode.ai/docs/permissions/) allowing only the attributed prefix could admit a status change without failing the check.

Reference: [OpenCode model variants](https://opencode.ai/docs/models/#variants).

---

author: @developer
created: 2026-12-15T12:09:36Z

---

Architect 1. Fixed: doc-7 points to the missing structured TASK-26 dependency, not historical comments.
Reviewer 1. Fixed: added the attributed comment plus status edit denial; resolved permissions, lint and formatting passed.

---

author: @tech-lead
created: 2026-12-15T12:14:07Z

---

Verdict: pass

1. [suggestion] `.opencode/agents/tech-lead.md:5–69` and `scripts/check-ui-designer.mjs:77–111`: the lead can read CI, Compose and Dockerfiles, but not `.nvmrc`, `.npmrc` or `.vercel/repo.json`, so a fresh-install, toolchain or env-pull audit must ask the developer for those committed configuration files. Developer: add explicit read allows for them after the `.env*` deny and cover them in the offline permission check before the next audit that checks a fresh install; the role’s fallback to ask for inaccessible evidence already prevents a false pass.

References: [OpenCode permissions](https://opencode.ai/docs/permissions/), [agent files and model variants](https://opencode.ai/docs/agents/).

---

author: @developer
created: 2026-12-15T12:14:13Z

---

1. Not fixed: keep the read allowlist narrow. package.json and the toolchain tests already describe the expected pins, and the developer can supply specific evidence for additional files without granting persistent access to potential registry credentials or deployment identifiers.

---

author: @developer
created: 2026-12-16T11:16:26Z

---

doc-7 20261216-01/F5b — Pending PO decision on allowing tech-lead read access to .nvmrc, .npmrc and .vercel/repo.json; see DRAFT-28.

---

author: @developer
created: 2026-12-17T15:26:05Z

---

20261216-01/F5b · 17 Dec 2026 · PO approved the three read additions in chat. Resolved OpenCode rules tested offline with scripts/check-ui-designer.mjs: .nvmrc, .npmrc and .vercel/repo.json readable, edits denied, adjacent private paths and shell still denied. https://opencode.ai/docs/permissions/ · No delegated review requested for this batch.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added a read-only Technical Lead for end-to-end reviews and delivery audits. No application, account or other model changes.

Evidence: #1/#7 OpenCode 2.5.0 reload and debug agents piped into check-agent-models.mjs and check-ui-designer.mjs passed: Go Flash #high, seven routes, no shell or mixed edits, environment files denied but TASK-22 title readable. #2/#6 checked role routing, rules, docs, gates and checklist: fresh lead after specialists, small exception, two rounds, PO acceptance. Reviewer, architect and final live lead passed; verdict recorded verbatim. #3/#4 live lead blocked missing hosted seeding, flagged a stale prerequisite with an owner and passed the verified release. #5 initial audit and 25-Done checkpoint in doc-7; no audited tickets edited.

Passed in dev: npm test (218), node --test scripts/ (65), npm run lint, format:check, typecheck and build. IDE diagnostics clean; git diff --check passed.

Try: sbx run --name cooking-challenge, /new, ask Build to run a Technical Lead delivery audit. Expect findings and a new doc-7 checkpoint, no audited ticket edits. Or read doc-7 on the board without another run. [PR #14](https://github.com/feerglas/cooking-challenge/pull/14) · [Vercel preview](https://cooking-challenge-git-task-29-te-a0a772-yves-tscherrys-projects.vercel.app) (unchanged UI).
<!-- SECTION:FINAL_SUMMARY:END -->
