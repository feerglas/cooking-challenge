---
id: doc-5
title: 'Design: creator and recipient experience'
type: specification
created_date: '2026-12-13T17:46:13Z'
updated_date: '2026-12-17T07:42:38Z'
---
## Purpose

Two people use cooking-challenge, and neither signs in.

- **Creator.** Opens the site on any device, names one to ten courses, pins one to five ingredients to each course from the shipped catalogue or by typing one in, and creates the challenge. Creating it freezes the challenge and returns one link. The creator sends the link through any channel and is done; the link is the only way back to the challenge.
- **Recipient.** Opens that link, most likely on a phone, and reads the challenge. The screen is read-only; the job is to cook it.

One design covers both flows: phone first, the five viewports of doc-4, four languages from the start. It is the design proposal TASK-2 asks for; the interface tickets (DRAFT-8, DRAFT-9, DRAFT-10, DRAFT-12, DRAFT-13) build from it.

## Screens

| # | Screen | Route | Purpose | Main action |
| --- | --- | --- | --- | --- |
| 1 | Create | /[locale] (the home page; a bare / redirects, decision-1) | Build the challenge: name the courses, pick the ingredients | Create challenge |
| 2 | Challenge view, just created | /[locale]/c/[token], reached by the redirect after creation | Hand the challenge over: see it frozen, take the link | Copy link |
| 3 | Challenge view, recipient | /[locale]/c/[token], reached from a shared link | Read the challenge; nothing on it can be changed | None. The screen is read-only; the language switcher is the only control |
| 4 | Challenge not found | /[locale]/c/[token] with an unknown token (HTTP 404) | Say that the link matches no challenge | Create your own challenge |

Screens 2 and 3 are one screen; only the share panel differs. The panel appears when the page opens directly after creation and never later, so a recipient is never told to send a link they did not create. The redirect may mark that with a query parameter such as ?created=1. The link shown and copied is always the clean https://SITE_URL/c/<token> and carries no locale: opening it defaults to English while preserving the challenge token (for example redirecting to /en/c/<token>); an explicitly localized link such as /de/c/<token> keeps that language. The URL is the sole source of the interface language (decision-1 amendment of 17 December 2026); no cookie or browser storage remembers a language.

## Flow

Creator:

1. Opens the site at a localized URL. The page is in the language in the URL, or defaults to English at /; no language cookie or browser storage is used. The catalogue is already loaded, and one empty course card is on screen. There is no sign-in and no landing page: the home page is the create screen.
2. Types the course name and taps Add ingredients. The picker expands inside the course card. Only one card has its picker open at a time, so ten open pickers never stack on a phone.
3. Taps catalogue toggle tiles to select and to deselect, or types an ingredient of their own and taps Add. Selected ingredients appear as removable chips in the card, with a running count.
4. Repeats: Add course appends a card, up to ten; Remove course deletes one. The same ingredient may be picked in several courses; each card remembers only its own.
5. Taps Create challenge. Anything invalid is refused in place: messages under the offending course, focus moved to the first invalid field, nothing written.
6. When valid, the server action writes the challenge with its token and redirects to the challenge view with the share panel open. A refused write (rate limit or other failure) shows a message above the button and keeps everything typed.
7. On the challenge view the creator copies the link with the button, or by selecting the text, and sends it. The panel warns that the link is the only way back.

Recipient: opens the link, reads the challenge in the language in the URL (or English for the clean unlocalized link), switches language by changing the URL if wanted, closes the tab. No cookie or browser storage remembers the language. An unknown token gets the not-found screen, which offers the way back to creating one.

## Layout

Every screen has the same header: the application name, Cooking challenge, on the left, linking to the create screen, and the LocaleSwitcher on the right. If the name is ever too long for the row, the row wraps and the switcher drops below the name; the name is never truncated. Cards have 8 px corners; chips and buttons are pill-shaped, except the reworked ingredient toggle tiles, which take 8 px corners. Every H1 is 24 px on the two phone viewports and 30 px from 768 up.

Create screen, at 360 px, top to bottom:

