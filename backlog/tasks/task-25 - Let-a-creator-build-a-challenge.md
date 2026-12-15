---
id: TASK-25
title: Let a creator build a challenge
status: To Do
assignee: []
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T15:14:42Z'
labels:
  - frontend
dependencies:
  - TASK-19
  - TASK-27
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
  - decision-3
  - decision-4
type: feature
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
A creator opens the site without signing in and builds a challenge out of named courses, each pinned to ingredients chosen from the shipped catalogue or added by hand. The creation write also generates the share token, because the schema gives every challenge one; exposing it as a link is the share ticket, so until then the token is stored but never shown.

Each course also carries an illustration. The creator picks one character from the shipped roster in the course card, or leaves the course on Auto, the default. Auto resolves once, inside the creation write: the server picks a character for that course and stores the result, so the same challenge always shows the same characters, wherever and whenever it is opened. The illustration is decorative - aria-hidden, carrying no meaning - and its choice freezes with the rest of the challenge.

The flow is the first real page, and it composes the components built in Storybook rather than inventing its own markup. Its server action enforces the brief's limits and refuses empty course names.

The abuse controls are the next ticket, TASK-28, and the two ship together: main must never deploy a write path that is unthrottled, so this ticket merges in the same change as the origin check and the rate limiter. Splitting them keeps each change reviewable; pairing them keeps Production safe. Creation stays disabled on every deployment from the first branch push, including a creator-only Preview, until both the origin check and the rate limiter are present. Target the controls PR at the creator branch, accept and integrate the controls there first, then verify the combined Preview and production-bound revision before merging the accepted creator PR to main.

Out of scope: the share URL and the recipient view, the origin check and rate limit, accounts, editing a finished challenge, and building the chooser component and recording the accepted illustration design in doc-6, which is TASK-16. The design is accepted (see the visual handoff, deviations and acceptance comments) and lives in docs/design/course-illustrations.html.

Order: after the schema ticket (TASK-19), hosted seeding (TASK-27), the four component tickets (TASK-13, TASK-14, TASK-15 and TASK-16), and the Product Owner's acceptance of the illustration design proposed in comments 5 and 6. Merges together with TASK-28; the share view follows.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A creator can build and submit a challenge with 1 to 10 named courses, each with 1 to 5 ingredients
- [ ] #2 Submitting zero or eleven courses, a course with zero or six ingredients, a course with an empty or whitespace-only name, or an illustration character id outside the shipped roster is refused with a message in the active locale, and no row is written
- [ ] #3 An ingredient added by hand and not in the catalogue is stored and shown
- [ ] #4 The same ingredient can be chosen in two different courses
- [ ] #5 The creation write stores a unique token of at least 26 base32 characters from a CSPRNG, and the challenge is frozen when it commits
- [ ] #6 No production deployment serves an unthrottled creation path: this ticket and TASK-28 merge together, and the deployed commit contains both
- [ ] #7 The page composes only components that have a story, no horizontal scroll occurs at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [ ] #8 The approved design for the creator flow is linked from Documentation
- [ ] #9 A creator can set the illustration of each course to one character from the shipped roster, or leave it on Auto, the default
- [ ] #10 The creation write stores one concrete character id per course; a course left on Auto gets its character picked in that same write, and no later code path changes any stored illustration
- [ ] #11 The shipped roster is exactly the twenty-four characters the Product Owner accepted with the chooser mockups, including the six approved in doc-6
- [ ] #12 The chooser is a labelled component with a Storybook story, inside the course fieldset, with 44 px targets and no hover dependence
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

author: @cursor
created: 2026-12-14T13:31:36Z

---

VISUAL HANDOFF for the illustration requirement, per the visual handoff rules:

Reference: docs/design/course-illustrations.html - standalone, no dependencies, light and dark examples stacked. Open it directly in a browser and resize through the five doc-4 widths (360, 390, 768, 1280, 1536). It shows the chooser closed and expanded inside a full course card, Auto as the marked default with its helper copy, a manual selection with thumbnail and check, long German and French label samples, and the twelve-character sheet with names.

