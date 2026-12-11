---
id: DRAFT-2
title: Choose and record the technology stack for cooking-challenge
status: Draft
assignee: []
created_date: '2026-12-11T14:46:02Z'
updated_date: '2026-12-11T14:46:16Z'
labels:
  - decision
  - architecture
dependencies: []
documentation:
  - doc-3
type: spike
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The product brief (doc-3) describes cooking-challenge: a creator names courses, pins 1 to 5 ingredients per course, and sends a link that opens a read-only view for the recipient. Nothing about the technology to build it on is decided, so no implementation ticket can pass the Definition of Ready (doc-1, item 5: decisions are made), and any build work would have to invent a stack on the spot.

This draft covers the decision only: compare candidate stacks against the brief, have the Product Owner settle the open questions that constrain the choice, and record the outcome as a Backlog decision record that later tickets reference from their Docs section.

Out of scope: writing application code, picking or paying for hosting accounts, designing the ingredient list or data model, and answering the product questions on the Product Owner's behalf.

Open questions from the brief that affect the choice. The brief's remaining questions (min/max courses per challenge, same ingredient in more than one course) concern the data model, not the stack, so they are not blockers here.

1. Is this a web application, and must it work well on a phone? Decides whether a responsive web framework is sufficient or a native or mobile-first client is required, and whether offline use matters.
2. Where do the ingredients come from: a fixed shipped list, or can the creator add their own? Decides whether static bundled data is enough or a database with write access and validation is needed.
3. Does the creator need an account, or can anyone create a challenge without signing in? Decides whether backend authentication, user storage and abuse controls are in scope at all, or whether the whole app can be static.
4. Can a challenge be changed after the link has been sent? Decides whether a challenge is an immutable snapshot or an editable record that needs versioning, migrations and a migration story for shared links.
5. Who can open the link: anyone who has it, or only the intended recipient, and does it expire? Decides whether unguessable share tokens, recipient identity, expiry and revocation logic are needed, and therefore how much backend and security surface the stack must cover.
6. Which language or languages should the interface use? Decides whether the framework must ship internationalisation and translation workflow from the start.

Every answer to these questions must come from the Product Owner; this draft records the dependencies, it does not resolve them.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A Backlog decision record capturing the stack choice exists and is linked from the task created out of this draft, so a reader reaching the task can get to the rationale in one hop.
- [ ] #2 The decision record names a concrete choice for each of the decision points: client or interface technology, server or backend technology (or an explicit statement that none is used), data storage, and hosting or deployment target, each specific enough that a developer can start without asking a follow-up question.
- [ ] #3 For each decision point the decision record states which requirement of the product brief (doc-3) drives the choice, so a reader can tell why that option beat the others.
- [ ] #4 The decision record lists the alternatives that were considered and gives a reason for rejecting each one.
- [ ] #5 The decision record states the consequences of the choice, including the trade-offs accepted and the follow-up work the choice makes necessary.
- [ ] #6 For each of the six stack-affecting open questions in the description, the decision record shows either the Product Owner's answer with its date and source, or an explicit note that it is still open plus the part of the stack that would change if the answer differs.
- [ ] #7 No part of the choice depends on an unanswered question without that dependency being written down as an open risk in the decision record.
- [ ] #8 The decision record is not marked accepted until the Product Owner approves it, and that approval is recorded by them, not by an agent on their behalf.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Reviewed by someone other than the author; findings resolved
- [ ] #5 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #6 Affected documentation and decision records updated
- [ ] #7 Final summary written; leftover work filed as new tickets
- [ ] #8 Accepted by the Product Owner
<!-- DOD:END -->
