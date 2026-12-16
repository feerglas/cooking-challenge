# Quality gates

The board has four columns: To Do, In Progress, In Review and Done. Work flows through them one ticket at a time; there are no sprints. To Do holds the tickets you have accepted, and In Review holds the finished ones that wait for you.

New tickets start as drafts. The Product Owner approves a ticket by promoting its draft to To Do on the board.

For full drafts and linked decisions, a fresh `tech-lead` checks delivery after `architect`. For built work, it reviews last, after applicable specialists. The developer posts the lead's exact verdict as `@tech-lead`. For earlier promotions, obtain the missing spec check before work. Standalone proposals need a tracking ticket. Outlines wait; `small` uses a developer completeness check and only `reviewer` reviews the build. [Delivery audits](workflow.md#delivery-audits) are recorded separately in doc-7.

**Zero open findings** before either handoff and before merge. Every required role must pass on the current work. Check every round for blockers and suggestions, including those in older passes. Each needs verification by its originating role, including confirmation of any explicit PO exception for a suggestion. Under the [review loop](team.md#how-a-review-runs), three unsuccessful rounds trigger a pause for the PO, never a pass. Recheck affected reviews after changes.

**Ready:** New or changed interaction designs need sourced behaviour, a measurable criterion and an in-context browser check plan. When [visual design is required](workflow.md#visual-design), link the mockup and opening instructions and record inspection at all five doc-4 widths, including paired states for interactions. Missing or blocked work is not ready. Promotion accepts the linked visual.

**Done:** Check [browser evidence](design-principles.md#verify-in-the-browser) for changed interactions, including fixes. UX independently assesses conformity and usability, including flaws in the approved design. A render alone is not visual inspection. You compare the actual page or story before accepting the result. A `small` fix may restore specified behaviour, not introduce or redefine it; `reviewer` checks its proof.

The developer checks [delivery holds](workflow.md#delivery-gates) in doc-7 before **every start and merge**, including `small`. A hold stops only the affected gate. Even after Done, a release blocker needs current Technical Lead verification of a fix or explicit PO authorization for that risk and release. Deferral alone never suffices. Other gates still apply.

| Move                    | Gate                                                     | Read it with                     |
| ----------------------- | -------------------------------------------------------- | -------------------------------- |
| To Do → In Progress     | Definition of Ready                                      | `backlog doc view doc-1 --plain` |
| In Progress → In Review | Definition of Done, every item except the last           | `backlog doc view doc-2 --plain` |
| In Review → Done        | Your acceptance, the last item of the Definition of Done |                                  |

Both are also on the board under Docs. The Definition of Done items are listed a second time under `definition_of_done` in `backlog/config.yml`, which adds them as a checklist to every new ticket. Change both places together.

No technical block is configured for these gates. They are rules: `AGENTS.md` tells agents to follow them, and the Product Owner has the final say on both.