1. Header row: name (link), LocaleSwitcher (four 44 px options).
2. H1 Create a challenge, one intro sentence.
3. The course cards, stacked, 16 px apart. In each card, top to bottom: the row with the Course name label on the left and Remove course (danger style) on the right; the name input; the count and the selected ingredients as removable chips, wrapping; the Add ingredients button (secondary), which toggles the picker; and, while expanded, the picker (search input, one-line hint, Add your own ingredient label with input and its secondary Add button, then one group per catalogue category with selectable toggle tiles, plus the limit note and no-match message in place). Field errors sit under the name input and under the chips.
4. Add course, secondary, full width. At ten courses it is disabled, with the limit note beneath.
5. The freeze note, one sentence.
6. Create challenge, primary, full width. Form-level errors appear just above it.

Challenge view, at 360 px, top to bottom:

1. Header row.
2. H1 Your cooking challenge, one subtitle sentence.
3. The share panel, only in the just-created state: heading, one sentence, the link in a bordered block that wraps (overflow-wrap anywhere, so a long token never causes horizontal scroll), a full-width Copy link button that becomes Copied with a check mark, both in Success on the white surface, and the keep-the-link note.
4. The read-only course cards, stacked: course name, then the ingredients as plain chips.

Not found, at 360 px: header row, H1 Challenge not found, one paragraph, one button.

Loading, both data screens: the header, a heading placeholder and three card placeholders as plain light-grey blocks, no animation. It exists for the cold-start case recorded in decision-1.

Viewport changes, and only these:

| Screen | 360 | 390 | 768 | 1280 | 1536 |
| --- | --- | --- | --- | --- | --- |
| Create | base: one column, 16 px page padding | no change | two-column course grid, 24 px padding and gaps, buttons inline instead of full width | page content capped at 1024 px, centred | no further change |
| Challenge view | base: one column | no change | two-column course grid | three columns, content capped at 1024 px, centred | no further change |
| Not found | base: one column | no change | prose capped at about 65 characters | no change | no change |

Prose (intro, subtitle, panel sentences, paragraphs) never runs past about 65 characters per line at any width. No screen changes between 1280 and 1536: the cap has already bound.

No horizontal overflow at any viewport, any language: grid items are min-width 0, chips and buttons wrap their words (a button grows to a second line rather than truncate), the share URL breaks anywhere, and an over-long input value scrolls inside its input, never the page. German and French, the longest languages, are the ones checked, per doc-4.

## States

Empty:

- A new course card: no name, count 0 of 5, no chips.
- Every card removed: the course list shows No courses yet., with the Add course button beneath.
- A picker search with no hits: No ingredients match your search.
- The catalogue itself is never empty: DRAFT-18 creates it with 80 to 120 ingredients and DRAFT-17 seeds it into the database, so no empty-catalogue state is designed.

Loading:

- The route skeleton, above, while the catalogue or the challenge is fetched.
- Create challenge in flight: label Creating..., aria-busy, disabled; everything typed stays on screen.

Error:

- Field: Give this course a name. / Choose at least one ingredient for this course. Under the card; on submit, focus moves to the first invalid field.
- Form: Add at least one course. / rate limit: Too many challenges were created from this network in the last hour. Try again later. / any other failure: The challenge could not be created. Please try again.
- Share: Copy failed. Select the link above and copy it manually.
- Create screen load failure: The ingredients could not be loaded. Please try again., with a link that reloads the page. The header stays; the course form does not render without its catalogue.
- Challenge view load failure: The challenge could not be loaded. Please try again., with a link that reloads the page.
- Unknown token: the not-found screen.

Limits, from doc-3 and decision-1:

- Courses, 1 to 10. At 10: Add course disabled, note A challenge has at most 10 courses. At 0: submit refused with Add at least one course.
- Ingredients per course, 1 to 5. At 5: the picker blocks new selections (limit note 5 ingredients selected. Remove one to add another.), deselecting still works; below 1: the field error above on submit.
- The same ingredient may repeat across courses. Within one course a duplicate is prevented: chips toggle, and a repeated custom ingredient gets This ingredient is already in this course.
- Course names and custom ingredient names have no maximum length: the Product Owner refused a cap on 14 December 2026 (doc-3). The form (DRAFT-9) sets no maxlength on either input, the schema (DRAFT-7) stores both as text without a length limit, and no character counter exists. A long name wraps in the course card and in the read-only view; nothing truncates it. Whitespace-only names are refused as empty, as DRAFT-9 criterion 2 requires; custom names are trimmed on add.
- Creation is rate limited, 10 per hour per client (decision-1); the refusal is the rate-limit message, and no row is written.

