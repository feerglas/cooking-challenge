---
id: TASK-12
title: Design the visual language and motion before any component
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-14T12:22:05Z'
updated_date: '2026-12-14T13:59:53Z'
labels:
  - design
dependencies: []
references:
  - docs/setup.md#ui-designer
documentation:
  - doc-3
  - doc-4
  - doc-5
  - doc-6
priority: high
type: feature
ordinal: 12000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: the Product Owner wants the application to look cutting edge, minimalistic and modern, and to stay highly usable, with animation where it helps rather than everywhere. doc-5 fixed the UX — screens, flows, layout, wording, states, accessibility — but TASK-2 deliberately left the visual layer out of scope, and its token sheet was a provisional palette. Without this ticket, the component drafts (DRAFT-8, DRAFT-12, DRAFT-13) build from a placeholder look.

Decided with the Product Owner on 14 December 2026: the design may replace the doc-5 token sheet with a fresh visual language — palette, typography, shapes, elevation — while keeping the layout, wording and accessibility rules of doc-5; it covers both a light and a dark theme, which TASK-2 had excluded; and the Product Owner authorizes the cost of every ui-designer run individually — mockup creation and render inspection alike — never one blanket approval for the whole ticket.

Steered by the Product Owner on 14 December 2026, on seeing the first full mockup set and before accepting it: the visual language should feel inviting and playful rather than strictly minimal; the LocaleSwitcher collapses behind a dropdown instead of four always-visible options; the loading skeleton shows a modest animated loading state, which overrides the doc-5 rule that the skeleton never animates; and the read-only challenge view gains playful decorative iconography — random fancy, funny icons or images. Each steer that contradicts a rule of doc-5 is listed as a deviation under acceptance criterion 6 for the Product Owner to accept or refuse with the revised design.

The deliverable: mockup HTML under docs/design/ showing the four screens and the loading skeleton in both themes, plus the six presentational components of doc-5 in their visually distinct states; and a Backlog document carrying the light and dark token sheets with stated contrast ratios, and a motion spec naming every animation with trigger, duration and easing. Only the ui-designer role writes mockup HTML, per the visual handoff in docs/setup.md#ui-designer: the developer renders every revision at the five viewports of doc-4, and the ui-designer inspects the renders. Its hosted model spends credits, so before every run — creating or revising mockups, or inspecting renders — the developer asks the Product Owner to authorize that run, and the ui-designer starts only after the yes.

Out of scope: any component or route code (the interface drafts build the design); changes to the flows, screens, layout or copy of doc-5, except the three steers above, which are deviations to list, not silent changes; and iconography beyond what carries state or usability, except the decorative iconography of the read-only challenge view named above.

Order: promote this before DRAFT-8, DRAFT-12 and DRAFT-13 so the components are built once. On acceptance, the approved token sheets and motion replace the Design tokens section of doc-5, and the interface drafts grow dark-theme stories.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A visual design document exists as a Backlog document, linked from this ticket and from the interface drafts DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12 and DRAFT-13
- [x] #2 Mockup HTML under docs/design/ shows every screen of doc-5 — create, challenge view with the share panel, recipient challenge view, not found — and the loading skeleton, in the light theme and in the dark theme
- [x] #3 Each of the six presentational components of doc-5 (Button, IngredientChip, CourseCard, IngredientPicker, LocaleSwitcher, ShareLinkPanel) appears in a mockup in its visually distinct states from the doc-5 component table
- [x] #4 The document specifies a light and a dark token sheet — colour roles, typography, spacing, radius, elevation — with stated contrast ratios: at least 4.5:1 for body and label text and 3:1 for UI boundaries, focus rings and state-carrying icons, measured on the surfaces of each theme
- [x] #5 A motion section names every animation with trigger, duration and easing, and every animation is disabled under prefers-reduced-motion
- [x] #6 Any deviation the design proposes from a rule of doc-5 — layout, wording, states, accessibility, the unanimated skeleton — is listed explicitly on the draft for the Product Owner to accept or refuse
- [x] #7 The final mockups were rendered at all five viewports of doc-4 and inspected by the ui-designer from the renders, and the final HTML paths, opening instructions and inspection result are linked on the draft
- [x] #8 On acceptance, the approved light and dark token sheets and the motion spec replace the Design tokens section of doc-5 so the interface drafts build from one source
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Run the offline ui-designer pipeline checks (check-ui-designer.mjs, preview-design.test.mjs) - no credits spent.

