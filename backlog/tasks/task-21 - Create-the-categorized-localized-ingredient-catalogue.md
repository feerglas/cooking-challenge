---
id: TASK-21
title: Create the categorized, localized ingredient catalogue
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T10:21:26Z'
updated_date: '2026-12-15T10:31:16Z'
labels:
  - content
  - localization
dependencies:
  - TASK-4
documentation:
  - doc-3
  - decision-1
modified_files:
  - data/ingredients.json
  - src/catalogue/ingredients.ts
  - src/catalogue/ingredients.test.ts
  - docs/setup.md
type: feature
ordinal: 23000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The application ships with a fixed ingredient catalogue so creators can set cooking challenges without having to enter every ingredient themselves. The Product Owner will not supply this list: the team owns researching and selecting the most common unbranded ingredients for the brief’s cooking-challenge use cases, including aperitifs, main dishes and desserts, grouping them into useful categories, and translating both category labels and ingredient names into English, German, French and Italian.

This ticket creates the committed data/ingredients.json content and its standalone content-validation tests. Those tests need neither a database nor DRAFT-17’s seed code. DRAFT-17 owns database seeding and seed-time failure behaviour, not choosing or validating the catalogue content, so the two tickets do not depend on each other in both directions.

Out of scope: the database schema and migrations, the seed mechanism, the ingredient-picker interface, and creator-added ingredients.

Order: after DRAFT-5 provides the test and project-check tooling, and before DRAFT-17.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 data/ingredients.json contains 80 to 120 common, unbranded ingredients grouped into 8 to 12 categories, including vegetables and fruits, with at least 5 ingredients in every category
- [x] #2 Every category and ingredient has a stable unique slug, and every ingredient references an existing category by its slug
- [x] #3 Every category label and ingredient name has an idiomatic, commonly used translation in en, de, fr and it, with no missing or fallback-language values
- [x] #4 Implementation notes record one concrete aperitif challenge, one concrete main-dish challenge and one concrete dessert challenge, each listing 1 to 5 catalogue ingredients commonly used together for that course and requiring no custom ingredient
- [x] #5 Automated content-validation tests run without the database or DRAFT-17's seed code and reject malformed entries, duplicate slugs, unknown category references, missing locale names, and violations of the catalogue and category size limits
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
1. Replace the stale DRAFT-5 dependency with TASK-4 (Done), which created Vitest and the project scripts, so Definition of Ready item 6 holds.
2. Define the data/ingredients.json contract (categories and ingredients keyed by stable slug, each with names in en, de, fr, it) and a standalone pure validator in src/catalogue/ingredients.ts.
3. Write data/ingredients.json: 80-120 common unbranded ingredients in 8-12 categories including vegetables and fruits, at least 5 per category, all four locales present and idiomatic.
4. Add standalone Vitest content-validation tests in src/catalogue/ingredients.test.ts, needing neither the database nor seed code, covering the committed file plus malformed entries, duplicate slugs, unknown category references, missing locale names and size limits.
5. Record three concrete example challenges (aperitif, main dish, dessert) in the implementation notes.
6. Update docs/setup.md for the catalogue, run format:check, lint, typecheck, the test suite and build, then obtain reviewer review and prepare the PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Catalogue contract: data/ingredients.json holds categories[] {slug, names{en,de,fr,it}} and ingredients[] {slug, categorySlug, names{en,de,fr,it}}; 11 categories, 103 ingredients, validated by the standalone module src/catalogue/ingredients.ts and its tests.
AC #4 example challenges: Aperitif — Tomato bruschetta: tomato, bread, garlic, basil, olive oil. Main dish — Lemon salmon with rice and spinach: salmon, lemon, rice, spinach, olive oil. Dessert — Baked apples with honey and walnuts: apple, butter, honey, cinnamon, walnut.
Every example ingredient is a catalogue slug; each challenge uses 5 ingredients and requires no custom ingredient.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:23:22Z

---

Verdict: changes needed

