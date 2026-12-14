# Quality gates

The board has four columns: To Do, In Progress, In Review and Done. Work flows through them one ticket at a time; there are no sprints. To Do holds the tickets you have accepted, and In Review holds the finished ones that wait for you.

New tickets start as drafts. The Product Owner approves a ticket by promoting its draft to To Do on the board.

| Move                    | Gate                                                     | Read it with                     |
| ----------------------- | -------------------------------------------------------- | -------------------------------- |
| To Do → In Progress     | Definition of Ready                                      | `backlog doc view doc-1 --plain` |
| In Progress → In Review | Definition of Done, every item except the last           | `backlog doc view doc-2 --plain` |
| In Review → Done        | Your acceptance, the last item of the Definition of Done |                                  |

Both are also on the board under Docs. The Definition of Done items are listed a second time under `definition_of_done` in `backlog/config.yml`, which adds them as a checklist to every new ticket. Change both places together.

No technical block is configured for these gates. They are rules: `AGENTS.md` tells agents to follow them, and the Product Owner has the final say on both.
