---
id: DRAFT-9
title: Let a creator build a challenge
status: Draft
assignee: []
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-14T12:50:04Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A creator opens the site without signing in and builds a challenge out of named courses, each pinned to ingredients chosen from the shipped catalogue or added by hand. The creation write also generates the share token, because the schema gives every challenge one; exposing it as a link is the share ticket, so until then the token is stored but never shown.

The flow is the first real page, and it composes the components built in Storybook rather than inventing its own markup. Its server action enforces the brief's limits and refuses empty course names.

The abuse controls are the next ticket, DRAFT-14, and the two ship together: main must never deploy a write path that is unthrottled, so this ticket merges in the same change as the origin check and the rate limiter. Splitting them keeps each change reviewable; pairing them keeps Production safe.

Out of scope: the share URL and the recipient view, the origin check and rate limit, accounts, and editing a finished challenge.

Order: after the schema ticket, the seed and the three component tickets. Merges together with DRAFT-14; the share view follows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A creator can build and submit a challenge with 1 to 10 named courses, each with 1 to 5 ingredients
- [ ] #2 Submitting zero or eleven courses, a course with zero or six ingredients, or a course with an empty or whitespace-only name is refused with a message in the active locale, and no row is written
- [ ] #3 An ingredient added by hand and not in the catalogue is stored and shown
- [ ] #4 The same ingredient can be chosen in two different courses
- [ ] #5 The creation write stores a unique token of at least 26 base32 characters from a CSPRNG, and the challenge is frozen when it commits
- [ ] #6 No production deployment serves an unthrottled creation path: this ticket and DRAFT-14 merge together, and the deployed commit contains both
- [ ] #7 The page composes only components that have a story, no horizontal scroll occurs at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [ ] #8 The approved design for the creator flow is linked from Documentation
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:05Z

---

Verdict: changes needed

1. [blocker] This creation write cannot satisfy DRAFT-7 AC #1, which gives every challenge a unique 26-character share token, while DRAFT-10 AC #1 says the token is written in this same creation write and is added later. Either the token column is nullable until DRAFT-10 or this ticket writes the token; the draft must say which, or the two tickets will each guess.
2. [suggestion] The unguarded write path is called a recorded decision, but nothing records it, and decision-1 already requires the origin check and rate limiter. Name DRAFT-14 as the ticket that closes the gap instead.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [blocker] Fixed: the creation write now generates and stores the token (AC #5), and DRAFT-10 reads it. The description says the token is stored but never exposed until the share ticket.
2. [suggestion] Fixed: the "recorded decision" wording is gone. The description names DRAFT-14 and states that the application is not deployed publicly until it lands.

---

author: @architect
created: 2026-12-13T10:12:08Z

---

Verdict: changes needed

1. [blocker] Description, last paragraph: the claim that, until DRAFT-14 ships, "the application is not deployed publicly" is false at this position. DRAFT-3 (position 6) connects main to Vercel Production and decision-1 says main deploys to Production, so from this ticket merging the unthrottled creation write is publicly reachable until DRAFT-14 lands. State the real mitigation (keep the creator flow off Production until DRAFT-14, or record the accepted gap); as written the sentence hides the risk it was meant to name.
2. [suggestion] Order line: it names the three component tickets and the schema ticket but not DRAFT-17 (the seed), which DRAFT-17 and the README place directly before this ticket. Without it the creator has no shipped catalogue to pick from, and doc-1 item 6 has no dependency to check.

---

author: @developer
created: 2026-12-13T10:14:23Z

---

1. [blocker] Fixed by naming the real mitigation instead of a claim nothing enforced: the description now says the two tickets ship together, and AC #6 makes it checkable — no production deployment serves an unthrottled creation path, the deployed commit contains both, and DRAFT-9 and DRAFT-14 merge together. The order line says the same.
2. [suggestion] Fixed: the order line now reads "after the schema ticket, the seed and the three component tickets".

---
<!-- COMMENTS:END -->
