---
id: doc-8
title: 'Design: creator loading state'
type: specification
created_date: '2026-12-16T07:20:42Z'
updated_date: '2026-12-16T07:50:16Z'
---
## Purpose

The creator loading state is the skeleton shown at /[locale] while the create screen loads its catalogue (doc-5, Loading, and docs/design/status.html). It reassures the creator that the page is on its way without showing controls that cannot be used yet. Only the shared header is interactive. This design covers moving the existing loading state, without visual or copy change, into a reusable presentational component with a Storybook story, and removing the unused TASK-5 Example fixture, which has no product role. The challenge view loading skeleton is out of scope.

## Flow

Next.js renders the creator route loading file while the /[locale] route resolves. The creator sees the header, then the heading placeholder and three card placeholders below it. When the route resolves, the loading state is replaced by the create screen, or by its catalogue load-failure state if the catalogue read failed. The header stays usable throughout: the brand link returns to /[locale], and the LocaleSwitcher opens and switches language as on the create screen. The loading state cannot be submitted and has no failure path of its own.

## Layout

At 360 px, top to bottom on the page background (--page):

1. Header row, shared with the create screen: the Cooking challenge brand link on the left and LocaleSwitcher on the right. The row wraps if space runs out and the name is never truncated. Bottom padding 16 px, a 1 px --line rule below, and 32 px to the content below. Brand link and switcher keep their 44 px targets and visible focus ring.
2. Busy region below the header: the visually hidden Loading... text, then the heading placeholder bar, then a grid of three equal card placeholders. The heading bar is 32 px tall (--bar), at most 80% wide and 18 rem, with 8 px corners (--corner). The grid starts 24 px below the bar, has a 16 px gap and one column at 360 and 390. Each card placeholder is at least 144 px tall (--block) with 20 px corners (--card). All placeholders fill with --skeleton. There is no intro bar placeholder. Page padding is 16 px left and right, 16 px top and 48 px bottom.

At 390 px: no change. At 768 px: horizontal padding and grid gap are 24 px, the heading bar is 40 px tall, and the grid has two columns, the third card beneath the first. At 1280 px: the content is capped at 1024 px and centred. At 1536 px: no further change. No placeholder depends on locale text, so the layout is identical in all four languages. No horizontal scrolling at any viewport, and 200% zoom keeps every block within its column.

## States

- Loading is the only state. Blocks use the --skeleton token (light #e9d8c2, dark #493631). Their opacity cycles from 100 to 72 to 100 percent over 2800 ms ease-in-out, repeating, only while the busy region is aria-busy=true and only when prefers-reduced-motion is no-preference. Under prefers-reduced-motion: reduce the blocks stay static at full opacity. There are no hover, pressed or focus states on the placeholders, and no empty, error or limit state belongs to this screen.
- Replaced: when the route resolves the whole loading state unmounts.

## Accessibility

The structure is the one approved in doc-5 and status.html and accepted in the TASK-25 UX pass. The header sits outside the busy region, so aria-busy=true covers only the content block below the header and the header controls are never treated as busy. Inside that block the visually hidden Loading... text is the only readable content, localized in all four catalogues. The heading bar and three card placeholders are decorative, empty, non-interactive and not focusable. Keyboard order is the brand link then the LocaleSwitcher disclosure, both with the existing focus states. Motion follows doc-6 and the MDN prefers-reduced-motion guidance (https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion), which notes that motion can discomfort users with vestibular disorders. The preloader is the only content in its region, matching the WCAG 2.2.2 exception for progress essential to a preload phase (https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html), and the reduced-motion guard removes it anyway. aria-busy follows the MDN description of marking content that is being updated so assistive technology can wait before presenting changes (https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy). Placeholder contrast is decorative and recorded in doc-6, and no colour carries meaning. Header controls keep their doc-6 contrast. Nothing is lost or overlapped at 200% zoom.

## Wording

The only visible copy is existing header text: Cooking challenge (brandLead and brandTail, the same in every language) and the LocaleSwitcher language name, whose accessible name is Language: English and equivalent localized labels. The visually hidden loading text is the existing ui.loading key: English Loading..., German Wird geladen..., French Chargement..., Italian Caricamento.... No new message key is added. The Example namespace keys heading, body, pathnameLabel and localeLabel are removed from all four catalogues. Their text was Storybook fixture copy only and never product copy.

## Components

- CreatorSkeleton (new, src/components/CreatorSkeleton/): presentational and takes no data. It renders the complete loading state, with its own page frame (padding and 1024 px cap), the header row composing the existing LocaleSwitcher and localized Link brand, and the busy region containing aria-busy=true, the visually hidden Loading... text, heading bar and three-card grid. Its CSS consumes the global doc-6 tokens (including the 768 px growth of --bar and --gutter) and owns only its layout rules, sizes, corner radii, its own 768 px grid rule, the visually hidden rule for the Loading... text and the breathing keyframes under the no-preference guard.
- CreatorSkeleton story (new, CreatorSkeleton.stories.tsx): one Loading story with layout fullscreen so each preset is judged at true width. It renders in all four locale projects. Its play function asserts accessible structure (header outside the busy region, aria-busy=true on the content block, loading text matching the active catalogue and visually hidden, three card placeholders, no intro bar) and calls the no-overflow assertion for the five doc-4 viewports. The Storybook accessibility addon must report no violations. No second visual state exists.
- src/app/[locale]/loading.tsx: becomes a thin route shell that wraps CreatorSkeleton in the main landmark, composing the component instead of repeating its markup or styles.
- src/app/[locale]/create.css: remove the skeleton rules, keyframes and skeleton grid breakpoint. Keep the create page framing styles, and remove the .cc-visually-hidden rule if no route markup still uses it.
- Removed: src/components/Example/ (Example.tsx and Example.stories.tsx) and the Example namespace in messages/en.json, messages/de.json, messages/fr.json and messages/it.json, with no remaining references. The new story proves the provider, catalogues, viewport presets and locale toolbar that the fixture existed to check.

## Open questions

None. This is a scope-preserving extraction of the accepted doc-5 and status.html loading screen, plus removal of a non-product fixture.