2. Ask the Product Owner to authorize ui-designer run 1: create the mockup set (create screen, challenge view with share panel, recipient view, not found, loading skeleton, and a component sheet for the six doc-5 components), each in light and dark theme.

3. Brief ui-designer with the ticket ID, doc-5 layout/wording/states rules and doc-4 viewports; it writes standalone HTML under docs/design/ with CSS custom properties for tokens and a proposed motion spec.

4. Render every mockup file at the five doc-4 viewports with scripts/preview-design.mjs in the dev container; verify fictional data only.

5. Ask the Product Owner to authorize the inspection run; send the five PNG paths per file to ui-designer for image inspection.

6. Iterate revisions, re-renders and re-inspections, each run authorized individually beforehand.

7. Write the visual design Backlog document: light and dark token sheets with measured contrast ratios (4.5:1 body/label, 3:1 UI boundaries, focus rings, state icons) and the motion spec (trigger, duration, easing, prefers-reduced-motion off).

8. List every deviation from a doc-5 rule on this ticket for the Product Owner to accept or refuse.

9. Link the document from TASK-12 and from DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13.

10. Confirm the full test suite, lint, format, type check and build still pass (no code changes expected).

11. Get the architect review of the document and resolve findings.

12. On the Product Owner's acceptance of the visual language: replace the Design tokens section of doc-5 with the approved token sheets and motion spec, then final summary and In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Definition of Ready checked: all seven items pass. The linked visual work (mockups, five-width inspection) is this ticket's own deliverable, produced under the per-run authorization process the Product Owner fixed on 14 Dec; doc-5, doc-3, doc-4 and decision-1 are the linked decisions. No dependencies outstanding; not an outline.

Offline pipeline checks passed, no credits spent: check-ui-designer.mjs (model, mode, permission examples) and preview-design.test.mjs (2/2 render tests at the five doc-4 viewports).

Run 1 (creation, PO-authorized) complete: ui-designer wrote docs/design/create.html, challenge.html, status.html, components.html - light and dark themes, violet language, tokens as CSS custom properties, 4-animation motion spec, no deviations claimed. Verified self-contained (no scripts/remote deps), fictional data only (pantry.example URL). Rendered all four files at the five doc-4 viewports: 20 PNGs under .design-previews/, none blank.

Run 2 (inspection, PO-authorized) complete: all 20 PNGs inspected, all five widths per file seen. One blocker: U+2713 check marks render as empty rectangles (container fonts lack the glyph) in create.html and components.html - designer proposes CSS-drawn checks with currentColor, no palette/layout change. challenge.html and status.html: no layout defects. Two observations: (1) dev container fontconfig maps every family to Liberation Mono, so renders show mono type - environment artifact, mockups use system-ui,sans-serif correctly; (2) dark skeleton keeps doc-5 light-grey #e5e5e5 (bright on dark canvas) - literal doc-5 reading, to list for the PO as a decision point. Contrast ratios measured for the reported token sheets: every required pair passes in both themes (text >=4.5:1, boundaries/rings/state icons >=3:1); selected fill is decorative per doc-5 role rules.

Follow-up filed per Product Owner decision: DRAFT-19 (bug, tooling) - give the dev container a real sans-serif for offline renders, after fontconfig was found mapping every family to Liberation Mono during run-2 verification. Out of TASK-12 scope.

Run 3 (revision, PO-authorized) complete: 24 Unicode check marks replaced with CSS-drawn currentColor checks (baseline-aligned, rotated borders, aria-hidden) in create.html and components.html; palette/layout/wording unchanged; challenge.html and status.html untouched. Re-rendered both revised files at the five doc-4 viewports (10 fresh PNGs, none blank, still self-contained).

