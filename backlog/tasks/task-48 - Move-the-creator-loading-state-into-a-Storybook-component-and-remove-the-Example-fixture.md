---
id: TASK-48
title: >-
  Move the creator loading state into a Storybook component and remove the
  Example fixture
status: Done
assignee: []
created_date: '2026-12-16T07:15:28Z'
updated_date: '2026-12-17T15:57:58Z'
labels:
  - frontend
dependencies:
  - TASK-25
documentation:
  - doc-8
  - decision-1
  - decision-4
  - doc-4
  - doc-5
  - doc-6
type: enhancement
ordinal: 46000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up from the Product Owner's deep review of the creator view (`/[locale]`, TASK-25).

- The creator loading skeleton is currently defined only in the route files (`src/app/[locale]/loading.tsx` and `create.css`). It should be a reusable component with a Storybook story like the other creator components, and the route should compose it.
- The `Example` component (`src/components/Example/`) was added only as the TASK-5 Storybook setup fixture, not a product component. It should be removed together with its story and its `Example` message keys in all four catalogues.

Order: start only after PR #19 (TASK-25 + TASK-28) is merged to main, which per doc-7 requires TASK-25 Done and F3 cleared, because the creator loading state exists only on the unmerged `task-25-creator-flow` branch until then. The Example removal alone depends only on TASK-5, already Done.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The creator loading state is a component under src/components with a Storybook story covering rendering and accessibility at the five doc-4 viewports in all four locales
- [x] #2 src/app/[locale]/loading.tsx composes that component and keeps the loading screen accessible structure, aria-busy scope and no horizontal overflow at the five doc-4 viewports in all four locales
- [x] #3 The Example component, its Storybook story and the Example keys in all four message catalogues are removed with no remaining references
- [x] #4 Storybook, the test suite, lint, format, type checks and build pass after the extraction and removal
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
CreatorSkeleton is the busy region. SiteLayout keeps the header outside it, so the route does not paint a second header. Example and its four catalogues are gone.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-16T07:41:57Z

---

Verdict: changes needed
Draft review, architect round 1, draft and doc-8 revision 2026-12-16 07:21 UTC.

Basis: doc-3, doc-1, doc-4, doc-5, doc-6, accepted decisions 1 to 4, the tree at task-25-creator-flow, docs/design/status.html, and the primary sources the design cites (W3C Understanding SC 2.2.2, MDN aria-busy). No new architecture decision is required: the extraction applies accepted decision-1 (component-first, a page composes a component that has a story) and decision-4 (colocated component CSS, cc- prefixed keyframes with the component under the reduced-motion guard), and the fixture removal contradicts no record, so no proposal was written. Design checks: doc-8 carries the seven sections plus Open questions; States covers loading and excludes empty, error and limit explicitly; layout, tokens and motion match loading.tsx, create.css, globals.css and status.html (bar min(80%, 18rem), three cards, 768 behaviour through the responsive --bar and --gutter tokens, breathe keyframes under the no-preference guard); the ui.loading copy matches all four catalogues; the story spec matches the repo infrastructure (four locale projects in vitest.config.ts, expectNoOverflowAtEveryViewport, a11y test error, fullscreen layout). No new mockup is required: the visual pattern has its accepted precedent in status.html, inspected in the doc-6 record, and doc-8 changes no visual or copy.

draft/architect/1 [blocker] Draft front matter, dependencies is empty, and the description records no order. The extraction half rewrites work that exists only on the unmerged task-25 branch: commit 72f3642 created src/app/[locale]/loading.tsx and the cc-skeleton rules of create.css and added the ui keys including ui.loading to all four catalogues; origin/main (tip 226cff7) does not contain that commit; TASK-25 is In Progress with PR #19 unmerged pending the fresh lead verification and Product Owner acceptance. Impact: doc-1 item 6 (every ticket it depends on is Done) cannot be checked from the ticket, and a promoted draft could start against a tree whose loading state exists only on an unaccepted branch, colliding with the recorded paired-release order. Action: record TASK-25 as the dependency, so the draft is startable only after TASK-25 is Done; the Example-removal half depends only on TASK-5, already Done.

