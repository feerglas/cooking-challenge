---
id: decision-4
title: 'CSS architecture: global tokens, colocated component styles'
date: '2026-12-14T16:54:55Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-13 built the first component styling; its first draft put every component skin class - the .cc-btn families, the .cc-chip skins, the .cc-check glyph, the five doc-6 keyframes - into the global stylesheet src/app/globals.css beside the doc-6 tokens.

The Product Owner rejected that architecture on 14 December 2026 (recorded on TASK-13): a global CSS file makes sense for what is genuinely global, but styles that serve one component must live in a CSS file colocated with that component in its folder, referenced in code from there. TASK-13 already follows the instruction; TASK-14, TASK-15, TASK-16 and the page tickets must build the same way, so the rule is recorded here rather than reinvented per ticket.

Two things frame the rule: the doc-6 tokens are global by design, and story play functions assert stable class names (chip.querySelector(".cc-check")) in the cc- vocabulary of the accepted mockups.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
src/app/globals.css carries only what is genuinely global: the doc-6 design tokens (colour roles, illustration colours, typography, spacing, shape, focus, elevation), the light/dark theme switching (system preference under a :not([data-theme="light"]) guard, explicit [data-theme="dark"] and [data-theme="light"] blocks for Storybook), the app-wide :focus-visible rule and the body base.

Every other style lives in a CSS file colocated with its component under src/components/<Name>/ and is imported by the component itself; Button.css, IngredientChip.css and the shared Check component with Check.css set the pattern. A style shared by several components becomes its own component folder (src/components/Check/), not a promotion into globals.

Each doc-6 motion keyframe lives with the component that plays it, under a prefers-reduced-motion guard: cc-chip-select in IngredientChip.css, picker-enter and course-enter in the TASK-14 components, copy-confirm in TASK-15, skeleton-breathe with the page skeletons. Class names stay global and cc- prefixed: tests address them, and they mirror the accepted mockup CSS.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- TASK-14, TASK-15, TASK-16 and the page tickets follow this convention without re-asking; a component style added to globals.css fails review.
- globals.css changes only when doc-6 itself changes or a genuinely app-wide rule appears.
- Trade-off accepted: only the cc- prefix and the mockup vocabulary guard against class-name collisions; flat specificity keeps the CSS readable at this single-application scale.
- Open risk: a real collision or a scoping need would make CSS Modules a new decision; nothing here blocks it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. All component skins in the global stylesheet (the first TASK-13 draft). Rejected by the Product Owner on 14 December 2026: one file grows with every component, styles sit far from the markup they serve, and nothing marks the boundary between global and component concerns.
2. CSS Modules (Button.module.css, hashed class names). Rejected for now: play functions assert the stable names and the class names mirror the accepted mockup CSS, so hashing them would break both for no present need.
3. Tailwind utilities written directly in component JSX, with no per-component CSS. Rejected: the accepted mockups and their inspection record speak in cc- classes that tests assert, and a component skin would no longer read in one place.
<!-- SECTION:ALTERNATIVES:END -->

