---
id: doc-6
title: 'Visual language: tokens, themes and motion'
type: specification
created_date: '2026-12-14T12:48:44Z'
updated_date: '2026-12-16T12:51:19Z'
---

This document fixes the visual language of cooking-challenge: colour roles, illustration, typography, spacing, shape, elevation and motion, in a light and a dark theme. It comes from TASK-12 and the mockups under docs/design/, which the ui-designer wrote, revised under the Product Owner steer of 14 December 2026, and inspected at all five doc-4 viewports in both themes. On acceptance it replaces the Design tokens section of doc-5; the layout, wording, states and accessibility rules of doc-5 stay unchanged, and the interface drafts (DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13) build from this document. Every departure from a rule of doc-5 is listed on TASK-12 for the Product Owner to accept or refuse.

## Direction

Warm, inviting and playful, in a food register. A cream canvas, tomato primary, golden selections and herb-green confirmations, with rounded cards that sit on a small solid offset shadow. The dark theme is espresso: deep brown surfaces, a peach primary that inverts the primary button to a light fill with dark text. The challenge view carries hand-drawn food characters - a bowing tomato, a dancing mushroom, a pear in sunglasses, a waving basil plant, a pot tossing its lid, a skipping lemon - larger for the recipient than for the creator; the chooser design of 14 December 2026 grew the six to the twenty-four recorded in the course-illustrations section below. Motion stays restrained: five named animations, none decorative-only.

## Colour roles

| Role | CSS property | Light | Dark | Use |
| --- | --- | --- | --- | --- |
| Page | `--page` | #fff5e5 | #211817 | the canvas behind cards |
| Surface | `--surface` | #fffdf8 | #302321 | page and cards |
| Surface subtle | `--subtle` | #f8ecda | #43312c | unselected and read-only chips, disabled fills |
| Selected fill | `--selected` | #ffda76 | #634414 | selected chips, the active language option; decorative: meaning also carried by the check mark and pressed or checked state |
| Text | `--ink` | #352018 | #fff4df | body, headings, chip labels, the selected-chip and language check marks |
| Text muted | `--muted` | #695145 | #dfc7b5 | intro, notes, counts, disabled labels |
| Primary | `--primary` | #ab3516 | #ffab83 | primary button fill, secondary button text and edge, links, focus rings |
| Primary hover | `--hover` | #85280f | #ffc5a4 | hover and active on primary buttons |
| On primary | `--on-primary` | #ffffff | #381608 | text on primary and hover fills |
| Border UI | `--ui` | #866750 | #b89980 | input and unselected chip edges, the language disclosure edge, the dropdown menu boundary |
| Border subtle | `--line` | #e6cdab | #594035 | card edges and the offset shadow; decorative containers, not controls |
| Error | `--error` | #a51443 | #ff9db6 | error text, the danger button, invalid input edges |
| Success | `--success` | #096245 | #87e3b2 | the share panel: its border, the Copy link button, the Copied label and its check mark |
| Skeleton | `--skeleton` | #e9d8c2 | #493631 | skeleton blocks; decorative, breathing while loading |

State icons take the role of the text they sit beside: the selected-chip and language check marks use `--ink`, the Copied check uses `--success`.

## Illustration colours

The challenge-view characters are decorative, `aria-hidden`, and carry no meaning.

| CSS property | Value (both themes) |
| --- | --- |
| `--pen` | #38211b (shared line work) |
| `--tomato`, `--pea`, `--basil`, `--lemon`, `--cream`, `--blush` | #ff7656, #a8d86c, #61c39a, #ffda76, #fff5e5, #ec6547 (character colours) |
| `--wash-a`, `--wash-b`, `--wash-c` | light #ffdfcb, #dcf1d3, #fff0b8; dark #61382d, #344b39, #594326 (scene backgrounds) |

The characters keep their colours across themes; only the scene washes darken. In the dark theme the shared pen sits low against the dark washes (about 1.5:1, decorative, no requirement); the ui-designer confirmed from native-resolution crops that the characters stay recognizable, their fills carrying the figures.

## The course illustrations and their chooser

Recorded by TASK-16 from the design the Product Owner accepted on DRAFT-9 on 14 December 2026: docs/design/course-illustrations.html, inspected across six individually authorized runs at all five doc-4 viewports in both themes, final verdict pass. The Direction paragraph's six characters grew to the roster of twenty-four below, exactly as the character sheet orders them; ids are permanent, so exchanging a character means new artwork under the same id, and an id is never removed, because stored challenges render their stored id for as long as links live. The artwork is one typed React SVG component per id in the central folder src/illustrations/, self-contained and rendered inline (decision-3).

