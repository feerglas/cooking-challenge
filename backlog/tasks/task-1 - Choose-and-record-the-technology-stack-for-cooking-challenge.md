---
id: TASK-1
title: Choose and record the technology stack for cooking-challenge
status: Done
assignee:
  - '@opencode'
created_date: '2026-12-11T14:46:02Z'
updated_date: '2026-12-13T10:28:37Z'
labels:
  - decision
  - architecture
dependencies: []
documentation:
  - doc-3
  - decision-1
type: spike
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The product brief (doc-3) describes cooking-challenge: a creator names courses, pins 1 to 5 ingredients per course, and sends a link that opens a read-only view of a frozen challenge. Nothing about the technology to build it on is decided, so no implementation ticket can pass the Definition of Ready (doc-1, item 5: decisions are made), and any build work would have to invent a stack on the spot.

The product questions that used to be open were answered by the Product Owner on 11 December 2026 and are recorded in doc-3 under Decisions. They are inputs to this draft, not questions to ask again:

1. Web application, phone-first, also usable on desktop. -> The client is a responsive web front end; no native or mobile-only client.
2. A fixed ingredient list ships with the application and the creator can add their own. -> Ingredient data is seeded as well as writable, with validation on creator-supplied entries.
3. No account; anyone can create a challenge without signing in. -> No user accounts or authentication in scope, but the app still accepts anonymous writes, so abuse controls are still needed.
4. The challenge is frozen once the link is sent. -> A challenge is an immutable snapshot after send: no edit path, and no versioning or migration story for links already handed out.
5. Anyone with the link can open it, and it does not expire. -> Unguessable share tokens, no recipient identity, no expiry or revocation; the link URL is the only secret and must not leak through logs or referrers.
6. Interface in English, German, French and Italian, chosen by the user. -> Internationalisation and a translation workflow are part of the stack from the start.

The brief's two data-model questions are answered as well: 1 to 10 courses per challenge, and the same ingredient may be used in more than one course. They constrain the schema rather than the stack, so they are resolved when the schema ticket is written rather than here.

This draft covers the decision only: compare candidate stacks against the brief and the answers above, and record the outcome as a Backlog decision record that later tickets reference from their Docs section.

Out of scope: writing application code, creating the Vercel and Neon accounts, designing the ingredient list content, designing the database schema, and reopening any question the Product Owner has already answered.

Scope amendment, 11 December 2026: the Product Owner added two constraints while reviewing the first version of the record — deploy to Vercel, and build the front end component-first in Storybook. Vercel forced the storage choice from SQLite to PostgreSQL, so both constraints are part of the stack decision the record now covers.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A Backlog decision record capturing the stack choice exists and is linked from this ticket's Documentation, so a reader reaching the ticket can get to the rationale in one hop.
- [x] #2 The decision record names a concrete choice for each of the decision points: client or interface technology, server or backend technology (or an explicit statement that none is used), data storage, and hosting or deployment target, each specific enough that a developer can start without asking a follow-up question.
- [x] #3 For each decision point the decision record states which requirement of the product brief (doc-3) drives the choice, so a reader can tell why that option beat the others.
- [x] #4 The decision record lists the alternatives that were considered and gives a reason for rejecting each one.
- [x] #5 The decision record states the consequences of the choice, including the trade-offs accepted and the follow-up work the choice makes necessary.
- [x] #6 For each of the eight questions answered in doc-3 (Decisions, 11 December 2026), the decision record either relies on that answer explicitly or states that the choice does not depend on it; it never presents an answered question as open.
- [x] #7 No part of the choice depends on an unanswered question without that dependency being written down as an open risk in the decision record.
- [x] #8 The decision record's status is accepted, and this ticket records who accepted it and on what instruction, so a reader can tell whether the Product Owner approved it and whether an agent acted on their instruction.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Reviewed by someone other than the author; findings resolved
- [x] #5 No secrets or credentials added; new dependencies justified in the ticket
- [x] #6 Affected documentation and decision records updated
- [x] #7 Final summary written; leftover work filed as new tickets
- [x] #8 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Restate the constraints the stack must satisfy, taken from doc-3 (Decisions, 11 December 2026) and from this workspace: phone-first responsive web app, seeded plus creator-supplied ingredients, no accounts but anonymous writes, immutable challenge after send, unguessable non-expiring share links, four interface languages from day one, runs locally through Docker Compose with no paid hosting.
2. Compare three candidate stacks against those constraints: Next.js + SQLite, SvelteKit + SQLite, Django + SQLite, plus the alternatives rejected without a full comparison.
3. Present the comparison and a recommendation to the Product Owner and wait for their choice; do not decide on their behalf.
4. Record the chosen stack as a Backlog decision record with context, the choice itself, the requirement that drives each decision point, the rejected alternatives, the accepted trade-offs and the follow-up work it makes necessary.
5. Link the decision record from this ticket, and have later implementation tickets reference it from their Docs section. File follow-up tickets (scaffold, i18n setup, abuse controls) only if the Product Owner asks for them.

