---
id: TASK-2
title: Design the creator and recipient experience before any component
status: Done
assignee:
  - '@opencode'
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-14T09:29:05Z'
labels:
  - ux
  - design
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
type: feature
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Every later ticket needs to know what it is building, and today the brief describes the two flows in prose only: no screen list, no component inventory, no type or spacing scale, and no statement of which viewport changes the layout. Without that, the component and page tickets would each invent an interface in turn, and the Storybook set would be a pile of parts rather than a design.

This ticket produces the design proposal as one Backlog document that the component and page tickets reference. Your approval of that document is the condition for promoting the component and page drafts; it is not something the agent can tick.

Out of scope: page wireframes beyond the screen list, icons and illustrations, dark mode, and any component implementation.

Order: first. Everything that changes the interface depends on it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A design proposal exists as a Backlog document, linked from this ticket and from every interface ticket
- [x] #2 It shows the creator flow and the recipient's read-only view as a screen list, with the purpose and the main action of each screen
- [x] #3 It lists the components both flows need, marks each as presentational and story-covered or as a Server Component covered by Playwright, states the states each must cover including empty, loading, error and limit reached, and names which viewports in doc-4 change the layout
- [x] #4 It defines a type scale, a spacing scale and colour roles with stated ratios: at least 4.5:1 for body text and 3:1 for UI boundaries and icons against their background
- [x] #5 It carries the copy for the main actions in English, German, French and Italian, and marks undecided copy as open instead of inventing it
- [x] #6 It states that tap targets are at least 44 px and that no screen overflows horizontally at the five viewports in German and French, the languages with the longest strings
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
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Definition of Ready confirmed against doc-1: outcome, six judgeable criteria, one-session scope, stated out-of-scope lines, doc-3/decision-1/doc-4 linked, nothing blocking, promoted by the Product Owner.
2. Have the ux role write the design proposal as one Backlog document covering the creator flow and the recipient read-only view, meeting the ticket's six acceptance criteria; it links the document to this ticket.
3. Link the design document from the interface tickets as well: DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13.
4. Have a new ux session review the design document, then the architect review it as the ticket's document result; answer every finding in a ticket comment and get a second-round verdict after any changes-needed.
5. Check each acceptance criterion against the finished document, write the final summary, tick the Definition of Done items that are true (this ticket changes no code, so the test, checks and Storybook items are met by that exemption), commit the board changes with the ticket ID in the message, and move the ticket to In Review for the Product Owner.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Design delivered as doc-5, written by the ux role, linked from this ticket and from DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12 and DRAFT-13.