1. [blocker] AC #1 uses unmeasurable terms such as broad, common and meaningful, while AC #4 refers to example courses in doc-3 that do not exist; doc-3 names course types but supplies no example ingredient sets. Define bounded, measurable catalogue coverage and concrete example challenges so a stranger can judge pass or fail and can assess whether the work fits one session.
2. [blocker] The description assigns validation of the completed file to DRAFT-17, but AC #5 also makes automated validation an outcome of this ticket. DRAFT-17 already depends on DRAFT-18, so requiring its validator here would make the order circular; assign each validation requirement to one ticket and make the description, criteria and dependency order agree.
3. [blocker] AC #5 and Definition of Done #2 and #3 require automated tests and project lint, format, type and build checks, but the draft has no dependency on DRAFT-5, which creates Vitest and those project scripts. Name DRAFT-5 as a dependency for any version of this ticket that retains those requirements.
4. [blocker] Documentation links only doc-3, although the committed data/ingredients.json catalogue and stable-slug contract come from accepted decision-1. Link decision-1 so the decision this ticket implements is traceable and Definition of Ready #5 is met.

---

author: developer
created: 2026-12-13T10:24:15Z

---

1. [blocker] Fixed: AC #1 now bounds the catalogue at 80–120 ingredients in 8–12 categories with at least 5 ingredients per category. AC #4 requires three concrete one-to-five-ingredient challenges in the implementation notes rather than referring to ingredient examples that doc-3 does not contain.
2. [blocker] Fixed: DRAFT-18 owns standalone content validation that runs without the database or seed code; DRAFT-17 owns only database seeding and seed-time failure behaviour. The description and AC #5 now state that boundary, and the dependency runs only from DRAFT-17 to DRAFT-18.
3. [blocker] Fixed: DRAFT-5 is now a dependency because it supplies Vitest and the project checks.
4. [blocker] Fixed: decision-1 is linked alongside doc-3, making the JSON and stable-slug contract traceable.

---

author: @architect
created: 2026-12-13T10:25:08Z

---

Verdict: changes needed

1. [blocker] Dependency graph: DRAFT-5 is still Draft and is explicitly blocked until proposed decision-2 is accepted, so the required test and project-check tooling is not yet available. This fails doc-1 item 6; execution remains blocked until decision-2 is accepted and DRAFT-5 is Done.

---

author: developer
created: 2026-12-13T10:25:23Z

---

1. [blocker] Not fixed by accepting decision-2 or completing DRAFT-5 as part of this specification change: those are separate Product Owner decisions and implementation tickets. DRAFT-18 remains a Draft and records DRAFT-5 as an explicit dependency, so execution cannot begin until decision-2 is accepted and DRAFT-5 is Done. doc-1 item 6 applies before moving from To Do to In Progress; unfinished dependencies do not prevent the team from specifying this future work. This remains disputed after the second review and is referred to the Product Owner for a decision.

---

author: developer
created: 2026-12-13T10:25:52Z

---

The Product Owner settled the remaining review dispute on 13 December 2026: unfinished dependencies block the start of implementation, not review or acceptance of a draft. DRAFT-18 therefore remains reviewable as a specification, and its dependency on DRAFT-5 continues to block execution until DRAFT-5 is Done.

---

author: @developer
created: 2026-12-15T10:14:14Z

---

Board housekeeping before start: TASK-21's dependency still named the old DRAFT-5 id; DRAFT-5 is TASK-4 (Scaffold the Next.js application, Done), which created Vitest and the lint/format/typecheck scripts. Dependency updated to TASK-4 so Definition of Ready item 6 is satisfied.

---

author: @reviewer
created: 2026-12-15T10:25:11Z

---

Verdict: pass

