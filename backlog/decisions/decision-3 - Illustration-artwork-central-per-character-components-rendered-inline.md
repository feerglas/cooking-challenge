---
updated_date: '2026-12-14T14:20:10Z'
id: decision-3
title: 'Illustration artwork: central per-character components rendered inline'
date: '2026-12-14T14:13:50Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
TASK-16 builds the illustration chooser and the character rendering; DRAFT-9 stores one character id per course in the creation write and validates it against the shipped roster; DRAFT-10 renders that stored id forever, because a sent challenge is frozen and its link never expires (doc-3).

The Product Owner instructed on 14 December 2026 that the illustrations live centrally in the application and are referenced from code, so a character is exchanged easily. The accepted design (doc-6, docs/design/course-illustrations.html) draws the characters with the doc-6 illustration tokens - shared --pen line work, character fills, themed --wash scene backgrounds - and TASK-16 criterion 2 forces every user-visible label into messages/*.json. The Definition of Done admits no unjustified dependency.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
The artwork is an asset layer of per-character React components in one central folder, rendered inline.

- Each of the twenty-four accepted characters is one .tsx file in src/illustrations/ exporting one typed React SVG component and nothing else: presentational props only (size and scene wash are assigned by the consuming component - the accepted design ties washes to position, not the character), a stable 160x100 viewBox, aria-hidden, self-contained paths with no element ids and no shared-defs sprite, so one character can render many times per page.
- One roster module is the single source of ids: a typed id list importing no artwork, so the server-side write validation and the Auto pick (DRAFT-9 criteria 2 and 10) pull no components, plus a registry mapping ids to components for consumers. Names never live in the artwork; they are option labels keyed by roster id in messages/*.json.
- Consumers import and render inline, so the artwork is part of the server-rendered page HTML, not an <img> asset, and the doc-6 tokens reach it in both themes.
- Ids are permanent: exchanging a character means new artwork under the same id, and no id is ever removed.
- All twenty-four ship together, about 20 KB of SVG source beside the React runtime; no lazy-loading machinery.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The folder carries twenty-four small files plus the roster module and registry; one id list means the write validation, the Auto pick, the chooser options and the stories cannot drift.
- Stored challenges render their id for as long as links live, so an id is never removed while one is stored; retiring a character would be a separate decision requiring a fallback for stored ids first.
- The whole roster lands in the create screen client chunk, about 20 KB of source and a few KB gzipped; the recipient view is server-rendered with at most ten characters inline. Accepted, with no code-splitting follow-up.
- TASK-16 proves the pattern at component level; the route-level assertion that the artwork appears in the server-rendered HTML belongs to the DRAFT-10 recipient view alone (criterion 7). The create screen needs no such assertion: its artwork enters the DOM client-side through the same central components once the disclosure opens, so the TASK-16 component-level markup test already proves the pattern there.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. .svg files loaded as <img> assets. An <img> SVG is an isolated document: page CSS custom properties cannot reach it, so the shared pen, the character fills and the themed washes would be hardcoded per file, and each character adds a request. Loses the doc-6 token system.
2. A string export rendered via dangerouslySetInnerHTML. XSS-safe with static content, but an avoidable raw-HTML injection surface in files whose point is to be exchanged, and lint-sensitive; a component export is type-checked for free.
3. An svgr-style loader turning .svg imports into components. A new dependency against the Definition of Done rule, configured in both build systems (Next 16 and the Storybook Vite build) for artwork that is authored as code anyway.
4. The artwork inlined directly inside the chooser component. Breaks the central-exchange instruction and duplicates the set across the chooser, the course card and the recipient rendering.
<!-- SECTION:ALTERNATIVES:END -->

