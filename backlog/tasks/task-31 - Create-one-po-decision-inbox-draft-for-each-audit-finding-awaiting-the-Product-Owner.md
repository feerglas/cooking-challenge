---
id: TASK-31
title: >-
  Create one po-decision inbox draft for each audit finding awaiting the Product
  Owner
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-15T14:55:24Z'
updated_date: '2026-12-15T15:04:53Z'
labels:
  - process
  - agents
dependencies:
  - TASK-30
references:
  - AGENTS.md
  - docs/workflow.md
documentation:
  - doc-7
priority: high
type: enhancement
ordinal: 28000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Make pending audit decisions visible in Backlog Drafts without requiring the PO to search doc-7. The developer maintains the inbox during existing follow-up. Decision cards ask a question; they are not work approvals or release exceptions. No app, background service, model or review policy changes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 On audit follow-up and resumption, show exactly one active draft labelled po-decision for each latest pending PO finding. Match the full doc-7 key and subject, not reused draft numbers. Reuse the four existing cards and repair missing links without duplicates.
- [x] #2 Each card names the question, recommendation, affected work, timing, manual action if any and reply instructions. Link the card and doc-7 in both directions. Keep decision cards separate from implementation drafts and never promote them as work.
- [x] #3 Process explicit PO responses from chat or confirmed PO comments at the next workflow entry. Record the decision and evidence in doc-7 before archiving a fully answered card; keep unresolved actions visible. Require reasons for rejection or deferral and a revisit trigger for deferral; restore due questions. Missing, ambiguous or conflicting replies stay open.
- [x] #4 Approval permits only the proposed action. Never infer approval from a label, promotion, archival or silence. Preserve existing review, ticket and release gates. Document how to find and answer cards; verify replay, revised proposals, partial responses and archive/reopen without changing real decisions.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Independent reviews resolved, then tech-lead delivery review including doc-7 (small: reviewer and developer completeness check); verify applicable holds before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Integrate the PO inbox with developer workflow entry and existing audit follow-up; document responses and card lifecycle.
2. Verify all four current cards, then exercise replay, revision, partial replies and archive/reopen using only fictional decisions.
3. Check formatting, board integrity and hand off the isolated change.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:57:40Z

---

PO requested a one-ticket fast lane with no reviewer calls. The dependency is Done and no delivery hold applies. No reviewer verdict is claimed; standing review and release rules remain unchanged.

---

author: @developer
created: 2026-12-15T15:04:53Z

---

2026-12-15: The Product Owner explicitly accepted TASK-31 in chat, authorized moving it to Done, checking the outstanding boxes and merging PR #16, and requested no independent review for this ticket. DoD #5 closed by one-ticket PO waiver, not a reviewer pass. No doc-7 hold applies to this process change. No inbox decision, release exception or standing review policy changed.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Build maintains one PO decision draft per pending audit question during active sessions. No background service or application changes.

#1–2: the latest doc-7 entries and four live cards (DRAFT-23–26) matched by key, subject and reciprocal links. All four decisions remain open.

#3–4: disposable Backlog 1.57.4 exercises confirmed replay without duplicates, revised proposals retaining comments, partial replies staying open, and deferral recorded before archival. Three archive/reopen cycles reused the same draft ID with distinct titles and no inherited answers. No real decisions were made.

Passed: backlog doctor, npm run format:check, IDE diagnostics, git diff --check, GitHub CI and both Vercel previews on the implementation commit. App tests, lint, typecheck and build not run locally (documentation and board only, doc-2). DoD #5: waived by the Product Owner for TASK-31 only; no independent review or reviewer verdict. PO accepted in chat on 15 December 2026.

Try: open Backlog → Drafts → PO decision. Run sbx run --name cooking-challenge, use /new and ask Build to list the four pending decisions. Reply by key; do not promote the cards. See README and docs/workflow.md.

[PR #16](https://github.com/feerglas/cooking-challenge/pull/16) · [Vercel preview](https://cooking-challenge-git-task-31-po-inbox-yves-tscherrys-projects.vercel.app) (unchanged app).
<!-- SECTION:FINAL_SUMMARY:END -->