| # | id | Name | Wash |
| --- | --- | --- | --- |
| 1 | tomato | Bowing tomato | a |
| 2 | mushroom | Dancing mushroom | b |
| 3 | pear | Pear in sunglasses | c |
| 4 | basil | Waving basil | a |
| 5 | pot | Simmering pot | b |
| 6 | lemon | Skipping lemon | c |
| 7 | toast | Toast in a butter beret | b |
| 8 | carrot | Skating carrot | c |
| 9 | peas | Singing peas | a |
| 10 | egg | Sleepy egg | b |
| 11 | berry | Hula-hooping strawberry | c |
| 12 | dumpling | Dumpling with spoons | a |
| 13 | cherries | High-fiving cherries | c |
| 14 | pancakes | Pancakes with a cherry | a |
| 15 | avocado | Avocado hug | b |
| 16 | kettle | Whistling kettle | c |
| 17 | croissant | Flying croissant | a |
| 18 | broccoli | Strong broccoli | b |
| 19 | melon | Watermelon sailor | a |
| 20 | bowl | Juggling fruit bowl | b |
| 21 | garlic | Garlic in a scarf | c |
| 22 | taco | Taco with maracas | a |
| 23 | apple | Reading apple | b |
| 24 | cupcake | Party cupcake | c |

