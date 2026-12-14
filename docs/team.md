# Team

The agent you talk to is the **developer**: it writes tickets and code. It works with four **roles**, each defined by one file in `.opencode/agents/`. No role can change code. Whoever writes something never reviews it, and you approve at the end.

| What                                    | Written by                       | Reviewed by                                                                                                                                                                              | Approved by you                                                |
| --------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Ticket                                  | developer, from what you tell it | `architect`; nobody for a `small` ticket                                                                                                                                                 | By promoting the draft to To Do                                |
| Design of a screen or flow              | `ux`                             | `architect`, together with the draft                                                                                                                                                     | Together with the draft that links it                          |
| Architecture proposal (decision record) | `architect`                      | a new `architect` session                                                                                                                                                                | Together with the draft that links it, or by telling the agent |
| Code                                    | developer                        | `reviewer` always; `ux` when a user sees the change; `security` when it touches input, share links, secrets, headers, the database or dependencies; `reviewer` only for a `small` ticket | By accepting the ticket as Done                                |

A role that reviews its own kind of work does so in a new session. That session knows nothing of the one that wrote the text and is asked only to find faults, which is what makes the review independent.

A decision record stays **proposed** until you accept it, either by promoting a draft that links it or by saying so. Only then does it become **accepted**, and work may rely on it.

How a review runs:

1. The developer calls a role and passes it the job and the ticket ID. The role reads the ticket, the documents and the change itself.
2. The role writes one comment on the ticket. It starts with `Verdict: pass` or `Verdict: changes needed`, followed by numbered findings marked `[blocker]` or `[suggestion]`: every blocker, and at most three suggestions.
3. The developer answers every finding in one comment on the same ticket, one line each: fixed, or not fixed and why.
4. After "changes needed", the role reviews once more. What is still disputed after that comes to you.

So the ticket's comments are the conversation, and you can read all of it on the board. Designs are documents titled "Design: ...", one per screen or flow, and are listed on the board under Documents. Designs and proposals end with open questions for you; the developer lists them when it tells you a draft is ready.

What holds this in place:

- **Enforced by opencode:** a role has no tool for writing files and cannot call other agents. Its shell runs only `backlog` and read-only `git` commands; `reviewer` may also run the tests, lint, type check and build. So a role can change tickets, documents and decisions through the `backlog` command, but never code.
- **Rules in `AGENTS.md`:** who writes and who reviews what, in which order, and that a review is repeated at most once. The limit keeps the cost down, because every call of a role is a full extra agent session. Taking one interface draft through design and reviews took about ten minutes in a trial.

The `ux` role cannot look at a rendered screen. Its design is a written description, and it names the Storybook story you should open when only eyes can settle a finding.

To change what a role does, edit its file. To add a role, add a file next to the others and a line to the Team section of `AGENTS.md`. Start a new agent session afterwards so the change is loaded.