Run 4 (reinspection, PO-authorized) complete: blocker resolved at all five widths in create.html; components.html resolved in all discernible examples, no regressions. Remaining designer limitation: the tall phone screenshots were downscaled too far in its image viewer to confirm individual check shapes at 360/390. Produced 8 native-resolution crops (selected-chip and Copied examples, both themes, 360 and 390) with a throwaway offline Playwright crop script in gitignored .design-previews/ - pending one more authorized inspection.

Run 5 (crop inspection, PO-authorized) complete: all 8 native-resolution crops pass - checks recognizable at 16px, baseline-aligned, correct colours per theme. Designer final verdict: all four mockups pass at all five widths in both themes; visual handoff complete from its side.

Architect review of doc-6 v1: Verdict changes needed, 1 blocker + 2 suggestions. (1) blocker: the ready-state Copy link button is styled success-green in the mockups, but the doc-5 component table lists Copy link among primary buttons and doc-5 layout section is ambiguous (both in Success); the choice was unlisted. Fix due with the doc-6 rewrite: name the role, list the choice. (2) doc-6 claims --ui edges for all controls, but mockups draw secondary-button edges in currentColor and the inactive switcher options are borderless; the stated pair is never rendered - doc-6 rewrite must state the actual edge rules from the final mockups. (3) implementation notes ended at run 4 while the handoff comment recorded run 5 complete - fixed by this note.

Run 6 (playful revision, PO-authorized) complete: warm cream/tomato light + espresso dark palette, 20px card corners with solid offset lift shadow, compact language disclosure with chevron (closed+expanded states, radiogroup semantics, menu focus), skeleton-breathe 2800ms opacity pulse with theme-specific block colours, six inline SVG food characters on the challenge view (larger for recipients), 8-item deviations list reported. Files revised in place; wording verified intact; self-contained. Re-rendered all four files at the five doc-4 viewports (20 PNGs) plus 12 native-resolution crops (expanded menu and illustrated cards, phone widths, both themes) via the throwaway crop script. Contrast re-measured: all required pairs pass in both themes (0 failures), including the new primary-on-selected edge pair (4.78:1 light / 4.82:1 dark) and the real ui-on-page menu boundary (4.78:1 / 6.55:1). Two quality points to check in reinspection: dark-theme illustration pen #38211b is ~1.5:1 on darkened washes (decorative, fills stay bright); status.html skeleton blocks use the 8px corner while the deviations list claims matching 20px card shapes.

Run 7 (reinspection of playful revision, PO-authorized) complete: 20 renders + 12 crops inspected, all five widths per file. Verdicts: create, challenge, status PASS (dark illustrations confirmed legible as designed - keep shared pen and themed washes; skeleton card placeholders confirmed at 20px corners via the later .grid div declaration, heading bar 8px, consistent with intent). components.html blocked only on expanded-menu detail: the menu crops had captured the first closed .switch instead of the expanded one. No HTML revision indicated. Produced four corrected crops (expanded English switcher with full four-option menu, light+dark, 360+390) - pending final authorized inspection.

Run 8 (expanded-menu crop inspection, PO-authorized) complete: all four corrected crops pass - upward chevron, golden/amber active fill, checks, focus clearance, menu boundary and lift all confirmed at 360/390 in both themes. Final designer verdict: all four revised mockups PASS at all five widths in both themes; playful-revision visual handoff complete, no outstanding blockers.

doc-6 rewritten to the final playful design: warm light + espresso dark token sheets, illustration token group, measured contrast (all required pairs pass), the actual edge and fill rules, the language disclosure section, the named Copy link role (success family, choice on the deviations list), five-animation motion spec, updated mockup/viewing/inspection record. Consolidated deviations comment posted for Product Owner acceptance (9 items). Final check suite on the final state: format, lint, typecheck, tests 9/9, production build - all pass.

