---
updated_date: '2026-12-14T17:12:25Z'
id: decision-4
title: 'CSS architecture: global tokens, colocated component styles'
date: '2026-12-14T16:54:55Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-13 built the first component styling; its first draft put every component skin class - the .cc-btn families, the .cc-chip skins, the .cc-check glyph, the five doc-6 keyframes - into the global stylesheet src/app/globals.css beside the doc-6 tokens.

The Product Owner rejected that architecture on 14 December 2026 (recorded on TASK-13): a global CSS file makes sense for what is genuinely global, but styles that serve one component must live in a CSS file colocated with that component in its folder, referenced in code from there. TASK-13 already follows the instruction; TASK-14, TASK-15, TASK-16 and the page tickets must build the same way, so the rule is recorded here rather than reinvented per ticket.

Two things frame the rule: the doc-6 tokens are global by design, and story play functions assert stable class names (chip.querySelector(".cc-check")). The accepted mockups are the visual source the skins port, not a naming source: components.html speaks its own short names (class="primary", class="check", class="remove") and no cc- string appears anywhere in docs/design/. The cc- prefix is an application convention TASK-13 introduced, and it alone guards against collisions.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
src/app/globals.css carries only what is genuinely global: the doc-6 design tokens (colour roles, illustration colours, typography, spacing, shape, focus, elevation), the light/dark theme switching (system preference under a :not([data-theme="light"]) guard, explicit [data-theme="dark"] and [data-theme="light"] blocks for Storybook), the app-wide :focus-visible rule and the body base.

Every other style lives in a CSS file colocated with its component under src/components/<Name>/ and is imported by the component itself; Button.css, IngredientChip.css and the shared Check component with Check.css set the pattern. A style shared by several components becomes its own component folder (src/components/Check/), not a promotion into globals.

A page route that needs styles of its own places them in a CSS file colocated with the route, imported by the page, exactly as a component does. Tailwind utilities remain the tool for layout and spacing composition in JSX - the stack choice of decision-1 stands, and globals.css keeps @import "tailwindcss" - while a component skin reads in one colocated CSS file, not in JSX.

Every keyframe the application defines is cc- prefixed, because keyframes share one global namespace: cc-chip-select sits in IngredientChip.css now; cc-picker-enter and cc-course-enter land with the TASK-14 components, cc-copy-confirm with TASK-15, cc-skeleton-breathe with the page skeletons, each with the component that plays it under a prefers-reduced-motion guard. doc-6 names the motion, not the keyframe identifier. Class names stay global and cc- prefixed - an application convention TASK-13 introduced, not the mockup vocabulary - and story play functions address the stable names.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- TASK-14, TASK-15, TASK-16 and the page tickets follow this convention without re-asking, components and page routes alike; a component style added to globals.css fails review.
- globals.css changes only when doc-6 itself changes or a genuinely app-wide rule appears.
- Trade-off accepted: only the cc- prefix guards against class-name and keyframe collisions, and nothing but convention and review enforces it; flat specificity keeps the CSS readable at this single-application scale.
- Open risk: a real collision or a scoping need would make CSS Modules a new decision; nothing here blocks it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. All component skins in the global stylesheet (the first TASK-13 draft). Rejected by the Product Owner on 14 December 2026: one file grows with every component, styles sit far from the markup they serve, and nothing marks the boundary between global and component concerns.
2. CSS Modules (Button.module.css, hashed class names). Rejected for now: story play functions address the stable cc- names (chip.querySelector(".cc-check")), an application convention rather than a vocabulary the mockups use, so hashing them would break those assertions for no present need.
3. Tailwind utilities for component skins, with no per-component CSS. Rejected: utilities remain the tool for layout and spacing composition in JSX (decision-1 stands), but a skin written as utilities scatters across the JSX with no single place to read it, and the skins are ports of the accepted mockups, whose own CSS speaks plain class selectors.
<!-- SECTION:ALTERNATIVES:END -->

