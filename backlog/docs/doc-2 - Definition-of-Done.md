---
id: doc-2
title: Definition of Done
type: guide
created_date: '2026-12-11T14:44:02Z'
updated_date: '2026-12-11T14:44:02Z'
---
A ticket may move from **In Progress** to **Done** only when every item below is true.

The same items appear as a checklist in each new ticket. That checklist comes from `definition_of_done` in `backlog/config.yml`; change both places together.

1. **Acceptance criteria are met.** Every criterion is fulfilled and checked off in the ticket.
2. **Tests prove it.** Automated tests cover the change, and the full test suite passes.
3. **Checks pass.** Lint, format, type checks and build finish without errors.
4. **Someone else reviewed it.** A person or agent session other than the author has reviewed the change, and their findings are resolved.
5. **Nothing unsafe was added.** The change contains no secrets or credentials, and every new dependency is justified in the ticket.
6. **Records are current.** Documentation and decision records affected by the change are updated.
7. **The ticket tells the story.** It has a final summary of what changed and how it was verified, and leftover work is filed as new tickets.
8. **The Product Owner has accepted it.** Agents never do this step.

For a ticket that changes no code, items 2 and 3 count as met.