Rules in every state: tap targets at least 44 x 44 px with at least 8 px to the nearest neighbour; nothing depends on hover; every control shows a visible focus ring; 200 per cent zoom wraps and loses nothing (doc-4). Colour never carries meaning alone: a selected chip is fill plus check mark plus pressed state, errors and Copied are text, the active language is fill plus checked state.

## Components

No screen needs a component outside the six that decision-1 names. Every presentational component carries one story per state listed here, rendered in all four locales at all five viewports of doc-4 (doc-2). Routes are compositions and carry no stories: Storybook cannot render async Server Components or provide server actions (decision-1), so they are covered by the Playwright flow of DRAFT-15 and the route tests of DRAFT-9 and DRAFT-10. A page composes only components that have a story. The not-found screen sits outside the create-and-share flow that DRAFT-15 runs, so its coverage is the DRAFT-10 route test, and this design states what that test must assert.

| Component | Kind and coverage | Used on | States to cover | Viewports that change its layout |
| --- | --- | --- | --- | --- |
| Button | Presentational, Storybook | every screen | default; focus-visible; primary (Create challenge, Copy link, Create your own challenge); secondary (Add course, Add ingredients, the custom-ingredient Add); danger (Remove course); full width and inline; disabled (Add course at the limit); in flight (Creating..., aria-busy). No data loading of its own | none; width is a prop the page sets |
| IngredientChip | Presentational, Storybook | picker, course cards, challenge view | unselected; selected; blocked at the course limit; removable (Remove {name}); read-only | none; wraps |
| CourseCard | Presentational, Storybook | create, challenge view | empty; partly filled; full at 5 of 5; invalid; read-only; picker open or closed arrives as a prop | none; the page grids it |
| IngredientPicker | Presentational, Storybook | inside CourseCard | with and without selections; search empty; limit reached, adds blocked and removal allowed; custom input empty, Add disabled; duplicate custom ingredient. No loading or fetch error: the catalogue arrives as a prop | none; groups stack |
| LocaleSwitcher | Presentational, Storybook | every screen | each of the four options active and inactive; focus-visible | none; the header wraps if space runs out |
| ShareLinkPanel | Presentational, Storybook | challenge view, just created | ready; copied; copy failed, each announced by an aria-live region in the panel. No loading: the link arrives as a prop | none; the URL wraps |
| Create route (page and form state) | Server Component with a client form; Playwright (DRAFT-15) and DRAFT-9 tests | - | skeleton; catalogue load failure; zero courses; one, several, ten courses; field and form errors; rate limit; in flight | 768 (two-column grid), 1280 (cap) |
| Challenge view route | Server Component; Playwright (DRAFT-15) and DRAFT-10 tests | - | skeleton; recipient; just created; unknown token; load failure | 768 (two columns), 1280 (three columns, cap) |
| Not-found route | Server Component; DRAFT-10 route test, which must assert the 404 response, the not-found heading and copy, and the Create your own challenge action linking to the create screen | - | single state | none |

## Design tokens

The visual language - colour roles in a light and a dark theme, illustration, typography, spacing, shape, elevation and the motion spec - is fixed in doc-6 (Visual language: tokens, themes and motion), which TASK-12 produced and the Product Owner accepted on 14 December 2026. The interface drafts build from doc-6 as the single source for every token and for motion; the provisional palette that stood here is withdrawn, together with its out-of-scope dark-mode line.

The acceptance thresholds this section set still bind doc-6, measured on the surfaces of each theme: body and label text at least 4.5:1, UI boundaries, focus rings and icons that carry state at least 3:1; doc-6 states the measured values. The rules this document keeps fixing: body text never below 16 px on phones (doc-4), tap targets at least 44 x 44 px, focus always a visible 2 px primary ring with a 2 px offset.

The accepted design departs from four rules stated elsewhere in this document, each recorded and accepted on TASK-12: the LocaleSwitcher is a dropdown with closed and expanded states, replacing the four always-visible options of the header; the loading skeleton breathes gently while loading, replacing the no-animation rule, with theme-specific block colours replacing the fixed light grey; the challenge view carries decorative, non-semantic food illustrations, an addition to its layout; and cards, panels and menus round at 20 px on a small solid offset shadow, replacing the 8 px card corners and the flat elevation. Nothing else in this document changes: layout, wording, states and accessibility stand as written.

## Wording