Inspection: rendered offline at all five viewports (5 full-page PNGs) plus 8 native-resolution crops (the selected-option group and the character sheet, both themes, both phone widths); the ui-designer inspected all 13 images across two individually Product Owner-authorized runs on 14 December 2026 (creation, inspection). Verdict: pass at every width in both themes, no blockers, no revision needed; the six new characters match the weight and personality of the approved set, and the quiet dark-wash details (carrot wheels, pea-pod tip) stay recognizable, comparable to the approved pot feet.

Proposals waiting for the Product Owner: the twelve-character roster (the six approved plus toast in a butter beret, skating carrot, singing peas, sleepy egg, hula-hooping strawberry, dumpling with spoons - the names double as the option labels), the chooser copy (field label Illustration, default option Auto, helper We'll pick a character once, when you create the challenge.), and the deviations list in the next comment. The Auto option deliberately shows no thumbnail: the pick happens at the creation write.

---

author: @cursor
created: 2026-12-14T13:31:36Z

---

DEVIATIONS from doc-5 and doc-6 for Product Owner acceptance, carried by the illustration requirement (refusing an item names what changes):

1. doc-5 layout: each editable course card gains the illustration disclosure after the ingredient controls, inside the fieldset.
2. doc-5 flow and states: an optional per-course selection, default Auto, with closed, expanded and selected-character states; no new required step.
3. doc-5 components: the six-component inventory extends with the labelled illustration chooser and its Storybook states.
4. doc-5 accessibility: the card keyboard order extends after the ingredient picker with the disclosure and its radio group; artwork stays decorative, option names carry meaning.
5. doc-5 wording: new labels - Illustration, Auto, the helper sentence, the twelve character names; the reference translation samples are illustrative, the final translations follow in the component tickets.
6. doc-6 illustration scope: twelve characters instead of six, and 64 x 40 px thumbnails (--thumb) on the create screen; the shared-view artwork sizes stay as accepted.
7. doc-6 disclosure sizing: the expanded roster uses the card available width in normal flow, not the language menu 12rem width.
8. The TASK-12 refinement already recorded on that ticket: creator choice or one-time Auto assignment replaces per-view randomization.
9. No changes proposed to motion, existing colour values, typography, card geometry, target minimums, validation or the frozen challenge flow.

On acceptance, doc-6 grows to carry the twelve characters, the chooser and the --thumb token.

---

created: 2026-12-14T13:32:04Z

---

Changed 14 December 2026, filed by the developer after the Product Owner asked for the missing component tickets: the out-of-scope and order lines now name DRAFT-21 (the illustration design) and DRAFT-22 (the chooser component ticket), so a future session reads where each piece is built. Criterion 12 still binds: the chooser exists with a Storybook story, built by DRAFT-22, and this page composes it. Nothing else changed.

---

created: 2026-12-14T13:34:50Z

---

Supersedes comment 7: DRAFT-21 was archived, because the illustration design it was filed to commission already exists (comments 5 and 6, docs/design/course-illustrations.html). The order line now points at the Product Owner's acceptance of those proposals; DRAFT-22 both builds the chooser and records the accepted design in doc-6. Nothing else changed.

---

author: @architect
created: 2026-12-14T13:38:41Z

---

Verdict: changes needed

1. [blocker] Acceptance criteria, the write (criteria 2 and 10): DRAFT-7's description promises that "the write validates the id against the shipped list", but no criterion in DRAFT-9, DRAFT-7 or DRAFT-10 makes that refusal testable - criterion 2 enumerates the refused submissions (course counts, ingredient counts, empty names) and omits the character id, and criterion 10 asserts only what gets stored. This is the application's only anonymous write and decision-1 names the server as its enforcement point, so every criterion could pass while the write accepts any attacker-chosen string into the illustration column that DRAFT-10 then renders. Add the refusal to criterion 2 or 10: a character id outside the shipped roster is refused with a message in the active locale and no row is written.
2. [suggestion] DRAFT-10, order line: its new criterion 7 composes the stored-character rendering, which its criterion 4 and decision-1 allow only through a component that has a story, built by DRAFT-22 - yet the line still names only the creator flow, the share panel component, the abuse controls and the schema ticket. The first architect round on that draft required the share panel be named there so doc-1 item 6 could be checked; the illustration component needs the same.
3. [suggestion] DRAFT-21, criteria 4 and 5: the two individually authorized runs, the five full-page renders plus eight crops and the passing inspection verdict are recorded only in DRAFT-9's comments 5 and 6, while DRAFT-21's own criteria require each run recorded and the final paths, opening instructions and inspection result linked on that ticket. Link the same evidence on DRAFT-21 before it reaches the Product Owner, or the design ticket reads as never executed.

---

author: @cursor
created: 2026-12-14T13:41:19Z

---

Answers to the architect review findings (comment 9):

1. [blocker, unvalidated character id at the write] Fixed - criterion 2 now refuses an illustration character id outside the shipped roster with a message in the active locale and no row written, matching the DRAFT-7 description promise and decision-1 server enforcement.
2. [suggestion, DRAFT-10 order line] Fixed - the DRAFT-10 order line now names the illustration chooser component ticket. ID note: comments 7 and 8 called that ticket DRAFT-22, but the board assigned the active ticket the reused ID DRAFT-21 (Build the illustration chooser component in Storybook) after the design-commission draft-21 was archived; every DRAFT-22 reference in the earlier comments and in this review maps to that active DRAFT-21, including criterion 12 of this draft.
3. [suggestion, DRAFT-21 evidence links] Not fixed, moot - the design-commission DRAFT-21 was archived before this review because the design it was filed to commission already exists: the two individually Product Owner-authorized runs, the five full-page renders plus eight crops, and the passing inspection verdict are recorded in the visual handoff and deviations comments on this draft, and the reference is docs/design/course-illustrations.html. An archived read-only draft never reaches the Product Owner, so there is nothing left to link on it.

---

author: @architect
created: 2026-12-14T13:46:45Z

---

Verdict: changes needed

1. [blocker] Description, out-of-scope line and order line: both still name DRAFT-22 ("which is DRAFT-22"; "TASK-13, TASK-14, TASK-15 and DRAFT-22"), but no ticket DRAFT-22 exists on the board or in the archive - the chooser ticket is the active DRAFT-21, whose ID was reused after the design-commission draft-21 was archived, and DRAFT-10 already names that ID. The mapping lives only in comment 10, while the description and order line are the specification a session reads: the doc-1 item 6 dependency check cannot resolve a ticket that does not exist, and the thread compounds it because comments 7 and 8 use "DRAFT-21" for the archived design ticket. Write DRAFT-21 in both places; the comment history keeps the explanation.

---

author: @cursor
created: 2026-12-14T13:47:30Z

---

Answers to the architect re-review finding (comment 11):

1. [blocker, DRAFT-22 references in the description] Fixed - the out-of-scope line and the order line now name DRAFT-21, the ticket that exists (Build the illustration chooser component in Storybook). The ID mapping and the reason the earlier comments say DRAFT-22 and also use DRAFT-21 for the archived design ticket stay in the comment history, comments 7 through 10.

---

author: @cursor
created: 2026-12-14T13:52:06Z

---

Product Owner decision, 14 December 2026, on the illustration proposals: refused the roster size only. The twelve characters already drawn stay, and twelve additional characters get drawn, for a final roster of twenty-four; criterion 11 now says so. The chooser copy and the nine departures stand as proposals, settling with the final acceptance once the complete roster is drawn and inspected.

---

author: @cursor
created: 2026-12-14T13:56:55Z

---

VISUAL HANDOFF, final state (supersedes the handoff in the earlier visual handoff comment; acceptance-ready):

Reference: docs/design/course-illustrations.html - standalone, no dependencies, light and dark stacked. Open it directly in a browser and resize through the five doc-4 widths (360, 390, 768, 1280, 1536). It shows the chooser closed and expanded inside a full course card, Auto as the marked default with the helper copy, a manual selection with thumbnail and check, long German and French label samples, and the twenty-four character sheet with names.

The twenty-four-character roster: the six approved (bowing tomato, dancing mushroom, pear in sunglasses, waving basil, simmering pot, skipping lemon) plus high-fiving cherries, pancakes with a cherry, avocado hug, whistling kettle, flying croissant, strong broccoli, watermelon sailor, juggling fruit bowl, garlic in a scarf, taco with maracas, reading apple, and party cupcake. The names double as the option labels.

Inspection result: across six individually Product Owner-authorized runs on 14 December 2026 (creation, inspection, the twelve-character extension after the Product Owner refused that size, its inspection, the Strong broccoli rename, and the confirming pass), the ui-designer inspected this reference from renders at all five doc-4 viewports in both themes - full-page plus native-resolution crops for the phone widths, the new characters, and the rename. Final verdict: pass at every width in both themes, no outstanding visual blockers; the new characters match the approved style and stay recognizable against the dark washes. In a desktop browser the reference shows the intended system-ui sans (offline container renders show mono type, the DRAFT-19 limitation).

Waiting for the Product Owner: final acceptance of the twenty-four-character roster, the chooser copy (Illustration, Auto, and the helper sentence), and the nine departures listed earlier on this draft.

---

author: @cursor
created: 2026-12-14T13:57:24Z

---

Product Owner acceptance, 14 December 2026: the complete illustration design is accepted - the twenty-four-character roster (the six approved plus the eighteen drawn, strong broccoli renamed per the Product Owner choice), the chooser copy (Illustration, Auto, and the helper sentence), and all nine departures as listed. The visual handoff is closed with a passing final inspection. This draft is acceptance-ready for promotion together with DRAFT-7, DRAFT-10 and DRAFT-21; DRAFT-21 records the accepted set in doc-6 when it builds the chooser.

---

author: @cursor
created: 2026-12-14T13:59:06Z

---

Reconciliation after the parallel board work: the chooser component ticket the earlier comments called DRAFT-22, and that comment 10 identified as the active DRAFT-21, exists on the board as the promoted TASK-16 (Build the course illustration chooser in Storybook) - promoted by the Product Owner, superseding my temporary DRAFT-21, which is archived as a duplicate with the record on it. The out-of-scope and order lines of this draft and of DRAFT-10 now name TASK-16. TASK-16 has been synced to the accepted state: its description and criterion 7 now carry the accepted design and the twenty-four-character roster, and its outline label is removed since its specification is complete.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F1 — Hosted seed order and manual PO setup pending; see doc-7 before creator verification.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F2 — Paired release and prerequisite proposal awaits PO consent before work.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F3 — Privacy decision required before public creation. No release authorization recorded.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F5a — E2E requires CI, creator and the promoted share view; relink after share promotion.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F5b — Prefill waits for creator and the promoted share view. Recheck the share task ID.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F5d — PO approval requested to link decision-4 before creator work.

---

author: @developer
created: 2026-12-15T15:14:05Z

---

doc-7 20261215-01/F1 — PO approved replacing DRAFT-11 with TASK-26 and sequencing hosted seeding TASK-27 before creator work. doc-7 20261215-01/F2 — PO approved replacing DRAFT-14 with TASK-28 in description and AC 6, linking schema TASK-19, and the paired release plan: keep creation disabled from the first branch push including creator-only Preview until both controls are present; target the controls PR at the creator branch, accept and integrate controls there first, then verify the combined Preview and production-bound revision before merging the accepted creator PR to main. doc-7 20261215-01/F5d — PO approved adding decision-4 to Documentation.

---
<!-- COMMENTS:END -->