Checks run in the dev container, all exit 0: npm test (213 tests, including src/catalogue/ingredients.test.ts 7/7), npm run lint, npm run format:check, npm run typecheck, npm run build, node --test scripts/ (57 pass), node -v (v26.15.0, the pin). Criteria verified: #1 data/ingredients.json holds 103 ingredients across 11 categories including vegetables and fruits, smallest category 8, against the 80-120 / 8-12 / at-least-5 limits enforced by src/catalogue/ingredients.ts; #2 slugs are pattern-checked and unique and every categorySlug resolves; #3 all 114 entries carry non-blank en/de/fr/it names, read in full here — the identical cross-locale forms (Mozzarella, Penne, Fusilli, Couscous) and the Italian noodles borrowings are standard usage in those languages, not fallbacks; #4 the three challenges in the implementation notes list 15 slugs that all exist in the file; #5 the tests import no database or seed module and cover every rejection class the criterion names.

1. [suggestion] The ticket has no final summary yet and every AC and DoD box is unticked. Before moving to In Review, write the three-part final summary — what changed; the test or check proving each criterion with each check result as run; how the Product Owner tries it (reading data/ingredients.json and running npm test, since seeding and picker wiring belong to TASK-20) — then tick only the DoD items that are then true (doc-2 items 1-3 and 8).
2. [suggestion] data/ingredients.json:441 and :391 — the only two of the 456 localized values a native speaker might question: shrimp maps to it Gamberetto (the usual grocery and menu term is gamberi, singular gambero) and bacon to it Pancetta (unsmoked; smoked bacon is bacon or pancetta affumicata in Italy). Both are defensible equivalents, but the catalogue is the shipped localization content, so have a native speaker confirm or adjust.
3. [suggestion] src/catalogue/ingredients.test.ts:96-97, 117-121 and 186-187 pin catalogue order and exact indices (categories[0] vegetables, ingredients[0] tomato, category at index 11, pantry-condiments), so a legitimate future edit within the AC limits — reordering entries or adding a twelfth category — will fail those regexes and need a matching test update. Not wrong today; harden by locating entries by slug when the catalogue next changes.

---

author: @developer
created: 2026-12-15T10:26:58Z

---

Reviewer findings answered (comment #7), 15 December 2026:

1. Fixed: the final summary is written and the outcome criteria and applicable Definition of Done items are ticked, with every check result recorded.
2. Fixed: data/ingredients.json now uses "Gamberi" for shrimp (it) and "Pancetta affumicata" for bacon (it), the terms the review identified.
3. Fixed: src/catalogue/ingredients.test.ts now locates categories and ingredients by slug and uses dynamic indices and a dynamically chosen category for the size checks, so reordering entries or adding a twelfth category no longer breaks assertions.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
**What changed** — `data/ingredients.json` now ships 103 common, unbranded ingredients in 11 categories from vegetables and fruits through pantry and condiments, each with stable unique slugs, a category reference and names in en, de, fr and it. `src/catalogue/ingredients.ts` is the standalone validator and `src/catalogue/ingredients.test.ts` holds 7 content-validation tests needing no database or seed code. `docs/setup.md` records the catalogue and that TASK-20 adds seeding. Implementation notes record the three example challenges; the stale DRAFT-5 dependency was corrected to done TASK-4.

**Evidence** — AC #1–#3: validator test passes over the committed file (11 categories including vegetables and fruits, smallest category 8 ingredients, 103 total, unique slugs, all 114 entries named in four locales); reviewer read every translation. AC #4: implementation notes list 15 existing catalogue slugs across aperitif, main dish and dessert. AC #5: tests reject malformed entries, duplicate slugs, unknown categories, missing or blank locale names and catalogue/category size limits. Checks in the dev container, all exit 0: `npm test` (52 files, 213 tests), `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`, `node --test scripts/` (57 pass); the catalogue test also passed 7/7 with the database stopped. Reviewer verdict pass after answers to 3 suggestions. DoD #4 is exempt: no interface component changed.

**How to try** — open `data/ingredients.json`, then run `docker compose up -d db` and `npm test` (or `docker compose run --rm dev npx vitest run src/catalogue/ingredients.test.ts --project node` with the database stopped). Pull request https://github.com/feerglas/cooking-challenge/pull/10 — the Vercel preview builds unchanged because no page consumes the catalogue yet; TASK-20 adds `npm run db:seed`.
<!-- SECTION:FINAL_SUMMARY:END -->
