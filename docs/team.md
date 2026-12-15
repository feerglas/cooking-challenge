# Team

The agent you talk to is the **developer**: it writes tickets and application code. It works with six specialist roles in `.opencode/agents/`. Authors do not give their own work a review verdict. You approve at the end.

| What                                    | Written by                       | Reviewed by                                                                                                                                                         | Approved by you                                                |
| --------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Ticket                                  | developer, from what you tell it | `architect`, then `tech-lead`; nobody for a `small` ticket                                                                                                          | By promoting the draft to To Do                                |
| Functional design of a screen or flow   | `ux`                             | `architect`, together with the draft                                                                                                                                | Together with the draft that links it                          |
| Visual mockup when required             | `ui-designer`                    | `architect` checks the handoff with the draft; you judge the appearance                                                                                             | Together with the draft that links it                          |
| Architecture proposal (decision record) | `architect`                      | a new `architect` session, then `tech-lead` with the draft or standalone tracking ticket                                                                            | Together with the draft that links it, or by telling the agent |
| Built work                              | developer                        | `reviewer` for code, `ux` for visible changes, `security` for its triggers, `architect` for documents or decisions; `tech-lead` last. For `small`, `reviewer` alone | By accepting the ticket as Done                                |

The **Technical Lead** asks what could still fail even if every ticket passed. It follows prerequisites through first use, checks ownership and release order, and runs [delivery audits](workflow.md#delivery-audits). A standalone proposal needs a tracking draft or task before review so both rounds and responses have a home. The developer checks completeness on the small path. See [role assignments](../AGENTS.md#role-assignments) for the exact review triggers.

The **developer** owns [audit follow-up](workflow.md#audit-follow-up) without reminders, including interrupted sessions, links and start/merge checks. The read-only lead checks doc-7 on every built review and audit and verifies applicable release evidence. Routine tracking costs no additional review. Only you can defer or reject findings or authorize a particular release despite a named risk.

A role that reviews its own kind of work does so in a new session. That session knows nothing of the one that wrote the text and is asked only to find faults, which is what makes the review independent.

A decision record stays **proposed** until you accept it, either by promoting a draft that links it or by saying so. Only then does it become **accepted**, and work may rely on it.

How a review runs:

1. The developer calls a role and passes it the job and the ticket ID. The role reads the ticket, the documents and the change itself.
2. The role writes one comment on the ticket. It starts with `Verdict: pass` or `Verdict: changes needed`, followed by numbered findings marked `[blocker]` or `[suggestion]`: every blocker, and at most three suggestions. The lead has no shell or write access, so the developer handles Backlog and posts its exact review as `@tech-lead`.
3. The developer answers every finding in one comment on the same ticket, one line each: fixed, or not fixed and why.
4. After "changes needed", the role reviews once more. What is still disputed after that comes to you.

So the ticket's comments are the conversation, and you can read all of it on the board. Designs are documents titled "Design: ...", one per screen or flow, and are listed on the board under Documents. Designs and proposals end with open questions for you; the developer lists them when it tells you a draft is ready.

What holds this in place:

- **[Web research](../AGENTS.md#web-research):** all seven roles search for current guidance, check primary sources and link the evidence they use. If the sandbox blocks a host, the developer asks you in chat with the reason and a command for your Mac. Only you decide whether to [allow that host](setup.md#web-access).
- **OpenCode permissions:** no specialist can delegate or edit application code. The four original roles can run `backlog` and read-only `git` commands; `reviewer` can also run checks. The UI Designer has no shell or Backlog editing rights. It reads selected project files and developer-supplied PNGs and can only write HTML under `docs/design/`.
- **Rules in `AGENTS.md`:** who writes and who reviews what, in which order, and that a review is repeated at most once. The limit keeps the cost down, because every call of a role is a full extra agent session. Taking one interface draft through design and reviews took about ten minutes in a trial.

`ux` specifies behaviour and checks the built code against the approved design. It cannot see rendered screens. For [visual work](workflow.md#visual-design), the developer renders HTML with Playwright and `ui-designer` inspects the images. This author check is not independent review. The role uses [paid Astra outside Go](setup.md#ui-designer). You compare the final page or story with the approved mockup.

To change what a role does, edit its file. To add a role, add a file next to the others and a line to the Team section of `AGENTS.md`. Start a new agent session afterwards so the change is loaded.
