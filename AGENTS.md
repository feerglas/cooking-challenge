
<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 1.57.4 -->
<CRITICAL_INSTRUCTION>

## Backlog.md Workflow

This project uses Backlog.md for task and project management.

**At the beginning of each conversation in this project, run `backlog instructions overview` before answering or taking action. Re-read it only if you have not read it yet in the current conversation.**

Use the overview to decide whether to search, read, create, or update Backlog tasks.

Before task lifecycle actions, read the matching detailed guide:
- `backlog instructions task-creation` before creating or splitting tasks
- `backlog instructions task-execution` before planning, changing status or assignee, adding a plan or implementation notes, or implementing task work
- `backlog instructions task-finalization` before checking acceptance criteria, writing final summaries, or moving tasks to terminal statuses

Use `backlog <command> --help` before running unfamiliar commands. Help shows options, fields, and examples.

Do not edit Backlog task, draft, document, decision, or milestone markdown files directly. Use the `backlog` CLI so metadata, relationships, and history stay consistent.

</CRITICAL_INSTRUCTION>
<!-- BACKLOG.MD GUIDELINES END -->

## Product

The application is described in the product brief: `backlog doc view doc-3 --plain`. Its open questions are for the Product Owner (the human user) to answer; ask, do not guess.

## Workflow

1. **Request.** When the Product Owner asks for a feature, an improvement or a fix, write a draft ticket first (type `feature`, `enhancement` or `bug`). Ask about anything unclear instead of guessing. Change no code without a ticket that is "In Progress".
2. **Specification.** The draft's description and acceptance criteria are the specification. Add the design and the proposal where the Team section requires them, have the draft reviewed, then tell the Product Owner it is ready.
3. **Acceptance.** The Product Owner accepts a ticket by promoting its draft to "To Do". That also accepts the design and the proposals linked from it.
4. **Work.** When asked to work without a ticket being named, take the "To Do" ticket with the highest priority, then the lowest ID, whose dependencies are all "Done". Check it against the Definition of Ready, set it to "In Progress" with yourself as assignee, and build it. One ticket per session.
5. **Finish.** Get the reviews the Team section requires, tick the Definition of Done items that are true, write the final summary, and commit the work to the local repository with the ticket ID in the message. Never add a remote or push unless an accepted ticket says so. Then move the ticket to "In Review" and tell the Product Owner it is waiting for acceptance; they move it to "Done".

## Quality gates

- Before moving a ticket from "To Do" to "In Progress", check it against the Definition of Ready: `backlog doc view doc-1 --plain`. If any item fails, do not start; record in the ticket what is missing.
- Before moving a ticket from "In Progress" to "In Review", check it against the Definition of Done: `backlog doc view doc-2 --plain`. Every item except the last must be true.
- "In Review" means the ticket is waiting for the Product Owner. The reviews by the roles happen before that, while the ticket is "In Progress". Only the Product Owner moves a ticket to "Done".
- Only the Product Owner approves a ticket as ready and accepts it as done. Never do either on their behalf.
- There are no sprints. Create new tickets as drafts and never promote them: the Product Owner approves a ticket by promoting its draft to "To Do".

## Team

The default agent is the developer: it writes tickets and code, and calls the four roles in `.opencode/agents/` as subagents. No role can change code.

Before telling the Product Owner that a draft is ready for review, in this order:

1. If the ticket adds or changes anything a user sees: `ux` writes the design, then a new `ux` session reviews that design.
2. If the ticket depends on an architecture decision that does not exist yet: `architect` writes the proposal, then a new `architect` session reviews that proposal.
3. `architect` reviews the draft.

Then tell the Product Owner, and list the open questions from the design and the proposal.

Before moving a ticket to "In Review", each one that applies:

- `reviewer` reviews every ticket that changes code.
- `ux` reviews what was built, when the ticket adds or changes anything a user sees.
- `security` reviews, when the ticket is labelled `security` or touches user input, share links, secrets, response headers, the database or dependencies.
- `architect` reviews, when the result of the ticket is a decision record or a document.

Rules:

- Whoever wrote something does not review it. For a review, start a new subagent session; never continue the one that wrote the design or the proposal. Do not write designs or decision records yourself, and do not review in a role's place.
- Tell a role its job and the ticket ID, and for a review of built work where the change is (uncommitted, or which commits). Give it nothing else; it reads the rest itself.
- A review is one comment on the ticket that starts with `Verdict: pass` or `Verdict: changes needed`. Answer every finding in a ticket comment: fixed, or not fixed and why. After "changes needed", have the role review once more. What is still disputed after that second review goes to the Product Owner; do not ask for a third.
- A decision record stays `proposed` until the Product Owner accepts it, by promoting a draft that links it or by saying so. Then set it to `accepted` and record in the ticket which of the two it was.
- The Definition of Done item "reviewed by someone other than the author" is met when every review listed above that applies has ended with `Verdict: pass`, or the Product Owner has settled what was disputed.
