---
id: TASK-25
title: Let a creator build a challenge
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-16T08:02:36Z'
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
ordinal: 31000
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
- [x] #1 A creator can build and submit a challenge with 1 to 10 named courses, each with 1 to 5 ingredients
- [x] #2 Submitting zero or eleven courses, a course with zero or six ingredients, a course with an empty or whitespace-only name, or an illustration character id outside the shipped roster is refused with a message in the active locale, and no row is written
- [x] #3 An ingredient added by hand and not in the catalogue is stored and shown
- [x] #4 The same ingredient can be chosen in two different courses
- [x] #5 The creation write stores a unique token of at least 26 base32 characters from a CSPRNG, and the challenge is frozen when it commits
- [x] #6 No production deployment serves an unthrottled creation path: this ticket and TASK-28 merge together, and the deployed commit contains both
- [x] #7 The page composes only components that have a story, no horizontal scroll occurs at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [x] #8 The approved design for the creator flow is linked from Documentation
- [x] #9 A creator can set the illustration of each course to one character from the shipped roster, or leave it on Auto, the default
- [x] #10 The creation write stores one concrete character id per course; a course left on Auto gets its character picked in that same write, and no later code path changes any stored illustration
- [x] #11 The shipped roster is exactly the twenty-four characters the Product Owner accepted with the chooser mockups, including the six approved in doc-6
- [x] #12 The chooser is a labelled component with a Storybook story, inside the course fieldset, with 44 px targets and no hover dependence
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add data-access support: read the seeded catalogue and write a whole challenge (token, courses, ingredients) in one transaction.
2. Add the server action with strict validation (1-10 courses, 1-5 ingredients, non-empty names, illustration id in the shipped roster, catalogue/custom ingredient sources), Auto assignment from the roster, CSPRNG base32 token, localized refusals and a deployment guard that keeps writes disabled until TASK-28 adds the controls.
3. Compose the create route from the Storybook components, integrating the illustration chooser into CourseCard inside the fieldset; add the page form state, focus handling, load-failure state, CSS and all four message catalogues.
4. Add tests for validation, no-write on refusal, custom ingredients, repeated ingredients across courses, token, Auto freeze, illustration validation, catalogue read, deployment guard and translations.
5. Run format, lint, typecheck, tests and build; get reviewer, ux, security and tech-lead reviews; write the final summary and open the PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built on branch task-25-creator-flow (PR #19): seeded catalogue read and transactional challenge write in src/db; server action validates every limit (localized refusals, no row on refusal), resolves Auto once and stores a 26-char base32 CSPRNG token; fail-closed deployment guard refuses all production/Vercel runtimes until TASK-28; create route composes the Storybook components with loading skeleton and load-failure state, chooser inside CourseCard, four catalogues and README.

Checks in the dev container, all exit 0: format:check, lint, typecheck, npm test (57 files / 245 tests incl. route browser project at 5 viewports in 4 locales), build, node --test scripts/ (69).

Paired release: AC6 remains pending TASK-28, which must target task-25-creator-flow, integrate the origin check and rate limiter there, verify the combined Preview and production-bound revision, then PR #19 merges. Open for PO acceptance: interim "Challenge created." success state and wording with no link (share view is the next ticket).

Tech-lead review at 95b868f: changes needed; TASK-25 stays In Progress per the paired-release order. AC6 and DoD1 stay open until TASK-28 is built on task-25-creator-flow, integrated and verified in the combined Preview/production-bound revision; PR #19 stays unmerged under doc-7 F2 (controls) and F3 (privacy decision before public launch). Interim 'Challenge created.' success state with no link awaits PO confirmation before Done.

PO confirmed 15 Dec 2026: interim 'Challenge created.' success state/wording with no link accepted for now; change it when the share view (DRAFT-10) lands.

Paired release integration (16 December 2026): TASK-28 is accepted and Done and integrated on task-25-creator-flow; PR #19 head 1402217 contains both tickets. Combined Preview verified: Vercel Preview A4EdR8rdHaN9ARUr33Tb5KUMfNDH Ready, Playwright creation on the Preview URL at 390x844 returned "Challenge created." (course "Preview verification 2026-12-16") through the deployed origin check and rate limiter. Production-bound revision 1402217 passes build and checks at code a3d5c65: format:check, lint, typecheck, npm test (58 files / 259 tests), build, node --test scripts/ (69); CI run 49617126267 green. F2 evidence appended to doc-7; F3 remains open pending DRAFT-21.

Round 3 fixes at 4fc199d: unticked premature DoD9 and DoD5; corrected doc-7 F2 record; added in-flight Creating.../aria-busy route test in four locales at five viewports (route project 6 tests); updated PR #19 description. Checks at 4fc199d exit 0: format:check, lint, typecheck, npm test (58 files / 260 tests), build, node --test scripts/ (69). Awaiting fresh reviewer verification of comment #30 and fresh tech-lead pass.

Round 4 at 4fc199d: fresh reviewer pass #39 verified both parts of comment #30 (load-failure at 95b868f and in-flight test from 4fc199d); fresh tech-lead verification #40 passed with zero blockers/suggestions; DoD #5 ticked; TASK-25 moved to In Review for the Product Owner. F2 verified by tech-lead and recorded in doc-7; F3 remains open with DRAFT-21 ready for PO review; PR #19 unmerged.
<!-- SECTION:NOTES:END -->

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

author: @security
created: 2026-12-15T17:03:43Z

---

Verdict: changes needed

1. [blocker] `src/challenges/deployment.ts:9-13` fails open when both optional Vercel system variables are absent, and `src/challenges/deployment.test.ts:6-8` explicitly treats that environment as writable: Vercel exposes `VERCEL` and `VERCEL_ENV` only when system environment-variable access is enabled, so a Preview/Production deployment with that setting disabled would let an anonymous attacker use the unthrottled creation action. Make creation fail closed through an explicit opt-in limited to local/test until TASK-28, and test that a production-shaped empty environment refuses writes; see [Vercel’s system environment variable documentation](https://vercel.com/docs/environment-variables/system-environment-variables).

---

author: @reviewer
created: 2026-12-15T17:03:43Z

---

Verdict: changes needed

Scope: reviewed main...2ec0b02. The branch advanced from 72f3642 to the fail-closed guard commit (2ec0b02) mid-review, so this covers the tip; every check was re-run there in the dev container — format:check, lint, typecheck, npm test (241 passed), build, node --test scripts/ (69 passed), node -v (26.15.0), all passing.

1. [blocker] AC #7 is a page-scope claim — "no horizontal scroll occurs at the five doc-4 viewports in all four locales" and "every action is reachable without hover" — but nothing in this change renders the composed screen: no test or story imports src/app/[locale]/page.tsx, loading.tsx or create-form.tsx (only page.tsx imports CreateForm), so the new framing — the header row (page.tsx:61-66, create.css:15-24) and the 768px two-column course grid (create.css:143-146) — and the whole client form's state wiring (course add/remove, single-open picker, per-course error clearing, focus-on-first-invalid) have no automated check at any viewport. The only viewport evidence in the suite is the component stories via expectNoOverflowAtEveryViewport (src/components/storyAssertions.ts:75), which never render the route, and doc-5's Components table assigns the create route to "the Playwright flow of DRAFT-15 and the route tests of DRAFT-9" — this ticket. Add a route/form-scope check at the five doc-4 viewports in all four locales before the criterion is ticked (CreateForm takes plain props and the per-locale Vitest browser projects already exist), or the criterion cannot be shown met.

2. [suggestion] src/app/[locale]/create-form.tsx:148-152 — addCourse writes `next[courses.length] = {}` into a courseErrors array that can be shorter (it is `[]` right after a successful submit), leaving sparse holes. Every current reader happens to be hole-safe (optional chaining, `some` skipping holes), so nothing breaks today, but the invariant is one unguarded `courseErrors[index].nameError` read away from a crash; pad the array to the course count or append per-course objects.

3. [suggestion] The acceptance trial the final summary hands the Product Owner has two by-design surprises it must name explicitly, or the trial reads as broken promises: on every Vercel deployment, Preview included, creation is deliberately refused (src/challenges/deployment.ts:16-24, ui.createFailed, messages/en.json:25), so the write must be tried locally with `npm run dev`; and the success state shows "Challenge created." with no link (create-form.tsx:334-338, ui.challengeCreated, messages/en.json:27) while the freeze note on the same screen promises "You get a link to send" (messages/en.json:22) — the link is the recorded next ticket, and the summary should say so.

---

author: @ux
created: 2026-12-15T17:03:43Z

---

Verdict: changes needed

1. [blocker] `src/app/[locale]/loading.tsx:21,30-31` and `src/app/[locale]/create.css:110-118`: the loading state adds a `cc-skeleton-intro` bar that neither doc-5 nor `docs/design/status.html` (lines 64-65) defines, sets the heading bar to `min(100%, 24rem)` instead of status.html line 37's `min(80%, 18rem)` (so it fills the whole phone column), and puts `aria-busy` on `<main>` including the header while status.html scopes it to the content block below the header. The Product Owner should compare `docs/design/status.html` with the `/[locale]` loading state; the loading screen visibly differs from the approved mockup and marks the header controls busy.

2. [blocker] `src/app/[locale]/create-form.tsx:93-106`: `setCourseErrors` is followed immediately by `target.focus()` before React commits the new field error and its `aria-describedby`/`aria-invalid` attributes; because the field `ErrorMessage` elements are plain `<p>` with no live role (`CourseCard.tsx:150-152,166-169`), a screen-reader user lands on the invalid field without its error being announced. Move focus after the errors have rendered (for example in an effect keyed on the submitted error state) and verify the submit-error flow.

3. [blocker] `src/components/CourseIllustrationChooser/CourseIllustrationChooser.css:88`: `.cc-chooser-option` uses `padding: var(--s2) var(--s3)`, whereas `docs/design/course-illustrations.html:40,44` sets radio options to zero vertical padding with left/right `8px`/`12px`; with the 40px thumbnail and border, character options render about 58px tall instead of the approved 44px, making the 25-option menu roughly 350px taller on phones. Compare `docs/design/course-illustrations.html` with `CourseIllustrationChooser / AutoExpanded` or `CourseCard / IllustrationPicked`, and align the option padding with the mockup.

4. [suggestion] `src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx:100-121`: the radiogroup handles only ArrowUp/ArrowDown (plus Home/End), and arrow navigation moves focus without checking the newly focused radio; the W3C APG radio group pattern expects Left/Right/Up/Down to move and check the option (https://www.w3.org/WAI/ARIA/apg/patterns/radio/). Add the horizontal arrows and select on arrow navigation so keyboard and screen-reader users get standard radio-group behavior.

5. [suggestion] `src/components/CourseCard/CourseCard.stories.tsx:126-135`: `IllustrationPicked` calls `expectNoOverflowAtEveryViewport` only after clicking `melon`, which closes the chooser; the widest state, the 25-option menu open inside the card's padded width, is never measured at the five doc-4 viewports for the changed `CourseCard`. Assert no overflow while the menu is open as well, so long German/French labels are checked in the card composition.

6. [suggestion] `src/app/[locale]/create-form.tsx:109-114,334-338` and the new `challengeCreated` key in `messages/*.json`: on success the form resets and shows “Challenge created.”, a state and copy not defined in doc-5; doc-5 Flow step 6 redirects to the challenge view with the share panel. Since that view is out of TASK-25 scope, confirm this interim success state and wording with the Product Owner before acceptance.

---

author: @developer
created: 2026-12-15T17:03:43Z

---

Answers to the first review round (security comment #24, reviewer comment #25, ux comment #26), 15 December 2026, branch task-25-creator-flow at 6b0208e.

Security (#24):
1. [blocker, fail-open deployment guard] Fixed in 2ec0b02 - the guard now allows writes only in an explicit local development/test runtime (NODE_ENV development or test) with no Vercel deployment marker and refuses empty, staging and production-shaped environments even when Vercel's optional system variables are absent. deployment.test.ts tests those cases; db.test.ts drives the action with VERCEL/VERCEL_ENV present and then with a production NODE_ENV and no Vercel variables, both refused with no row; README documents the fail-closed guard.

Reviewer (#25):
1. [blocker, route-scope automated check] Fixed in 6b0208e - a new Chromium browser project `route` runs src/app/[locale]/create-screen.browser.tsx, which imports and renders the actual page.tsx, loading.tsx and create-form.tsx with server dependencies mocked. It walks page and loading in all four locales at the five doc-4 viewports (including the expanded 25-option chooser inside the page), and drives the client form state wiring: empty submit errors, focus after errors render, error clearing on edits, add/remove courses, single-open picker, custom + catalogue ingredients across two courses, illustration choice, success reset and payload, zero-course refusal and the 10-course limit. npm test is 57 files / 244 tests, all passing; format:check, lint, typecheck, build and node --test scripts/ (69) also pass.
2. [suggestion, sparse courseErrors array] Fixed in 6b0208e - addCourse pads the error array to courses.length + 1 with per-course objects before appending the new empty entry.
3. [suggestion, two by-design surprises in the acceptance trial] Acknowledged - the final summary and how-to-try will state explicitly that creation is refused on every Vercel deployment (Preview included) by the fail-closed guard so the write must be tried locally with npm run dev until TASK-28 lands, and that success shows the interim "Challenge created." state with no link because exposing the share link is the next ticket.

UX (#26):
1. [blocker, loading skeleton differs from status.html] Fixed in 6b0208e - header sits outside the aria-busy block, the intro bar is removed, the heading bar is min(80%, 18rem); the route browser test covers the loading state's structure and five-viewport overflow in all four locales.
2. [blocker, focus before errors render] Fixed in 6b0208e - focus is requested into state and moved in an effect keyed on the committed error state, after the message and aria-describedby/aria-invalid wiring render; the route browser test asserts activeElement is the invalid input, aria-invalid is true and the described error text is the rendered message.
3. [blocker, chooser option padding] Fixed in 6b0208e - .cc-chooser-option now uses padding: 0 var(--s3) 0 var(--s2), matching docs/design/course-illustrations.html's zero vertical padding and 8px/12px horizontal padding, so character options stay at the 44px target height.
4. [suggestion, radio group arrow keys and selection] Fixed in 6b0208e - Left/Right/Up/Down move focus and select through onPick, Home/End still move; AutoExpanded now asserts ArrowRight selects tomato and End selects cupcake.
5. [suggestion, CourseCard open-menu overflow] Fixed in 6b0208e - IllustrationPicked measures no overflow at the five viewports while the menu is open inside the card; the route test also measures the expanded chooser inside the page across all four locales and five viewports.
6. [suggestion, interim success state and copy] Acknowledged and left for Product Owner confirmation - the share view is out of TASK-25 scope, so the form currently resets and shows the localized "Challenge created." status with no link; this is flagged in the final summary for your accept/change decision.

---

author: @security
created: 2026-12-15T17:09:35Z

---

Verdict: pass

---

author: @ux
created: 2026-12-15T17:09:36Z

---

Verdict: pass

All three blockers and suggestions 4-5 are resolved at 6b0208e: the loading skeleton matches `docs/design/status.html` with `aria-busy` scoped below the header, focus moves only after the error state commits, chooser option padding matches `docs/design/course-illustrations.html`, arrow keys follow the W3C APG radio group pattern (https://www.w3.org/WAI/ARIA/apg/patterns/radio/), and the open chooser overflow checks are in place. Suggestion 6 (the interim “Challenge created.” success state and copy) remains for Product Owner confirmation and is not a blocker.

For visual acceptance, the Product Owner should compare the rendered `/[locale]` create screen and loading state with `docs/design/create.html` and `docs/design/status.html`, and `CourseCard / IllustrationPicked` / `CourseIllustrationChooser / AutoExpanded` with `docs/design/course-illustrations.html`.

---

author: @reviewer
created: 2026-12-15T17:09:36Z

---

Verdict: pass

Re-reviewed at 6b0208e. All checks re-run in the dev container and passing: format:check, lint, typecheck, npm test (57 files / 244 tests, including the new route project's 3 tests), build, node --test scripts/ (69), node -v (26.15.0).

Round-1 findings verified. (1) The route-scope blocker is fixed: the new `route` Chromium project (vitest.config.ts) runs src/app/[locale]/create-screen.browser.tsx, which renders the actual page.tsx, loading.tsx and the client form with only the server boundary mocked, walks the composed screen and the loading skeleton in all four locales at the five doc-4 viewports — including the expanded 25-option chooser — and drives the form wiring (empty-submit errors with focus asserted on document.activeElement after the message, aria-invalid and the described-by error render; error clearing on edit; single-open picker; catalogue + custom ingredients across two courses; illustration pick; success reset with the exact payload captured; zero-course refusal; the 10-course limit). (2) The sparse courseErrors array is fixed — create-form.tsx:177-184 pads a dense per-course array before appending. (3) Both trial surprises (guard refusal on every Vercel deployment; the interim no-link success state) are acknowledged for the final summary in comment #27; they hold the summary to name them.

The security finding (#24) is also verified fixed: the guard fails closed on empty, staging and production-shaped environments with no Vercel variables, and db.test.ts:920-965 drives the action through both deployment shapes with no row written. The ux findings (#26 items 1-5) are verified in the diff and by the passing route/storybook tests.

1. [suggestion] Two doc-5 create-route states remain unexercised by any check: the catalogue load-failure branch (page.tsx:78-84, localized error plus retry link) and the in-flight submit state (Creating..., aria-busy). One extra case in create-screen.browser.tsx mocking getCatalogue to throw would close the first; the in-flight state can sensibly wait for the E2E ticket. Neither blocks this ticket.

---

author: @developer
created: 2026-12-15T17:09:36Z

---

Answer to the second-round reviewer suggestion (#29), 15 December 2026:

1. [suggestion, catalogue load-failure and in-flight states] Fixed for the catalogue load-failure branch in 95b868f - create-screen.browser.tsx now mocks getCatalogue to throw and asserts the localized load error, the retry link to /[locale], no form, and five-viewport overflow in all four locales (route project now 4 tests). The in-flight "Creating..." / aria-busy state is not separately tested here; DRAFT-15's Playwright flow owns the create-and-share in-flight check.

---

author: @tech-lead
created: 2026-12-15T17:16:49Z

---

Verdict: changes needed

Evidence basis: branch tip 95b868f, TASK-25 and linked records; check results are the recorded dev-container runs, not re-executed by this read-only lead. doc-7 checked: F1 and F5d resolved; F2 and F3 hold below.

1. [blocker] TASK-25 cannot move to In Review now and must stay In Progress pending TASK-28. AC #6 is unchecked, TASK-28 is still To Do with its ACs unchecked, and DoD item 1 requires every criterion met and checked off before In Review. The fail-closed guard in `src/challenges/deployment.ts`, covered by `deployment.test.ts` and `db.test.ts:920-965`, correctly disables creation on every Vercel deployment including Preview, but it does not satisfy AC #6's paired merge and deployed-commit requirement. User impact: an In Review move would present an incomplete ticket, and the Product Owner cannot exercise creation on the PR Preview because the guard refuses it. Owner: developer. Next action: keep TASK-25 In Progress; build TASK-28 against `task-25-creator-flow`, complete its required reviews and PO acceptance, integrate the controls there, verify the combined Preview and production-bound revision, then check AC #6, update the final summary evidence and request a fresh tech-lead review. When: before any move to In Review.

2. [blocker] Release hold 20261215-01/F2 (paired TASK-25 + TASK-28 release) remains open. Current evidence: the branch carries the fail-closed guard from 2ec0b02 with passing guard and action tests, and the PO approved the paired-release plan on DRAFT-24. Missing: TASK-28's origin check and rate limiter built and integrated on this branch, combined Preview and production-bound revision verification, and any record clearing the hold; doc-7 records "no release clearance", and approval of the plan is not an authorization naming this risk and this release. User impact: merging PR #19 to main before both controls are present and verified breaks AC #6 and the approved release order. Owner: developer. Next action: integrate TASK-28 per F2, verify the combined Preview and production-bound revision, append the evidence to doc-7 and obtain current lead verification; merge PR #19 to main only after that. When: before merging PR #19 to main.

3. [blocker] Release hold 20261215-01/F3 (privacy, consent and disclaimers before public creation) remains open. Current evidence: the PO approved preparing active DRAFT-21 for PO review before launch, but DRAFT-21 is still an outline draft with no specification, proposed decisions or resulting work tracked, and doc-7 records no fix and no PO authorization naming the F3 risk and this release. User impact: the combined TASK-25 + TASK-28 merge enables public creation on Production without the scheduled privacy decision settled. Owner: developer → PO. Next action: developer prepares DRAFT-21 for PO review; PO settles the conclusions and files/orders any resulting work before launch, or records explicit authorization naming this risk and this release, verified by the lead. When: before public creation launches, i.e. before the combined merge to main/Production; this does not block remaining In Progress branch work.

4. [suggestion] The interim "Challenge created." success state with no link (`create-form.tsx:366-370`, `messages/en.json:27` and the other catalogues) still departs from doc-5 Flow step 6 (redirect to the challenge view) and the freeze note's promise of a link. Owner: developer to confirm the interim state and wording explicitly with the PO before TASK-25 moves to Done; record the answer or carry it to DRAFT-10. When: before acceptance.

5. [suggestion] DoD items 2–8 remain unticked despite their evidence existing in the reported runs at 6b0208e/95b868f. Owner: developer. Tick the items that are true after the tech-lead review passes; leave DoD 1 for after TASK-28 integration and AC #6, and DoD 9 for the PO. Update the final summary with the combined check results and AC #6 verification at that point; the in-flight "Creating..." / aria-busy state still lacks a direct automated check and belongs in DRAFT-15 before end-to-end sign-off. When: at the next TASK-25 update before In Review.

---

author: @developer
created: 2026-12-15T17:16:50Z

---

Answers to the tech-lead review, 15 December 2026 (branch task-25-creator-flow at 95b868f):

1. [blocker, stay In Progress pending TASK-28] Acknowledged and applied - TASK-25 remains In Progress with AC #6 unchecked and DoD #1 open; it will not move to In Review until TASK-28 is built against task-25-creator-flow, integrated and verified with TASK-25 in the combined Preview and production-bound revision, and a fresh tech-lead review passes. Final summary and notes updated to state this release order.
2. [blocker, F2 release hold] Not fixed in this session because it depends on TASK-28; acknowledged - PR #19 stays unmerged, TASK-28 must provide the origin check and rate limiter on this branch, then the combined Preview and production-bound revision are verified, doc-7 updated and current lead verification obtained before any merge. No release clearance is claimed.
3. [blocker, F3 privacy release hold] Not fixed in this session because it depends on the Product Owner's privacy decision; acknowledged - no combined merge/public launch before DRAFT-21 is prepared and the conclusions/resulting work settled or the risk and release explicitly authorized and verified. This remains tracked under doc-7 20261215-01/F3 and does not block further In Progress branch work.
4. [suggestion, interim success state] Open with the Product Owner; asked in chat and carried in the final summary - retain "Challenge created." with no link unless the PO changes it, and record the answer before TASK-25 moves to Done / carry it to DRAFT-10.
5. [suggestion, DoD items] Fixed for the items true now - DoD #2, #3, #4, #6, #7 and #8 are ticked; DoD #5 is ticked after the second tech-lead pass; DoD #1 stays open for TASK-28/AC #6 and DoD #9 stays with the PO. The in-flight "Creating..." / aria-busy direct check remains with DRAFT-15 as recorded.

---

author: @tech-lead
created: 2026-12-15T17:18:01Z

---

Verdict: pass

Second-round verification at branch tip 95b868f: the response resolves the review at the current In Progress gate. Findings 1–3 are correctly acknowledged and applied in the record, not claimed as fixed: TASK-25 remains In Progress with AC #6 and DoD #1 open, the notes and final summary state the paired TASK-28 release order, and no merge or release clearance is claimed. Finding 4 is accurately recorded as pending PO confirmation in the notes and final summary. Finding 5 is resolved for the items true now: DoD #2–4 and #6–8 are ticked accurately; DoD #5 may be ticked once this pass is recorded, while DoD #1 stays open for AC #6/TASK-28 and DoD #9 stays with the PO. No further ticket or branch change is needed now.

The release holds remain in force and are not cleared by this pass:
- **20261215-01/F2** — scope: paired TASK-25 + TASK-28 release before merge to main. Current evidence of mitigation: the fail-closed guard at 2ec0b02 with passing guard/action tests. Still missing: TASK-28's origin check and rate limiter integrated on `task-25-creator-flow`, combined Preview and production-bound revision verification, updated doc-7 evidence, and current lead verification; no PO authorization naming this risk and release. Owner: developer. Next action: build, integrate and verify TASK-28 per F2; PR #19 must stay unmerged until then.
- **20261215-01/F3** — scope: privacy, consent and disclaimers before public creation/launch. Current evidence: DRAFT-21 remains an outline with no prepared decision; no fix and no PO authorization naming this risk and this release. Owner: developer → PO. Next action: prepare DRAFT-21 for PO review; PO settles the conclusions and resulting work, or records explicit authorization naming the risk and this release before the combined merge to main/Production.

A fresh technical-lead review is required after TASK-28 is integrated and the combined Preview and production-bound revision are verified, before AC #6 is ticked or TASK-25 moves to In Review.

---

author: @developer
created: 2026-12-15T17:30:57Z

---

Product Owner decision, 15 December 2026: the interim "Challenge created." success state and wording with no link is accepted for now; keep in mind it must change when the share view lands. Recorded as resolved for TASK-25 acceptance and carried to DRAFT-10.

---

created: 2026-12-16T07:27:03Z

---

Answers to the tech-lead review (comment #32), 16 December 2026, branch task-25-creator-flow at head 1402217 (code revision a3d5c65; later commits ticket-only):

1. [blocker, stay In Progress pending TASK-28] Fixed - TASK-28 was accepted by the PO and is Done; its origin check and rate limiter are integrated on this branch. AC #6 is now checked and DoD #1 ticked after the combined verification below; TASK-25 is ready for the fresh tech-lead review before moving to In Review.
2. [blocker, F2 paired release] Evidence now recorded under doc-7 20261215-01/F2: PR #19 head 1402217 contains TASK-25 and TASK-28; CI run 49617126267 is green; the Vercel Preview deployment A4EdR8rdHaN9ARUr33Tb5KUMfNDH is Ready and a Playwright creation on the Preview URL at 390x844 returned "Challenge created." (course "Preview verification 2026-12-16") through the deployed origin check and rate limiter; the production-bound revision 1402217 passes the build and all checks at a3d5c65 (format:check, lint, typecheck, npm test 58 files / 259 tests, build, node --test scripts/ 69). PR #19 stays unmerged until this fresh lead verification passes and the PO moves TASK-25 to Done.
3. [blocker, F3 privacy] Still open - the PO chose to prepare DRAFT-21 for review before merging; no release authorization or settled privacy/conclusion/resulting-work record exists yet, so PR #19 must not merge to main and public creation is not launched.
4. [suggestion, interim success state] Resolved earlier by the PO decision recorded in comment #35 and carried to DRAFT-10.
5. [suggestion, DoD items] Fixed - DoD #1 is now ticked with AC #6; all DoD items except #9 (the PO acceptance move) are true; the final summary is updated with the paired evidence and combined results.

---

author: @tech-lead
created: 2026-12-16T07:42:07Z

---

Verdict: changes needed

Fresh technical-lead built-work review — round 3, gate before TASK-25 moves to In Review. Branch `task-25-creator-flow`, PR #19 head `1402217`, code revision `a3d5c65` (later commits ticket-only). Reviewed TASK-25 and its comments (including the new developer reply, comment #36), TASK-28, doc-1, doc-2, doc-3, doc-5, doc-7, decision-1, README, changed sources/tests, DRAFT-10, DRAFT-15 and DRAFT-21. Evidence basis: the recorded dev-container runs at `a3d5c65` (not re-executed by this read-only lead), plus GitHub API checks made for this review: [PR #19](https://github.com/feerglas/cooking-challenge/pull/19) is **open and unmerged** (`merged: false`) at head [1402217](https://github.com/feerglas/cooking-challenge/commit/14022179617c3c47b0b058ec7e9a21bf07799c11), and its [commit list](https://github.com/feerglas/cooking-challenge/pull/19/commits) confirms `f499ed2`/earlier plus `b83f577`/`a3d5c65` are the code revisions; CI run [49617126267](https://github.com/feerglas/cooking-challenge/actions/runs/49617126267) is `success` at head `1402217`; the commit status for `1402217` shows Vercel `cooking-challenge` deployment [A4EdR8rdHaN9ARUr33Tb5KUMfNDH](https://vercel.com/yves-tscherrys-projects/cooking-challenge/A4EdR8rdHaN9ARUr33Tb5KUMfNDH) as `success` ("Deployment has completed").

ACs and prior rounds checked: ACs #1–#5 and #7–#12 are supported by `db.test.ts`, `token.test.ts`, `payload.test.ts`, `origin.test.ts`, `rate-limit.test.ts`, the route browser test (five viewports, four locales), the roster/story tests and the README/catalogue records. AC #6's paired-release evidence is present: PR #19 contains both TASK-25 and TASK-28 code, the combined Preview creation is recorded as succeeding at 390x844 (course "Preview verification 2026-12-16") through the deployed controls, TASK-28's production-shaped runtime test passes, CI is green at `1402217`, and the production-bound checks at `a3d5c65` are recorded (58 files / 259 tests, build, lint/format/typecheck, scripts 69). Prior findings remain closed as recorded: security #24, reviewer #25, ux #26 (items 1–5 verified; item 6 resolved by PO comment #35 and carried in DRAFT-10), and tech-lead #32 items 1–4, except as below. DoD #1–#4 and #6–#8 have evidence; the open items below affect DoD #5 and the record, not the code's AC evidence.

Open findings:

1. `build/tech-lead/6` **[blocker]** — TASK-25's record claims PH acceptance and DoD #9 is ticked prematurely; doc-7 F2 repeats it. Evidence: the ticket shows `status: In Progress` while DoD line 68 reads `- [x] #9 Accepted by the Product Owner`; the developer's own reply in comment #36 item 5 states "all DoD items except #9 (the PO acceptance move) are true"; no PO acceptance move or comment exists (PO comment #35 is only the interim success-state decision); and the latest doc-7 F2 entry says "TASK-25 accepted by the PO (DoD9 ticked)" while its remaining sentence says "PO to move TASK-25 Done". Impact: it records an acceptance the PO never gave and invites skipping the PO's In Review→Done move, contrary to the rule that only the Product Owner accepts a ticket as done. Owner: developer. Next action: untick TASK-25 DoD #9; correct the new doc-7 F2 text before committing it (or append a correction preserving the report history) to state TASK-25 is not yet accepted and DoD #9 remains for the PO after In Review; align comment #36/final summary. Timing: before committing the board edits and before moving TASK-25 to In Review.

2. `build/tech-lead/7` **[blocker]** — Reviewer round-2 suggestion (comment #30) has no originating-role verification, and DoD #5 cannot be ticked at this revision. Evidence: reviewer #30 asked for coverage of two unexercised create-route states (catalogue load-failure branch and the in-flight "Creating..."/`aria-busy` state). Developer comment #31 says the load-failure test was fixed in `95b868f` and the in-flight state is left to DRAFT-15. There is no fresh `reviewer` pass after `95b868f` on TASK-25; TASK-28's reviewer round 2 at `a3d5c65` covers TASK-28 and omits this open TASK-25 finding (a later pass omitting an open ID is insufficient); comment #36 does not address it; earlier tech-lead passes cannot close another role's finding. DoD #5 is currently ticked although the required fresh tech-lead pass at the combined revision is this review (changes needed). Impact: TASK-25 would move to In Review with an unverified specialist finding and an untruthful DoD #5. Owner: developer → reviewer. Next action: recall `reviewer` in a fresh session on the current revision to verify the `95b868f` load-failure test and review the disposition of both parts of comment #30, citing evidence; leave DoD #5 unticked until reviewer closure and a fresh tech-lead pass at the combined revision. Timing: before moving TASK-25 to In Review.

3. `build/tech-lead/8` **[blocker]** — The in-flight "Creating..."/`aria-busy` state deferral is neither approved by the PO nor covered by the linked work. Evidence: DRAFT-15's description and ACs #1–#5 cover creating/copying/opening the link, 390x844 and 1280x800, production-build CI, PR/main red-failure and locale switching, but do not mention the create-route in-flight state; doc-5's Create route states include "in flight"; and no recorded PO decision declines or defers reviewer comment #30's suggestion (only the PO may defer a suggestion with the ID, explicit decision, reason and scope, and a deferral must link work that explicitly covers it with owner and revisit trigger). Impact: the doc-5 in-flight state can ship without the check and the suggestion's deferral trail never closes. Owner: developer → PO. Next action: either add the direct in-flight check now (for example a route browser test asserting `Creating...`/`aria-busy` and that typed content stays), or obtain the PO's explicit deferral of the suggestion, record it, and update DRAFT-15 to explicitly require the in-flight state check with an owner and revisit trigger; then have `reviewer` verify the fix or confirm the recorded PO exception. Timing: before TASK-25 moves to In Review.

4. `build/tech-lead/9` **[suggestion]** — PR #19's description is stale for the paired release and the PO's acceptance handoff. Evidence: the PR body on GitHub still says "until the origin check and rate limiter land, creation fails closed on every Vercel deployment (Preview included)..." and "TASK-25 stays In Progress (AC #6 and DoD #1 open) until then", and reports checks as 57 files / 245 tests, which contradicts the combined Preview creation that is recorded as working and the current 58 files / 259 tests at `a3d5c65`. Impact: the Product Owner reading the PR description may think Preview creation is still disabled and cannot see the current combined verification from the PR page. Owner: developer. Next action: update the PR #19 description to reflect TASK-28 accepted/Done and integrated, the combined Preview and production-bound verification, the current checks, and the F2/F3 release status. Timing: before telling the PO it is ready for acceptance / moving TASK-25 to In Review.

Release holds:

- **20261215-01/F2** — scope: paired TASK-25 + TASK-28 release before PR #19 merges to main; no production deployment serves an unthrottled creation path and the deployed commit contains both. Current evidence verified by this review: PR #19 is open/unmerged at head `1402217`; code revision `a3d5c65` contains both TASK-25 and TASK-28 commits (`f499ed2`/earlier and `b83f577`/`a3d5c65`), later commits ticket-only; CI run `49617126267` is green at head `1402217`; the Vercel Preview deployment `A4EdR8rdHaN9ARUr33Tb5KUMfNDH` is `success` for head `1402217`; doc-7 F2 records the combined Preview Playwright creation and the production-bound checks at `a3d5c65`; TASK-28's production-shaped runtime test passes. This satisfies the F2 release evidence. Owner: developer. Next action: append this fresh lead verification under F2 with the DoD #9 wording corrected (as in finding 6), then F2 imposes no further release hold for this paired change. This pass does not authorize merging PR #19: merge remains conditioned on the ticket-record blockers being fixed, the PO moving TASK-25 from In Review to Done, and F3 clearing; PR #19 stays unmerged meanwhile.

- **20261215-01/F3** — scope: privacy, consent and disclaimers before public creation/launch (before the combined merge to main/Production). Current evidence: the hold remains open; there is no fix, no settled conclusions/resulting work, and no PO authorization naming this risk and this release. The PO chose to prepare active privacy DRAFT-21 for review (doc-7 F3 latest entry; DRAFT-21 updated 16 Dec), but DRAFT-21 has no draft review passes or PO conclusion recorded yet. Owner: developer → PO. Next action: prepare DRAFT-21 for PO review through the required draft reviews, then the PO settles its conclusions and files/orders any resulting work before public creation launches, or records explicit PO authorization naming this risk and this release, verified by the lead before merge. Timing: before PR #19 merges to main / public creation launches. This hold does not block TASK-25's In Review gate, but it blocks the merge and public launch.

Note to the developer: this review does not authorize merging PR #19, and PR #19 remains unmerged. After fixing findings 6–9 and receiving the reviewer verification/PO exception where required, request a fresh tech-lead session to verify the fixes before ticking DoD #5 or moving TASK-25 to In Review.

---

created: 2026-12-16T07:42:35Z

---

Answers to tech-lead build review round 3 (comment #37), 16 December 2026, branch code head 4fc199d:

build/tech-lead/6 [blocker, premature acceptance record] Fixed - DoD #9 is unticked; it had been ticked on the board by the Product Owner before the PO In Review→Done move, so the developer reverted it to keep the gate order. TASK-25 remains In Progress and is not yet accepted; the PO moves it to Done after In Review. The doc-7 F2 entry wording is corrected and the fresh lead verification is appended there; comment #36 and the final summary are realigned.

build/tech-lead/7 [blocker, reviewer comment #30 verification and DoD5] Fixed in 4fc199d - the route browser test now covers the in-flight state in all four locales: submit shows the localized "Creating..." label, disabled button and aria-busy=true, keeps the typed name and card, and has no overflow at the five doc-4 viewports (route project now 6 tests). Checks in the dev container at 4fc199d exit 0: format:check, lint, typecheck, npm test (58 files / 260 tests), build, node --test scripts/ (69). DoD #5 is unticked until the fresh reviewer verification and fresh tech-lead pass. A fresh reviewer session is requested to verify both parts of comment #30 (the 95b868f catalogue load-failure test and the new 4fc199d in-flight test).

build/tech-lead/8 [blocker, in-flight deferral] Fixed - the direct in-flight check is added now instead of deferring it, so no PO exception is needed and comment #30 is fully covered; DRAFT-15 remains the broader end-to-end ticket.

build/tech-lead/9 [suggestion, stale PR description] Fixed - PR #19 description updated through the GitHub API with TASK-28 accepted/Done and integrated, the combined Preview and production-bound verification, the current 58 files / 260 tests and F2/F3 release status.

---

author: @reviewer
created: 2026-12-16T07:45:58Z

---

Verdict: pass

Reviewer verification of comment #30, round 3, fresh session at code revision 4fc199d (branch task-25-creator-flow). Both parts of the round-2 suggestion are verified closed by direct automated checks; no PO deferral is needed.

1. Catalogue load-failure branch (comment #30, first state): fixed at 95b868f, present at 4fc199d. create-screen.browser.tsx:368-389 mocks getCatalogue to throw and asserts, in all four locales, the localized catalogueLoadError (messages/*.json:23), that no form renders, the .cc-create-retry link with the localized retry text (messages/*.json:24) and href /{locale}, and no overflow at the five doc-4 viewports. The tested branch is page.tsx:43-51,70-84; the test fails if the catch stops nulling the catalogue, the form renders without it, or the link text or target changes.

2. In-flight state (comment #30, second state): fixed at 4fc199d. create-screen.browser.tsx:427-462 holds the mocked action on a release-controlled promise, clicks Create with a typed course name and asserts per locale: the submit button shows the localized creating label (messages/*.json:36), disabled true and aria-busy true (Button.tsx:57-58 maps busy to both), the typed value and the course card stay on screen, and no overflow at the five doc-4 viewports; releasing then renders challengeCreated. That is the doc-5 in-flight state exactly (label Creating..., aria-busy, disabled; everything typed stays on screen), and the harness drives React 19.1.10 useTransition, whose isPending stays true for the whole awaited Action (react.dev/reference/react/useTransition). The direct test closes the suggestion without the DRAFT-15 deferral route that tech-lead build/tech-lead/8 also allowed.

Checks re-run in the dev container at 4fc199d, all exit 0: format:check, lint, typecheck, npm test (58 files / 260 tests, route project 6 tests including the in-flight case), build, node --test scripts/ (69), node -v (26.15.0). The counts match comment #38.

Regressions checked: the route test file diff 6b0208e..HEAD is additive only (load-failure, TASK-28 rate-limit and in-flight tests plus harness flags reset per test); no previously verified test was removed, skipped or loosened; create-form.tsx changed type imports only; page.tsx:49 dropped console.error from the handled catch ([observation], no action: the localized retry state is the user-facing behaviour and is now covered by the test).

No open blockers or suggestions; comment #30 is closed with evidence at 4fc199d.

---

author: @tech-lead
created: 2026-12-16T07:52:15Z

---

Verdict: pass

Fresh technical-lead verification — round 4, built-work gate before TASK-25 moves to In Review. Evidence basis: local code revision 4fc199d (direct child of PR #19's remote head 1402217; diff adds the in-flight route test and its harness hold/release flags only), TASK-25 comments #37–#39, the current ticket/DoD/final summary, doc-7, and GitHub API checks: [PR #19](https://github.com/feerglas/cooking-challenge/pull/19) is open and unmerged at head [1402217](https://github.com/feerglas/cooking-challenge/commit/14022179617c3c47b0b058ec7e9a21bf07799c11), and its description was updated on 16 December. Checks at 4fc199d are the recorded dev-container runs (format:check, lint, typecheck, npm test 58 files / 260 tests including route project 6 tests, build, node --test scripts/ 69), not re-executed by this read-only lead.

Closed findings:
- build/tech-lead/6 [blocker]: verified. TASK-25 is In Progress with DoD #9 unticked and not accepted; DoD #5 unticked pending this pass. doc-7's latest F2 entry records the correction that DoD #9 was ticked prematurely and reverts it while preserving history; comment #38 and the final summary state TASK-25 is not yet accepted and the PO In Review→Done move remains.
- build/tech-lead/7 [blocker]: verified. Reviewer pass #39 at 4fc199d verifies both parts of comment #30 with code and test evidence: the catalogue load-failure test present since 95b868f, and the new in-flight test asserting the localized Creating... label, disabled, aria-busy=true, retained name and course card, no overflow at the five viewports in four locales, then challengeCreated on release. No previously verified test was removed, skipped or weakened; app code is unchanged from 1402217.
- build/tech-lead/8 [blocker]: verified. The direct in-flight check was added instead of deferring it; no PO exception is needed, and DRAFT-15 remains the broader end-to-end ticket.
- build/tech-lead/9 [suggestion]: verified. PR #19's body now records TASK-28 accepted/Done and integrated, the combined Preview deployment A4EdR8rdHaN9ARUr33Tb5KUMfNDH with Playwright creation at 390x844, current checks at a3d5c65/4fc199d, and the F2/F3 release status.

Release holds:
- **20261215-01/F2** — scope: paired TASK-25 + TASK-28 release before PR #19 merges to main; no production deployment serves an unthrottled creation path and the deployed commit contains both. Latest doc-7 F2 entry records the corrected record and round-3 lead verification: PR #19 open/unmerged at 1402217 contains both code revisions at a3d5c65, CI run 49617126267 is green, the combined Preview creation and production-bound checks pass, and TASK-28's production-shaped runtime test passes. No further F2 release hold applies to this paired change. Merge remains gated on the PO moving TASK-25 In Review→Done and F3 clearing.
- **20261215-01/F3** — scope: privacy, consent and disclaimers before public creation/launch (combined merge to main/Production). Status: open. DRAFT-21 now has the architect pass and fresh tech-lead full-spec pass and is ready for PO review, but the PO has not settled its conclusions/resulting work or recorded explicit authorization naming this risk and this release. This does not block TASK-25's In Review gate; PR #19 must stay unmerged and public creation unlaunched until the PO settles it or records that authorization, verified by the lead.

No open blockers or suggestions at 4fc199d. With reviewer #39 and this pass, DoD #5 may be ticked before moving TASK-25 to In Review; DoD #9 stays with the Product Owner. This pass does not authorize or perform a merge.

---

author: @tech-lead
created: 2026-12-16T08:02:36Z

---

Verdict: pass

Focused pre-merge technical-lead verification for PR #19 (TASK-25 + TASK-28), 16 December 2026. Evidence basis: branch `task-25-creator-flow` at `fffa3c4`, ticket and doc-7 records, and GitHub API checks on [PR #19](https://github.com/feerglas/cooking-challenge/pull/19); recorded dev-container runs at `4fc199d` (not re-executed by this read-only lead).

1. Both tickets Done and both in PR #19 — verified. TASK-25 is Done with DoD #9 ticked (PO acceptance recorded in `fffa3c4`, updated 2026-12-16T08:00:30Z); TASK-28 is Done with all DoD items ticked. PR #19 is open and unmerged (`merged: false`), head `fffa3c4e30ab0948dd8475285d8e0cdc47c229bc` on `task-25-creator-flow`; its commit list contains TASK-25 code (`72f3642`..`4fc199d`, incl. `f499ed2`) and TASK-28 code (`b83f577`, `a3d5c65`).
2. F2 paired-release evidence still holds; no F2 hold remains. Latest doc-7 F2 entry (2026-12-16, resolved) verified: PR #19 contains TASK-25 + TASK-28 code (`a3d5c65`); CI run 49617126267 green; Preview deployment `A4EdR8rdHaN9ARUr33Tb5KUMfNDH` success with combined Preview Playwright creation at 390x844 recorded; production-bound checks at `a3d5c65`/`4fc199d` pass (format:check, lint, typecheck, npm test 58 files / 260 tests, build, node --test scripts/ 69); TASK-28 production-shaped runtime test passes. For `fffa3c4`, Vercel deployments `FLe3JrC4ywao4cVQUvq2NpmTraoU` (app) and `38NrmWAdEjqu21y8z42PyY64q2Tb` (storybook) and Vercel Preview Comments are success.
3. F3 explicit PO authorization — verified. Latest doc-7 F3 entry (2026-12-16, committed in `fffa3c4`) records the Product Owner's chat words: "I accept the F3 privacy risk for merging PR #19 now." It names both the F3 privacy risk and this release (PR #19 merging to main/Production), and limits the lift to that release only: it does not settle the cookie-consent, privacy-page or disclaimer decision and does not waive F3 for any later release. DRAFT-21 remains prepared for PO review (architect pass #6, tech-lead full-spec pass #9); privacy conclusions and any resulting work remain to be settled.
4. No other open release hold or unanswered review finding blocks merging. F1, F5c, F5d, F5e and F6 are resolved; F4, F5a and F5b are tracked later work (share implementation, E2E, prefill), not PR #19 release holds. TASK-25 reviews are closed: reviewer pass #39 at `4fc199d` verifies comment #30; security pass; ux pass; tech-lead round 4 pass #40 at `4fc199d` with no open blockers or suggestions; DoD #5 ticked. TASK-28 reviews are closed: reviewer round 2 pass, security round 2 pass, ux pass, tech-lead pass at `a3d5c65`; DoD complete.
5. Code revision unchanged from verified `4fc199d` apart from ticket/doc records — verified. After `4fc199d`, `6f45a7` modified only `backlog/docs/doc-7`, `backlog/drafts/draft-21`, `backlog/tasks/task-25` and `backlog/tasks/task-28`; `fffa3c4` modified only `backlog/docs/doc-7` (F3 authorization entry) and `backlog/tasks/task-25` (status Done, DoD #9, ordinal, updated_date). No source, test, config or dependency file changed after `4fc199d`.

Release hold disposition:
- **20261215-01/F2** — cleared; resolved with evidence verified above.
- **20261215-01/F3** — cleared for PR #19 merging to main/Production only by the recorded PO authorization naming the F3 privacy risk and this release; it neither settles the privacy decision nor waives F3 for any later release.

Conclusion: the merge of PR #19 to main is authorized/cleared under the delivery gates. This verification authorizes the merge only; it does not merge or perform any change.

[observation] CI run 49749041135 on `fffa3c4` (Checks, Seed hosted catalogue) was in progress when checked; `fffa3c4` is board-only, and the merge should proceed once that run completes green.

[observation] PR #19's body and TASK-25's final summary still carry wording from before the PO Done move and F3 authorization ("TASK-25 remains In Progress ... until F3 clears"); the board status and latest doc-7 F3 entry govern. No action requested.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the create screen at /[locale] composes the Storybook components (header, locale switcher, course cards with the illustration chooser inside each fieldset, picker, buttons) with a localized loading skeleton, catalogue load-failure state and in-flight Creating.../aria-busy state. The server action validates 1-10 named courses and 1-5 ingredients each, refuses empty names, duplicate ingredients and invalid illustration ids with active-locale messages and no row, stores custom and catalogue ingredients (the same ingredient may appear in multiple courses), resolves Auto once, generates a 26-character base32 CSPRNG token, and writes the challenge, courses and ingredients in one transaction. TASK-28 is integrated on the same branch: origin check, atomic 10-per-hour salted-hash rate limiter, localized refusals, and the pre-release guard removed.

Evidence: ACs 1-5 and 7-12 are covered by src/db/db.test.ts (validation/refusal/no-row/token/Auto/storage), src/challenges/token.test.ts, payload.test.ts, catalogue/display.test.ts, CourseCard/Chooser stories and the route browser test at all five doc-4 viewports in four locales, including the in-flight state added in 4fc199d. AC6 is proven by TASK-28 integrated on PR #19: Vercel Preview A4EdR8rdHaN9ARUr33Tb5KUMfNDH Ready with Playwright creation returning "Challenge created." at 390x844, CI run 49617126267 green at 1402217, and production-bound checks at a3d5c65/4fc199d: format:check, lint, typecheck, npm test (58 files / 260 tests), build, node --test scripts/ (69). Reviews: security pass, ux pass, reviewer pass after two rounds (#39 at 4fc199d), tech-lead pass after round 4 (#40 at 4fc199d), plus TASK-28 reviews. DoD #5 is ticked; DoD #9 remains with the PO (In Review→Done). Release holds: doc-7 F2 verified by tech-lead, no further paired-release hold; doc-7 F3 (privacy) remains open with DRAFT-21 prepared for PO review before merge/public launch.

How to try: locally run docker compose up -d db, npm run db:migrate, npm run db:seed, npm run dev, open http://localhost:3000/en (or /de, /fr, /it); build a challenge, choose an illustration or leave Auto, and submit - expect "Challenge created." with no link yet (PO approved this interim state on 15 December 2026; change it when the share view DRAFT-10 lands). On the combined Preview (deployment A4EdR8rdHaN9ARUr33Tb5KUMfNDH), creation works through the TASK-28 controls; after ten creations in one local hour the doc-5 rate-limit refusal appears above the button. Compare the page and CourseCard/Chooser stories with docs/design/create.html, status.html and course-illustrations.html. Pull request: https://github.com/feerglas/cooking-challenge/pull/19.
<!-- SECTION:FINAL_SUMMARY:END -->