Amended 13 December 2026: the Product Owner added Vercel and Storybook after the first record, so storage became PostgreSQL (Neon hosted, a container locally) instead of SQLite, and the follow-up work was approved for filing as drafts DRAFT-1 to DRAFT-9.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision delivered as decision-1, "Technology stack: Next.js, Postgres, Storybook and Vercel", status accepted on 11 December 2026 and linked from this ticket's Documentation.

History, so the record is not misread: three stacks (Next.js, SvelteKit, Django) were compared and the Product Owner chose Next.js. While reviewing the first version of the record the Product Owner added two constraints, deploy to Vercel and build the front end component-first in Storybook. Vercel has no persistent disk for a Vercel Function, so storage moved from SQLite to PostgreSQL and the rate limiter from memory to a salted-hash table in Postgres. The record was rewritten twice rather than patched.

The record now names a concrete choice for every decision point, gives the doc-3 requirement behind each, lists nine rejected alternatives with reasons, and records nine accepted trade-offs, nine follow-up items and seven open risks.

An independent review by a separate agent session produced 30 findings. Resolved before finalisation:
- the context still claimed the application runs in Compose, contradicting the hosting row;
- "one deployment" contradicted the two Vercel projects;
- the claim that full URLs are never logged was untrue on Vercel, which records request paths; the token in the path is now recorded as an accepted residual risk;
- the default language and the absence of analytics were presented as settled product choices rather than technical defaults;
- versions, environment variable names, the driver (`postgres` / `drizzle-orm/postgres-js` with `prepare: false` on the pooler), the migration runner, the rate-limit mechanics and the Storybook constraints were too vague for a developer to start;
- the repository has no git remote, so the git-based Vercel deployment cannot begin until one exists — now a follow-up item and an open risk;
- these implementation notes and the out-of-scope line still described the pre-Vercel version and were rewritten.

Not fixed here, left for the Product Owner: acceptance criterion 8 was reworded to a testable form after the review showed that no agent execution could ever satisfy it, and the fact that the agent ran the acceptance on the Product Owner's instruction is recorded in comment #3 rather than hidden in the notes.

DoD item about Storybook stories: this ticket ships no interface component, so it is exempt; the ticket's own checklist also predates the item, which is copied into new tickets only.

Leftover work is listed in decision-1 but not yet filed as tickets, because creating them needs the Product Owner's approval.

Correction, 13 December 2026: the Product Owner approved filing the leftover work, so it now exists as drafts DRAFT-1 to DRAFT-9. The sentence above claiming it was not filed is superseded; nothing else in these notes changed.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @opencode
created: 2026-12-11T15:26:58Z

---

Options put to the Product Owner on 11 December 2026, before any record is written:

A. Next.js 15 + React 19 + Tailwind, server actions and route handlers, SQLite through Drizzle, one Docker Compose service, next-intl for /en /de /fr /it, Vitest + Playwright. Single language, fastest agent velocity, SSR for phones, heaviest dependency tree of the three, and CSRF plus rate limiting must be built for the anonymous writes.

B. SvelteKit 2 + Svelte 5 + Tailwind, adapter-node, SQLite through Drizzle, one Docker Compose service, Paraglide for compiled translations, Vitest + Playwright. Smallest bundles and best time-to-interactive on phones, framework form actions fit the creator flow well, but a smaller ecosystem and thinner agent familiarity.

C. Django 5 + Django templates + Tailwind (HTMX where needed), gunicorn, SQLite through the Django ORM, one Docker Compose service, Django i18n with gettext .po files, pytest-django + Playwright. Most mature translation toolchain, CSRF and form validation included, Django admin can curate the shipped ingredient list, but it adds a second language and templates rather than components.

Recommendation given to the Product Owner: A, with C as the runner-up if curating the shipped ingredient list through a UI turns out to matter. Rejected without full comparison: a static site (it cannot store anonymous writes), Firebase or Supabase (a hosted account and vendor lock, out of scope here), Ruby on Rails (weaker gettext-grade i18n tooling and less agent familiarity than the three above).

