---
id: TASK-25
title: Let a creator build a challenge
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T17:30:57Z'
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
- [x] #1 A creator can build and submit a challenge with 1 to 10 named courses, each with 1 to 5 ingredients
- [x] #2 Submitting zero or eleven courses, a course with zero or six ingredients, a course with an empty or whitespace-only name, or an illustration character id outside the shipped roster is refused with a message in the active locale, and no row is written
- [x] #3 An ingredient added by hand and not in the catalogue is stored and shown
- [x] #4 The same ingredient can be chosen in two different courses
- [x] #5 The creation write stores a unique token of at least 26 base32 characters from a CSPRNG, and the challenge is frozen when it commits
- [ ] #6 No production deployment serves an unthrottled creation path: this ticket and TASK-28 merge together, and the deployed commit contains both
- [x] #7 The page composes only components that have a story, no horizontal scroll occurs at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [x] #8 The approved design for the creator flow is linked from Documentation
- [x] #9 A creator can set the illustration of each course to one character from the shipped roster, or leave it on Auto, the default
- [x] #10 The creation write stores one concrete character id per course; a course left on Auto gets its character picked in that same write, and no later code path changes any stored illustration
- [x] #11 The shipped roster is exactly the twenty-four characters the Product Owner accepted with the chooser mockups, including the six approved in doc-6
- [x] #12 The chooser is a labelled component with a Storybook story, inside the course fieldset, with 44 px targets and no hover dependence
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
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
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the create screen at /[locale] composes the Storybook components (header, locale switcher, course cards with the illustration chooser inside each fieldset, picker, buttons) with a localized loading skeleton and catalogue load-failure state. The server action validates 1-10 named courses and 1-5 ingredients each, refuses empty names, duplicate ingredients and invalid illustration ids with active-locale messages and no row, stores custom and catalogue ingredients (the same ingredient may appear in multiple courses), resolves Auto once, generates a 26-character base32 CSPRNG token, and writes the challenge, courses and ingredients in one transaction. Until TASK-28 lands, creation fails closed on every Vercel deployment (Preview included) and only local development/test can write.

Evidence: ACs 1-5 and 7-12 are covered by src/db/db.test.ts (validation/refusal/no-row/token/Auto/storage), src/challenges/token.test.ts, deployment.test.ts, payload.test.ts, catalogue/display.test.ts, CourseCard/Chooser stories and the route browser test at all five doc-4 viewports in four locales; AC6's fail-closed guard is tested, while the paired TASK-28 merge remains pending, so TASK-25 stays In Progress. Checks ran in the dev container and exited 0: format:check, lint, typecheck, npm test (57 files / 245 tests), build, node --test scripts/ (69). Reviews: security pass, ux pass, reviewer pass, tech-lead pass after one answered round (comment #34); release holds doc-7 F2 and F3 remain.

How to try: locally run docker compose up -d db, npm run db:migrate, npm run db:seed, npm run dev, open http://localhost:3000/en (or /de, /fr, /it); build a challenge, choose an illustration or leave Auto, and submit - expect "Challenge created." with no link yet (share view is the next ticket; PO confirmation pending), and note creation is deliberately refused on the Vercel Preview until TASK-28 is integrated. Compare the page and CourseCard/Chooser stories with docs/design/create.html, status.html and course-illustrations.html. Pull request: https://github.com/feerglas/cooking-challenge/pull/19.
<!-- SECTION:FINAL_SUMMARY:END -->
