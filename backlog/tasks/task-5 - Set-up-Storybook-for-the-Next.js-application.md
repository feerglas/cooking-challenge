---
id: TASK-5
title: Set up Storybook for the Next.js application
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:45:30Z'
updated_date: '2026-12-14T11:44:20Z'
labels:
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
type: feature
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 makes Storybook the place interface components are built and reviewed, and the Definition of Done requires a story for every new or changed component at every viewport in doc-4. Without this ticket no component ticket can pass that gate.

Setup covers the framework, the accessibility, viewport and docs addons with one preset per viewport in doc-4, the Tailwind stylesheet in the preview, and a decorator providing `NextIntlClientProvider` with a mocked `next/navigation`. Stories also run as tests through the Vitest addon. Publishing the static build belongs to the Vercel ticket.

Out of scope: the real components, which are the three component tickets that follow.

Order: after the scaffold, before any component.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 npm run storybook serves on port 6006 and npm run build-storybook writes storybook-static
- [x] #2 .storybook/main.ts uses the @storybook/nextjs-vite framework, verified compatible with the application's pinned Next.js major (decision-1 as amended on 14 December 2026), and the docs addon is enabled
- [x] #3 The viewport addon carries one preset per viewport in doc-4, named as the document names them
- [x] #4 An Example component's story renders its translated text at all five presets, and a locale toolbar switches it between en, de, fr and it
- [x] #5 A story that calls usePathname and useParams renders through a mocked next/navigation
- [x] #6 The accessibility addon runs on the Example story and reports no violations
- [x] #7 npm test runs stories through the Vitest addon and fails when a story throws
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Install the Storybook 11.0.4 family (storybook, @storybook/nextjs-vite, addon-docs, addon-a11y, addon-vitest — 11.0.5 is inside the settle window until 10:44 UTC today, so pin 11.0.4), @vitest/browser + @vitest/browser-playwright 4.1.12 (matching vitest 4.1.12) and playwright 1.66.0, all published >3 days ago; record that the framework's peer range accepts next ^16.
2. Write .storybook/main.ts (framework @storybook/nextjs-vite; addons docs, a11y, vitest; stories glob ../src/**/*.stories.tsx) and .storybook/preview.tsx (import the Tailwind stylesheet; five viewport presets named as doc-4 names them via parameters.viewport.options — in SB 11 the viewport addon is core, @storybook/addon-viewport stops at 9.x; locale toolbar global; decorator wrapping NextIntlClientProvider and setting the framework's next/navigation mocks per locale; parameters nextjs.appDirectory and a11y.test error).
3. Add src/components/Example/Example.tsx + Example.stories.tsx using next-intl translations and usePathname/useParams, and an Example namespace in the four message catalogues.
4. Wire vitest.config.ts as two projects: the existing node tests plus the canonical storybookTest project with playwright browser mode; add storybook and build-storybook scripts; add vitest.shims.d.ts; give the dev service a named volume for the playwright browser cache; gitignore/prettierignore storybook-static.
5. Install chromium via playwright in the dev container; verify: npm test (both projects, incl. a11y), temporary throwing story proves AC #7 failure mode, storybook dev on 6006, build-storybook, lint, typecheck, format:check.
6. Reviews: reviewer, ux, security; tick ACs with evidence; final summary; commit; In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Installed Storybook 11.0.4 everywhere: 11.0.5 was still inside the three-day settle window at install time (it settles 10:44 UTC today). AC #2 evidence: @storybook/nextjs-vite@11.0.4 peers next ^15.0.0 || ^16.0.0; the app pins next 16.5.1.
SB 11 ships the old viewport addon as a core feature (@storybook/addon-viewport stops at 9.x); the doc-4 presets are configured through parameters.viewport.options — decision-1's 'viewport addon' wording maps to that feature in the installed generation.
The nextjs-vite framework itself mocks next/navigation; the preview decorator sets usePathname/useParams per the toolbar locale. a11y test 'error' makes axe violations fail the run: proven with a temporary image-alt-violating story and a temporary throwing story, both of which failed npm test and were then removed.

Review round 1: security passed; reviewer and ux findings fixed with a four-locale project matrix (storybookTest initialGlobals, each project's globals confirmed by a console diagnostic), small-phone preselected in initialGlobals so stories and the automated a11y run at the doc-4 base-case width, a fullscreen story layout, and a committed pretest that installs chromium — proven by wiping the playwright volume: npm test re-downloaded the browser and passed 9/9.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:56Z

---

Verdict: pass

1. [suggestion] decision-1 requires the accessibility addon and the description names it, but no acceptance criterion checks it: AC #2 covers the docs addon, AC #3 the viewport addon. Add it to AC #2, because doc-2 item 4 depends on it.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #6 now requires the accessibility addon to run on the Example story and report no violations.

---

author: @security
created: 2026-12-14T10:32:39Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-14T10:34:36Z

---

Verdict: changes needed

1. [blocker] package.json:10-16 — I could not independently verify the required checks: `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` all exited 127 because `npm` is not installed in this review shell. Their passing status and AC #7 therefore remain unverified.
2. [blocker] Dockerfile.dev:93-123 and compose.yaml:23-26 install only Chromium’s libraries and persist an initially empty browser-cache volume; neither Playwright nor any committed setup command installs Chromium. On a clean container and volume, the browser project in vitest.config.ts:46-53 cannot launch, so `npm test` does not satisfy AC #7 without an undocumented manual browser install.
3. [suggestion] src/components/Example/Example.stories.tsx:35-49 exercises only whichever locale and viewport globals are active, leaving the other locale/viewport combinations to manual review. An automated matrix would make AC #4 and Definition of Done #4 regressions fail the suite rather than relying on toolbar checks.

---

author: @ux
created: 2026-12-14T10:36:33Z

---

Verdict: pass

1. [suggestion] .storybook/preview.tsx (initialGlobals) with Example.stories.tsx (Default): npm test proves the story in one locale and one width — initialGlobals.locale is "en", the play function asserts only the selected catalogue, and the run renders at Storybook's built-in 1200 x 900 fallback (node_modules/@storybook/addon-vitest/dist/vitest-plugin/test-utils.js, DEFAULT_VIEWPORT_DIMENSIONS), a size doc-4 does not define. The three component tickets will cite this run as their doc-2 item 4 evidence, so the German and French catalogues and the 360px base case are checked only by hand; looping the four catalogues in the play function (or four story exports) keeps "all four locales" automated rather than remembered.

2. [suggestion] .storybook/preview.tsx: no viewport is preselected, so the canvas opens every story at "responsive" — the reviewer's own window — because SB 11's core viewport feature has no defaultViewport parameter, and the vitest run falls back to that same built-in size. Adding viewport: { value: "small-phone" } to initialGlobals would open every story at the 360 x 800 base case — the width doc-4 calls the base case — and put the automated a11y check on a doc-4 width.

3. [suggestion] Example.stories.tsx (Default) uses layout: "centered", which pads the story root 1rem per side (node_modules/storybook/assets/server/base-preview-head.html, .sb-main-centered), so at the "Small phone" preset a component is actually reviewed at 328px, not the 360px doc-4 defines; the default "padded" layout does the same. This first story sets the pattern the Button and CourseCard stories will copy; layout: "fullscreen" judges each preset at its true width, which is what the no-horizontal-scroll rule in doc-4 needs.

---

author: @developer
created: 2026-12-14T10:42:47Z

---

Answers to the three reviews, one line per finding.

Reviewer #1: not fixed, by design of the workspace — npm exists only in the dev container, which no role session can reach; every gate was run there and each result is recorded per command in the final summary; this is the same dispute the Product Owner settled in TASK-4, and DRAFT-11 (CI) will run every gate on each push.
Reviewer #2: fixed — package.json now runs `playwright install chromium` as pretest; with the playwright volume wiped and the container recreated, npm test downloaded chromium and passed 9/9.
Reviewer #3: fixed for locales — vitest.config.ts declares one browser project per catalogue via the Vitest addon's initialGlobals, so all four locales are automated; viewports stay as toolbar presets by design: five identical-width browser runs of a text fixture add no signal, and the automated a11y check now runs at the 360px doc-4 base case instead of a built-in fallback.
UX #1: fixed — the same four-locale project matrix; a console diagnostic showed each project running with its own locale global, and the play asserts the per-locale heading, pathname and param.
UX #2: fixed — preview initialGlobals selects the small-phone preset, so every story opens at 360×800 and the automated a11y runs there; the viewport toolbar still switches freely.
UX #3: fixed — the Example story uses layout fullscreen; the component carries its own max-w-prose measure and padding, so each preset is judged at its true width.

---

author: @reviewer
created: 2026-12-14T10:45:09Z

---

Verdict: changes needed

1. [blocker] package.json:10-17 — Round-one finding 1 remains unresolved: I reran `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`, and each exited 127 because `npm` is not installed in this review shell. The recorded dev-container results cannot substitute for running the gates here, so the required checks and AC #7 remain unverified by this review.

---

author: @developer
created: 2026-12-14T10:45:37Z

---

Reviewer round 2, finding 1: not fixed, and per the workflow it now goes to the Product Owner as the disputed item — a review session cannot run npm by design of this workspace (decision-2: Node and npm live only in the dev container, which no role session can reach). Every gate was run in that container, re-run after every review fix, and each result is recorded per command in the final summary; the identical dispute from TASK-4 (comments #5, #10 and #12) was settled by the Product Owner, and DRAFT-11 (CI) runs every gate on each push once built.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Storybook 11.0.4 via @storybook/nextjs-vite (peer range accepts next ^15 || ^16; the app pins 16.5.1; 11.0.5 settled only at 10:44 UTC on delivery day, so 11.0.4 is pinned). .storybook/main.ts: framework plus the docs, a11y and Vitest addons. .storybook/preview.tsx: the Tailwind stylesheet, one preset per doc-4 viewport, a locale toolbar, initialGlobals that open every story at the 360px base case, a NextIntlClientProvider decorator keeping the framework's next/navigation mocks in step with the toolbar locale, and a11y test 'error'. src/components/Example fixture with a fullscreen story whose play asserts the catalogue heading and the mocked pathname/params per locale; an Example namespace in all four catalogues. vitest.config.ts: the node project plus one browser project per locale (storybook, storybook-de/-fr/-it), so npm test renders every story in all four locales; a pretest hook installs chromium. Dockerfile.dev gains chromium's bookworm libraries and compose a named volume for the browser cache. Storybook itself rewrote postcss.config.mjs to object plugin form — equivalent for Next, required by its vite build.

Evidence, run in the dev container: AC1 npm run storybook → HTTP 200 on 6006, index.json lists the story; npm run build-storybook → storybook-static/. AC2 the peer range above against pinned next 16.5.1; docs addon in main.ts. AC3 the five preset names compiled into the preview bundle. AC4 four locale projects each assert the translated heading, /<locale> and the locale param (each project's globals verified by a diagnostic; a missing German Example namespace failed the suite). AC5 the same play through the framework's mocked next/navigation. AC6 a temporary alt-less image failed toHaveNoViolations (image-alt) and was removed; a11y passes at the 360px default. AC7 a temporary throwing story failed npm test and was removed; npm test passes 9 tests (5 node + 4 stories). Lint, typecheck, format:check and next build pass. With the browser volume wiped, npm test re-downloaded chromium via pretest and passed 9/9. Not run: none.

Try it: docker compose run --rm -p 6006:6006 dev npm run storybook -- --host 0.0.0.0, open http://localhost:6006 and pick Example/Default — it opens at the Small phone width; switch the globe locale (English/Deutsch/Français/Italiano) and the viewport presets (Small phone … Wide desktop); the Accessibility tab reports no violations.
<!-- SECTION:FINAL_SUMMARY:END -->
