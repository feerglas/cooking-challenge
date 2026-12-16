---
id: TASK-33
title: >-
  Improve the creator view UX: overlay menus, remove illustration helper,
  pointer cursor and rework ingredient picker
status: Done
assignee:
  - '@developer'
created_date: '2026-12-16T07:15:28Z'
updated_date: '2026-12-16T17:12:53Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-9
  - doc-3
  - doc-4
  - doc-5
  - doc-6
  - decision-4
type: enhancement
ordinal: 32000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Follow-up from the Product Owner's deep review of the creator view (`/[locale]`, TASK-25).

- The language switcher stays the existing dropdown, visually unchanged. Its open menu must be positioned absolutely relative to its trigger so opening or closing it does not shift the rest of the layout down.
- The illustration chooser keeps its existing design and visuals, visually unchanged. When opened, its list must be positioned absolutely relative to the chooser so the course card and page do not shift down, and the opened list must be scrollable so all options stay reachable.
- Remove the illustration helper sentence "Wir wählen einmal eine Figur aus, wenn du die Challenge erstellst." and its equivalents in all four locales. The Illustration label and Auto option stay.
- Interactive elements on the creator view should use `cursor: pointer`. The Product Owner stated this as their opinion and asked the team to challenge it if needed; confirm the rule with the team during design and record the outcome.
- The ingredient chooser usability is judged low: people will not understand how to use it. ui-designer should rework it into a clearer interaction; the rework may change or add user-facing copy.

Out of scope: redesigning the language switcher or illustration chooser visuals or changing their menu content and keyboard model; turning the ingredient chooser into an overlay or moving it outside the course card; changing submission validation, the five-ingredient limit or duplicate rules; changing the recipient challenge view; and adding any new component.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Opening or closing the existing language-switcher dropdown moves no other element and changes no layout height at the five doc-4 viewports in all four locales; its open menu is positioned absolutely relative to its trigger, stays within the viewport and keeps its existing visual design and keyboard and outside-click behaviour
- [x] #2 Opening or closing the existing illustration chooser shifts neither the course card nor surrounding content; its open list is positioned absolutely relative to the chooser, scrolls vertically when it does not fit the available space, causes no horizontal overflow at all five doc-4 viewports in all four locales, keeps its existing visual design and stays keyboard operable
- [x] #3 The illustration helper sentence and its illustrationHelper keys are removed from all four message catalogues, with no remaining story or test references
- [x] #4 Every interactive element on the creator view uses cursor: pointer where appropriate; the team confirms or challenges the Product Owner rule and the decision is recorded on this ticket
- [x] #5 The ingredient chooser has a reworked design produced by ui-designer and approved by the Product Owner that makes searching, selecting and adding ingredients understandable
- [x] #6 The built creator view implements the reworked ingredient chooser and passes the existing checks at all five doc-4 viewports in all four locales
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Branch task-33-creator-ux from main; update four message catalogues: remove illustrationHelper, add/align pickerHint and revised limit copy from the mockups.
2. LocaleSwitcher: absolutely position the open menu 8px below and inline-end aligned to its trigger without layout shift; keep visuals, keyboard and outside-click behaviour.
3. CourseIllustrationChooser: remove helper sentence and aria wiring; absolutely position the open list, cap its height to available viewport space and scroll vertically; keep radio keyboard and visuals.
4. Rework IngredientPicker layout/copy/states to the create-ingredients/components-ingredients mockup: search, hint, limit note, custom row, grouped toggle tiles with CSS check, no-matches message; keep limits, duplicate and custom rules.
5. Apply colocated pointer cursor styles to enabled interactive controls (Button, IngredientChip, LocaleSwitcher, chooser, picker).
6. Update stories and route browser tests for the reworked picker, helper removal, overlay geometry/no-shift/scroll cap/overflow across five viewports and four locales, plus cursor and copy assertions; refresh docs doc-5/doc-6.
7. Run format, lint, typecheck, unit/story/route tests and build; record browser evidence and screenshots; then obtain required reviews and proceed to In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented positioned language menu, helper-free scroll-capped illustration list with fold flip and focus without page scroll, pointer cursor rule and reworked picker, plus stories/route tests and doc-5/6/9 updates.
CI fix 91c209d preserves illustration trigger width/height on open; added PickedDeepReopen width/height assertions. Scrolled-page/200% zoom, fold and deep-pick tests cover the matrix; fixed route viewport helper and 200% brand wrap.
Checks: format:check, lint, typecheck, build pass; npm test 58 files / 286 tests; node --test scripts/ 69; PR #20 CI green on 91c209d and 8b496a1.
Reviews: reviewer rounds 1-6, UX rounds 1-3, security rounds 1-2, tech-lead final pass; PR #20.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-16T10:37:31Z

---

Visual handoff for DRAFT-24, 16 December 2026. Three individually Product Owner-authorized ui-designer Astra runs covered creation (resumed after the sandbox allowlisted `design-system.service.gov.uk:443`), inspection and revision, followed by a separately authorized re-inspection.

Mockup files under `docs/design/` (self-contained static HTML, no scripts or remote assets):
- `create-ingredients.html` - matched closed/open creator screens in light and dark themes, inline expansion, neighbouring cards, search, custom entry and grouped selection.
- `components-ingredients.html` - filtered results, selection, no matches, custom add, duplicate rejection, five-ingredient limit, deselection, focus and long translations across four locales.
- `course-illustrations-no-helper.html` - helper-free Auto cards, matched closed/open examples and a scrollable excerpt of the unchanged illustration list, kept as a separate revision so the accepted `course-illustrations.html` stays stable.