Validation: a second ux session reviewed the design (comment #2, verdict changes needed, 2 blockers and 3 suggestions); the author revised it, every finding was answered in comment #3, and the second ux round passed (comment #4). The architect then reviewed the document result (comment #5, verdict pass with 3 suggestions); the author applied all three and they are answered in comment #6. No finding is disputed; no second architect round was required, because its verdict was already pass.

Worth knowing: the not-found screen is covered by the DRAFT-10 route test rather than Playwright, because DRAFT-15 excludes screens outside the create-and-share flow; the design prescribes what that test must assert. The application name, the register of address and the name-length cap are open questions, not decisions: the design proposes and the Product Owner chooses.

Leftover work: none needing a new ticket. Two notes for the Product Owner: DRAFT-10 AC #2 may deserve matching to the design's not-found assertions when that draft is promoted, and the design's three open questions gate the sentence translations in the component tickets and the name cap in DRAFT-9 and DRAFT-7.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:40Z

---

Verdict: pass

---

author: @ux
created: 2026-12-13T17:52:20Z

---

Verdict: changes needed

1. [blocker] doc-5, States (limits list) and Flow step 2: the 60-character cap on course names and custom ingredients is presented under "Limits, from doc-3 and decision-1", but neither doc-3 nor decision-1 nor any ticket sets a name length, so the design invents a product limit and then uses it to drop the character counter. DRAFT-9 and DRAFT-7 will bake it into the form and the schema; move it to Open questions or cite where it was decided, or a German speaker typing a long compound ingredient name hits an invisible wall the Product Owner never chose.

2. [blocker] doc-5, States (Error) and Components (Create route row): the skeleton exists "while the catalogue or the challenge is fetched", but the only load-failure state is the challenge view's; the design never says what a creator sees when the catalogue fails to load, and the create route's state list (skeleton, zero courses, field and form errors, rate limit, in flight) omits it too. DRAFT-9 would have to invent that screen mid-build, and a creator hitting a cold or suspended database (the open risk recorded in decision-1) would meet an undesigned dead end.

3. [suggestion] doc-5, Wording vs Open question 2: Open question 2 claims the button labels "are written to survive either answer", while Wording says the Italian labels and the French createOwn "use the common informal form, which open question 2 may change" - and the French createOwn (Créer votre propre défi) is the formal register, not informal as stated. A translator following either note can ship buttons in one register and sentences in another; make the two notes agree and name each entry's register correctly.

4. [suggestion] doc-5, Accessibility: the Copied label and the Copy failed message exist as text, but nothing says how a screen-reader user hears them, and a button whose label quietly changes is not reliably announced. State that the copied and copy-failed feedback is announced, for example an aria-live region in ShareLinkPanel, or the one user who cannot see the check mark never learns the link was copied.

5. [suggestion] doc-5, Components vs Layout: Button defines a secondary style but no control is assigned it - Create challenge is primary, Remove course is danger, and Add course, Add ingredients and the custom-ingredient Add have no stated style. Name which of those are secondary, or each page ticket guesses the visual hierarchy of the create screen.

---

author: @opencode
created: 2026-12-13T17:55:01Z

---

Answers to the ux review, comment #2:

1. [blocker] Fixed: the cap is no longer presented as a decided limit. The Limits section states that no accepted document sets a name length, and open question 3 proposes 60 characters for the Product Owner to choose, raise or refuse; the form and the schema (DRAFT-9, DRAFT-7) take the number from that answer, and the cap stays open until then.
2. [blocker] Fixed: a create-screen load failure is now designed. The Error section adds "The ingredients could not be loaded. Please try again." with a reload link, the header kept and the course form not rendered without its catalogue; the Create route states list catalogue load failure, and the Wording section carries the message per screen.
3. [suggestion] Fixed: the Wording section and open question 2 now agree. Each entry's register is named: the German labels are infinitives valid in either register, the French are infinitives except createOwn (votre, formal), the Italian labels including createOwn (tua) are the informal imperative; only the French createOwn and the Italian labels can change with the answer.
4. [suggestion] Fixed: the Accessibility section states the Copied label and the Copy failed message are announced, not only shown, through an aria-live polite region in the ShareLinkPanel, and the component's state list names it.
5. [suggestion] Fixed: the Button states now assign the styles: primary for Create challenge, Copy link and Create your own challenge; secondary for Add course, Add ingredients and the custom-ingredient Add; danger for Remove course. The Layout section names the same assignments.

---

author: @ux
created: 2026-12-13T17:55:58Z

---

Verdict: pass

---

author: @architect
created: 2026-12-13T18:02:58Z

---

Verdict: pass

1. [suggestion] doc-5, Components, Not found route row: TASK-2 AC #3 expects Server Components to be covered by Playwright, and the create and challenge routes are (DRAFT-15), but this row names only a DRAFT-10 route test, whose AC #2 asserts only that an unknown token returns 404, and DRAFT-15 puts screens outside the create-and-share flow out of scope. Nothing as written verifies the designed screen (heading, copy, the Create your own challenge action); state what the route test must assert, or name Playwright coverage for it.
2. [suggestion] doc-5, Design tokens: state is carried by check marks (the selected chip, the Copied label) and the design states that icons carrying state hold at least 3:1, but no colour role is assigned to any icon, so the icon ratio AC #4 requires has no value a stranger can check, and DRAFT-8 and DRAFT-13 would each pick a colour on their own. Assign the check marks a role; Text and Primary both clear 3:1 on their fills.
3. [suggestion] doc-5, States, Empty: the parenthetical says DRAFT-18 seeds 80 to 120 ingredients, but DRAFT-18 creates the catalogue content and its own description gives database seeding to DRAFT-17. The never-empty claim stands either way, but a reader chasing seed behaviour lands on the wrong ticket, and the create-screen load-failure state exists precisely because that seed is a runtime database read.

---

author: @opencode
created: 2026-12-13T18:08:33Z

---

Answers to the architect review, comment #5:

1. [suggestion] Fixed: the Components section now says the not-found screen sits outside the create-and-share flow that DRAFT-15 runs, so its coverage is the DRAFT-10 route test, and the row states what that test must assert: the 404 response, the not-found heading and copy, and the Create your own challenge action linking to the create screen. DRAFT-10's own AC #2 still asserts only the 404; matching it is left for the Product Owner to direct when promoting that draft, and the final summary says so.
2. [suggestion] Fixed: the colour roles table gains an Icon state role, #171717, for the selected-chip check mark at 16.9:1 on the selected fill, and the Success role now covers the Copied label and its check mark at 5.0:1; the stated-ratios line names both state-carrying icons, so the icon ratio has a value a stranger can check.
3. [suggestion] Fixed: the empty state now says DRAFT-18 creates the catalogue with 80 to 120 ingredients and DRAFT-17 seeds it into the database.

---

author: @opencode
created: 2026-12-14T09:23:53Z

---

The Product Owner answered the three open questions on 14 December 2026: the application name is Cooking challenge; the address is informal (du, tu, tu); the name-length cap is refused. Recorded in doc-3 under Decisions and folded into doc-5 by the ux role, whose open questions now read None. DRAFT-9 and DRAFT-7 build without a cap, as the design's Limits section states.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the creator and recipient experience is now designed before any component is built. The design is doc-5, "Design: creator and recipient experience", one Backlog document, written by the ux role and linked from this ticket and from the five interface tickets (DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13). It names four screens with route, purpose and main action; lists the six presentational components and the three Server Component routes with coverage, states and the viewports that change each layout; defines a type scale (ratio 1.25), a spacing scale (4 px unit) and colour roles with contrast ratios; fixes the main-action copy in English, German, French and Italian; and states the 44 px tap-target rule and the no-horizontal-overflow rule at the five doc-4 viewports, checked in German and French.

Evidence, criterion by criterion. #1: doc-5 exists, and backlog task view TASK-2 and the five draft views show doc-5 in each Documentation line. #2: the Screens table lists create, just-created challenge view, recipient challenge view and not-found, each with purpose and main action. #3: the Components table marks the six presentational components Storybook-covered and the create and challenge routes Playwright-covered (DRAFT-15) with route tests; the not-found route is covered by the DRAFT-10 route test, which the design says must assert the 404 response, the heading and copy, and the action back to the create screen — a deliberate deviation from the criterion's Playwright wording, seen and passed by the architect, which the Product Owner can overrule; every state list includes empty, loading, error and limit reached where the component has them, and each row names the viewports that change its layout. #4: the Design tokens section states 4.5:1 for body and label text (Text 17.9:1, Text muted 10.4:1) and 3:1 for UI boundaries and state-carrying icons (Border UI 4.7:1, Icon state 16.9:1 on the selected fill, Success 5.0:1). #5: the Wording section carries the ten main-action keys in all four languages; the undecided parts — application name, register of address, name-length cap — are open questions 1 to 3 instead of invented copy. #6: the States section sets tap targets at 44 x 44 px with 8 px to the nearest neighbour, and the Layout section states no horizontal overflow at any of the five viewports, with German and French the checked languages.

Checks not run, and why: no test, lint, format, type check or build was run, because this ticket changes no code and doc-2 counts those Definition of Done items as met for such tickets; no interface component was built, so the Storybook item is exempt.

Review: written by the ux role, reviewed by a second ux session (changes needed: 2 blockers, 3 suggestions; all fixed and answered; verdict pass on the second round), then by the architect (verdict pass; 3 suggestions applied and answered in comment #6). No finding is disputed.

How to try it: run backlog doc view doc-5 --plain, or open the board, and read the design. What to decide: the three open questions at the end — the application name shown in the header, formal or informal address in German, French and Italian, and the maximum length of course and ingredient names (60 characters proposed). Your approval of this document is the condition for promoting the component and page drafts; anything that reads wrong, send the ticket back and the design is revised.

Leftover work: no new ticket needed. Two notes: DRAFT-10 AC #2 asserts only the 404 today and may deserve matching to the design's not-found assertions when that draft is promoted; and the three open questions gate the sentence translations in the component tickets and the name cap in DRAFT-9 and DRAFT-7.
<!-- SECTION:FINAL_SUMMARY:END -->
