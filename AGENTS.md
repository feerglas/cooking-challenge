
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

## Quality gates

- Before moving a ticket from "To Do" to "In Progress", check it against the Definition of Ready: `backlog doc view doc-1 --plain`. If any item fails, do not start; record in the ticket what is missing.
- Before moving a ticket from "In Progress" to "Done", check it against the Definition of Done: `backlog doc view doc-2 --plain`.
- Only the Product Owner approves a ticket as ready and accepts it as done. Never do either on their behalf.
- There are no sprints. Create new tickets as drafts and never promote them: the Product Owner approves a ticket by promoting its draft to "To Do".

## Team

The default agent is the developer and does the work. Four reviewer roles are defined in `.opencode/agents/`. A reviewer cannot change files: it reads the ticket and the change, and writes one comment on the ticket that starts with `Verdict: pass` or `Verdict: changes needed`.

| Role | The developer calls it |
|---|---|
| `architect` | After writing or changing a draft, before telling the Product Owner it is ready for review. Also before Done on a ticket whose result is a decision record or a document. |
| `ux` | Before Done, when the ticket adds or changes anything a user sees. |
| `security` | Before Done, when the ticket is labelled `security` or touches user input, share links, secrets, response headers, the database or dependencies. |
| `reviewer` | Before Done, on every ticket that changes code. |

- Call a role as a subagent. Give it the ticket ID and where the change is (uncommitted, or which commits), and nothing else; it reads the rest itself.
- Call only the roles the table requires, each once. Do not review your own work in their place.
- Answer every finding in a ticket comment: fixed, or not fixed and why. After "changes needed", call the same role once more. What is still disputed after that second review goes to the Product Owner; do not call the role a third time.
- The Definition of Done item "reviewed by someone other than the author" is met when every role the table requires has commented `Verdict: pass`, or the Product Owner has settled what was disputed.