Proposed visuals and copy: aligned toggle tiles with a CSS-drawn check and selected fill (no font-dependent glyph); chips and count stay above the disclosure; search, hint, custom entry then grouped options; hint "Tap to add or remove an ingredient."; limit message "5 ingredients selected. Remove one to add another.". Reusable styles: `.picker`, `.options`, `.custom`, `.chips`, `.limit`, `.empty`, `.focus` and existing tokens. Guidance consulted: GOV.UK Checkboxes (https://design-system.service.gov.uk/components/checkboxes/) and W3C APG Toggle Buttons (https://www.w3.org/TR/wai-aria-1.2/#button) / Button pattern (https://www.w3.org/WAI/ARIA/apg/patterns/button/).

How to view: open each HTML file in a browser on the Mac, resize to the five doc-4 widths (360x800, 390x844, 768x1024, 1280x800, 1536x960), compare closed and open paired states and both themes, and read the four-locale examples.

Inspection result: first inspection of all 15 renders found two issues in the ingredient references (selected checkmarks showed a missing-glyph rectangle; German custom placeholder was cut short at 768 px). Both were fixed in the authorized revision and the 10 new renders were inspected at all five widths: checks show in both themes at all widths, "z. B. Räuchersalz" is fully visible with Hinzufügen wrapping underneath, the two revised findings are resolved, and no new clipping, overflow, overlap or focus-ring regressions were identified. The illustration reference needed no revision. No further HTML revision was identified. Static images cannot prove live keyboard, scrolling, touch or exact layout behaviour.

---

author: @architect
created: 2026-12-16T10:44:46Z

---

Verdict: changes needed

Draft review, round 1, architect. Reviewed revision: DRAFT-24 updated 2026-12-16 10:37 UTC (visual handoff comment #1), doc-9 of 07:34 UTC, and the three untracked mockup files in the working tree; read against doc-1, doc-3, doc-4, doc-5, doc-6, doc-7, decisions 1-4, TASK-25 and the current src/ components and catalogues. No architecture decision is missing: nothing here adds a dependency, service, component or stored data, and the behaviour choices (positioned menus, scroll cap, cursor rule, toggle tiles) are recorded in doc-9 with sourced patterns, so no proposal is required. Outcome, boundaries, dependencies and simplicity pass; the visual evidence (three linked files, viewing instructions, five-width inspection with an authorized revision and re-inspection, before/active pairs in page context) satisfies doc-1 item 5.

draft/architect/1 [suggestion] doc-9 Components, "Visual handoff required" and "Reference cleanup note": both prescribe editing the accepted references in place - "revising docs/design/create.html and docs/design/components.html" and "Removing those sentence paragraphs is a reference-cleanup edit" on course-illustrations.html. The delivered and inspected evidence is three NEW files (create-ingredients.html, components-ingredients.html, course-illustrations-no-helper.html) with the three accepted references untouched (git status; comment #1 justifies only the illustration one). Impact: the spec the PO accepts at promotion instructs a file plan the evidence did not follow; a developer or the next designer obeying doc-9 would mutate approved references against the keep-approved-references-stable rule, and doc-6's mockup table keeps naming the old files as current. Reconcile doc-9 with the delivered set: name the three new files as the DRAFT-24 revision and state the accepted references stay untouched as historical records.

draft/architect/2 [suggestion] doc-9 Wording vs the mockup copy for the same key: doc-9 proposes pickerHint "Tap an ingredient to add or remove it." as a starting point; the mockups and comment #1 carry "Tap to add or remove an ingredient." (create-ingredients.html line 96; components-ingredients.html, every English example). Impact: two English sentences for one key sit in the two linked artifacts a developer reads together; implementing from doc-9's Wording ships the sentence the PO never saw in the mockups, and the three translations follow it. Make doc-9 defer explicitly to the accepted mockup sentence (or replace the starting point with it) so one string governs the build.

draft/architect/3 [suggestion] Draft Documentation links only doc-9. ACs #1, #2 and #6 name "the five doc-4 viewports" and "all four locales" (doc-4, doc-3); the work rewrites component CSS governed by decision-4 and amends doc-5's creator layout/wording and doc-6's card content. Precedent: TASK-25 links doc-3, decision-1, doc-4, doc-5, doc-6, decision-3, decision-4, and the PO-approved doc-7 F5d finding added decision-4 for exactly this reason ("Its component CSS rule applies to pages"). Impact: a stranger judging the ACs must hunt outside the ticket for the viewport list and the CSS-placement rule. Add doc-3, doc-4, doc-5, doc-6 and decision-4 to Documentation.

draft/architect/4 [observation] AC #4 team confirmation, recorded here: doc-9's cursor rule is confirmed, not challenged. MDN cursor (https://developer.mozilla.org/en-US/docs/Web/CSS/cursor): the cursor "should inform users of the mouse operations that can be performed at the current location"; pointer signals an activatable control, text stays for text selection, and iPadOS ignores pointer - matching doc-9's "Touch behaviour is unaffected" and design-principles' "never rely on cursor or colour alone". The developer records this outcome on the ticket per AC #4; note the rule lands in colocated component CSS (doc-9 names IngredientChip and Button), so non-creator buttons will also show pointer - a side effect consistent with the AC, not a conflict.

draft/architect/5 [observation] The reworked picker options are 8 px-corner toggle tiles (components-ingredients.html .options button{border-radius:var(--corner)}), a knowing departure from doc-6's "Chips and buttons: pill (--pill)"; the selected chips above the disclosure stay pill. The departure is visible in the mockups the PO approves with AC #5; DoD #7 then covers updating doc-6's shape rule at build time so the accepted visual language does not silently contradict the build.

draft/architect/6 [observation] ID reuse, for the record: doc-7's 20261215-01/F2 history ("PO approved updated DRAFT-24 on 15 December 2026") names the archived po-decision card that then held the DRAFT-24 ID, not this draft, created 16 December 2026 and never promoted. Dates and subjects disambiguate; noted as with the earlier DRAFT-21/22 mapping on TASK-25.

---

author: @developer
created: 2026-12-16T10:46:34Z

---

Answers to draft/architect round 1, 16 December 2026.

1. draft/architect/1 [suggestion, doc-9 mockup file plan] Fixed - doc-9 updated 10:45 UTC: Purpose and Components now name the three delivered new files (`docs/design/create-ingredients.html`, `docs/design/components-ingredients.html`, `docs/design/course-illustrations-no-helper.html`) as the DRAFT-24 revision and state that the accepted references `docs/design/create.html`, `docs/design/components.html` and `docs/design/course-illustrations.html` stay untouched as historical records. The reference cleanup note points to `course-illustrations-no-helper.html` and no longer asks for edits to an accepted reference. `git status` shows the three new files untracked and the accepted references unmodified.

2. draft/architect/2 [suggestion, pickerHint copy] Fixed - doc-9 Wording updated: `pickerHint` uses the mockup English "Tap to add or remove an ingredient.", the limit message is "5 ingredients selected. Remove one to add another.", and all other revised labels and translations defer to the delivered mockups as the single governing copy. doc-9 and both ingredient mockups now agree (create-ingredients.html line 96; components-ingredients.html English examples).

3. draft/architect/3 [suggestion, Documentation] Fixed - DRAFT-24 Documentation is now doc-9, doc-3, doc-4, doc-5, doc-6 and decision-4.

4. draft/architect/4 [observation, AC #4 cursor rule] Recorded on this ticket for AC #4: the team confirms the Product Owner rule, not challenged. Enabled interactive controls on the creator view show `cursor: pointer`; disabled controls, read-only chips, text inputs, labels and body text keep the default cursor; touch behaviour is unaffected. The architect confirmed it against MDN cursor and doc-9/design-principles at draft review; the colocated CSS applies the rule to shared Button and IngredientChip, so controls outside the creator view that use those components also show pointer, consistent with AC #4.

5. draft/architect/5 [observation] Noted: the reworked option tiles are knowingly 8 px-corner against doc-6's pill rule, visible in the mockups the PO approves with AC #5; DoD #7 will update doc-6's shape rule at build.

6. draft/architect/6 [observation] Noted: the earlier DRAFT-24 ID reuse refers to the archived po-decision card, not this draft created 16 December 2026.

---

author: @architect
created: 2026-12-16T10:50:33Z

---

Verdict: pass

Draft review, round 2 (verification), architect. Reviewed revision: DRAFT-24 updated 2026-12-16 10:46 UTC (comment #3 answers), doc-9 updated 2026-12-16 10:45 UTC, the three untracked mockup files, and the working-tree git status and diffs; re-read against doc-1, doc-3, doc-4, doc-5, doc-6 and decision-4. Each round 1 ID verified against the revised material, not the developer reply alone.

draft/architect/1 [suggestion] Resolved. doc-9 now reconciles with the delivered set: Purpose and the Components "Visual handoff delivered" note name the three new files (docs/design/create-ingredients.html, docs/design/components-ingredients.html, docs/design/course-illustrations-no-helper.html) as the DRAFT-24 revision and state that the accepted references create.html, components.html and course-illustrations.html "stay untouched as historical records and are not edited in place"; the reference cleanup note now points to course-illustrations-no-helper.html and no longer instructs an in-place edit (grep of backlog/docs returns no "revising docs/design/create.html"/"components.html" and no "Removing those sentence paragraphs"). git status shows only doc-9 and the draft modified plus the three new files untracked; the accepted references are unmodified, and course-illustrations.html still carries the helper sentence at lines 339, 347, 415 and 423 - exactly the historical record doc-9 now declares.

draft/architect/2 [suggestion] Resolved. doc-9 Wording now makes the delivered mockups the copy that alone governs the build, naming pickerHint "Tap to add or remove an ingredient." and the limit message "5 ingredients selected. Remove one to add another.", and deferring the other revised labels and the German, French and Italian strings to the mockups rather than duplicating them. The mockups agree exactly: create-ingredients.html line 96 and every English example in components-ingredients.html (lines 74, 88, 105, 118, 134, 148, 169, 184) carry the hint, the limit message sits at components-ingredients.html line 170, and the translations sit at create-ingredients.html line 149 and components-ingredients.html lines 201, 215-216 and 227-228 in the informal register of doc-3. The old starting point survives only inside the round 1 comment itself.

draft/architect/3 [suggestion] Resolved. The draft Documentation is now doc-9, doc-3, doc-4, doc-5, doc-6 and decision-4 (draft file diff, updated 10:46 UTC). All six exist and carry what the ACs lean on: doc-4 fixes the five viewports that ACs #1, #2 and #6 name; doc-3 fixes the four locales and the informal register; doc-5 carries the creator layout and wording being amended; doc-6 fixes the visual language the mockups extend; decision-4 fixes the colocated CSS rule behind the pointer rule and the reworked picker.

draft/architect/4 [observation] No action needed. Comment #3 item 4 records the AC #4 outcome on the ticket as AC #4 requires: the cursor rule is confirmed, not challenged, with its scope and the touch note.

draft/architect/5 [observation] No action needed. Comment #3 item 5 acknowledges the 8 px-corner tile departure with the DoD #7 doc-6 shape-rule update at build.

draft/architect/6 [observation] No action needed. Comment #3 item 6 acknowledges the ID-reuse record.

Regressions: none. The changes since round 1 are exactly the doc-9 reconciliation (Purpose, Wording, Components handoff and cleanup note) and the draft Documentation links plus comment #3 (git status, both diffs). doc-9 agrees with itself - Auto plus the 24-character roster is 25 reachable options in both Flow and Layout, the three-file plan is consistent across Purpose and Components, and Open questions records the copy answer the PO gave on 16 December 2026 - and with the delivered files: search, one-line hint, custom-add row then grouped toggle options in order; count and chips above the disclosure; at five, unselected options blocked with deselection still allowed; the helper sentence absent from all three new files; the absolute, scroll-capped open list demonstrated in course-illustrations-no-helper.html. The draft description, ACs and DoD are otherwise unchanged from the round 1 revision. doc-6 stays untouched as an accepted document and its mockup table still names the old files; the DoD #7 doc-6 refresh covers that table alongside the observation 5 shape rule, so nothing stays open. No new blockers or suggestions.

---

author: @tech-lead
created: 2026-12-16T11:02:05Z

---

Verdict: changes needed

Draft full-spec delivery review, tech-lead, round 1. Reviewed revision: DRAFT-24 updated 2026-12-16T10:50:33Z (comments #1–#4 read in full), doc-9 updated 2026-12-16T10:45:55Z, and the delivered mockups `docs/design/create-ingredients.html`, `docs/design/components-ingredients.html` and `docs/design/course-illustrations-no-helper.html`; read against doc-1, doc-2, doc-3, doc-4, doc-5, doc-6, doc-7, decision-4, TASK-25 and the accepted references under `docs/design/`. Evidence basis: project files and board records only; no checks were re-executed by this read-only lead.

`draft/tech-lead/1` **[blocker] — doc-7 checkpoint is stale and the due fresh delivery audit is missing before DRAFT-24 proceeds.**
Evidence: doc-7’s only recorded audit (`2026-12-15 — Initial Technical Lead audit (TASK-29)`) sets the checkpoint at 25 Done — TASK-1 through TASK-24 inclusive, plus TASK-26 — and doc-7 contains no later audit report or updated Done checkpoint. The board now has six further distinct Done IDs not in that checkpoint: TASK-29 (Done 15 Dec 12:15), TASK-30 (15 Dec 14:46), TASK-31 (15 Dec 15:04), TASK-27 (15 Dec 16:07), TASK-28 (16 Dec 07:12) and TASK-25 (16 Dec 08:00). `docs/workflow.md` Delivery audits requires a fresh tech-lead audit after five distinct newly completed tickets, and doc-1 item 6 requires the doc-7 due-audit check before every start. This draft review is not that board-wide audit.
Impact: declaring DRAFT-24 ready/promoted on a stale checkpoint skips the mandatory cross-ticket audit before further work; the audit can surface ownership, ordering or release gaps affecting this draft and other active work.
Owner: developer. Next action: request a fresh tech-lead delivery audit in a separate session; record its dated report and Done IDs/checkpoint in doc-7; complete its keyed follow-up (affected draft/task links and comments) and append this review’s closure verification. Timing: before DRAFT-24 is declared ready for promotion / before any start.

Closure and regression check: architect round 1 `draft/architect/1`, `/2` and `/3` [suggestion] are verified closed by the architect’s round 2 pass (comment #4) against the current doc-9 and draft front matter; `/4`, `/5` and `/6` are recorded observations needing no action. No other draft rounds exist. doc-9 now matches the delivered three-file set, copy (`pickerHint`, limit message and translated strings), order/states and Documentation links (doc-9, doc-3, doc-4, doc-5, doc-6, decision-4); no regressions found. Visual handoff evidence is present in comment #1: three linked self-contained mockups, opening instructions, five-width inspection across both themes with an authorized revision and re-inspection (10 new renders), and accepted references declared untouched; the three files exist at the linked paths. The cursor-rule team confirmation is recorded on the ticket per AC #4 (comment #3 item 4), and the 8 px toggle-tile departure from doc-6’s pill rule is recorded with the doc-6 update carried under DoD #7.

Delivery gates checked (doc-7): F1 and F2 resolved; F5c, F5d, F5e and F6 resolved; F4, F5a and F5b are tracked later work (DRAFT-10, DRAFT-15, DRAFT-20) and not DRAFT-24 prerequisites; no open PO-inbox card concerns this draft. **Release hold 20261215-01/F3** (scope: privacy, consent and disclaimers before public creation/launch, not waived for any later release) remains tracked: current evidence is the PO authorization naming only PR #19’s merge; DRAFT-21 is prepared for PO review (architect pass, tech-lead full-spec pass) but its conclusions and resulting work are unsettled. DRAFT-24 is creator-view UX, so this does not block draft promotion or unrelated work, but before any DRAFT-24 PR merges to main/Production the developer must recheck doc-7 and obtain either settled DRAFT-21 conclusions/resulting work or a PO authorization naming the F3 risk and that release, with current lead verification. Owner: developer → PO.

Verdict: changes needed — 1 blocker, 0 suggestions.

---

author: @developer
created: 2026-12-16T11:16:25Z

---

doc-7 20261215-01/F3 — Release hold applies before any DRAFT-24 PR merges to main/Production or public creation launches, not to draft promotion: settle DRAFT-21 privacy conclusions/resulting work or obtain PO authorization naming the F3 risk and that specific release, verified by the lead before merge.

---

author: @developer
created: 2026-12-16T11:17:33Z

---

Answer to draft/tech-lead round 1 (comment #5), 16 December 2026.

draft/tech-lead/1 [blocker, stale doc-7 checkpoint and due audit] Fixed - A fresh technical-lead delivery audit was completed and recorded in doc-7 as `## 2026-12-16 — Technical Lead delivery audit (after TASK-25, TASK-27–31)` with checkpoint 31 Done: TASK-1 through TASK-31 inclusive, covering the six completions since 20261215-01 (TASK-25, TASK-27, TASK-28, TASK-29, TASK-30, TASK-31). Scope, evidence limits, Before release and Before the affected work findings are recorded. Follow-up keys `20261216-01/F1`–`F6` are appended, and one reciprocal `doc-7 <key>` comment was added to each affected active item: DRAFT-25 (F1), DRAFT-22 (F2), DRAFT-23 (F3), TASK-32 (F4a and F4b), TASK-27 (F5a), TASK-29 (F5b), TASK-30 (F5c) and DRAFT-16 (F6). Existing entries were updated as well: F2 resolved post-merge (PR #19 merged as f4835ef; CI run 49749748799 green including Seed production; production deployments success), F3 tracked with DRAFT-24 linked only to the pre-merge release hold (not a draft-promotion blocker), and F4/F5a/F5b appended. PO inbox cards were created for the three pending PO findings: DRAFT-26 (F4b), DRAFT-27 (F5a) and DRAFT-28 (F5b), and the doc-7 PO inbox index for 20261216-01 was appended. The audit found no new release blocker and no DRAFT-24 specification finding beyond the audit prerequisite and F3 pre-merge hold. Requesting fresh tech-lead round 2 verification that draft/tech-lead/1 is closed.

---

author: @tech-lead
created: 2026-12-16T11:18:50Z

---

Verdict: pass

Draft full-spec delivery review, tech-lead, round 2 (verification). Reviewed revision: DRAFT-24 updated 2026-12-16T11:17:33Z (comments #1–#6 read in full), doc-9 updated 2026-12-16T10:45:55Z, the delivered mockups docs/design/create-ingredients.html, docs/design/components-ingredients.html and docs/design/course-illustrations-no-helper.html, doc-7 updated 2026-12-16T11:17:16Z in full, DRAFT-26, DRAFT-27 and DRAFT-28, and the affected items DRAFT-25, DRAFT-22, DRAFT-23, DRAFT-16, TASK-27, TASK-29, TASK-30 and TASK-32. Evidence basis: project files and board records only; no checks were re-executed by this read-only lead.

draft/tech-lead/1 [blocker] Closed. Verified from current records: doc-7 contains the dated report "2026-12-16 — Technical Lead delivery audit (after TASK-25, TASK-27–31)" with checkpoint 31 Done — TASK-1 through TASK-31 inclusive — matching the task files (TASK-1–TASK-31 Done; TASK-32 To Do) and naming the six completions since 20261215-01 (TASK-25, TASK-27, TASK-28, TASK-29, TASK-30, TASK-31). The report records scope, evidence limits, Before release and Before the affected work findings. Follow-up keys 20261216-01/F1–F6 are appended, and one reciprocal doc-7 comment is present on each affected item: DRAFT-25 (F1), DRAFT-22 (F2), DRAFT-23 (F3), TASK-32 (F4a and F4b), TASK-27 (F5a), TASK-29 (F5b), TASK-30 (F5c), DRAFT-16 (F6). Existing 20261215-01 entries are updated: F2 resolved post-merge (PR #19 merged as f4835ef; CI run 49749748799 green with Seed production; production deployments success), F3 tracked with DRAFT-24 linked only to the pre-merge release hold, and F4/F5a/F5b/F6 carry current 2026-12-16 entries. The three pending PO findings have matching po-decision cards DRAFT-26 (F4b), DRAFT-27 (F5a) and DRAFT-28 (F5b), each carrying the full key, subject, recommendation and gate, and the doc-7 PO inbox index for 20261216-01 lists them correctly; the archived 20261215-01 index links resolve.

Regression check: DRAFT-24's description, acceptance criteria and DoD are unchanged from the round 1 specification apart from the two new comments; doc-9 is unchanged since the architect round 2 pass and still matches the delivered three-file mockup set and governing copy (pickerHint "Tap to add or remove an ingredient.", limit message "5 ingredients selected. Remove one to add another."). The three mockup files exist and still carry that copy. Architect findings draft/architect/1–3 remain closed and /4–/6 are recorded observations needing no action. No regressions, no new blockers and no suggestions. The 2026-12-16 audit found no additional DRAFT-24 specification finding; 20261216-01/F4b concerns TASK-32 AC #8 and requires no change to DRAFT-24.

Delivery gate for DRAFT-24: release hold 20261215-01/F3 (privacy, consent and disclaimers) remains open for any merge to main/Production after PR #19 and for public launch, but it does not block DRAFT-24 draft promotion or start — only its later PR merge to main/Production. Before any DRAFT-24 PR merges, the developer must recheck doc-7 and obtain either settled DRAFT-21 privacy conclusions/resulting work or a PO authorization naming the F3 risk and that specific release, verified by the lead before merge. Other 20261216-01 findings (F1–F6) concern other drafts/tasks and do not block DRAFT-24 promotion. No PO-inbox card concerns DRAFT-24.

Verdict: pass — 0 open blockers, 0 open suggestions.

---

author: @developer
created: 2026-12-16T11:40:14Z

---

Browser evidence for TASK-33 implementation, 16 December 2026. Revision: uncommitted working tree on branch task-33-creator-ux from ee2765d. Page: create route /en (locale projects en/de/fr/it) served by next dev in the dev container with the local catalogue seeded (11 categories, 103 ingredients).

Automated checks: route browser tests in src/app/[locale]/create-screen.browser.tsx (10 tests including 4 new TASK-33 tests) pass; Storybook projects pass in all four locales at the five doc-4 viewports via forEachDoc4Viewport; full npm test 58 files / 280 tests pass; format:check, lint, typecheck and build pass.

AC #1 language menu: route test "positions the language menu absolutely without shifting layout at five viewports in four locales" and LocaleSwitcher story PositionedMenu cover 360x800, 390x844, 768x1024, 1280x800, 1536x960 in en/de/fr/it. Closed, open and after-Escape geometry is identical; computed position is absolute, menu top is trigger bottom + 8, right edge matches trigger right edge, menu stays within the viewport, Escape returns focus to the trigger and outside pointerdown closes it. Actual en measurements (header height / heading top / card top / card height / document scrollHeight unchanged closed, open and closed-again): 360: 117 / 165 / 301 / 323 / 920, menu 124..342 at x16..208; 390: 117 / 165 / 277 / 323 / 872, menu 124..342; 768: 65 / 113 / 209 / 323 / 1024, menu 72..290 at x552..744; 1280: 65 / 113 / 209 / 323 / 800, menu 72..290 at x960..1152; 1536: 65 / 113 / 209 / 323 / 960, menu 72..290 at x1088..1280. Existing keyboard and outside-tap story assertions pass.

AC #2 illustration list: route test "positions and scroll-caps the illustration list without shift at five viewports in four locales" and CourseIllustrationChooser story PositionedList cover the same matrix. Open list is absolute 8 px below the chooser, spans card inner width, stays within the viewport and scrolls inside itself; chooser/card/heading/document geometry is unchanged when open and after Escape, and scrolling reaches all 25 options. Actual en measurements (list top..bottom, scrollHeight/clientHeight): 360: 615..784, 1488/167; 390: 591..828, 1368/235; 768: 523..1008, 1398/483; 1280: 523..784, 1308/259; 1536: 523..944, 1308/419; viewport space above the 16 px bottom margin is respected at every width. Existing auto/roster radio keyboard, check, thumbnail and outside-tap stories pass.

AC #3 helper removal: illustrationHelper is gone from messages/en.json, de.json, fr.json and it.json, the chooser renders no helper paragraph or aria-describedby, and no story/test references remain. Illustration and Auto labels, all 24 character names and the chooser visuals are unchanged.

AC #4 cursor rule: team confirmation is recorded in comment #3 item 4 (confirmed against MDN cursor, not challenged; touch unaffected). Colocated CSS gives pointer to enabled Button, toggleable IngredientChip, LocaleSwitcher trigger/options, illustration chooser trigger/options and picker tile controls; disabled/blocked controls, inputs, labels and read-only chips keep the default cursor. Route test checks every enabled button and link on the built page and stories check default cursor for disabled/blocked controls.

AC #5/#6 reworked picker: implemented the approved ui-designer mockup layout and copy (search, hint "Tap to add or remove an ingredient.", limit note "5 ingredients selected. Remove one to add another.", custom row before category groups, grouped toggle tiles with CSS-drawn plus/check and selected fill, no-match box). Route tests cover order, copy, duplicate refusal, custom add, five-ingredient blocking and deselection, pointer cursors and no horizontal overflow at all five viewports in four locales. IngredientPicker stories now cover empty/with selections, filtered results, long names, no matches, limit, duplicate and custom states; CourseCard/LocaleSwitcher/chooser/Button/IngredientChip stories updated.

Representative matching pairs (fictional empty course data only) saved locally under .design-previews/task-33-evidence/ for 390x844 and 1280x800: <width>-language-closed.png / <width>-language-open.png, <width>-illustration-closed.png / <width>-illustration-open.png, <width>-ingredients-closed.png / <width>-ingredients-open.png. PNGs are git-ignored; the reproducible capture and measurement script is .design-previews/capture-task33.mjs. No private data, share links or credentials were used.

---

author: @ux
created: 2026-12-16T11:46:57Z

---

Verdict: pass

Build review, round 1, ux — TASK-33. Reviewed revision: uncommitted working tree on `task-33-creator-ux` from `ee2765d` (ticket comment #9; doc-9 updated 10:45 UTC; doc-5/doc-6 updated; UI source, catalogue files, stories, route tests, capture script and evidence PNGs). Did not re-execute commands; test/build results below are recorded in comment #9 and checked statically against the files.

**Conformity: pass**

- **AC #1 — language menu.** `LocaleSwitcher.css` anchors the menu absolutely 8 px below the trigger with `inset-inline-end: 0`; measured route and `PositionedMenu` story assertions show identical header, heading, card and document geometry closed/open/after Escape/outside tap at 360, 390, 768, 1280 and 1536 in all four locales, within the viewport, and the existing radio-group, Escape/focus and outside-tap stories pass. Visually unchanged in the 390 and 1280 open/closed captures.
- **AC #2 — illustration chooser.** `CourseIllustrationChooser` removes the helper and its `aria-describedby`, keeps the existing radiogroup and visuals, positions the open list absolutely 8 px below the chooser, caps it to viewport space and scrolls internally. Route tests and `PositionedList` verify no shift, no horizontal overflow, viewport fit, reachability of all 25 options and Escape focus return at all five widths/four locales; end-of-list scrolling is measured (e.g. 390x844 591..828, 1368/235). Captures show the list overlaying later content at 390 and 1280 without moving the card.
- **AC #3 — helper removal.** `illustrationHelper` and its sentence are gone from all four catalogues; no remaining component, story or test reference exists (`grep` across `src/` and `messages/`). Illustration/Auto labels and all 24 names remain. The three accepted reference mockups are verified untouched; the three new revision files are present.
- **AC #4 — cursor.** `cursor: pointer` applies to enabled Button, non-blocked IngredientChip, LocaleSwitcher controls, chooser trigger/options and non-blocked picker tiles; disabled/blocked controls, inputs and labels keep the default cursor, verified by computed-style assertions. Team confirmation is recorded in comment #3 item 4.
- **AC #5/#6 — reworked picker.** Source and stories implement the approved order (search, hint, custom row, category groups, notes), exact English and translated strings matching the mockups in en/de/fr/it, 8 px toggle tiles with `+`, CSS-drawn check and selected fill, dashed/muted blocked tiles, CSS-drawn no source text, duplicate refusal, limit note and no-match box. Existing 1–5 ingredient, duplicate, custom-trim and ten-course rules are unchanged. Stories cover empty/selections, filtered, long names, no matches, duplicate, limit and custom add; route tests cover the interaction states at all five viewports/locales. No text is hard-coded; all new messages exist in the four catalogues.
- **Accessibility/stories.** Labels, radiogroup keyboard model, focus-visible ring, `aria-pressed`/`aria-disabled`, and non-colour state cues hold. Changed components have stories run across four locale projects and all five doc-4 viewports, with overflow and a11y error checks recorded passing.

**Usability: pass**

The language and illustration overlays keep the task in place and dismiss without losing the trigger context; the scroll-capped roster remains usable. The reworked picker removes the old unexplained chip dump: the hint, obvious `+`/check tiles, persistent chips/count, custom row positioned before the catalogue and local duplicate/limit feedback make add, remove and limits understandable without extra steps. Deselecting at five still works, and no new workflow or context loss was found.

**Findings**

- `build/ux/1 [observation]` — doc-9 Flow groups outside tap with Escape as returning focus to the trigger; the built outside-tap handler closes without refocusing the trigger for both overlays (unchanged TASK-15/TASK-16 behaviour, explicitly preserved by AC #1/#2 and the out-of-scope rule; Escape does return focus). No action.
- `build/ux/2 [observation]` — PNG evidence covers light-theme English only at 390x844 and 1280x800, across the six closed/open states (language, illustration, ingredients; the picker open capture shows Tomato and Potato selected, 2 of 5, hint, custom row and grouped tiles). 360, 768, 1536, de/fr/it and dark theme rest on the recorded geometry/overflow assertions and token-only CSS; no visual question is asserted for those from PNGs. PO final visual comparison can use the create route and the IngredientPicker, LocaleSwitcher `PositionedMenu` and CourseIllustrationChooser `PositionedList` stories against the three new mockups.
- `build/ux/3 [observation]` — at five selected deep in the catalogue, the limit sentence sits above the custom row and may be off-screen while a blocked tile is tapped; the local dashed/muted/no-plus treatment, selected check and count above the toggle remain visible. This matches the approved mockup; only a possible future refinement, no action now.

No board or application files were changed. Blockers: 0. Suggestions: 0.

---

author: @security
created: 2026-12-16T11:47:02Z

---

Verdict: pass
Build round 1, revision uncommitted working tree on branch task-33-creator-ux (base ee2765d).
build/security/1 [observation] Reviewed the changed creator components, styles, catalogues, tests and standalone mockups against accepted decisions 1-4. No server-write, database, share-link, dependency or credential surface changed; visitor-controlled ingredient strings are rendered as React text children with no raw-HTML or eval sink. The new mockups contain no scripts, remote assets, tokens or credentials. Existing server validation, origin/rate-limit and challenge-freeze controls are unchanged by this diff. Guidance checked: React on untrusted HTML and XSS (https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) and OWASP DOM XSS Prevention (https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html).

---

author: @security
created: 2026-12-16T11:47:49Z

---

Verdict: pass
Build review, round 1, security.
Reviewed revision: uncommitted working tree on branch task-33-creator-ux from ee2765d; implementation and browser-check evidence in ticket comment #9.

Reviewed and verified:
- Read TASK-33, linked docs 3, 4, 5, 6 and 9, and accepted decisions 1–4. Inspected the working-tree diffs for the creator components, styles, message catalogues, tests and standalone mockups.
- Input and injection: `src/components/IngredientPicker/IngredientPicker.tsx:80-90` retains trimming, duplicate refusal and the five-ingredient client guard; `:138-155` renders ingredient names as React text children in `type="button"` controls. Searches across changed components found no `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval`, `document.write`, dynamic script construction, fetch, storage or application logging sink. No server-side validation or submission code changed.
- Abuse, share links and frozen challenges: the diff contains no server action, route handler, database, token, challenge-update or challenge-delete change. The existing origin-check, rate-limit, share-token and immutability controls therefore remain outside this change and no new write path bypasses them.
- Secrets, privacy and dependencies: `package.json`, `package-lock.json`, `.gitignore` and environment files have no diff. Searches of the three new mockups found no scripts, remote assets, third-party requests, share tokens or credentials. No new dependency or browser credential surface was introduced.
- Checks: `git diff --check ee2765d` passed. Ticket comment #9 reports format, lint, typecheck and build passing, plus the full npm suite at 58 files / 280 tests and the route/story browser matrix; those project checks were read as reported evidence, not independently rerun by security.
- External guidance: after the Product Owner approved `react.dev:443`, consulted React’s official common-component guidance, which warns that untrusted HTML passed to `dangerouslySetInnerHTML` creates XSS risk (https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html). Also consulted OWASP DOM XSS Prevention, which recommends treating untrusted data as displayable text and avoiding HTML-rendering and implicit-eval sinks (https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html). The changed rendering follows those safeguards.

Findings:
- Blockers: none.
- Suggestions: none.
- `build/security/1` [observation] This revision changes presentational creator-view behaviour and tests only; it introduces no new server-write, database, share-link, dependency, credential, third-party-resource or unsafe HTML-rendering surface. No security action is requested.

Verdict: pass — 0 open blockers, 0 open suggestions.

---

author: @reviewer
created: 2026-12-16T11:50:49Z

---

Verdict: changes needed - 3 blockers, 0 suggestions, 2 observations.

Build review, round 1, reviewer. Revision: uncommitted working tree on branch task-33-creator-ux from ee2765d (TASK-33 In Progress); comments #1-#9, doc-2, doc-9, doc-5, doc-6, doc-4, decision-4, the three new docs/design mockups and the whole diff read.

Checks run in the dev container, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 280 tests, the four new route tests plus PositionedMenu and PositionedList stories in all four locale projects); node --test scripts/ (69 pass); npm run build. The reworked picker matches the approved mockups on order, copy and styling in all four locales (create-ingredients.html lines 94-108, components-ingredients.html lines 74, 170 and 201-228 against IngredientPicker.tsx lines 99-163 and messages/*.json), and both overlay geometries match course-illustrations-no-helper.html line 42. No test, lint rule or threshold was weakened: create-screen.browser.tsx is +327/-0, storyAssertions.ts keeps the overflow criterion and adds a try/finally viewport restore, and the only deleted assertions are the helper and chip ones this ticket replaces. Prior rounds verified closed against current records: draft/architect/1-3 by comment #4, draft/tech-lead/1 by comment #8; nothing open carries into this build round.

build/reviewer/1 [blocker] backlog/docs/doc-5 lines 1-14 and backlog/docs/doc-6 lines 1-14. Problem: both accepted design documents now carry two complete YAML front-matter blocks - a new one dated 2026-12-16T11:34:25Z inserted above the untouched old one (doc-5 2026-12-14T13:17:23Z, doc-6 2026-12-14T20:30:14Z) - so each repeats id, title, type and created_date and contradicts itself on updated_date; backlog doc view doc-5 --plain renders the stray second block in the body. doc-9 and every task and draft edit in the same tree keep a single front matter, so this looks like a direct markdown edit of two board documents, which AGENTS.md reserves for the backlog CLI. Impact: DoD #7 is not met - the two main design records this ticket updates are corrupted, and every later CLI edit or PO read inherits the duplicate block. Action: repair both files to exactly one front matter carrying the 2026-12-16 update, through the CLI.

build/reviewer/2 [blocker] src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx lines 64-68 (open focus effect) before the cap effect at lines 73-93, with CourseIllustrationChooser.css line 79 capping the list at min(60dvh, 24rem). Problem: reopening the list with a picked character can scroll the page, so AC #2 (opening shifts neither the course card nor surrounding content) and doc-9 Flow (the card, grid and page do not move) are not met in a reachable state. On open, focus() lands on the checked radio while the list is still only CSS-capped, and focus() scrolls the element into view by default (MDN https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus; preventScroll defaults to false). Using the ticket measurements in comment #9 (open-list top 615 at 360x800, 591 at 390x844, 523 at 1280x800) the CSS cap ends below the fold at those widths (615+384, 591+384 and 523+384 against viewport heights 800, 844 and 800), so with a one-line option pitch of about 52px (44px rows plus 8px gap, lines 73 and 94) the picked radio sits below the fold at focus time from pear onward at 360, basil onward at 390 and pot onward at 1280 - 20 to 22 of the 24 characters, and earlier where German or French names wrap to two lines - so the document scrolls on open (roughly 25px for pear at 360, up to about 200px for a late pick), visibly jumping the card, heading and header; the cap effect then re-runs from the scrolled position via its capture scroll listener, but the jump already happened. At 768 and 1536 the 24rem cap happens to fit the viewport, so only the list scrolls there. Every automated case opens the list at value auto (the route test; the PositionedList story args value auto; PickedExpanded renders the chooser at the canvas top, so its checked option is on screen and nothing asserts a scroll offset), so this state is untested and the suite cannot catch it. Action: apply the viewport cap before focus lands (a layout effect ordered before the focus effect, or focus({ preventScroll: true }) then scroll the option into view inside the capped list), and add a route or story assertion that reopening with a deep-roster pick keeps scrollY and the layout snapshot unchanged.

build/reviewer/3 [blocker] Browser evidence for the two placement-sensitive overlays is incomplete against docs/design-principles.md (Verify in the browser: a short viewport, a scrolled page and 200% zoom for placement-sensitive controls, manual checks recorded separately) and doc-9 States (scrolled or zoomed: the language menu stays within the viewport; the illustration list cap, wrap and scroll rules hold). Comment #9 records closed, open and after measurements at the five doc-4 viewports and two screenshot pairs (.design-previews/task-33-evidence and capture-task33.mjs verified on disk) but no scrolled-page and no 200% zoom result for either overlay. Impact: two required states of the changed interactions have no recorded proof, and build/reviewer/2 shows exactly the adjacent state this evidence exists to catch; at 200% zoom the halved viewport height widens the same defect family to more widths. Action: record both checks on the ticket with actual measurements before In Review.

build/reviewer/4 [observation] IngredientChip toggle mode (IngredientChip.tsx line 12) is now used by no application composition: CourseCard uses removable and readonly (CourseCard.tsx lines 114 and 157) and the picker renders its own tiles, so the toggle mode lives only in its own stories. No action for this ticket; file a cleanup ticket if the team wants it removed.

build/reviewer/5 [observation] The working tree mixes TASK-33 application changes with the 2026-12-16 audit-follow-up board edits (doc-7 report, reciprocal comments on DRAFT-16/22/23/25 and TASK-27/29/30/32, new DRAFT-26/27/28) and the promotion records (draft-24 deleted, task-33 untracked). All are recorded work of this session; when committing one branch per ticket, name TASK-33 in the message and either separate the audit-follow-up board changes into their own commit or call them out in the message so the PR reflects what the board diff contains.

---

author: @developer
created: 2026-12-16T12:31:23Z

---

Answer to build/reviewer round 1 (comment #13), 16 December 2026.

`build/reviewer/1` [blocker, doc-5/doc-6 duplicate front matter] Fixed. Repaired both documents through the backlog CLI by replacing the body with the content only, without the front-matter block. Verified `backlog doc view doc-5 --plain` and `--plain doc-6` now render one front matter each dated 2026-12-16T11:51:30Z, with no stray second block in the body, and the edited TASK-33 text is intact.

`build/reviewer/2` [blocker, reopening with a deep picked character scrolls the page] Fixed in `src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx`: the viewport-cap effect now runs before the focus effect; opening calls `focus({ preventScroll: true })` and reveals the active option by scrolling only the capped list. Added story `PickedDeepReopen` (value `cupcake`, chooser below a 24rem block) in `CourseIllustrationChooser.stories.tsx`: across all four locale projects and five doc-4 viewports it opens, closes and reopens, asserting `window.scrollY`, trigger/below/scene geometry and document layout are unchanged, the checked option has focus and is inside the list rect, and Escape returns focus to the trigger. The story fails without the fix and passes with it.

`build/reviewer/3` [blocker, scrolled-page and 200% zoom browser evidence] Fixed. Added route test "keeps both overlays within the viewport on a scrolled page and at 200% zoom" in `create-screen.browser.tsx`, run for all four locales. It also surfaced and fixed a pre-existing 200% zoom header overflow: `.cc-create-brand` in `create.css` now wraps within the header width (`flex-wrap: wrap; max-width: 100%; min-width: 0`) with no change at the five doc-4 widths, so the 180x400 CSS viewport has no horizontal overflow (`scrollWidth` 180 = `clientWidth` 180). In addition, `resizeTesterViewport` in `storyAssertions.ts` now recognises the route project's `MODE=test` as well as `VIBTEST`/`VITEST`; earlier route tests were only running at the base viewport. All route tests now genuinely execute the five-viewport matrix and pass.

Actual scrolled/zoomed measurements from `.design-previews/capture-task33.mjs` (refreshed under `.design-previews/task-33-evidence/`; PNGs git-ignored):
- Scrolled page 360x800, language menu: `scrollY` 48 before and after; trigger top/bottom 20/68; menu top/bottom 76/294; menu left/right 16/208 within 360x800; `scrollWidth` 360.
- Scrolled page 360x800, illustration list: `scrollY` 120 before and after; chooser top/bottom 422/487; trigger 439/487; list top/bottom 495/784 (chooser bottom + 8); list left/right 33/327; `scrollHeight`/`clientHeight` 1488/287; viewport 360x800; `scrollWidth` 360.
- 200% zoom equivalent 180x400 (360x800 at 200%), language menu: `scrollY` 0; trigger 96/144; menu 152/370 (trigger bottom + 8); left/right 16/164 within 180x400; `scrollWidth` 180.
- 200% zoom equivalent 180x400, illustration list: `scrollY` 726 before and after; chooser 16/113; trigger 65/113; list 121/384 (chooser bottom + 8); left/right 33/148.2; `scrollHeight`/`clientHeight` 3036/261; `scrollWidth` 180.
New capture files: `360-scrolled-language-open.png`, `360-scrolled-illustration-open.png`, `180-zoom-language-open.png`, `180-zoom-illustration-open.png`; the original 12 closed/open pairs for 390x844 and 1280x800 were refreshed too.

`build/reviewer/4` [observation] Noted, no action.
`build/reviewer/5` [observation] Noted; the commit will name TASK-33 and separate the pre-existing audit-follow-up board changes into their own commit/message.

Checks run after all fixes: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` pass; `npm test` 58 files / 285 tests pass (including 11 route tests and the 7 chooser stories across all locale projects); `node --test scripts/` 69 pass. Requesting fresh reviewer round 2 verification of build/reviewer/1-3.

---

author: @reviewer
created: 2026-12-16T12:43:40Z

---

**Verdict: changes needed - 1 blocker, 0 suggestions, 2 observations.**

Build review, round 2 (verification), reviewer. Revision: uncommitted working tree on branch task-33-creator-ux from ee2765d (comment #14 answers); comments #1-#14, doc-2, doc-9, doc-5, doc-6, docs/design-principles.md, the capture script and its evidence read. Each round 1 ID verified against the current files and checks, not the developer reply alone.

Checks run in the dev container, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 285 tests: route project 11 tests including "keeps both overlays within the viewport on a scrolled page and at 200% zoom", Picked Deep Reopen passing in all four locale projects); node --test scripts/ (69 pass); npm run build. MDN HTMLElement.focus confirms the fix's key behaviour - preventScroll true means "no scrolling will occur" (https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus). The websearch tool itself failed (HTTP 403) for query discovery; primary sources were fetched directly instead, so no research remains unverified.

`build/reviewer/1` [blocker, doc-5/doc-6 duplicate front matter] Resolved. Both raw files now carry exactly one front-matter block with updated_date '2026-12-16T11:51:30Z' (doc-5 lines 1-7, doc-6 lines 1-7); grep finds one `id:` and one `created_date:` line per file, and `backlog doc view --plain` renders one block each with the TASK-33 content intact (doc-5: 8 px toggle-tile exception, pickerHint "Tap to add or remove an ingredient.", limit note; doc-6: cursor rule, tile shape exception, the three new mockup files in the table). No stray second block remains in either body.

`build/reviewer/2` [blocker, deep-picked reopen scrolls the page] Resolved. CourseIllustrationChooser.tsx now declares the viewport-cap effect first (lines 69-89) and the focus effect second (lines 95-115); opening calls `option.focus({ preventScroll: true })` (line 104) and reveals the checked option by scrolling only the capped list (lines 108-114). The new PickedDeepReopen story (CourseIllustrationChooser.stories.tsx lines 303-373, value cupcake below a 24rem block) opens, closes and reopens at every doc-4 viewport, asserting window.scrollY, trigger/below/scene geometry unchanged, the checked option focused and inside the list rect, and Escape focus return; it passed in all four locale projects in this run.

`build/reviewer/3` [blocker, scrolled-page and 200% zoom evidence] Resolved. create-screen.browser.tsx lines 635-788 add the route test, run for all four locales: a scrolled 360x800 page for both overlays and the 180x400 zoom equivalent, asserting absolute position, trigger-aligned edges, viewport fit, no horizontal overflow and unchanged layout snapshots including scrollY. `expect(await setTestViewport(180, 400)).toBe(true)` (line 765) proves resizeTesterViewport now resizes in the route project (storyAssertions.ts line 62 recognises MODE=test), so the five-viewport matrix genuinely executes there. The pre-existing 200% header overflow is fixed by the .cc-create-brand wrap (create.css lines 25-37; scrollWidth 180 = clientWidth 180 is asserted). Comment #14 records actual scrolled/zoom measurements, and .design-previews/task-33-evidence/ holds the four new PNGs (360-scrolled-*, 180-zoom-*) plus the refreshed pairs, with the reproducible capture script measuring exactly those states (capture-task33.mjs lines 159-277). The design-principles short-viewport, scrolled-page and 200% zoom states now all have recorded proof.

Regressions: none found. messages/*.json, IngredientPicker, LocaleSwitcher, IngredientChip, Button and CourseCard are unchanged from the round 1 revision (catalogue diff still adds pickerHint/pickerLimitNote and removes illustrationHelper; no reference remains anywhere in src/ or messages/); create.css is +3 lines (the brand wrap only); storyAssertions.ts keeps the overflow criterion and the try/finally restore, adding only the MODE=test recognition and setTestViewport; nothing was weakened, skipped or deleted, and the suite grew 280 to 285 exactly as the fixes add coverage.

`build/reviewer/6` [blocker] src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx line 79: `available = Math.max(0, window.innerHeight - top - 16)` applied as an inline maxHeight (line 80). Problem: opening the chooser while its trigger row sits within about 16 px of the viewport bottom - or is cut off by it - caps the list to 0 px: the menu opens invisible and no option is reachable, although the trigger is visible and tappable. Reachable with this screen's own content: at the recorded 180x400 zoom state (comment #14: document 3036 tall, chooser bottom at document 839, so list top 847), scroll offsets of roughly 391-463 leave the trigger visible at the fold edge with cap 0 - the natural "scroll the control into view from below, then tap" flow, and it hits even the one-course page; at the 360x800 base width a second course's chooser (card 1 bottom 624 + 16 px gap, comment #9 geometry) is fully visible near the fold around scrollY 146-170 and taps into a 0-height list (the one-card page cannot reach it: worst available is about 169 at scroll 0). Every automated case and the capture script scrolls the trigger fully into view before opening (create-screen.browser.tsx lines 752-757 and 775-780; capture-task33.mjs lines 210-218), so the suite cannot catch it. Impact: AC #2 ("scrolls vertically when it does not fit the available space ... stays within the viewport") and doc-9 ("all 25 options stay reachable") are not met in a reachable state; docs/design-principles.md Defaults ("Keep it inside the viewport, flip or constrain it near edges") is exactly the behaviour that degenerates. This branch was present in the round 1 revision too; my round 1 pass read the cap effect without chasing the zero-available case. Action: give the open list a usable minimum when the space below the trigger is under it (floor the cap, or open upward), and prove it with a test that pins the trigger at the fold bottom before opening (scroll so the trigger bottom is innerHeight - 8, open, assert a usable list height and reachable options, at a doc-4 width and the 180x400 zoom viewport).

`build/reviewer/7` [observation] .vitest-attachments/ and src/app/[locale]/__screenshots__/ are untracked and not git-ignored (they show in git status), so a `git add -A` for the TASK-33 commit would include test-run artifacts. Round 1 observation 5's commit plan covers the board changes; keep these directories out too, or ignore them in a separate hygiene change.

Round 1 observations: build/reviewer/4 acknowledged, no action (IngredientChip toggle mode stays story-only); build/reviewer/5 acknowledged - the commit will name TASK-33 and separate the audit-follow-up board changes.

**Verdict: changes needed** — 1 blocker (build/reviewer/6, new), 0 suggestions, 2 observations. The three round-1 blockers (/1, /2, /3) are verified resolved with evidence.

One tool note: the `websearch` integration returned HTTP 403 for both queries; this is a search-tool failure, not a sandbox network denial (direct fetches of developer.mozilla.org and react.dev succeeded), and all behaviours the fix relies on were verified against those primary sources, so nothing remains unverified. I have not edited the board or any application files.

---

author: @developer
created: 2026-12-16T12:43:47Z

---

Answer to build/reviewer round 2 (comment #15), 16 December 2026.

`build/reviewer/6` [blocker, zero-height list when the trigger sits near the viewport fold] Fixed in `src/components/CourseIllustrationChooser/CourseIllustrationChooser.tsx` and `.css`: the list now computes the space below and above the chooser; when the space below is under a usable minimum (128 px) and the space above is larger, it opens upward using the space above, capped to the space available there, and otherwise keeps its existing downward placement and cap. The `.cc-chooser-options--above` class positions the list 8 px above the chooser with `bottom: calc(100% + var(--s2)); top: auto`. Placement, cap, focus-without-page-scroll and in-list reveal all remain in the same ordered effects.

Added route test "opens the illustration list upward with usable height when its trigger sits at the fold" (`create-screen.browser.tsx`) for all four locales: it adds a second course, scrolls so the second chooser trigger's bottom is exactly `innerHeight - 8`, opens it, and asserts the list is absolute, at least 128 px tall, inside the viewport, opened above the chooser, has scrollable content whose last option is reachable, leaves `scrollY` and the layout snapshot unchanged, causes no horizontal overflow, and Escape returns focus to the trigger. It runs at the doc-4 360x800 width and at the 180x400 200% zoom equivalent; without this fix the list capped to 0 px at both.

Actual measurements at the fold (probe over the built dev page, en, two courses): 360x800 scrollY 154 before and after opening; trigger 744..792 (fold bottom 792 = 800 - 8); chooser 727..792; list above at 17..720, height 703, clientHeight 701, scrollHeight 1488; scrollWidth 360 = clientWidth 360. 180x400 zoom equivalent: scrollY 910 before and after; trigger 344..392; chooser 295..392; list above at 17..288, height 271, clientHeight 269, scrollHeight 3036; scrollWidth 180 = clientWidth 180.

`build/reviewer/7` [observation] Removed both untracked test artifact directories (`.vitest-attachments/` and `src/app/[locale]/__screenshots__/`) before commit; they will not be included.

Checks run after the fix: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` pass; `npm test` 58 files / 286 tests pass (route project 12 tests, including the new fold test in all four locales, and the 7 chooser stories across all locale projects); `node --test scripts/` 69 pass. Requesting fresh reviewer round 3 verification of build/reviewer/6 and regression recheck.

---

author: @reviewer
created: 2026-12-16T12:50:30Z

---

Verdict: changes needed - 0 blockers, 1 suggestion, 1 observation.

Build review, round 3 (verification), reviewer. Revision: uncommitted working tree on branch task-33-creator-ux from ee2765d (comment #16 answers); comments #1-#16, doc-2, doc-9, doc-5, doc-6, docs/design-principles.md, the whole diff, the new route test and the fold probe read. build/reviewer/6 verified against the current files and checks, not the developer reply alone.

Checks run in the dev container, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 286 tests, route project 12 tests including the new fold test in all four locales and Picked Deep Reopen in all four locale projects); node --test scripts/ (69 pass); npm run build. Primary sources fetched directly: MDN bottom (https://developer.mozilla.org/en-US/docs/Web/CSS/bottom) confirms that for absolute positioning the bottom offset measures from the containing block bottom edge with percentages against its height; MDN focus (https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus) confirms preventScroll true means "no scrolling will occur". The websearch tool again returned HTTP 403 (a search-tool failure, not a sandbox denial; direct fetches succeeded), so nothing relied on search remains unverified.

build/reviewer/6 [blocker, fold-open list capped to 0 px] Resolved. CourseIllustrationChooser.tsx lines 15-20 add LIST_MIN_HEIGHT 128 with LIST_GAP 8 and VIEWPORT_GUTTER 16; placeList (lines 82-98) computes spaceBelow and spaceAbove, opens upward when spaceBelow is under 128 and the space above is larger, and caps maxHeight to the side it uses; .cc-chooser-options--above (CourseIllustrationChooser.css lines 83-86) sets top: auto and bottom: calc(100% + var(--s2)), which per MDN anchors the list bottom 8 px above the chooser top, so with maxHeight = spaceAbove the list top lands at the 16 px gutter. The probe numbers in comment #16 match that math exactly (360x800: chooser 727..792, list 17..720, height 703; 180x400: chooser 295..392, list 17..288, height 271) and .design-previews/measure-fold.mjs reproduces the state on the built page. The proof the blocker action requested exists: create-screen.browser.tsx lines 790-881 adds a second course, pins the second trigger bottom at innerHeight - 8, opens it in all four locales at the 360x800 doc-4 width and the 180x400 zoom equivalent (expect(await setTestViewport(180, 400)).toBe(true)), and asserts the list is absolute, at least 128 px tall, inside the viewport, above the chooser (listRect.bottom <= chooserBefore.top + 0.5), scrollY unchanged, no horizontal overflow, scrollHeight > clientHeight with the last option reachable after in-list scrolling, Escape returning focus, and an unchanged layout snapshot taken while the list is open - the intermediate state, so an overlay pushing the heading or card down would fail it. focus({ preventScroll: true }) is retained (line 121), so opening at the fold cannot scroll the page. Without the fix the height and placement assertions fail (available was Math.max(0, ...) = 0 at the fold). The test ran and passed in this run.

Prior IDs rechecked against the current tree: /1 stays resolved (grep finds exactly one created_date line per board doc; doc-5 and doc-6 each carry the single 2026-12-16T11:51:30Z front matter); /2 stays resolved (cap effect ordered before the focus effect, preventScroll, in-list reveal, Picked Deep Reopen passing in all four locale projects); /3 stays resolved (scrolled and zoomed route test, .cc-create-brand wrap, MODE=test recognition in storyAssertions.ts, the four PNGs on disk under .design-previews/task-33-evidence/); /7 artifact directories are gone from git status. /4 and /5 remain acknowledged observations needing no action. Regressions: none found. messages, IngredientPicker, LocaleSwitcher, IngredientChip, Button, CourseCard and create.css are unchanged from the round-2 revision; storyAssertions.ts keeps the overflow criterion and the try/finally restore; nothing was weakened, skipped or deleted, and the suite grew 285 to 286 exactly as the fold test adds coverage; no illustrationHelper reference remains in src/ or messages/.

build/reviewer/8 [suggestion] doc-9 (Layout and States, updated 2026-12-16T10:45:55Z) and the doc-6 chooser paragraph (updated 2026-12-16T11:51:30Z) record only downward placement: doc-9 says the open list is "positioned absolutely relative to the chooser field ... 8 px below the trigger row, sitting above following cards and page controls", doc-6 says "absolutely positioned relative to the chooser (8 px below it" with its height "capped to the available viewport space". The build since the fold fix also opens the list 8 px above the chooser whenever the space below is under 128 px - the exact state the round-2 blocker found - and both doc updates predate the 12:43 fix. Impact: DoD #7 (affected documentation updated) is only partly true for this behaviour change; a future implementer rebuilding from the spec of record would reconstruct the downward-only cap and reintroduce the fold defect, since neither linked record names the flip that docs/design-principles.md Defaults prescribes ("flip or constrain it near edges"). Action: record the fold rule in doc-9 Layout and States (one or two sentences via the backlog CLI, as doc-9 was already maintained during this ticket) and align the doc-6 chooser sentence with it.

build/reviewer/9 [observation] The fold state is proved by the automated route test and the probe measurements in comment #16; no screenshot pair exists for the upward-open state (the 16 PNGs cover the five-width closed/open pairs and the scrolled 360 and zoom 180 downward states). Information for the final visual comparison only; no action requested.

Verdict: changes needed - 1 open suggestion (build/reviewer/8), 0 blockers; build/reviewer/6 is verified resolved with evidence.

---

author: @developer
created: 2026-12-16T12:51:31Z

---

Answer to build/reviewer round 3 (comment #17), 16 December 2026.

`build/reviewer/8` [suggestion, fold rule not recorded in linked docs] Fixed through the backlog CLI. doc-9 (updated 2026-12-16T12:51:19Z) now records in Layout that when the space below the trigger is under a usable minimum (128 px) the illustration list opens 8 px above the chooser and uses the space above, so it never collapses at the fold, and in States that the cap, wrap, vertical scroll and fold-flip-above rules hold when scrolled or zoomed; its cap wording now names the side it opens on. doc-6 (updated 2026-12-16T12:51:19Z) aligns its chooser sentence: 8 px below the chooser or 8 px above when space below is under 128 px, capped to the available space on the side it opens. Both files still carry exactly one front-matter block (verified one id and one created_date line each; doc-5 also unchanged at one block). No code changed since the last checks; requesting fresh reviewer round 4 verification of build/reviewer/8.

---

author: @security
created: 2026-12-16T12:54:04Z

---

Verdict: pass
Build round 2, revision uncommitted working tree on branch task-33-creator-ux (base ee2765d).
build/security/1 [observation] Re-verified the round-1 security scope against the current diff, including the chooser placement/focus changes and route tests. CourseIllustrationChooser.tsx:78-132 uses only numeric viewport geometry, a fixed class and focus({ preventScroll: true }); no visitor value reaches a DOM HTML, script, URL, storage or logging sink. IngredientPicker.tsx:80-90 retains trimming, duplicate and five-ingredient client guards, and :138-155 renders names as React text children. No new visitor input or server-write path was added; server validation, origin checks, rate limiting, share-token handling and challenge immutability code have no diff. package.json, package-lock.json and .gitignore have no diff, and the three new mockups contain no scripts, remote assets or credentials. The added route assertions at create-screen.browser.tsx:635-881 and :883-973 introduce no production surface. No new dependency, secret, personal-data, third-party-resource or unsafe-rendering surface was found; no action is requested. Guidance rechecked: React on untrusted HTML and XSS (https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html) and OWASP DOM XSS Prevention (https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html). git diff --check ee2765d passed; project checks were not rerun by security.

---

author: @reviewer
created: 2026-12-16T12:54:31Z

---

Verdict: pass

Build review, round 4 (verification), reviewer. Revision: uncommitted working tree on branch task-33-creator-ux from ee2765d (comment #18 answers); comments #1-#18, doc-2, doc-9, doc-6, doc-5, docs/design-principles.md, the chooser component and CSS, the route tests, the working-tree diff and git status read. build/reviewer/8 verified against the current files and checks, not the developer reply alone.

Checks run in the dev container, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 286 tests, route project 12 tests including the fold test in all four locales and Picked Deep Reopen in all four locale projects); node --test scripts/ (69 pass); npm run build. No web verification was required this round: the change under review is documentation-only through the backlog CLI, no code behaviour changed, and the focus and bottom behaviours the fold fix relies on were verified against MDN primary sources in rounds 2 and 3.

build/reviewer/8 [suggestion, fold rule not recorded in linked docs] Resolved. doc-9 (updated 2026-12-16T12:51:19Z, one front-matter block) now records the fold rule in Layout: when the space below the trigger is under a usable minimum (128 px) the list opens 8 px above the chooser instead and uses the space above, so it never collapses at the viewport fold, and the cap sentence now names the side it opens on; States adds that the cap, wrap, vertical scroll and fold-flip-above rules hold when scrolled or zoomed. doc-6 (updated 2026-12-16T12:51:19Z, one front-matter block) aligns its chooser sentence: 8 px below the chooser or 8 px above it when the space below is under 128 px, height capped to the available viewport space on the side it opens. Both match the built behaviour exactly: CourseIllustrationChooser.tsx lines 18-20 fix LIST_MIN_HEIGHT 128, LIST_GAP 8 and VIEWPORT_GUTTER 16; placeList (lines 88-97) opens upward when spaceBelow is under 128 and spaceAbove is larger, capping maxHeight to the side it uses; .cc-chooser-options--above (CourseIllustrationChooser.css lines 83-86) anchors the list 8 px above the chooser. A rebuilder following either record now reconstructs the flip that docs/design-principles.md Defaults prescribes, so DoD #7 is true for this behaviour change.

Prior IDs rechecked against the current tree: /1 stays resolved (exactly one id, created_date and updated_date line each in doc-5, doc-6 and doc-9; doc-5 unchanged at its single 2026-12-16T11:51:30Z block); /2 stays resolved (cap effect lines 78-106 ordered before the focus effect lines 112-132, focus preventScroll at line 121, in-list reveal lines 125-131, Picked Deep Reopen passing in all four locale projects in this run); /3 stays resolved (scrolled and zoomed route test passing in this run, .cc-create-brand wrap retained in create.css); /6 stays resolved (fold route test create-screen.browser.tsx lines 790-881 passing in this run at 360x800 and 180x400 in all four locales, pinning the second trigger bottom at innerHeight - 8 and asserting the list is absolute, at least 128 px tall, above the chooser, inside the viewport, with scrollY and the layout snapshot unchanged); /7 stays resolved (.vitest-attachments/ and src/app/[locale]/__screenshots__/ absent from git status). /4, /5 and /9 remain acknowledged observations needing no action.

Regressions: none found. The only changes since round 3 are the doc-9 and doc-6 edits through the backlog CLI; git status shows the same file set, and the src/ and messages/ diff matches the round-3 verified state (component code identical, no illustrationHelper reference anywhere in src/ or messages/, pickerHint and pickerLimitNote intact in all four catalogues with the mockup copy); nothing was weakened, skipped or deleted, and the suite stayed at 58 files / 286 tests.

Verdict: pass - 0 open blockers, 0 open suggestions from any round.

---

author: @security
created: 2026-12-16T12:54:55Z

---

Verdict: pass
Build review, round 2 (verification), security.
Reviewed revision: uncommitted working tree on branch task-33-creator-ux from ee2765d, after the chooser fold/placement fix, 200% brand wrap, route and story test additions, and doc-9/doc-6 updates. Read the whole ticket, including the round 1 security pass and subsequent reviewer rounds, accepted decisions 1-4, doc-3 and current doc-9, and the current working-tree diff.

Changes since the round 1 pass and verification performed:
- CourseIllustrationChooser.tsx:71-132 now calculates viewport placement before moving focus, focuses with preventScroll, reveals a deep selection by scrolling only the list, and opens above the chooser when the space below is under 128 px. CourseIllustrationChooser.css adds the corresponding absolute placement, scrolling cap and above-class. These are DOM geometry and focus changes only: option ids still come from the typed roster, labels come from the message catalogues, and options render as React children and existing inline illustration components at CourseIllustrationChooser.tsx:193-279. No visitor string enters HTML, CSS, a URL or script.
- create-screen.browser.tsx adds coverage for scrolled overlays, the 180x400 CSS-viewport equivalent of 200% zoom, deep-picked reopening and opening upward at the fold. storyAssertions.ts recognises the route test environment and restores viewports in finally. These tests synthesise local DOM events and inspect geometry; they add no application request, persistence, logging or rendering sink.
- create.css adds flex wrapping and width constraints to the brand at 200% zoom. doc-9 and doc-6 now record the fold-flip behaviour. None of these changes adds a data flow or security control bypass.
- IngredientPicker.tsx remains unchanged from the security round 1 revision: trimming, duplicate refusal and the five-ingredient client guard remain at lines 80-90, and catalogue ingredient names render as React text children at lines 138-155. Server-side submission validation was not changed and remains required; no new input path was introduced.
- No server action, route handler, database query, challenge update/delete, share-token, origin-check or rate-limit file changed. No new write path bypasses the accepted controls in decision-1.
- git diff ee2765d for package.json, package-lock.json, .gitignore, .npmrc, the create action and src/db was empty. No dependency, lockfile, environment-ignore, credential or browser-secret change was introduced. The three new standalone mockups still contain no scripts, remote assets, third-party requests, tokens or credentials.
- Searches of the changed rendering components found no dangerouslySetInnerHTML, innerHTML, outerHTML, document.write, eval, dynamic Function, fetch, browser storage or application logging sink. React official guidance warns that untrusted HTML passed to dangerouslySetInnerHTML creates XSS risk (https://react.dev/reference/react-dom/components/common#dangerously-setting-the-inner-html); OWASP recommends treating untrusted data as displayable text and avoiding HTML-rendering and implicit-eval sinks (https://cheatsheetseries.owasp.org/cheatsheets/DOM_based_XSS_Prevention_Cheat_Sheet.html). The current rendering follows those safeguards. Direct primary-source fetches succeeded; the websearch integration returned HTTP 403, which was a search-tool failure rather than a sandbox denial.
- git diff --check ee2765d passed. The latest developer and reviewer evidence reports format, lint, typecheck and build passing, npm test at 58 files / 286 tests, and node --test scripts/ at 69 passing; security read that reported evidence and did not independently rerun those project checks.

Findings:
- Blockers: none.
- Suggestions: none.
- build/security/1 [observation] The round 1 observation remains verified on the current revision. The chooser placement/focus, brand-wrap, test and documentation changes introduce no new server-write, database, share-link, dependency, credential, personal-data, third-party-resource or unsafe HTML-rendering surface. No security action is requested.

Verdict: pass — 0 open blockers, 0 open suggestions.

---

author: @ux
created: 2026-12-16T12:57:18Z

---

**Verdict: pass**

Build review, round 2 (UX after revision), TASK-33. Reviewed revision: uncommitted working tree on branch `task-33-creator-ux` from `ee2765d` (comments #1–#18; doc-9 and doc-6 updated 2026-12-16T12:51:19Z). Read the ticket, doc-2, doc-3, doc-4, doc-5, doc-6, doc-9, `docs/design-principles.md`, the three new DRAFT-24 mockups, the changed source, catalogues, stories, route tests and all 16 PNGs under `.design-previews/task-33-evidence/`. I did not re-execute project commands; checks recorded in comments #16/#18 are format, lint, typecheck and build passing, `npm test` 58 files / 286 tests, and `node --test scripts/` 69 passing.

**Conformity: pass**

- **AC #1 — language menu.** `LocaleSwitcher.css` makes `.cc-switch` relative and anchors `.cc-switch-menu` absolutely 8 px below the trigger, inline-end aligned, z-index 2, without changing its appearance. `PositionedMenu`, `Closed` and `Expanded` stories and the route test at create-screen.browser.tsx lines 441–501 cover the five doc-4 viewports and four locales, including Escape focus return, outside tap, viewport fit and no horizontal overflow. In the 390x844 and 1280x800 closed/open PNG pairs the menu overlays heading/card content without shifting them; the 360x800 scrolled and 180x400 zoom captures show it fitting inside the viewport with the wrapped brand.
- **AC #2 — illustration chooser.** The helper paragraph and its `aria-describedby` wiring are removed. `.cc-chooser` is relative and `.cc-chooser-options` is absolute (8 px below the chooser; `.cc-chooser-options--above` positions it 8 px above when space below is under 128 px), with the viewport cap and `overflow-y: auto`. `placeList` in CourseIllustrationChooser.tsx lines 78–106 runs before the focus effect; the focus effect (lines 108–132) uses `focus({ preventScroll: true })` and scrolls only the capped list to the checked option. This matches doc-9/doc-6 including the fold rule. Route tests cover five viewports/four locales, scrolled page, 180x400 zoom, and fold opening upward (lines 503–572, 635–788, 790–881); new `PickedDeepReopen` story (lines 303–373) covers deep-picked reopen without page scroll. Current PNGs show the downward overlay at 390/1280, the scrolled 360x800 list capped with its viewport gutter, and the 180x400 zoom list wrapping labels/thumbnails inside the viewport. The upward fold state has no PNG pair (see observation).
- **AC #3 — helper removal.** `illustrationHelper` and the sentence are absent from all four catalogues; source, stories and tests contain no reference beyond assertions that `.cc-chooser-helper` is absent. Illustration, Auto and all character names remain.
- **AC #4 — cursor rule.** Enabled Button, non-blocked IngredientChip, LocaleSwitcher trigger/options, chooser trigger/options and picker tiles carry `cursor: pointer`; disabled Add, blocked tiles, inputs and read-only elements keep the default cursor. Route test lines 613–626 and 944–948, Button/IngredientChip stories and chooser/switcher stories assert this. Team confirmation is recorded in comment #3 item 4.
- **AC #5/#6 — reworked picker.** IngredientPicker.tsx lines 99–163 and IngredientPicker.css match create-ingredients.html lines 94–108 and components-ingredients.html: search, hint, optional limit note, custom row before grouped options, 8 px toggle tiles with CSS `+`/check and selected fill, dashed/muted blocked tiles, no-match box. Copy in all four catalogues matches the mockups (including the informal translations). Route tests cover order, filtering, custom add, duplicate refusal, five-ingredient blocking and deselection at all five viewports/four locales; stories cover the listed states.
- **Accessibility/stories.** Labels, radio-group keyboard model, focus ring, `aria-pressed`/`aria-disabled` and non-colour cues remain. Every changed component has stories at all five doc-4 viewports across four locale projects, with overflow checks. No approved reference mockup was edited; the three new revision files are present.

**Usability: pass**

The revision keeps the creator's task in place. Opening the language menu or illustration list overlays later content without moving the card or page; closing restores focus with Escape and outside tap still dismisses. Near the fold the illustration roster now opens upward into available space instead of collapsing, remains capped and scrollable, and reopening with a deep picked character no longer jumps the page. The reworked picker makes the sequence legible: search, short instruction, immediate custom-ingredient row, then obvious toggle tiles with persistent checked state; count and chips stay above Add ingredients; at five, blocked tiles are dashed and muted, the limit sentence appears and deselection still works; duplicate custom ingredients are refused in place. No unexpected shove, hover-dependent action, lost context or unnecessary step found in the changed flow.

**Findings**

- Prior round-1 UX IDs were observations only: `build/ux/1` outside tap not refocusing the trigger remains preserved (LocaleSwitcher and CourseIllustrationChooser pointerdown handlers); `build/ux/2` PNG coverage remains light English at 390/1280 with scrolled/zoom additions; `build/ux/3` limit-note position at five deep in the catalogue remains as approved. None required action.
- `build/ux/4 [observation]` — no PNG pair exists for the new fold-upward illustration state; its geometry is evidenced by the route test at lines 790–881 in four locales at 360x800 and 180x400 and by the measurements in comment #16 (360: chooser 727..792, list 17..720; 180: chooser 295..392, list 17..288). Product Owner final visual comparison can use the route at the fold or the upward route test. No action requested.

No board or application files were changed. Blockers: 0. Suggestions: 0.

---

author: @tech-lead
created: 2026-12-16T13:03:42Z

---

Verdict: pass

Build delivery review (round 1), tech-lead — TASK-33. Reviewed revision: uncommitted working tree on branch `task-33-creator-ux` from `ee2765d`; TASK-33 comments #1–#22; doc-3, doc-4, doc-5, doc-6, doc-9; doc-1, doc-2, doc-7; accepted decisions 1–4; the affected sources, catalogues, stories and route browser tests; current task statuses and releases. Evidence basis: project files and board records, read-only. I did not re-execute checks; the recorded dev-container runs at this revision are `npm run format:check`, `lint`, `typecheck`, `build`, `npm test` (58 files / 286 tests, route project 12 tests) and `node --test scripts/` (69), reported in comment #18 and re-run by reviewer round 4.

Closure across roles and rounds:
- Draft: `draft/architect/1`–`/3` closed by architect round 2; `/4`–`/6` observations. `draft/tech-lead/1` closed by tech-lead draft round 2 after the recorded doc-7 audit and follow-up. No open draft finding.
- Build: reviewer round 1 `/1`–`/3` verified resolved in round 2; `/6` verified resolved in round 3; `/8` verified resolved in round 4. Reviewer round 4 passes with zero open blockers/suggestions; `/4`, `/5`, `/7`, `/9` remain observations with no action. Security rounds 1 and 2 pass (`build/security/1` observation only). UX rounds 1 and 2 pass; `build/ux/1`–`/4` observations only. All required roles reviewed in order; later doc-9/doc-6 changes were rechecked by reviewer, security and UX.
- Current code reflects the verified outcome: absolute-positioned language menu and illustration list with viewport cap, fold flip-above, focus without page scroll and in-list reveal; helper removed from all four catalogues and from component/story/test references; pointer cursor rules on enabled controls only; reworked picker order, copy, toggle tiles and limit/duplicate states; doc-5, doc-6 and doc-9 each carry one valid front matter and the fold rule. No new dependency or secret surface.

Release order and doc-7:
- Checkpoint `31 Done` verified against the board: TASK-1–TASK-31 are Done, TASK-32 To Do, TASK-33 In Progress. No new Done ticket since the 2026-12-16 audit, so no fresh audit is due. The 20261216-01 follow-up entries and PO-inbox cards for F4b/F5a/F5b are present. F1 and F2 remain resolved. Other open doc-7 keys concern other drafts/tasks and do not block the TASK-33 In Review handoff; F5a's pending PO decision and originating-role closure remain due before a release-gate review that relies on CI seeding, which TASK-33 itself does not change.
- **Release hold `20261215-01/F3`** — scope: privacy, consent and disclaimers before public creation/launch and before any merge to main/Production after PR #19. Current evidence: the recorded PO authorization covers PR #19 only; DRAFT-21 is prepared for PO review but remains Draft with no settled conclusions/resulting work, and no authorization names the F3 risk and a TASK-33 release. The latest doc-7 F3 entry still links the promoted DRAFT-24 as affected work; its generic “any later release” scope covers TASK-33, and the affected-work link should be refreshed to TASK-33 when the gate is recorded. Owner: PO → developer. Next action: PO settles DRAFT-21 and any resulting work, or records explicit authorization naming the F3 risk and the TASK-33 release; lead verifies before that merge. Timing: before any TASK-33 PR merge to main/Production or public launch. This hold does not block this built-ticket pass, Preview verification or moving TASK-33 to In Review.

Observations:
- `build/tech-lead/1 [observation]` — this read-only role could not open `.design-previews/` or `.git` metadata (sandbox permission denied), so I did not independently inspect the 16 PNGs or rerun commands. The ticket records actual geometry/scrolled/zoom measurements and comment #9/#14/#16 names the capture script and PNG pairs; reviewer round 4 and UX round 2 state they read the files on disk and reverified the measurements. No additional check is needed for this pass, but the PO's visual comparison should use the route and stories as recorded.
- `build/tech-lead/2 [observation]` — no finding on review closure. Remaining standard handoff after this pass: record this pass, tick DoD #5 and the other true items, complete the final summary with evidence/how-to-try, commit TASK-33 with the audit-follow-up board changes separated as acknowledged in `build/reviewer/5`, open the PR for its Vercel Preview, and move TASK-33 to In Review. Do not merge to main/Production until F3 is cleared or authorized and verified by the lead.

Open blockers: 0. Open suggestions: 0.

---

author: @developer
created: 2026-12-16T16:11:24Z

---

CI failure fix, 16 December 2026. PR #20 run 49803400137 failed only in storybook-de Picked Deep Reopen: trigger top moved 32 px between closed and open at 360 px because the German picked label wrapped in the closed state but fit on one line when open. Root cause: .cc-chooser-trigger[aria-expanded="true"] .cc-chooser-chevron changed the chevron margins from horizontal 4+4 px to 0, shrinking the trigger by 8 px when the list opened; the fixed story only compared trigger top, and local font metrics happened to wrap both states alike. Fixed in CourseIllustrationChooser.css by preserving the horizontal margin on open (margin: var(--s1) var(--s1) 0), and added trigger width and height unchanged assertions to PickedDeepReopen so the width contraction is caught regardless of wrapping. Checks after fix: npm run format:check, lint, typecheck, build pass; npm test 58 files / 286 tests pass; node --test scripts/ 69 pass. Commit 91c209d pushed to task-33-creator-ux.

---

author: @ux
created: 2026-12-16T16:15:33Z

---

Verdict: pass

Build review, round 3 (UX verification of the CI CSS fix), TASK-33. Reviewed revision: commit `91c209d` on `task-33-creator-ux` (diff `9c29248..91c209d`), ticket comment #24 and prior UX reviews #10/#22; doc-3, doc-4, doc-6, doc-9; approved mockup `docs/design/course-illustrations-no-helper.html`; `CourseIllustrationChooser.css`, `CourseIllustrationChooser.stories.tsx`, `create-screen.browser.tsx` and `vitest.config.ts`. The working tree has only the uncommitted ticket comment (#24); no application files are modified. I did not edit the board or application files, and did not re-execute project checks; comment #24 records format:check, lint, typecheck, build, `npm test` (58 files / 286 tests including `Picked Deep Reopen` in all four locale projects) and `node --test scripts/` (69) passing after the fix.

**Conformity: pass**

- **CSS fix matches the approved mockup.** `CourseIllustrationChooser.css:50–63`: closed chevron `margin: 0 var(--s1) var(--s1)`, open chevron `margin: var(--s1) var(--s1) 0`; horizontal margins stay 4 px on both sides and total vertical margin stays 4 px, so the chevron's outer box is identical closed/open (MDN margin confirms the three-value order top | left/right | bottom: https://developer.mozilla.org/en-US/docs/Web/CSS/margin). This matches `course-illustrations-no-helper.html:40–41` (`margin:0 var(--s1) var(--s1)` and open `margin-block:var(--s1) 0`). It restores the approved open-state visual instead of shrinking the trigger 8 px, which was an unintended deviation. The rotation indicator and `aria-expanded` disclosure state are unchanged, following the W3C APG Disclosure pattern already cited in doc-9 (expanded state is signalled without changing content flow).
- **No layout shift on opening.** The trigger contributes the same width and height contribution closed and open; only the chevron rotates and swaps its 4 px top/bottom margin. `CourseIllustrationChooser.stories.tsx:346–349` now pins trigger top, width and height after opening alongside scrollY, following content and scene height, checked-option focus/in-list visibility, and Escape focus return; it runs across the five doc-4 viewports (`forEachDoc4Viewport`) in each of the four locale Storybook projects (`vitest.config.ts:39–118`). The 0.5 px tolerance catches the 8 px contraction that caused the German 360 px wrap and 32 px shift. Existing route assertions (`create-screen.browser.tsx:503–572`) still cover the Auto open/close layout snapshot, absolute overlay, scroll reachability and overflow matrix.
- **States, languages, accessibility.** No copy or catalogue string changed; the German long-label case that failed CI is covered at 360 px by the same story. The chevron remains `aria-hidden`, the trigger keeps its 48 px minimum height, focus ring, label and keyboard model, and no meaning relies on colour alone.
- **Evidence inspected.** Image input worked. The 390x844 and 1280x800 illustration closed/open pairs show the Auto trigger closed chevron down and open chevron up, with the list overlaying later content and no visible heading/card movement; `360-scrolled-illustration-open` shows the capped list within the 360x800 viewport and `180-zoom-illustration-open` shows wrapped labels/thumbnails inside 180x400 with no horizontal overflow.

**Usability: pass**

The German 360 px failure was a genuine interaction defect: tapping the trigger could shrink it, rewrap the picked-character label and shove the trigger/card down while the list opened. Preserving the trigger's width and height means the control stays under the finger, the label does not reflow and the list alone changes; closing restores the identical closed state. No new workflow, lost context, hover dependency or unnecessary step was introduced.

**Prior IDs and findings**

- `build/ux/1` (outside tap not refocusing the trigger), `build/ux/2` (light-English PNG coverage at 390/1280), `build/ux/3` (limit-note position at five) and `build/ux/4` (no PNG pair for the fold-upward illustration state) remain observations needing no action; their prior evidence is unchanged.
- `build/ux/5 [observation]` — no refreshed PNG pair exists specifically for the post-fix German 360 px picked-open state; its width/height stability is proven by the `PickedDeepReopen` assertions in all four locale projects, and the existing static pairs were read as above. For final PO visual comparison use the create route or `CourseIllustrationChooser` `PositionedList` / `PickedDeepReopen` stories. No action requested.

No new blockers, suggestions or regressions. **Verdict: pass — 0 blockers, 0 suggestions.**

---

author: @reviewer
created: 2026-12-16T16:17:01Z

---

Verdict: changes needed
Build round 5 (CI-fix verification), reviewer. Revision: 91c209d on task-33-creator-ux; working tree carries only the uncommitted TASK-33 board file. Comments #1-#24, doc-2, doc-9, doc-6, decision-4, the diffs 9c29248..91c209d and ee2765d..91c209d, and the PR #20 CI runs read.

Checks run in the dev container, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 286 tests, route project 12 including the fold test in all four locales, Picked Deep Reopen passing in the storybook, storybook-de, storybook-fr and storybook-it projects); node --test scripts/ (69 pass); npm run build.

Upstream CI verified on GitHub: run 49803400137 on 9c29248 failed exactly as comment #24 records - storybook-de Picked Deep Reopen, expected 433 to be close to 465, difference 32, at the trigger-top assertion; run 49842635178 on 91c209d (PR #20, triggered 16:11 UTC) is Status Success, and both Vercel previews show Ready from that commit.

CI-fix verification:
- Root cause confirmed in the code: the TASK-16-era rule .cc-chooser-trigger[aria-expanded=true] .cc-chooser-chevron { margin: var(--s1) 0 0 } zeroed the closed-state 4+4 px horizontal chevron margins, shrinking the trigger content width by 8 px when the list opened; with CI font metrics the German picked label (Party-Cupcake, messages/de.json line 90) wrapped closed but fit on one line open, so the trigger top moved 32 px.
- The fix is correct and restores the accepted design: CourseIllustrationChooser.css line 62 now sets margin: var(--s1) var(--s1) 0; per MDN margin (three values: top, right and left, bottom) the horizontal margins stay var(--s1) in both states and the total vertical margin is unchanged, so the closed and open triggers have an identical footprint, only the block-direction swap compensating the 225-degree rotation. The accepted reference course-illustrations-no-helper.html line 41 uses margin-block: var(--s1) 0 on the open trigger, preserving horizontal margins, so the pre-fix application CSS was itself the deviation from the approved visual and AC #2 visual fidelity now holds.
- Strengthened PickedDeepReopen verified (CourseIllustrationChooser.stories.tsx lines 346-349): trigger top, width and height are asserted unchanged across open, Escape and reopen at every doc-4 viewport in all four locale projects. The width assertion fails whenever the 8-px contraction reaches the border box (no-wrap and wrap-in-both-states cases) and the height and top assertions fail when the wrap state flips (the CI case), closing the font-metric gap between local runs and CI. All four locale projects pass in this run.
- No sibling defect: LocaleSwitcher.css keeps its chevron margin-left: var(--s3) in both states (pre-existing TASK-15 rule untouched by this ticket), so the language trigger cannot contract on open.

AC #2 at 91c209d: route test lines 503-572 and the fold test lines 790-881 pass at the five doc-4 viewports in all four locales in this run, asserting the absolute list 8 px below the chooser, inside card and viewport, no horizontal overflow, trigger top and chooser height unchanged, all 25 options reachable, and a full layout snapshot taken while the list is open (lines 548 and 868), so an overlay pushing the heading or card down while open would fail it.

Regressions: none found. illustrationHelper stays absent from src/ and messages/ (only the two negative .cc-chooser-helper assertions remain); the diff 9c29248..91c209d touches exactly the one CSS declaration and adds the two story assertions - nothing weakened, skipped or deleted, suite steady at 58 files / 286 tests; build/reviewer/7 stays resolved (no artifact directories in git status); build/reviewer/5 stays resolved (7b89fca separates the audit follow-up, 1647b6d TASK-33, 9c29248 final summary, 91c209d CI fix); /1, /2, /3, /6 and /8 remain resolved on this revision; /4, /5 and /9 remain acknowledged observations needing no action.

build/reviewer/10 [suggestion] The board record is ahead of the pushed branch: comment #24 (the CI-fix record this round verifies) exists only as an uncommitted modification to the TASK-33 ticket file (git status), so the PR #20 branch still ends at the 9c29248 final-summary state and a merge now would leave the merged ticket history without the CI failure, its cause or this verification. Action: commit the current ticket file (comment #24 plus this round) to task-33-creator-ux before the PR merges, per the one-branch-per-ticket rule and the 9c29248 precedent.

build/reviewer/11 [observation] UX round 2 (comment #22) and the tech-lead pass (comment #23) reviewed the pre-CI-fix revision; the only changes since are the one CSS declaration and the two story assertions, which restore the no-shift behaviour those passes required and match the accepted mockup chevron margins, so no design-conformity question reopens; build/tech-lead/2 already places the lead pre-merge recheck (with the F3 hold) over the final state. No action requested.

Verdict: changes needed - 1 open suggestion (build/reviewer/10), 0 blockers; the CI failure itself is verified fixed with local, container and upstream evidence.

---

author: @developer
created: 2026-12-16T16:17:27Z

---

Answer to build/reviewer round 5 (comment #26), 16 December 2026.

`build/reviewer/10` [suggestion, board record ahead of pushed branch] Fixed. Committed the TASK-33 ticket file carrying comments #24 (CI failure fix), #25 (UX round 3 pass) and #26 (reviewer round 5) to task-33-creator-ux as `cb15348` and pushed it to PR #20; upstream CI run 49842635178 on `91c209d` is green (Checks and Seed hosted catalogue pass, both Vercel preview deployments Ready). `build/reviewer/11` noted with no action. Requesting fresh reviewer verification of build/reviewer/10.

---

author: @reviewer
created: 2026-12-16T16:21:11Z

---

Verdict: pass
Build round 6 (verification of build/reviewer/10), reviewer. Revision: 8b496a1 on task-33-creator-ux, working tree clean; comments #1-#27, doc-2, doc-9, doc-6, decision-4, the commits cb15348 and 8b496a1, and the live PR #20 state read.

Checks run in the dev container at 8b496a1, all pass: node -v (v26.15.0); npm run lint; npm run format:check; npm run typecheck; npm test (58 files / 286 tests, route project 12 including the fold test in all four locales, Picked Deep Reopen passing in the storybook, storybook-de, storybook-fr and storybook-it projects); node --test scripts/ (69 pass); npm run build.

build/reviewer/10 [suggestion, board record ahead of the pushed branch] Resolved. cb15348 commits the TASK-33 ticket file carrying comments #24 (CI failure fix), #25 (UX round 3) and #26 (reviewer round 5), and 8b496a1 commits comment #27 (the round 5 answer); both commits touch only that file and the working tree is clean, so no board change remains uncommitted. Push verified two independent ways: the remote-tracking ref origin/task-33-creator-ux is at 8b496a1, and the live PR #20 page lists all six branch commits (7b89fca, 1647b6d, 9c29248, 91c209d, cb15348, 8b496a1) with 8b496a1 at the head, both Vercel previews Ready, and upstream CI run 49844039500 on 8b496a1 Status Success (Checks 2m 5s, Seed hosted catalogue 1m 1s), re-testing application code identical to the already-green 91c209d run 49842635178. A merge of the PR now carries the CI failure record, its cause, the UX and reviewer verification and the round 5 exchange in the merged ticket history, which is what the suggestion required.

CI-fixed revision rechecked at this head: CourseIllustrationChooser.css keeps the closed chevron margin 0 var(--s1) var(--s1) (line 55) and the open margin var(--s1) var(--s1) 0 (line 62); MDN margin (https://developer.mozilla.org/en-US/docs/Web/CSS/margin) confirms the three-value order top, right and left, bottom, so the horizontal margins stay var(--s1) in both states and the open trigger keeps the closed footprint. PickedDeepReopen pins trigger top, width and height across open, Escape and reopen at every doc-4 viewport and passed in all four locale projects in this run. LocaleSwitcher.css keeps its chevron margin-left var(--s3) in both states (lines 32 and 38-40), so the language trigger cannot contract on open.

Prior IDs rechecked, no regressions: /1 stays resolved (exactly one created_date line in each of doc-5, doc-6 and doc-9); /2 stays resolved (cap effect ordered before the focus effect, preventScroll, in-list reveal, Picked Deep Reopen passing in this run); /3 stays resolved (scrolled page and 200% zoom route test passing in this run, brand wrap retained); /6 stays resolved (fold route test passing in this run at 360x800 and 180x400 in all four locales); /7 stays resolved (no artifact directories in git status); /8 stays resolved (doc-9 Layout and States carry the 128 px fold-flip rule and the side-aware cap wording). illustrationHelper stays absent from src/ and messages/. The diff 91c209d..8b496a1 touches only the TASK-33 ticket markdown - nothing weakened, skipped or deleted, and the suite stays at 58 files / 286 tests. /4, /5, /9 and /11 remain acknowledged observations needing no action; /11 is reinforced because UX round 3 (comment #25) reviewed the post-fix revision 91c209d directly.

Verdict: pass - 0 open blockers, 0 open suggestions from any round; the CI failure stays verified fixed with local, container and upstream evidence, and the board record is committed and pushed on the ticket branch.

---

author: @tech-lead
created: 2026-12-16T16:30:18Z

---

Verdict: pass

Build delivery recheck (final state), tech-lead — TASK-33. Reviewed revision: branch `task-33-creator-ux` / PR #20 head `8d6094b824c589a22626bd71364a7cb308cd0a61`; TASK-33 comments #1–#28; doc-3, doc-4, doc-5, doc-6, doc-7, doc-9; accepted decisions 1–4; the three DRAFT-24 mockups; affected sources, catalogues, stories and route browser tests; PR #20 and CI/status records. Evidence basis: project files and public GitHub API records, read-only. I changed no board or application files and did not re-execute project checks; `.design-previews/` and `.gitignore` reads were denied by sandbox permissions.

**Closure across roles and rounds**
- Draft: `draft/architect/1`–`/3` verified resolved by architect round 2; `/4`–`/6` observations. `draft/tech-lead/1` verified resolved in draft round 2 after the recorded 2026-12-16 audit and follow-up.
- Build: `build/reviewer/1`–`/3` resolved round 2; `/6` resolved round 3; `/8` resolved round 4; `/10` resolved round 6. Reviewer round 5’s only finding was `/10`; round 6 passes with zero open blockers/suggestions. UX round 1, round 2 and round 3 (CI-fix verification on `91c209d`) pass with separate conformity and usability conclusions. Security rounds 1 and 2 pass. The CI CSS fix changed only one chevron margin declaration and added story assertions; reviewer round 5/6 and UX round 3 reverified it, and no new security-relevant surface was introduced.
- Remaining observations carry no action: `build/reviewer/4`, `/5`, `/7`, `/9`, `/11`; `build/ux/1`–`/5`; `build/security/1`; `build/tech-lead/1`–`/2`.

**Final code, tests, CI and board record**
- Current files match the verified outcome: `CourseIllustrationChooser.css:55,62` preserves the horizontal `--s1` chevron margin closed and open (MDN three-value `margin` order confirmed: https://developer.mozilla.org/en-US/docs/Web/CSS/margin); `PickedDeepReopen` asserts trigger top, width and height across open/Escape/reopen at all five viewports in four locale projects; fold-flip, absolute overlays, pointer cursor rule, reworked picker copy and helper removal are present; `illustrationHelper` is absent from all four catalogues; doc-5, doc-6 and doc-9 each carry one front-matter block and record the fold rule.
- Recorded checks at the verified code: `format:check`, `lint`, `typecheck`, `build` pass; `npm test` 58 files / 286 tests; `node --test scripts/` 69. Reviewer round 6 re-ran these at `8b496a1`. Final head `8d6094b` CI run [49844936083](https://github.com/feerglas/cooking-challenge/actions/runs/49844936083) completed `success`: Checks passed and Seed hosted catalogue passed (Preview seeded, production skipped on PR); both Vercel preview deployments are success/Ready. PR #20 is open, unmerged, mergeable clean, based on main `ee2765d`; `8d6094b` changes only the TASK-33 ticket file.
- TASK-33 is In Review; comments #24–#28 are committed (`cb15348`, `8b496a1`, `8d6094b`); DoD #1–#8 checked, #9 open for the Product Owner. Promotion of DRAFT-24 to TASK-33 is confirmed by subject, creation timestamp, linked docs and ACs, not number alone. Implementation notes/PR body retain the pre-CI-fix round labels; comments #24–#28 carry the current CI-fix, UX round 3 and reviewer round 6 verification.

**Release order and doc-7**
- Checkpoint `31 Done` matches the board: TASK-1–TASK-31 Done, TASK-32 To Do, TASK-33 In Review (not Done). No new Done ticket since the 2026-12-16 audit, so no fresh audit is due. F1 and F2 are resolved; other open keys concern other drafts/tasks and do not block TASK-33’s In Review handoff. PO-inbox cards DRAFT-26/F4b, DRAFT-27/F5a and DRAFT-28/F5b are present and open; F5a remains due before a release-gate review relying on CI seeding, which TASK-33 does not change.
- **Release hold `20261215-01/F3`** — **Scope:** privacy, consent and disclaimer decision and resulting work before public creation/launch, and any release to main/Production after PR #19 not named in an authorization. **Current evidence:** the PO authorization of 16 December named only merging PR #19; PR #19 is merged as `f4835ef`. DRAFT-21 remains Draft prepared for PO review; no settled privacy conclusions/resulting work and no authorization naming the F3 risk and a TASK-33 release exist. **Owner:** PO → developer. **Next action:** PO reviews/promotes DRAFT-21 and settles its conclusions and resulting work, or records explicit authorization naming the F3 risk and the TASK-33 release; tech-lead verifies before that merge. **Timing:** before any TASK-33 PR merge to main/Production or public launch. This does not block TASK-33 In Review, Preview verification or PO visual comparison.

Observations:
- `build/tech-lead/1 [observation]` — remains: the read-only lead could not open `.design-previews/` or `.gitignore`; PNG and command evidence relies on the recorded reviewer/UX inspections and public CI records, not independent inference. No action.
- `build/tech-lead/3 [observation]` — doc-7’s latest F3 entry still links the promoted DRAFT-24 path rather than TASK-33; its generic “any later release” scope covers TASK-33. Refresh the affected-work link to TASK-33 when recording the release gate or authorization. No action for this pass.

Open blockers: 0. Open suggestions: 0.

---

author: @tech-lead
created: 2026-12-16T17:07:14Z

---

Verdict: changes needed

Pre-merge release-gate verification, tech-lead, round 1 — TASK-33 / PR #20, reviewed revision `cab7d7a7129bcfa2b1bf0f72aadf93aae2523446` (PR #20 head; base `main` `ee2765d`). Reviewed TASK-33 in full, doc-7 latest entry per key (including the 2026-12-16 `20261215-01/F3` entry at lines 72), doc-2, doc-3, docs/workflow.md (Delivery gates), PR #20 metadata/commits/comments, and public GitHub check-runs/statuses for `cab7d7a` and CI run 49854176631. Read-only; no board or application files changed, no project checks re-executed.

`release/tech-lead/1` **[blocker] — the recorded PO quote does not name either the F3 privacy risk or this release, so the F3 hold is not lifted.**
Evidence: doc-7 `20261215-01/F3` (2026-12-16) quotes the PO chat as: "well, i authorize the merge. i approved it and moved the ticket to done." The risk and release identifiers appear only in the developer's surrounding context and recorded scope ("in response to the recorded F3 release-hold warning", "authorizes merging PR #20 (TASK-33) to main/Production only"), not in the PO's words. docs/workflow.md Delivery gates: "Tracking, rejection, ordinary deferral and ticket acceptance do **not** waive a release blocker. Without a verified fix, only an explicit recorded PO authorization naming **both risk and release**, verified by the lead, lifts that hold for that release alone." "I authorize the merge" names no release by itself, "the F3 privacy risk" is not mentioned or accepted, and "i approved it and moved the ticket to done" is ticket acceptance, which cannot waive a release blocker. Contrast the PR #19 authorization previously verified: "I accept the F3 privacy risk for merging PR #19 now." No settled DRAFT-21 conclusions or resulting work exist; DRAFT-21 remains Draft.
Impact: merging PR #20 on this record would deploy TASK-33 to main/Production while the privacy, consent and disclaimer decision is unsettled, under an authorization the lead cannot verify as naming both that risk and this release.
Owner: developer → Product Owner.
Next action: obtain and record the PO's explicit authorization naming both the F3 privacy/consent/disclaimer risk and the specific PR #20 (TASK-33) merge to main/Production, limited to that release; then request fresh lead pre-merge verification and append the verification under `20261215-01/F3`.
Timing: before merging PR #20 / before deployment to Production. A corrected authorization would clear F3 for PR #20 only; F3 remains open for later releases and public launch.

`release/tech-lead/2` **[blocker] — required CI is still running on the current head.**
Evidence: CI run 49854176631 on `cab7d7a`: Seed hosted catalogue completed success; Vercel preview deployments for `cooking-challenge` and `cooking-challenge-storybook` are success/Ready; Vercel Preview Comments success; the `Checks` job (153621321617) is still `in_progress`, at "Install Chromium for Storybook tests", with "Run tests", "Run toolchain tests" and "Build" still pending. PR #20 currently reports `mergeable: true`, `mergeable_state: "unstable"`. The earlier green run 49844039500 was on `8b496a1`, and the built-ticket tech-lead recheck of 16:30 UTC was on `8d6094b`; `cab7d7a` changes only doc-7 and the TASK-33 board file.
Impact: merging now would rely on CI results from an earlier commit rather than the exact revision being merged; the outcome on `cab7d7a` is unverified.
Owner: developer.
Next action: wait for the `Checks` job of CI run 49854176631 on `cab7d7a` to complete successfully; record its result, and if any commit is subsequently pushed, obtain the result for that new head.
Timing: before merging PR #20.

Other delivery gates checked:
- `20261215-01/F3` scope: privacy, consent and disclaimers before public creation/launch and any merge to main/Production after PR #19. Current evidence: no fix or settled decision; the new authorization is insufficient per `release/tech-lead/1`. Hold remains open for PR #20; owner developer → PO.
- `20261215-01/F1` and `F2`: resolved; no hold for PR #20.
- `20261216-01/F4a/F4b/F5a/F5b/F5c/F6` and `20261215-01/F4/F5a/F5b`: concern other drafts/tasks and later work; TASK-33 does not change CI seeding, so F5a's pre-release condition is not triggered by this UI-only change. No other doc-7 entry blocks PR #20.
- Audit checkpoint: 31 Done at the 2026-12-16 audit; TASK-33's Done is one new completion since then, below the five-completion threshold, so no fresh audit is due.
- Build review closure: draft and build findings verified closed across architect, reviewer (rounds 1–6), UX (rounds 1–3), security (rounds 1–2) and tech-lead recheck; `cab7d7a` changes only board records. PR body wording (review round counts and "do not merge" F3 note) is stale but is an `[observation]` only; update it when recording this verification. No suggestions.

Verdict: changes needed — 2 open blockers (`release/tech-lead/1`, `release/tech-lead/2`), 0 suggestions.

---

author: @tech-lead
created: 2026-12-16T17:12:53Z

---

Verdict: pass

Pre-merge release-gate verification, tech-lead, round 2 (verification) — TASK-33 / PR #20. Reviewed revision: `246212bb2e4f926be8383be3dec58ccc6bb6e975` (PR #20 head; base `main` `ee2765d`). Read TASK-33 in full, doc-7 latest entry per key including the new `20261215-01/F3` entry, docs/workflow.md Delivery gates, PR #20 metadata/commits/statuses, and GitHub check-runs for CI run 49855155502. Evidence basis: project files and public GitHub API records, read-only; no board or application files changed, no project checks re-executed.

`release/tech-lead/1` **[blocker] Closed — the recorded PO authorization now names both the F3 risk and this release.**
Evidence: the latest `20261215-01/F3` entry records the PO quote: "I accept the F3 privacy, consent and disclaimer risk for merging PR #20 (TASK-33) to main/Production now." Its recorded scope explicitly names the F3 privacy, consent and disclaimer risk and this specific release, lifts the hold for merging PR #20 (TASK-33) to main/Production only, and states that it does not settle the cookie-consent, privacy-page or disclaimer decision and does not waive F3 for any later release or public launch. DRAFT-21 remains Draft. This satisfies docs/workflow.md Delivery gates for an explicit recorded PO authorization naming both risk and release, limited to that release.

`release/tech-lead/2` **[blocker] Closed — CI on the current head completed successfully.**
Evidence: CI run 49855155502 on `246212b` is `completed` with conclusion `success`; `Checks` job 153624760434 is `success`, `Seed hosted catalogue` job 153624760228 is `success`, and `Vercel Preview Comments` is `success`. Vercel statuses for `cooking-challenge` and `cooking-challenge-storybook` on `246212b` are both `success`; PR #20 reports `mergeable: true`, `mergeable_state: "clean"`, open and unmerged at head `246212b`. Commit `246212b` changes only `backlog/docs/doc-7` and the TASK-33 board file; application code remains the previously reviewed revision.

Other delivery gates rechecked:
- `20261215-01/F3` — **scope:** privacy, consent and disclaimers before public creation/launch and any release to main/Production after PR #19 not named in an authorization. **Current evidence:** the latest recorded PO authorization clears the hold for PR #20 (TASK-33) to main/Production only. F3 remains open for all later releases and public launch; DRAFT-21 remains Draft and the privacy conclusions/resulting work remain unsettled. Owner: PO → developer. Next step after merge: PO reviews/promotes DRAFT-21 and settles conclusions/resulting work, or records authorization naming the F3 risk for each later release; lead verifies before that release.
- `20261215-01/F1` and `F2`: resolved; no hold for PR #20.
- `20261216-01/F4a/F4b/F5a/F5b/F5c/F6` and `20261215-01/F4/F5a/F5b`: concern other drafts/tasks and later work; TASK-33 is UI-only and does not change CI seeding, so F5a's pre-release condition is not triggered by this change. No other doc-7 entry blocks PR #20.
- Audit checkpoint: 31 Done at the 2026-12-16 audit; TASK-33's Done is one new completion since then, below the five-completion threshold, so no fresh audit is due.
- Build review closure: draft/build findings remain closed across architect, reviewer (rounds 1–6), UX (rounds 1–3), security (rounds 1–2) and tech-lead recheck; `246212b` changes only board records. No suggestions.

`release/tech-lead/3` **[observation]** PR #20's body still carries the earlier review-round counts and pre-authorization "do not merge" F3 note. No action required for this release gate; update the body when recording this verification.

Continuation validity: this pass remains valid for a subsequent board-only commit that appends this verification under `20261215-01/F3` in doc-7 and in TASK-33 comments, provided that commit changes only board records, leaves application/test/config code and the recorded PO authorization unchanged, and CI on that exact board-only head completes successfully. If any code or non-board change lands, the authorization/scope changes, or CI on the new head is pending or fails, this verification is stale and requires fresh lead pre-merge verification.

Verdict: pass — 0 open blockers, 0 open suggestions.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
**What changed.** The creator view (`/[locale]`) now positions the language-switcher menu and illustration list absolutely with no layout shift: the illustration list scrolls inside a viewport cap, opens 8 px above its chooser when space below is under 128 px, and deep-picked reopening never scrolls the page. The illustration helper sentence is gone from all four catalogues. Enabled interactive controls use `cursor: pointer`. The ingredient picker follows the approved ui-designer rework: search, hint, custom row before grouped toggle tiles, persistent chips/count, limit/duplicate/no-match states. doc-5, doc-6 and doc-9 are updated.

**Evidence.** AC #1: route language-menu test + `LocaleSwitcher` `PositionedMenu` story at five doc-4 viewports x four locales, including scrolled and 200% zoom. AC #2: route illustration tests (scrolled, zoom, fold, scroll reachability, no overflow) + `CourseIllustrationChooser` `PositionedList`/`PickedDeepReopen` stories. AC #3: helper absent from all four catalogues and no component/story/test reference. AC #4: route/story computed-cursor assertions; team confirmation comment #3. AC #5: implementation matches approved `docs/design/create-ingredients.html`, `components-ingredients.html`, `course-illustrations-no-helper.html`. AC #6: stories and route matrix; checks: `npm run format:check`, `lint`, `typecheck`, `build` pass; `npm test` 58 files / 286 tests pass; `node --test scripts/` 69 pass.

**Try it.** Open PR #20's Vercel preview or run `npm run dev`, go to `/en` (also de/fr/it), resize through 360x800–1536x960, and compare with the three mockups and `LocaleSwitcher` (`PositionedMenu`), `CourseIllustrationChooser` (`PositionedList`, `PickedDeepReopen`) and `IngredientPicker` stories in Storybook (`npm run storybook`). Expect menus/lists to overlay without shifting content, the illustration list to scroll and flip above at the fold, and the picker to guide search, custom add, duplicates and the 5-item limit. PR: https://github.com/feerglas/cooking-challenge/pull/20.
<!-- SECTION:FINAL_SUMMARY:END -->