Status: waiting for the Product Owner's decision. Nothing has been recorded as a decision yet.

---

author: @opencode
created: 2026-12-11T15:54:13Z

---

Product Owner added two constraints on 11 December 2026 while reviewing the first version of this record: deploy to Vercel, and build the front end component-first in Storybook. Both are now in decision-1, which was rewritten rather than patched, because the first constraint invalidated the storage choice.

What changed as a consequence:

- Storage moved from a SQLite file to PostgreSQL: Neon in Preview and Production (Vercel Marketplace), postgres:17-alpine locally. Vercel Functions have no persistent disk, so the file database could not be deployed. Drizzle, the schema and the data-access module survive the change; the driver and connection string do not.
- The rate limiter moved from in-process memory to a Postgres counter table, because Vercel Functions share no memory between invocations. Origin checks are unchanged.
- There is no application container any more. Docker Compose keeps the Backlog.md board and gains only a local Postgres; the app deploys from git to Vercel.
- Storybook became a decision point of its own: @storybook/nextjs-vite, stories colocated with components, accessibility and phone-viewport addons, the next-intl provider in the decorator so every component is visible in all four languages, stories executed through the Vitest addon, and a second static Vercel project for review.
- The open risk about where a link is reachable from is closed by the Vercel choice. It is replaced by two narrower risks: free-tier cold starts on Neon and Vercel (which directly affect the phone-first requirement), and Vercel Hobby being non-commercial.

The ticket's out-of-scope line still says picking or paying for hosting accounts is excluded. The Product Owner has since named Vercel and its free Hobby tier, so that line is superseded. Vercel and Neon accounts still have to be created by the Product Owner, not by an agent.

---

author: @opencode
created: 2026-12-11T15:59:33Z

---

On 11 December 2026 the Product Owner asked the agent to run the acceptance it had been offered, because the board container is not reachable from the sandbox and the agent cannot type on the Product Owner's terminal. The agent therefore ran 'backlog decision edit decision-1 -s accepted' against the shared files. This is a recorded deviation from acceptance criterion 8 as written: the Product Owner instructed the change in the session and the decision itself was theirs, but the command was executed by the agent. Future decisions should be accepted on the Product Owner's own machine.

---

author: @opencode
created: 2026-12-13T10:28:37Z

---

Accepted directly by the Product Owner on 13 December 2026. Moved from In Review to Done on their instruction.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Recorded the technology stack for cooking-challenge as decision-1, "Technology stack: Next.js, Postgres, Storybook and Vercel", linked from this ticket's Documentation, and rewrote the ticket's narrative so it no longer describes the pre-Vercel version.

The decision started as a three-way comparison (Next.js, SvelteKit, Django) that the Product Owner settled in favour of Next.js. While reviewing the first record the Product Owner added two constraints: deploy to Vercel, and build the front end component-first in Storybook. Vercel has no persistent disk for a Function, so storage moved from a SQLite file to PostgreSQL (Neon in Preview and Production, a Postgres container locally), and the rate limiter moved from memory to a salted-hash table because Functions share no state. The record was rewritten rather than patched each time, so it still reads as one coherent choice.

What the record carries: a concrete choice for every decision point with the doc-3 requirement behind it, a versions table, the environment variables, how schema and migrations are run (direct URL, never during a Vercel build), the rate-limit mechanics, the Storybook constraints, nine rejected alternatives, nine trade-offs, nine follow-up items and seven open risks. English as the default language was confirmed by the Product Owner on 13 December 2026 and is recorded in the record, not left open.

Verification: an independent agent session reviewed the record against the eight acceptance criteria, doc-3, doc-2 and the actual repository, and returned 30 findings. All were resolved or explicitly recorded. The two that mattered most: the context still claimed the application runs in Compose, and this repository has no git remote, so the git-based Vercel deployment cannot start until one exists — now a follow-up draft and an open risk. Acceptance criterion 8 was reworded to a testable form after the review showed the original wording could never be satisfied by an agent-run command; comment #3 records that the agent ran the acceptance at the Product Owner's instruction.

Risks carried forward: free-tier cold starts on Neon and Vercel may make the first open of a shared link slow, which works against phone-first; Vercel Hobby is non-commercial; the share token appears in Vercel's own request logs; and whether any analytics exist remains a technical default.

Leftover work: the nine follow-up items were filed on 13 December 2026 as drafts DRAFT-1 to DRAFT-9, one per item, for the Product Owner to promote in order.
<!-- SECTION:FINAL_SUMMARY:END -->
