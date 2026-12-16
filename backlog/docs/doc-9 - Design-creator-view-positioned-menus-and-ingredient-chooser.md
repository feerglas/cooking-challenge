---
id: doc-9
title: 'Design: creator view positioned menus and ingredient chooser'
type: specification
created_date: '2026-12-16T07:23:48Z'
updated_date: '2026-12-16T12:51:19Z'
---
## Purpose

The creator builds and submits a challenge on `/[locale]` (doc-5 Screen 1). This design amends the approved creator view for DRAFT-24: the open language dropdown menu and the illustration chooser open list are positioned absolutely relative to their triggers so they sit over later content without shifting layout, the illustration helper sentence is removed, interactive controls get a pointer cursor, and the ingredient chooser is reworked for understandability. The language switcher (TASK-15 / doc-6) and illustration chooser (TASK-16 / doc-6 / `docs/design/course-illustrations.html`, with the helper-free revision in `docs/design/course-illustrations-no-helper.html`) keep their existing design and visuals unchanged. Everything else in doc-5 and doc-6 stands. Visual handoff from ui-designer was delivered as three new mockup files in `docs/design/`: `docs/design/create-ingredients.html` and `docs/design/components-ingredients.html` as the ingredient chooser rework revision, and `docs/design/course-illustrations-no-helper.html` as the helper-free illustration revision. The accepted references `docs/design/create.html`, `docs/design/components.html` and `docs/design/course-illustrations.html` stay untouched as historical records (see Components).

## Flow

Language: the existing language dropdown (TASK-15 / doc-6) keeps its current trigger, menu appearance, and keyboard and outside-tap behaviour. Its only change is that the open menu is positioned absolutely relative to its trigger so it sits over later content instead of taking flow space; opening or closing it moves no other element. Choosing an option switches locale and closes the menu. Escape or an outside tap closes it and returns focus to the trigger. Keyboard behaviour is unchanged: opening focuses the checked radio, arrows and Home/End move the roving tab stop, Enter or Space activates the focused option, Tab moves out of the switcher (APG disclosure and radio group patterns).

Illustration: every course still starts on Auto. The card shows the Illustration label and its existing trigger, with no helper sentence. Opening the trigger shows the existing Auto plus 24-character radio list, now positioned absolutely relative to the chooser/trigger so it sits over later content; the card, grid and page do not move. Choosing an option updates the trigger and closes the list as before. Escape or an outside tap closes without changing the choice and returns focus to the trigger; arrows move focus and select, Home/End jump, Tab leaves (APG radio group). When the open list does not fit the available space it scrolls vertically inside itself so all 25 options stay reachable. Existing component behaviour otherwise is unchanged.

Ingredients: Add ingredients opens the chooser inside the card; it does not become an overlay. The rework replaces the current long inline chip dump with a clear order: search, a short instruction, the Add your own ingredient row directly under them so it is reachable without scrolling the catalogue, then the catalogue options grouped by category. Each option is an obviously selectable toggle with a persistent checked state; tapping it adds or removes it immediately. The card chips and count stay in sync above the toggle; at five, unselected options are blocked and deselecting still works. Custom add, duplicate refusal and no-match message work in place. Submit validation is unchanged.

Cursor: every enabled interactive control on the creator view shows `cursor: pointer`; disabled controls, read-only chips, text inputs, labels and body text keep the default cursor. Touch behaviour is unaffected.

## Layout

At 360 px the screen is unchanged from doc-5 and the existing TASK-15 / TASK-16 / doc-6 visuals except:

- Header: the existing language dropdown menu is positioned absolutely relative to its trigger, 8 px below it and aligned to the trigger inline-end, keeping the current appearance unchanged (surface fill, `--ui` edge, 20 px corners, offset shadow, `min(12rem, available width)`, 44 px options). It adds no height to the header or page. Right alignment keeps it inside the 16 px page gutter (24 px from 768 up) at all widths and 200% zoom, with wrapping labels and no horizontal overflow.
- Course card: without the helper paragraph the Illustration row is only the label and trigger, with existing visuals unchanged. The existing open list is positioned absolutely relative to the chooser field, spanning the chooser content width (card inner width), 8 px below the trigger row, sitting above following cards and page controls. When the space below the trigger is under a usable minimum (128 px), it opens 8 px above the chooser instead and uses the available space above, so the list never collapses at the viewport fold. It keeps the existing list appearance unchanged (surface fill, `--ui` edge, 20 px corners, offset shadow, 44 px radio options, `--thumb` 64 x 40 px thumbnails). It adds no height to the card, grid or page. Its height is capped to the viewport space available on the side it opens and the list scrolls vertically inside itself when the roster does not fit, so all 25 options stay reachable without the list leaving the viewport. Long German and French labels wrap inside option rows; no horizontal overflow.
- Ingredient chooser inline in the card, in order: search field; one-line hint; Add your own ingredient row; category groups of selectable options with visible checked state; no-matches message where needed. Selected chips and "{n} of 5" stay on the card above the Add ingredients toggle.