The wash follows the roster position in the chooser and on the sheet; the challenge view cycles washes by the course's position instead, as its own accepted layout does. The chooser inside the course fieldset, after the ingredient controls: a labelled disclosure whose trigger carries the current choice - Auto by default with no thumbnail, because the pick happens at the creation write, or the picked character's 64px pill-rounded thumbnail (`--thumb`) and name. No helper sentence accompanies the trigger (removed by TASK-33; the helper-free revision is docs/design/course-illustrations-no-helper.html). The expanded menu is a radiogroup of Auto plus the roster, absolutely positioned relative to the chooser (8 px below it, or 8 px above it when the space below is under 128 px, spanning the chooser content width, not the language menu's 12rem); its height is capped to the available viewport space on the side it opens and it scrolls vertically inside itself when the roster does not fit, so all 25 options stay reachable without leaving the viewport or shifting the card or page. It keeps 44px options, the checked one in the selected fill with the primary edge and the ink check, arrows and Home/End moving the roving tab stop, Escape and an outside tap closing, nothing opening on hover. The copy - Illustration, Auto - and the names, which double as the option labels, live in messages/*.json; the German and French reference samples of the mockup were kept, Erdbeere mit Hula-Hoop-Reifen and Tartine au béret de beurre.

## Contrast, measured

Rule: body and label text holds at least 4.5:1 against the surface it sits on, in each theme; UI boundaries, focus rings and icons that carry state hold at least 3:1 (WCAG, measured with the tokens above).

Text pairs, light then dark ratio:

| Pair | Use | Light | Dark |
| --- | --- | --- | --- |
| ink on surface | body, headings, chip labels | 15.1:1 | 13.9:1 |
| ink on page | text on the canvas | 14.2:1 | 16.0:1 |
| ink on subtle | unselected and read-only chip labels | 13.1:1 | 11.2:1 |
| ink on selected | selected chip and language labels, check | 11.3:1 | 8.1:1 |
| muted on surface | counts, notes | 7.2:1 | 9.4:1 |
| muted on page | intro, subtitle | 6.8:1 | 10.7:1 |
| muted on subtle | count in a subtle chip, disabled labels | 6.3:1 | 7.6:1 |
| primary on surface | secondary button text | 6.4:1 | 8.2:1 |
| on-primary on primary | primary button text | 6.5:1 | 8.9:1 |
| on-primary on hover | hover and active text | 9.1:1 | 10.7:1 |
| error on surface | error text, danger button | 7.4:1 | 7.7:1 |
| error on subtle | error on a subtle fill | 6.5:1 | 6.3:1 |
| success on surface | share panel: Copy link text, Copied label and check | 7.3:1 | 9.8:1 |

Boundary, ring and state-icon pairs:

| Pair | Use | Light | Dark |
| --- | --- | --- | --- |
| primary on surface | secondary button edges, focus ring, links | 6.4:1 | 8.2:1 |
| primary on page | focus ring and primary button edge on the canvas | 6.0:1 | 9.4:1 |
| primary on selected | selected chip and language option edges | 4.8:1 | 4.8:1 |
| ui on surface | input edges, the disclosure edge | 5.1:1 | 5.7:1 |
| ui on page | dropdown menu boundary on the canvas | 4.8:1 | 6.6:1 |
| ui on subtle | chip edge on a subtle fill | 4.4:1 | 4.6:1 |
| error on surface | invalid input edge | 7.4:1 | 7.7:1 |

Every required pair clears its threshold in both themes. Decorative roles carry no requirement, recorded for honesty: line on surface 1.5:1 light, 1.6:1 dark; selected fill on surface 1.3:1 light, 1.7:1 dark; skeleton on page 1.3:1 light, 1.5:1 dark; pen on the washes 11.9 to 13.1:1 light, about 1.5:1 dark, legibility confirmed from crops.

## Edges and fills

The rules the mockups render:

- Action buttons draw their edge in their own text colour (currentColor): secondary buttons in primary, the share buttons in success. The danger button is error text on a transparent edge. Primary buttons fill with primary, edge transparent.
- Inputs and unselected chips edge with `--ui`; unselected chips fill with `--subtle`.
- Selected chips, the active language option and selected picker toggle tiles fill with `--selected`, edge with `--primary`, text and check in `--ink`.
- Read-only chips on the challenge view fill with `--subtle` and draw no edge.
- The language disclosure edges with `--ui`, text in `--ink`; the open menu fills with `--surface`, edges with `--ui` on the canvas, and its unselected options are borderless on the surface fill. The open menu is positioned absolutely relative to its trigger (8 px below it, aligned to its inline-end) so opening or closing it moves no neighbour and changes no layout height.
- Picker option tiles edge with `--ui` on the surface fill, show a `+` sign before the label, and take the selected fill with a CSS-drawn `--ink` check when pressed; a tile blocked by the course limit takes the disabled treatment.
- Disabled controls: `--subtle` fill, `--muted` text, dashed `--ui` edge.
- Cards and panels edge with `--line` (decorative) and carry the offset shadow; the share panel edges with `--success` as part of its sharing treatment.

## Typography

One stack, no webfont: `system-ui, sans-serif`.

| Token | Value | Use |
| --- | --- | --- |
| `--body` | 400 16px/24px | body text; nothing smaller anywhere (doc-4) |
| `--label` | 600 16px/24px | visible labels, buttons, category names, field labels |
| `--title` | 600 20px/28px | course names, panel heading (text-xl of doc-5) |
| `--brand` | 800 20px/28px | the Cooking challenge wordmark |
| `--heading` | 700 24px/32px | H1 on the two phone viewports; 30px/40px from 768 up |
| `--tight` | -0.035em | letter-spacing on heading and brand |

Counts use tabular numerals.

## Spacing

A 4px unit: `--s1` 4, `--s2` 8, `--s3` 12, `--s4` 16, `--s6` 24, `--s8` 32, `--s12` 48. Page padding (`--gutter`) 16 on phones, 24 from 768; the same values space the grids. 16 inside a card, 8 between chips. Controls: chips and menu options at least 44px (`--target`), buttons 48px (`--action`), at least 8px to the nearest neighbour. Content caps at 1024px (`--cap`); prose stops at 65 characters (`--measure`). The dropdown menu is `--menu` 12rem, constrained to the available width. Illustrations cap at `--sketch` 144px for the recipient and `--small-sketch` 112px beside the just-created panel, `--thumb` 64px pill-rounded thumbnails in the chooser. Skeleton: `--block` 144px card placeholders, `--bar` 32px heading bar, 40px from 768.

## Shape, elevation, focus

- Cards, panels, the menu and the skeleton card placeholders: `--card` 20px corners.
- Inputs, the URL block, picker option toggle tiles and the skeleton heading bar: `--corner` 8px.
- Chips and buttons: pill (`--pill`); the reworked picker's option tiles are the recorded 8 px-corner exception (TASK-33), while selected chips above the disclosure stay pill.
- Elevation: one solid offset shadow, `--lift` 0 4px 0 `--line`, on cards, panels and the open menu. No blur shadows.
- Focus: a 2px `--primary` ring with a 2px offset (`--ring`, `--offset`) on every interactive element, in both themes.
- Cursor: enabled interactive controls show `cursor: pointer`; disabled controls, read-only chips, text inputs, labels and body text keep the default cursor. Touch behaviour is unaffected.

## The language disclosure

doc-5 showed four always-visible options; the Product Owner steered to a dropdown, listed on TASK-12. The header holds one compact button: current language name, `--ink` text, `--ui` edge, and a CSS chevron (down closed, up expanded). The open menu is a radiogroup: options at 44px with their native names (English, Deutsch, Français, Italiano), unselected options borderless on the surface, the active option in the selected fill with a `--primary` edge and an `--ink` check, the focused option ringed. Nothing opens on hover.

## Buttons

- Primary: filled `--primary` with `--on-primary` text - Create challenge, Create your own challenge. Hover and active fill `--hover`.
- Secondary: outline in primary text and edge on the surface - Add course, Add ingredients, the custom-ingredient Add.
- Danger: error text, transparent edge - Remove course.
- Share: the panel and its button draw in the success family - the Copy link button is success text and edge on the surface, becoming Copied with a success check. This reads the doc-5 layout sentence (both in Success) as covering the ready button too, where the doc-5 component table lists Copy link among primary buttons; the choice is on the TASK-12 deviations list for the Product Owner.
- In flight: disabled treatment with aria-busy (Creating...).

## Motion

Five animations, nowhere else; state changes and aria announcements take effect immediately, never delayed by motion.

| Animation | Trigger | Effect | Duration | Easing |
| --- | --- | --- | --- | --- |
| `picker-enter` | opening the ingredient picker | fade in, rise 4px | 160 ms | cubic-bezier(.2,0,0,1) |
| `chip-select` | selecting an ingredient chip | check scales from 85% to 100% | 120 ms | ease-out |
| `course-enter` | adding a course | new card fades in, rises 4px | 180 ms | cubic-bezier(.2,0,0,1) |
| `copy-confirm` | successful copy | the Copied check fades in | 140 ms | ease-out |
| `skeleton-breathe` | while route data loads, under `[aria-busy]` | block opacity cycles 100 to 72 to 100 percent | 2800 ms per cycle | ease-in-out, repeating |

No motion on removal, validation, initial page load, or looping decoration; the Product Owner steer of 14 December 2026 replaced the doc-5 rule that the skeleton never animates. Under `prefers-reduced-motion: reduce` all five animations and all transitions are disabled; the skeleton animation runs only under a no-preference media guard.

## Mockups and viewing

Standalone HTML, no dependencies. Open each file directly in a browser and resize through the five doc-4 widths; every file shows its light and dark examples stacked.

| File | Shows |
| --- | --- | --- |
| docs/design/create.html | the create screen: picker open, selected chips with counts, an invalid course, focus, the freeze note, primary submit, the closed disclosure in the header |
| docs/design/challenge.html | the challenge view, just-created with the share panel and illustrated cards, and the recipient view with the larger characters; long URL wrapping |
| docs/design/status.html | the not-found screen and both animated route skeletons |
| docs/design/components.html | the six components in their doc-5 states plus the disclosure closed and expanded with all four active languages, translated labels, limits, disabled, errors, focus, copied and copy-failed |
| docs/design/create-ingredients.html | the TASK-33 create-screen revision: matched closed/open creator screens with the reworked ingredient chooser, selected chips, hint, custom row and grouped toggle tiles in light and dark |
| docs/design/components-ingredients.html | the TASK-33 IngredientPicker states: filtered results, selection, no matches, custom add, duplicate refusal, five-ingredient limit, deselection, focus and four-locale copy |
| docs/design/course-illustrations-no-helper.html | the TASK-33 helper-free Auto card and scrollable illustration list revision; docs/design/course-illustrations.html stays the accepted historical reference |

## Inspection record

The ui-designer inspected the set from renders across eight individually authorized runs on 14 December 2026: creation; inspection; a check-glyph revision (Unicode checks were missing from the render fonts, replaced with CSS-drawn currentColor marks); reinspection with native-resolution crops; then, after the Product Owner steer, the playful revision; its reinspection; and two crop inspections that confirmed the phone-width checks and the expanded menu. Final verdict: all four mockups pass at all five doc-4 viewports in both themes; the dark-theme illustrations, the animated skeleton colours and the menu detail were each confirmed from native-resolution crops. No open visual blockers. Offline renders in the dev container show monospaced type, a container fontconfig limitation filed as DRAFT-19; in a desktop browser the mockups show the intended system-ui sans, and the skeleton breathe cycle plays live.

## Deviations from doc-5

The complete list for Product Owner acceptance lives on TASK-12 (consolidated deviations comment): the dropdown switcher, the animated skeleton and its colours, the decorative illustrations, the 20px card corners, the offset shadow, the warm palette replacing the provisional orange of doc-5, the playful direction steer, and the Copy link button role choice. Everything else - layout, wording, states, accessibility, the fixed type sizes, touch targets and focus rules - follows doc-5 unchanged.
