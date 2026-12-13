---
id: doc-2
title: Definition of Done
type: guide
created_date: '2026-12-11T14:44:02Z'
updated_date: '2026-12-13T09:31:32Z'
---
A ticket may move from **In Progress** to **In Review** only when items 1 to 8 below are true. In Review means it is waiting for the Product Owner, who checks it and moves it to **Done** (item 9).

The same items appear as a checklist in each new ticket. That checklist comes from `definition_of_done` in `backlog/config.yml`; change both places together.

1. **Acceptance criteria are met.** Every criterion is fulfilled and checked off in the ticket.
2. **Tests prove it.** Automated tests cover the change, and the full test suite passes.
3. **Checks pass.** Lint, format, type checks and build finish without errors.
4. **Components live in Storybook.** Every new or changed interface component has a story, it renders at every viewport defined in doc-4 in all four locales, and its rendering and accessibility checks pass. A ticket that touches no interface component is exempt.
5. **Someone else reviewed it.** A person or agent session other than the author has reviewed the change, and their findings are resolved.
6. **Nothing unsafe was added.** The change contains no secrets or credentials, and every new dependency is justified in the ticket.
7. **Records are current.** Documentation and decision records affected by the change are updated.
8. **The ticket tells the story.** It has a final summary of what changed and how it was verified, and leftover work is filed as new tickets.
9. **The Product Owner has accepted it.** Agents never do this step.

For a ticket that changes no code, items 2 and 3 count as met.
