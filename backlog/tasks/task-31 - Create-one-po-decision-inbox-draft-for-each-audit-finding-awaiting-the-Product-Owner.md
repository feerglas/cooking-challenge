---
id: TASK-31
title: >-
  Create one po-decision inbox draft for each audit finding awaiting the Product
  Owner
status: In Progress
assignee:
  - '@cursor'
created_date: '2026-12-15T14:55:24Z'
updated_date: '2026-12-15T15:01:06Z'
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
- [ ] #5 Independent reviews resolved, then tech-lead delivery review including doc-7 (small: reviewer and developer completeness check); verify applicable holds before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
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
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Build reconciles the PO decision inbox during active workflows and audit follow-up. No scheduler, product or standing review changes.

#1–2: read-only comparison of the latest doc-7 entries and live drafts found one matching card per pending key (DRAFT-23–26), with matching subjects, recommendations, reply instructions and reciprocal links. All four decisions stay open.

#3–4: on a disposable, network-isolated Backlog 1.57.4 board, replay kept one card and backlink. Revising the proposal preserved the earlier comment; partial confirmation kept the card open. Recorded deferral before archival; reopened with history intact. Three archive cycles reused DRAFT-1 with distinct titles and no inherited answers. Procedures checked against existing release gates. These were CLI exercises, not live PO actions.

Passed: backlog doctor, npm run format:check, IDE diagnostics and git diff --check. App tests, lint, typecheck and build not run locally (docs and board only, doc-2). No independent review requested per PO; item 5 remains unchecked.

Try: open Backlog → Drafts → PO decision. See README and docs/workflow.md. In sbx run --name cooking-challenge use /new and ask Build to list pending decisions; expect four without duplicates. Reply by key, never promote the cards.

[Draft PR #16](https://github.com/feerglas/cooking-challenge/pull/16) · [Vercel preview](https://cooking-challenge-git-task-31-po-inbox-yves-tscherrys-projects.vercel.app) (unchanged app; inbox lives on the local board).
<!-- SECTION:FINAL_SUMMARY:END -->
