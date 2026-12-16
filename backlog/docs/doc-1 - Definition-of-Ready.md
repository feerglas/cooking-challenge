---
id: doc-1
title: Definition of Ready
type: guide
created_date: '2026-12-11T14:44:02Z'
updated_date: '2026-12-16T08:30:54Z'
---
A ticket may move from **To Do** to **In Progress** only when every item below is true.
If an item fails, the ticket stays in To Do, and whoever checked it records in the ticket what is missing.

1. **The outcome is clear.** The description says what will be different for the user when the ticket is finished, and why it is wanted.
2. **Acceptance criteria exist.** There is at least one, and each can be judged pass or fail by someone who did not write the ticket.
3. **The scope is small.** The work fits one agent session and one change a human can review in one sitting. Larger work is split into separate tickets first.
4. **Boundaries are stated.** Anything a reader might assume is included, but is not, is listed as out of scope.
5. **Decisions are made.** Architecture, UX and security decisions the ticket depends on are written down as documents or decision records and linked from the ticket. For new or changed interaction designs, require sourced behaviour, justified departures, measurable criteria and an in-context browser test plan (docs/design-principles.md). New screens, redesigns, new visual patterns, themes and explicit visual requests also require linked HTML mockups, viewing instructions and recorded UI Designer image inspection at all five doc-4 widths. Show interactions before and while active in the same page context. Missing or blocked visual work prevents readiness.
6. **Nothing blocks it.** Every ticket it depends on is Done, it has no unanswered questions, and it does not carry the label `outline`. After architect review, a fresh `tech-lead` checks the full draft and linked decisions for delivery gaps. Required follow-ups have owners, tickets and release order. The developer posts the exact @tech-lead verdict. Before handoff, require current passes with zero open blockers or suggestions across all proposal and draft rounds. Each originating role verifies its fixes or confirms explicit Product Owner exceptions for suggestions. The lead checks all rounds last. Pause for the Product Owner after three unsuccessful rounds per role and phase; never assume approval (AGENTS.md, Review loop). For earlier promotions, obtain the missing check before work. Before every start, check doc-7 for due audits and resume incomplete follow-up (docs/workflow.md). Stop on affected start blockers or missing verification, not unrelated or release-only holds. This also applies to `small`.
7. **The Product Owner has approved it.** The Product Owner has read the description and acceptance criteria and put the ticket in To Do themselves, by promoting its draft on the board. Promotion also accepts the linked UX specification, mockups and proposals. Agents create new tickets as drafts and never promote them.

A ticket labelled `small` is a fix or a wording change that adds no screen, component, dependency, stored data or decision and requires neither a visual mockup nor security review. It may restore specified behaviour but not introduce or redefine an interaction. It needs no design and no review of its draft; the developer checks completeness instead. All seven items still apply.