At 390 px, 1280 px and 1536 px the illustration list uses the same absolute anchoring and vertical scroll cap and the language menu keeps its existing absolute positioning; the 768 px two-column grid and 1024 px frame cap remain. An open illustration list spans only its own card column, never the sibling column. Nothing changes at 1536 px.

## States

- Language switcher: existing closed and open states with the current language in the selected fill with check, in all four locales; visual design unchanged. The open menu is absolutely positioned; opening and closing change no layout height at any viewport.
- Illustration chooser: existing visuals and states, closed Auto (no thumbnail) and closed picked (thumbnail and name); open list (Auto plus 24 radios) positioned absolutely with the checked option in selected fill with primary edge and ink check; focused option ring visible and not clipped. The list scrolls vertically inside its height cap when it does not fit. Opening and closing shifts neither the card nor surrounding content.
- Helper removal: no helper paragraph and no empty gap; trigger and Auto option have no `aria-describedby` pointing at the removed sentence.
- Ingredient chooser: empty search; filtered results; no matches; empty custom input with Add disabled; duplicate custom error in place; 5 of 5 limit note with unselected options blocked and deselecting allowed; long translations wrap. Limits from doc-5 are unchanged.
- Positioned open menus when the page is scrolled or zoomed: the language menu stays within the viewport without horizontal overflow; the illustration open list cap, wrap, vertical scroll and fold-flip-above rules above hold.

## Wording

Remove `illustrationHelper` and its English sentence ("We'll pick a character once, when you create the challenge.") and equivalents from `messages/en.json`, `de.json`, `fr.json` and `it.json`, with no remaining story or test references. `illustration` (Illustration), `illustrationAuto` (Auto) and all character names stay. Other existing copy stays as in doc-5, except the ingredient chooser rework below.

The Product Owner confirmed on 16 December 2026 that the ingredient chooser rework may change or add user-facing copy beyond existing doc-5 labels. The revised copy is the one in the delivered mockups `docs/design/create-ingredients.html` and `docs/design/components-ingredients.html`, accepted with the mockup per AC #5, and it alone governs the build: the new key `pickerHint` uses the English "Tap to add or remove an ingredient.", and the limit message is "5 ingredients selected. Remove one to add another."; the other revised labels, messages and the German, French and Italian strings are those in the mockups and are not duplicated here. Existing picker labels (Search ingredients, No ingredients match your search., Add your own ingredient, e.g. smoked salt, Add, This ingredient is already in this course., A course has at most 5 ingredients.) may be changed or added to in the same way. Translations follow the informal register in doc-3.

## Components

Changed components, each needing stories at the five doc-4 viewports in all four locales: LocaleSwitcher (absolute positioning of the existing open menu; opening changes header and page height by zero; outside tap, Escape and keyboard behaviour kept; no visual change), CourseIllustrationChooser (absolute positioning of the existing open list with a vertical scroll cap, helper removed; existing radio keyboard and visuals unchanged), IngredientPicker (reworked layout, copy and states), IngredientChip and Button (pointer rule), CourseCard (composition with the positioned open list, helper gap removed), and the create route browser test (no layout shift or overflow for both open menus, helper absent). No new component is required.

**Visual handoff delivered - ui-designer:** the DRAFT-24 mockup revision consists of three new files under `docs/design/`: `docs/design/create-ingredients.html` (matched creator screens, light and dark, inline expansion) and `docs/design/components-ingredients.html` (ingredient chooser states, errors, limit and four-locale copy) for the ingredient chooser rework, and `docs/design/course-illustrations-no-helper.html` for the helper-free illustration revision. The accepted references `docs/design/create.html`, `docs/design/components.html` and `docs/design/course-illustrations.html` stay untouched as historical records and are not edited in place. The language switcher (TASK-15 / doc-6) and illustration chooser (TASK-16 / doc-6) keep their approved visuals; the pointer cursor rule is CSS-only and needs no mockup.

**Reference cleanup note (not a design change):** the accepted reference `docs/design/course-illustrations.html` still shows the helper sentence and stays untouched as a historical record. The helper-free illustration revision is delivered separately as `docs/design/course-illustrations-no-helper.html`, where the sentence paragraphs are removed so the current reference matches the build; the chooser appearance, states and layout stay unchanged and need no redesign or visual reinspection.

Guidance consulted: W3C WAI-ARIA APG Disclosure (https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), Radio Group (https://www.w3.org/WAI/ARIA/apg/patterns/radio/) and Combobox (https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) if search becomes a suggestion list; MDN `cursor` (https://developer.mozilla.org/en-US/docs/Web/CSS/cursor).

## Open questions

None. The ingredient rework copy question was answered by the Product Owner on 16 December 2026: new or changed user-facing copy is allowed and accepted with the mockup per AC #5.
