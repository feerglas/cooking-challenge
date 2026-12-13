# Workflow

How a wish becomes working software:

1. **You ask.** Tell the agent what you want: a feature, an improvement or a fix. It asks back if something is unclear.
2. **The agent writes a draft ticket.** The description and the acceptance criteria are the specification. Where the ticket changes something a user sees, `ux` writes the design and a second `ux` session reviews it. Where it needs an architecture decision, `architect` writes the proposal and a second `architect` session reviews it. `architect` then reviews the draft. The agent tells you it is ready and lists the questions that are still open for you. It prepares only the next drafts in this depth, so that at most three wait for you at a time; later work stays an outline, a draft labelled `outline` that is not ready to promote.
3. **You accept.** Read the draft on the board under Drafts. If it is right, press **Promote to Task**; it moves to To Do. That also accepts the design and the proposals linked from it. If it is not right, edit it or tell the agent what to change.
4. **The agent builds.** Nothing starts by itself when you promote a draft: tell the agent "work on the next ticket", or name one. It takes one ticket per session, checks it against the [Definition of Ready](quality-gates.md), moves it to In Progress, builds it, gets the reviews the [team rules](team.md) require, and commits the result to the local git repository with the ticket ID in the message.
5. **You accept the result.** The agent moves the finished ticket to In Review and tells you. Its final summary says what changed, which test proves each acceptance criterion, and how to try the result. Try it as described, read the review comments, then move the ticket to Done. That move is your acceptance, the last item of the Definition of Done. If it is not right, tell the agent what to change.

The agent never changes code without a ticket, never promotes a draft, and never moves a ticket to Done. It also never weakens or removes a test to get a pass; if a test or an acceptance criterion looks wrong, it stops and asks you.

**Small changes.** A fix or a wording change that adds no screen, component, dependency, stored data or decision gets a draft labelled `small`. It skips the design and the review of the draft, and after building only `reviewer` checks it. You still promote it and accept the result.

**Retrospective.** About every five tickets, or after you had to send one back, tell the agent "run a retrospective". It reads the review findings and the `Lesson:` comments it left on tickets that needed a second review round, and writes one draft labelled `process` that proposes changes to the rules. Nothing changes until you promote that draft.