Architect re-review (fresh session): changes needed, 1 blocker + 2 suggestions; the three round-1 findings confirmed resolved. All three new findings were developer transcription errors in doc-6 (danger edge stated as currentColor instead of transparent; the menu wrongly listed among --line decorative edges; the read-only chip edge rule missing) plus the stale handoff comment. All fixed: doc-6 corrected, superseding visual handoff comment posted, answers posted per finding. Per the review rules (two rounds maximum, disputes to the Product Owner), no third architect round - nothing is disputed, and visual approval is the Product Owners; the settlement is theirs with this presentation.

Product Owner acceptance, 14 December 2026: all nine deviations on the consolidated list accepted as designed, and the visual language - warm light and espresso dark themes, dropdown switcher, breathing skeleton, illustrated challenge view - accepted as the approved design. Triggers AC #8: replace the Design tokens section of doc-5, then finalize.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @cursor
created: 2026-12-14T12:50:14Z

---

Visual handoff (acceptance criterion 7):

Final mockup HTML, all standalone, no dependencies - open each directly in a browser (double-click the file) and resize through the five doc-4 widths 360, 390, 768, 1280, 1536; every file shows its light and dark examples stacked:

- docs/design/create.html - create screen: picker open, selected chips with counts, invalid course, focus, freeze note, primary submit
- docs/design/challenge.html - challenge view: just-created with the share panel, and the recipient read-only view; long URL wrapping
- docs/design/status.html - not-found screen and both route skeletons
- docs/design/components.html - the six components in their doc-5 component-table states, including German and French labels, limits, disabled, errors, focus, copied and copy-failed

Inspection result: all four files rendered offline at all five viewports (full-page screenshots) and inspected by the ui-designer from the renders, both themes, 14 December 2026, across five individually authorized runs (create, inspect, revise, reinspect, crop inspection). One blocker was found (Unicode check marks missing from the render fonts), fixed with CSS-drawn currentColor checks, re-rendered and reinspected; the phone-width check marks were confirmed from native-resolution crops. Final verdict from the designer: all four mockups pass at all five widths in both themes, no outstanding visual blockers. Note for browser viewing: offline container renders show monospaced type (container limitation, filed as DRAFT-19); in a desktop browser the mockups show the intended system-ui sans. Not mocked: the zero-courses screen state (No courses yet.), a route state covered by the DRAFT-9 tests per the doc-5 route table, not one of the six components.

---

author: @cursor
created: 2026-12-14T12:50:18Z

---

Deviations from doc-5 for the Product Owner to accept or refuse (acceptance criterion 6):

The design proposes no deviation from any fixed rule of doc-5: layout, wording (verified string by string against the doc-5 wording section), states, accessibility, the unanimated skeleton, the 8px card corners, pill chips and buttons, the 24/30px H1 sizes and the 44/48px touch targets are all unchanged. The fresh palette replaces the provisional token sheet, which this ticket itself authorized.

One decision point inside the new dark theme, which doc-5 never covered:

1. The dark-theme skeleton keeps the light grey #e5e5e5 that doc-5 fixes for the light theme. That is the literal reading of a rule written before a dark theme existed, and it reads as a bright block on the dark canvas. Accept it as designed, or refuse it and the skeleton gets a dark-theme value (for example the subtle surface #2b283b), which amends doc-6 and status.html.

Everything else in the dark theme is new surface, not a deviation: there was no dark token sheet to deviate from.

---

author: @cursor
created: 2026-12-14T12:53:21Z

---

Product Owner steer, 14 December 2026, before acceptance (received in chat, recorded by the developer):

1. The LocaleSwitcher should be hidden behind a dropdown instead of four always-visible options.
2. The UI should be more inviting and playful in general, not strictly minimal.
3. The loading skeleton should show a modest animated loading state - the Product Owner explicitly overrides the doc-5 rule that the skeleton never animates.
4. The read-only challenge view (the shared link) should be much more playful, with random fancy, funny icons or even images.

Each point is a change to a fixed rule of doc-5 (header layout and switcher states; the unanimated skeleton; the no-decorative-iconography scope) or a direction shift for the visual language, so all of them go through the deviations list of acceptance criterion 6 once revised, and every ui-designer run for the revision is authorized individually beforehand. The mid-ticket scope change (decorative iconography on the challenge view) is the Product Owner overriding the ticket out-of-scope line, which only the Product Owner may do.