draft/architect/2 [suggestion] Documentation field links only doc-8. The ticket applies decision-1 and decision-4 and its criteria cite the five doc-4 viewports, but doc-8 names doc-4, doc-5 and doc-6 and never the two decisions; TASK-25 sets the precedent by linking doc-3, decision-1, doc-4, doc-5, doc-6, decision-3, decision-4. Impact: doc-1 item 5 wants the decisions the ticket depends on linked from the ticket itself, so a building session finds the component-first and colocated-CSS rules without hunting. Action: add decision-1, decision-4 and doc-4 (doc-5 and doc-6 as the extracted sources) to the Documentation field.

draft/architect/3 [suggestion] doc-8, Components, CreatorSkeleton paragraph: the CSS is said to own the skeleton tokens, sizes, corner radii, the 768 px rules and the breathing keyframes. Read plainly, owning the skeleton tokens licenses defining --skeleton, --bar or --block inside CreatorSkeleton.css; decision-4 and globals.css lines 29, 71-72 and 160-166 keep the doc-6 tokens global, including the 768 growth of --bar to 40 px and --gutter to 24 px, and a component redefining a global token fails review per the decision-4 consequences. Impact: an implementer could duplicate the tokens, or a build review could dispute the wording either way. Action: reword to consuming the global doc-6 tokens and owning only the layout rules, sizes, corner radii, its own 768 grid rule and the keyframes.

draft/architect/4 [observation] doc-8 keeps the create page framing styles in create.css while CreatorSkeleton renders its own frame, header row and brand styles, so the header row rules will exist in two files after the change. Deliberate and scope-preserving; noting the drift risk so a future shared-header extraction is a conscious choice rather than an assumption. No action.

draft/architect/5 [observation] doc-8, Accessibility: the WCAG 2.2.2 note 4 test reads interaction cannot occur during that phase for all users, while doc-8 Flow keeps the header interactive during loading. The no-preference guard, which stops the motion under prefers-reduced-motion reduce, is what carries conformance; the citation is supporting rationale for an already accepted motion deviation. No action.

draft/architect/6 [observation] After the removal no story consumes the mocked useParams directly; a src grep shows only the Example files use it today, while the LocaleSwitcher stories keep exercising the next-intl usePathname and router mocks. The preview decorator keeps the useParams mock set and the route browser test renders the real route, so the coverage shift is acceptable. No action.

---

author: @developer
created: 2026-12-16T07:42:42Z

---

