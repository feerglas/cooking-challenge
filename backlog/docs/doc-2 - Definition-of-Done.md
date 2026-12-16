---
id: doc-2
title: Definition of Done
type: guide
created_date: '2026-12-11T14:44:02Z'
updated_date: '2026-12-16T08:30:55Z'
---
A ticket may move from **In Progress** to **In Review** only when items 1 to 8 below are true. In Review means it is waiting for the Product Owner, who checks it and moves it to **Done** (item 9).

The same items appear as a checklist in each new ticket. That checklist comes from `definition_of_done` in `backlog/config.yml`; change both places together.

1. **Acceptance criteria are met.** Every criterion is fulfilled and checked off in the ticket.
2. **Tests prove it.** Automated tests cover the change, and the full test suite passes. No test, lint rule or threshold was weakened, skipped or removed to get there.
3. **Checks pass.** Lint, format, type checks and build finish without errors.
4. **Components live in Storybook.** Every new or changed interface component has a story, it renders at every viewport defined in doc-4 in all four locales, and its rendering and accessibility checks pass. A ticket that touches no interface component is exempt from the story requirement. For new or changed interactions, including fixes, require in-context browser tests and current evidence before, during and after use across the same widths and locales (docs/design-principles.md). Record layout and focus results where applicable and capture representative screenshot pairs with fictional data.
5. **Someone else reviewed it.** Independent specialist reviews are resolved, then a fresh `tech-lead` checks the built outcome, evidence, release order and doc-7 even between audits. The developer posts the exact @tech-lead verdict. Require current passes with zero open blockers or suggestions. Each originating role verifies its fixes or confirms explicit Product Owner exceptions for suggestions, with evidence per finding. Repeat affected reviews after changes; the lead verifies closure across all rounds last. Pause for the Product Owner after three unsuccessful rounds per role and phase; never assume approval (AGENTS.md, Review loop). For visible work, independent `ux` review reports design conformity and usability separately, using current browser evidence for changed interactions. Compare any approved mockup with the implementation. Flag design defects even when faithfully implemented; unresolved visual questions go to the Product Owner before a pass. For `small` fixes the reviewer verifies the specified behaviour instead.
6. **Nothing unsafe was added.** The change contains no secrets or credentials, and every new dependency is justified in the ticket.
7. **Records are current.** Documentation and decision records affected by the change are updated.
8. **The ticket tells the story.** Its final summary says what changed, names the test or check that proves each acceptance criterion, gives the result of each check as it was run, and tells the Product Owner how to try the result. Include any approved mockup with its matching page or story for visual comparison. Leftover work is filed as new tickets.
9. **The Product Owner has accepted it.** Compare the rendered result with any approved visual before acceptance. Agents never do this step.

For a ticket that changes no code, items 2 and 3 count as met. For a ticket labelled `small`, only `reviewer` reviews; the developer checks completeness instead of calling the lead.

**Before merge, even after Done and for `small`:** the developer rechecks doc-7. A release hold requires current lead verification of a fix or an explicit recorded PO authorization for that named risk and release alone. Reuse current evidence; seek focused verification if missing. Deferral alone never clears it. Apply all other gates and allow unrelated or remedial work (docs/workflow.md).