---

author: @architect
created: 2026-12-14T12:57:41Z

---

Verdict: changes needed

1. [blocker] Deviations comment #2 vs doc-5 Components table: the mockups style the ready-state Copy link button as a success-coloured outline on the surface (challenge.html line 29, components.html line 55), but doc-5 classifies Copy link among the primary buttons, and doc-6 gives Success only to "the Copied label and its check mark", leaving the ready button with no stated role. Criterion 6 requires every departure from a doc-5 rule to be listed for the Product Owner: name the Copy link button role in doc-6 and add the choice to the deviations comment, either as a deviation from the component table or as the recorded resolution of the ambiguous "both in Success" sentence in the doc-5 layout section.

2. [suggestion] doc-6 Shape section and its "ui on page — switcher chip boundaries" pair vs the mockups: the doc says control edges are --ui, but secondary buttons draw currentColor (primary) edges and inactive switcher options are borderless (create.html lines 34, 39-40; components.html lines 33, 38-39), so the claimed boundary pair is never rendered. State the actual edge rules so the DRAFT-8 and DRAFT-13 builders do not diverge from the approved mockups whichever source they follow.

3. [suggestion] Implementation notes vs handoff comment #1: the notes end at run 4 with the crop inspection still pending, while the comment records that fifth authorized run as complete with a final passing verdict. Bring the notes up to date so a later session reads one story about whether the inspection is closed.

---

author: @cursor
created: 2026-12-14T13:02:00Z

---

