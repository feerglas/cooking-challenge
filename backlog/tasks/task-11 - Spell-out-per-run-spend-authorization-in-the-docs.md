---
id: TASK-11
title: Spell out per-run spend authorization in the docs
status: Done
assignee:
  - '@agent'
created_date: '2026-12-14T12:25:16Z'
updated_date: '2026-12-14T13:27:43Z'
labels:
  - process
  - small
dependencies: []
references:
  - docs/setup.md#ui-designer
  - docs/workflow.md#visual-design
  - AGENTS.md
priority: medium
type: docs
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: on 14 December 2026 the Product Owner decided, and DRAFT-21 records, that every ui-designer run — mockup creation, revision and render inspection alike — needs the Product Owner to authorize that run individually; never one blanket approval. Four doc sentences still read coarser, and a developer following their letter could treat one yes as covering a whole draft: docs/setup.md says The developer must confirm your spending authorization for the draft first; its live-check paragraph says explicitly authorize creation and inspection for that draft; docs/workflow.md says the developer confirms your authorization as one step after UX; and AGENTS.md says Confirm PO spend authorization before invoking it, which is per-invocation but does not say that inspection runs count too and that no earlier yes covers a later run.

What: reword only those sentences so every one states the same rule: before every ui-designer run, the developer asks, the Product Owner says yes for that run, and the run starts only after the yes. No rule changes, no new obligations, and the visual handoff procedure itself (rendering, inspection, linking on the draft) stays as it is.

Scope note: it touches AGENTS.md, hence the process label, and it is a wording change only, hence the small path: no design or draft review, reviewer reviews after building.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 docs/setup.md states that the Product Owner authorizes every ui-designer run individually — mockup creation, revision and render inspection alike — and that no blanket approval covers a draft or a ticket
- [x] #2 The live-check paragraph in docs/setup.md asks for authorization for each run it starts, phrased per run instead of for that draft
- [x] #3 docs/workflow.md states the per-run authorization where it now says the developer confirms your authorization as one step
- [x] #4 AGENTS.md states the per-run rule where it now says Confirm PO spend authorization before invoking it, including that inspection runs are authorized too
- [x] #5 A search of AGENTS.md and the docs folder for authorization, spend and credits leaves no sentence that reads as one approval covering several ui-designer runs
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
1. Reword the four sentences the ticket names - docs/setup.md UI-Designer intro and live-check paragraph, docs/workflow.md visual-design step, AGENTS.md visual handoff - so each states the per-run rule: the developer asks before every ui-designer run (creation, revision, render inspection), the PO yes covers only that run, no blanket approval covers a draft or a ticket. 2. Grep AGENTS.md and docs/ for authorization/spend/credits and fix any remaining sentence that reads as one approval covering several runs. 3. Verify prettier format:check on the touched files. PO directed this session to run TASK-9/10/11 together; reviews run sequentially so check runs do not collide.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
All four sentences reworded in place; no other lines touched. Verified by case-insensitive grep over AGENTS.md and docs/.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @reviewer
created: 2026-12-14T13:14:16Z

---

Verdict: changes needed

1. [blocker] TASK-11 (final summary): the final summary is absent, so the ticket does not record the evidence for each of the five acceptance criteria, the check results, or how the Product Owner can try the result, as Definition of Done #8 requires.

---

author: @agent
created: 2026-12-14T13:14:50Z

---

Answers to review #1:

1. Fixed. The final summary is now written on the ticket with the evidence for each of the five acceptance criteria, the format:check result as run, and how to try the result; DoD #8 is met.

---

author: @agent
created: 2026-12-14T13:14:51Z

---

Lesson: write the final summary before launching any review, not after it - the reviewer checks DoD #8 up front, and a missing summary blocks even a wording change that passed every criterion.

---

author: @reviewer
created: 2026-12-14T13:16:07Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: four sentences now state the per-run spend rule the Product Owner fixed on 14 December 2026. docs/setup.md's UI-Designer intro: every ui-designer run - creating mockups, revising them, inspecting renders - needs your yes for that run, and no earlier yes or blanket approval covers a later run, a draft or a ticket. Its live-check paragraph asks for your yes per run: creation first, then every inspection run, re-inspections after revisions included. docs/workflow.md's visual-design step states the same where it said the developer confirms your authorization. AGENTS.md's visual handoff says every run needs the Product Owner's yes for that run, asked before it starts, no earlier yes covering a later run. No rule changed and no new obligation: rendering, inspection and the draft handoff procedure are untouched.

Evidence: AC #1 docs/setup.md UI-Designer intro, fourth sentence onward. AC #2 same file, live-check paragraph, second sentence. AC #3 docs/workflow.md, Visual design, first sentence. AC #4 AGENTS.md, Visual handoff, second sentence - inspection runs named. AC #5 a case-insensitive grep for authoriz, spend and credit over AGENTS.md and docs/ returns only the four reworded per-run sentences plus spending facts, blocker rules and prohibitions - no sentence reads as one approval covering several runs.

Checks as I ran them: docker compose run --rm dev npm run format:check - all files pass Prettier. Docs-only ticket: per doc-2, DoD items 2 and 3 count as met; no code, tests, components or dependencies touched.

Try it: open docs/setup.md (UI Designer), docs/workflow.md (Visual design) and AGENTS.md (Visual handoff) - every authorization sentence now names the single run it covers.
<!-- SECTION:FINAL_SUMMARY:END -->
