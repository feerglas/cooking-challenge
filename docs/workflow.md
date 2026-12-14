# Workflow

How a wish becomes working software:

1. **You ask.** Tell the agent what you want: a feature, an improvement or a fix. It asks back if something is unclear.
2. **The agent writes a draft ticket.** The description and acceptance criteria are the specification. `ux` describes user-facing changes, then `ui-designer` provides a [visual design](#visual-design) when needed. If a new architecture decision is needed, `architect` writes the proposal and a second `architect` session reviews it. `architect` then reviews the draft and linked designs. At most three prepared drafts wait for you. Later work stays an `outline`, not ready to promote.
3. **You accept.** Read the draft, open any linked mockups and settle outstanding questions. **Promote to Task** moves it to To Do and accepts its linked UX specification, visuals and proposals. If anything looks wrong, ask for a revision first.
4. **The agent builds.** Nothing starts by itself when you promote a draft: tell the agent "work on the next ticket", or name one. It takes one ticket per session, checks it against the [Definition of Ready](quality-gates.md), moves it to In Progress, builds it, gets the reviews the [team rules](team.md) require, and commits the result to one branch per ticket, pushed as one pull request with the ticket ID in the message, whose Vercel preview you can open.
5. **You accept the result.** The agent moves the finished ticket to In Review and tells you. Its final summary says what changed, which test proves each acceptance criterion, and how to try the result, linking the pull request and its preview. Try it as described, read the review comments, then move the ticket to Done. That move is your acceptance, the last item of the Definition of Done; the agent then merges the pull request to main, so production only ever deploys accepted work. If it is not right, tell the agent what to change.

The agent never changes code without a ticket, never promotes a draft, never merges a pull request before its ticket is Done, and never moves a ticket to Done. It also never weakens or removes a test to get a pass; if a test or an acceptance criterion looks wrong, it stops and asks you.

**Small changes.** A fix or wording change with no new screen, component, dependency, stored data, decision, security review or required visual can take the `small` path. It skips design and draft review. Only `reviewer` checks the result. You still promote and accept it.

**Retrospective.** About every five tickets, or after you had to send one back, tell the agent "run a retrospective". It reads the review findings and the `Lesson:` comments it left on tickets that needed a second review round, and writes one draft labelled `process` that proposes changes to the rules. Nothing changes until you promote that draft.

## Visual design

Request a mockup explicitly or expect one for a new screen, redesign, new visual pattern (including a component without an existing pattern) or theme. Routine reuse, minor fixes and backend work skip this step unless you ask. An explicit request cannot take the small path. Outlines wait for full specification.

After UX, the developer asks you to authorize every [paid Console](setup.md#ui-designer) run individually — mockup creation, revision and render inspection alike; your yes covers that run only, and no single approval covers a later run, a draft or a ticket. The designer writes standalone HTML with embedded CSS. The developer renders it at all five widths and returns screenshots to the designer for inspection. Any missing access, credits, mockup or inspection blocks readiness; the developer records why. The draft links the final files with instructions for viewing them. After implementation, compare the page or Storybook story in the final summary with the approved visual before moving the ticket to Done.