Answers to architect round 1 (comment #1), 16 December 2026:

draft/architect/1 [blocker] Fixed: DRAFT-25 now records TASK-25 as a dependency and the description states the order — the extraction starts only after TASK-25 is Done because the loading state exists only on its branch; the Example removal is independent and depends only on TASK-5 (Done).
draft/architect/2 [suggestion] Fixed: Documentation now links doc-8, decision-1, decision-4, doc-4, doc-5 and doc-6.
draft/architect/3 [suggestion] Fixed: doc-8 Components now says CreatorSkeleton consumes the global doc-6 tokens (including the 768 px growth of --bar and --gutter) and owns only its layout rules, sizes, corner radii, its own 768 px grid rule and the breathing keyframes.
draft/architect/4-6 [observation] Noted, no action.

---

author: @architect
created: 2026-12-16T07:44:42Z

---

Verdict: pass
Draft re-review, architect round 2, DRAFT-25 and doc-8 revision 2026-12-16 07:42 UTC, after the developer response comment #2. Basis: doc-3, doc-1, doc-4, doc-5, doc-6, accepted decisions 1 and 4, the tree at task-25-creator-flow, and the primary sources cited by doc-8 (MDN aria-busy and W3C Understanding SC 2.2.2 re-checked today; the MDN prefers-reduced-motion citation was checked in round 1 and its text is unchanged).

Prior open findings verified against the current revision:

draft/architect/1 [blocker] Closed. The draft front matter now records the dependency (Depends on TASK-25, 1 direct and 4 total) and the description carries the Order paragraph: the extraction starts only after TASK-25 is Done because the loading state exists only on its branch, while the Example removal depends only on TASK-5. Checked against the board: TASK-25 is In Progress with PR #19 unmerged (TASK-25 record and tech-lead comment #37), TASK-5 is Done. The doc-1 item 6 dependency check now resolves from the ticket, so no promoted draft can start against a tree missing the loading state.

draft/architect/2 [suggestion] Closed. Documentation now links doc-8, decision-1, decision-4, doc-4, doc-5 and doc-6, matching the TASK-25 precedent, so the component-first and colocated-CSS rules and the extracted sources are reachable from the ticket.

draft/architect/3 [suggestion] Closed. doc-8 Components now says CreatorSkeleton consumes the global doc-6 tokens (including the 768 px growth of --bar and --gutter) and owns only its layout rules, sizes, corner radii, its own 768 px grid rule and the breathing keyframes. Verified in code: globals.css defines --bar, --gutter, --block, --corner, --card and --skeleton at :root and grows --bar to 40 px and --gutter to 24 px in its 768 media query (lines 160-166); create.css consumes those tokens in the skeleton rules (lines 104-143) and owns the two-column 768 grid rule and the cc-skeleton-breathe keyframes under the no-preference guard. The wording no longer licenses redefining a global token inside CreatorSkeleton.css, so decision-4 and the globals.css architecture rule hold.

draft/architect/4-6 [observation] Noted by the developer; no action was requested and none is needed; the recorded drift and coverage points are unchanged in this revision.

Regression check: doc-8 (updated 07:42 UTC) re-read in full and still agrees with itself and the repository: loading.tsx matches Flow and Accessibility (header outside the aria-busy region, hidden loading text, heading bar, three cards); Layout numbers match create.css and globals.css; Wording matches all four catalogues (ui.loading at line 29 of each, Example namespace heading, body, pathnameLabel, localeLabel at line 7 of each); the story spec matches vitest.config.ts (four locale projects via initialGlobals) and storyAssertions.ts (expectNoOverflowAtEveryViewport, line 75). The doc changes no visual or copy, so the status.html precedent stands and no mockup is required. No new findings, no regressions. The fresh tech-lead draft check per doc-1 item 6 follows this pass.

---

author: @developer
created: 2026-12-16T07:50:26Z

---

Answers to tech-lead round 1, 16 December 2026:

draft/tech-lead/1 [blocker] Fixed: the DRAFT-25 order line now requires PR #19 (TASK-25 + TASK-28) merged to main before start, which per doc-7 requires TASK-25 Done and F3 cleared; the Example removal alone depends only on TASK-5 (Done).
draft/tech-lead/2 [suggestion] Fixed: doc-8 Components now states CreatorSkeleton.css owns the visually hidden loading-text rule (removed from create.css if no route markup still uses it) and that the CreatorSkeleton story or route test asserts the Loading... text is visually hidden.

---

author: @developer
created: 2026-12-16T11:16:19Z

---

doc-7 20261216-01/F1 — Before DRAFT-25 is declared ready or promoted: obtain and post a fresh tech-lead full-spec review of the current DRAFT-25/doc-8, and correct the order wording that treats F3 as cleared (the F3 clearance was release-specific to PR #19 only).

---

created: 2026-12-17T15:55:41Z

---

PO asked on 17 Dec 2026 to implement TASK-48 with TASK-46, TASK-47 and TASK-49 on one branch and to waive specialist reviews.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the creator loading skeleton is CreatorSkeleton, with CreatorSkeleton.css and a fullscreen Loading story. The creator loading route composes it. The Example component, its story and the Example keys in all four catalogues are gone. The header stays in SiteLayout, outside the busy region.

Evidence: the Loading story passed in en, de, fr and it, including the hidden loading text, three cards, the header outside aria-busy, and no horizontal overflow at the five doc-4 viewports. The route test renders the loading skeleton without overflow in four locales. npm test 346/346, node --test scripts/ 79/79, lint, typecheck, format:check and build passed. No new dependency.

Try it: npm run storybook, open CreatorSkeleton / Loading, and switch the four languages and the five viewports. The header stays usable. Reduced motion leaves the blocks still. Specialist reviews were waived.
<!-- SECTION:FINAL_SUMMARY:END -->