All user-visible text lives in the four catalogues (messages/*.json, next-intl). This section fixes the English; the component tickets translate the rest of it from this English. Catalogue ingredient names and category labels arrive from DRAFT-18 already localized. Course names and custom ingredients are shown exactly as the creator typed them, in every language: they are the words of one person, not interface copy.

Main actions, in all four languages:

| Key | English | German | French | Italian |
| --- | --- | --- | --- | --- |
| create | Create challenge | Challenge erstellen | Créer le défi | Crea la sfida |
| addCourse | Add course | Gang hinzufügen | Ajouter un plat | Aggiungi una portata |
| removeCourse | Remove course | Gang entfernen | Supprimer le plat | Rimuovi la portata |
| addIngredients | Add ingredients | Zutaten hinzufügen | Ajouter des ingrédients | Aggiungi ingredienti |
| add | Add | Hinzufügen | Ajouter | Aggiungi |
| copyLink | Copy link | Link kopieren | Copier le lien | Copia il link |
| copied | Copied | Kopiert | Copié | Copiato |
| creating | Creating... | Wird erstellt... | Création en cours... | Creazione in corso... |
| createOwn | Create your own challenge | Eigene Challenge erstellen | Créer ton propre défi | Crea la tua sfida |
| language | Language | Sprache | Langue | Lingua |

Language names always appear in their own language: English, Deutsch, Français, Italiano. The address is informal, decided on 14 December 2026 (doc-3): German du, French tu, Italian tu. The German and French verb labels are infinitives, the standard button convention in both and valid in the informal register; the Italian action labels are the informal imperative; the French createOwn carries the informal possessive ton. The German, French and Italian sentences beyond the labels are translated informally from this English in the component tickets. Remove {name} is one localized sentence around the ingredient name.

English copy for everything else, keys indicative:

- Create screen: H1 Create a challenge. Intro: Name each course and pick the ingredients it must be cooked with. Field label Course name, placeholder e.g. main dish. Remove course. Count: {n} of 5. No courses yet. A challenge has at most 10 courses. Search ingredients. Hint: Tap to add or remove an ingredient. No ingredients match your search. Add your own ingredient, placeholder e.g. smoked salt, button Add. This ingredient is already in this course. Limit note at five selected: 5 ingredients selected. Remove one to add another. Freeze note: Creating the challenge freezes it. You get a link to send, and the challenge can no longer be changed.
- Submit errors: Give this course a name. Choose at least one ingredient for this course. Add at least one course. Too many challenges were created from this network in the last hour. Try again later. The challenge could not be created. Please try again.
- Challenge view: H1 Your cooking challenge. Subtitle: Cook each course with exactly these ingredients. Panel: Your challenge is ready. Send this link to whoever you are challenging. The challenge is frozen and can no longer be changed. Keep the link: it is the only way back to this challenge. Copy failed. Select the link above and copy it manually.
- Not found: H1 Challenge not found. This link does not match any challenge. Check that you have the full link.
- Loading, visually hidden: Loading... Load failures, one per screen: The ingredients could not be loaded. Please try again. (create screen), The challenge could not be loaded. Please try again. (challenge view).

The application name in the header is Cooking challenge, decided on 14 December 2026 (doc-3), the same in every language.

## Accessibility

- Every control is labelled. Visible labels on inputs, buttons and the search field; the switcher options carry their language name as the accessible label and the code as visible text; chip removal is Remove {name}; each editable course card is a fieldset with the visually hidden legend Course {n}, so the repeated Course name labels stay unambiguous.
- Keyboard order follows the layout: header, then the share panel when present, then each course card in turn (name, chips, picker), then Add course, then Create challenge. The read-only view tabs through header and switcher only.
- Focus is always visible: a 2 px primary ring with a 2 px offset on every interactive element.
- The Copied label and the Copy failed message are announced, not only shown: the ShareLinkPanel feedback line is an aria-live polite region, so a screen-reader user hears that the link was copied without hunting for a changed label.
- Picker chips are buttons with aria-pressed; a chip blocked by the limit is aria-disabled; the switcher is a radio group; field errors are tied to their input with aria-describedby; the submit button is aria-busy in flight; skeletons are aria-busy with the hidden Loading... text.
- No meaning by colour alone, and the contrast ratios are stated in Design tokens.

## Open questions

None. The three this design carried were answered by the Product Owner on 14 December 2026 and are recorded in doc-3 under Decisions: the header name is Cooking challenge; the interface addresses the user informally in German, French and Italian (du, tu, tu); and neither course names nor custom ingredient names have a maximum length.