Answers to the architect review findings (comment #4):

1. [blocker, Copy link button role] Not fixed yet - scheduled with the doc-6 rewrite that follows the reinspection of the playful revision now in flight. The revision kept the success-toned ready-state Copy link button (components.html and challenge.html), so doc-6 will name the role as the mockups render it and the deviations list will present the choice to the Product Owner: the both-in-Success reading of the doc-5 layout section, against the component table listing Copy link among primary buttons.
2. [suggestion, edge rules vs mockups] Not fixed yet - same doc-6 rewrite. It will state the actual rendered rules: action buttons draw currentColor edges (primary for secondary actions, success in the share panel), inputs and unselected chips use --ui edges, the language disclosure uses --ui with ink text, the dropdown menu boundary is --ui on the page canvas, and inactive menu options are borderless.
3. [suggestion, implementation notes stale at run 4] Fixed - the run-5 note was appended and the architect verdict recorded; this comment answers the findings as required.

---

author: @cursor
created: 2026-12-14T13:06:31Z

---

CONSOLIDATED deviations from doc-5 for Product Owner acceptance (supersedes the list in comment #2; its open decision point is resolved by item 3 below). Accept or refuse each item; refusing one names what changes:

1. LocaleSwitcher becomes a dropdown: a compact disclosure button in the header (current language, chevron) opening a radiogroup menu with the four 44px native-name options, active marked by fill plus check. Replaces the four always-visible options of the doc-5 header. Product Owner steer.
2. The skeleton animates: skeleton-breathe, a gentle 2800 ms opacity cycle on the skeleton blocks, running only under a no-preference media guard and off under prefers-reduced-motion. Overrides the doc-5 rule that the skeleton never animates. Product Owner steer.
3. Skeleton colours: warm #e9d8c2 in light, espresso #493631 in dark, replacing the fixed light grey #e5e5e5 of doc-5 in both themes. Resolves the earlier bright-block decision point.
4. Decorative iconography on the challenge view: six hand-drawn inline SVG food characters (tomato, mushroom, pear, basil, pot, lemon), aria-hidden, 112 px beside the just-created panel and 144 px for the recipient; the application will randomize the per-card assignment, which DRAFT-10 implements. Overrides the ticket out-of-scope line on iconography. Product Owner steer.
5. Card corners grow from the doc-5 8 px to 20 px on cards, panels, menus and the skeleton card placeholders; inputs, the URL block and the skeleton heading bar keep 8 px.
6. Elevation: a solid 4 px offset shadow on cards, panels and the open menu; doc-5 specified no elevation, so this is an addition.
7. Palette: the warm cream and tomato light theme with the espresso dark theme replaces the provisional orange token sheet of doc-5 (this ticket authorized the replacement) and the first violet proposal, which was never accepted; listed for the record.
8. Visual direction: inviting and playful rather than strictly minimal, per the Product Owner steer that also drove items 1, 2 and 4.
9. Copy link button role: drawn in the success family (text and edge on the surface, success panel border), reading the doc-5 layout sentence both in Success as covering the ready button; the doc-5 component table lists Copy link among primary buttons. Accept as designed, or refuse and the ready Copy link button switches to primary styling.

Everything else follows doc-5 unchanged: wording (verified string by string), layout, states, accessibility, the fixed type sizes, 44/48 px touch targets, focus rings, and the frozen challenge flow.

---

author: @architect
created: 2026-12-14T13:13:07Z

---

Verdict: changes needed

The three previous findings are resolved: the ready-state Copy link role is named in the doc-6 Buttons section and is item 9 of the consolidated deviations comment; the promised edge rules (currentColor action-button edges, --ui on inputs, unselected chips and the disclosure, the --ui menu boundary on the canvas, borderless inactive menu options) are stated and match the mockups; and the implementation notes record runs 5 through 8.

1. [blocker] doc-6, Edges and fills: two clauses contradict what the mockups render and what doc-6 says elsewhere. "danger in error" claims a currentColor edge for the danger button, but the mockups draw it with a transparent edge (create.html line 46, components.html line 52) and the doc-6 Buttons section says "Danger: error text, transparent edge"; and the closing bullet puts the menu among things that "edge with --line (decorative)", but the open menu borders with --ui (components.html line 45), as the same section's disclosure bullet, the colour-roles table and the "ui on page" contrast pair all state - "decorative" would also drop the measured 3:1 requirement for that boundary. A section headed "The rules the mockups actually render" must render them before doc-6 replaces the doc-5 tokens.

2. [suggestion] Visual handoff comment #1 is stale against the final state: it describes the pre-steer contents (no illustrations, no disclosure states) and says the ui-designer inspected "across five individually authorized runs", while the files now carry the playful revision and the closed handoff spans eight runs, recorded in the implementation notes and doc-6's inspection record. Comment #1 is the viewing instruction the Product Owner reads to accept the visuals; refresh it, or point it at doc-6's Mockups and viewing and Inspection record sections.

3. [suggestion] doc-6 states no rule for the read-only chip: the mockups render read-only chips as --subtle fill with no edge (challenge.html and components.html, ".chips span"), unlike the --ui-edged unselected chip, and Edges and fills covers only unselected, selected and disabled chips. A DRAFT-8 or DRAFT-13 builder following only the stated rules would add a --ui edge the approved mockups do not show.

---

author: @cursor
created: 2026-12-14T13:14:34Z

---

VISUAL HANDOFF, final state (supersedes the handoff in comment #1, which described the pre-steer design; acceptance criterion 7):

Final mockup HTML, all standalone, no dependencies - open each directly in a browser and resize through the five doc-4 widths 360, 390, 768, 1280, 1536; every file shows its light and dark examples stacked:

- docs/design/create.html - the create screen: picker open, golden selected chips with counts, an invalid course, focus, the freeze note, primary submit, the closed language disclosure in the header
- docs/design/challenge.html - the challenge view: just-created with the share panel and illustrated cards (tomato, mushroom, pear in sunglasses), and the recipient view with the larger characters (waving basil, simmering pot, skipping lemon); long URL wrapping
- docs/design/status.html - the not-found screen and both route skeletons, now breathing gently while loading (viewed live in the browser; a PNG shows one instant)
- docs/design/components.html - the six components in their doc-5 states, the disclosure closed and expanded with all four active languages, translated labels, limits, disabled, errors, focus, copied and copy-failed

Inspection result: across eight individually Product Owner-authorized runs on 14 December 2026, the ui-designer inspected these files from renders at all five viewports in both themes - creation, inspection, a check-glyph fix, reinspection with crops, then after the Product Owner steer the playful revision, its reinspection, and two crop inspections (phone-width checks, expanded menu). Final verdict: all four mockups pass at all five widths in both themes; the dark-theme illustrations, the animated skeleton colours and the menu detail were each confirmed from native-resolution crops. No outstanding visual blockers. In a desktop browser the mockups show the intended system-ui sans (offline container renders show mono type, the DRAFT-19 limitation); the skeleton animation plays live. Not mocked: the zero-courses screen state (No courses yet.), a route state covered by the DRAFT-9 tests per the doc-5 route table.

---

author: @cursor
created: 2026-12-14T13:14:38Z

---

Answers to the architect re-review findings (comment #7):

1. [blocker, Edges and fills contradictions] Fixed - the danger clause now reads error text on a transparent edge (matching the mockups and the Buttons section), and the closing bullet no longer lists the menu among the --line decorative edges; the menu boundary stays --ui on the canvas as the disclosure bullet, the colour-roles table and the ui-on-page contrast pair state, keeping its measured 3:1 requirement.
2. [suggestion, stale handoff comment #1] Fixed - a superseding VISUAL HANDOFF comment now describes the final playful state and the full eight-run inspection record for the Product Owner to view and accept against.
3. [suggestion, read-only chip rule missing] Fixed - the Edges and fills section now states that read-only chips on the challenge view fill with --subtle and draw no edge, so a builder following only the stated rules matches the approved mockups.

---

author: @cursor
created: 2026-12-14T13:25:31Z

---

Product Owner refinement, 14 December 2026, recorded after acceptance while this ticket is In Review: deviations item 4 is refined in part. The per-course illustration is no longer randomized per view. For each course the creator picks one character from the shipped roster, or leaves it on Auto, the default; Auto resolves once, inside the creation write, and the stored challenge is stable thereafter. The roster grows beyond the six approved characters - at least twelve total, the final set to be accepted with the artwork.

The requirement lives in DRAFT-9 (the chooser control and the stored choice), DRAFT-7 (the per-course illustration column) and DRAFT-10 (the deterministic shared view). The approved mockups and doc-6 stay valid for the six characters already drawn; the chooser control and the extended roster are new design work - a new visual pattern without an approved reference, so each ui-designer run for them is individually authorized beforehand, and doc-6 grows with the accepted artwork.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: TASK-12 produced the approved visual language. doc-6 (Visual language: tokens, themes and motion) fixes the warm light and espresso dark token sheets with measured contrast, the illustration set, the actual edge and fill rules, the dropdown language switcher, and the five-animation motion spec; doc-5 now points to doc-6 as the single token source and names the four accepted departures. The four mockups under docs/design/ (create, challenge, status, components) carry the design in both themes.

Evidence per criterion: 1 doc-6, linked from this ticket and DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13. 2-3 the mockup files show every doc-5 screen, the skeleton, and the six components in their component-table states, light and dark. 4 doc-6 measured tables: every text pair at least 4.5:1, every boundary, focus-ring and state-icon pair at least 3:1, both themes. 5 doc-6 Motion: five named animations with trigger, duration and easing, all off under prefers-reduced-motion. 6 the consolidated deviations comment lists nine items; the Product Owner accepted all nine. 7 the visual handoff comment links the final paths, opening instructions and the eight-run inspection record, ui-designer verdict: pass at all five doc-4 widths in both themes. 8 the doc-5 Design tokens section was replaced after that acceptance.

Checks on the final state, run in the dev container: format, lint, typecheck, tests 9/9, production build - all pass; no application code changed and no new dependencies. Reviews: two architect rounds; every finding fixed and answered on the ticket, none disputed.

Try it: open docs/design/challenge.html in a browser, compare the recipient illustrations with the just-created panel, and resize through the five doc-4 widths; both themes are stacked in every file. Leftover work filed: DRAFT-19, dev-container fonts.
<!-- SECTION:FINAL_SUMMARY:END -->
