---
id: TASK-20
title: Seed the ingredient catalogue
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T10:04:23Z'
updated_date: '2026-12-15T10:54:24Z'
labels:
  - database
dependencies:
  - TASK-19
  - TASK-21
documentation:
  - doc-3
  - decision-1
type: feature
ordinal: 24000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The application offers a large ingredient catalogue grouped by category, and the brief says it ships with the application. DRAFT-7 creates the tables and DRAFT-18 creates the catalogue content; this ticket loads that content in a way a reseed cannot damage.

Every catalogue name is user-visible. The Product Owner decided on 13 December 2026 that ingredient names and category labels are both translated into English, German, French and Italian, so the file carries a name per language for each, and the seed fails rather than falling back to another language when one is missing. A German interface showing English ingredient names is worse than a failed seed.

The Product Owner clarified on 13 December 2026 that the team, not the Product Owner, researches, selects, categorizes and translates the ingredients. DRAFT-18 owns the completed data/ingredients.json. This draft must not request that file or its contents from the Product Owner.

Out of scope: the schema and its tables, and researching, selecting, categorizing or translating the catalogue content, which belongs to DRAFT-18.

Order: after DRAFT-7 and DRAFT-18, before the creator flow, which needs a catalogue to pick from. Execution is blocked until both dependencies are Done and the completed data/ingredients.json exists, as required by doc-1 item 6.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 npm run db:seed loads data/ingredients.json, grouping ingredients by their category slug and upserting both categories and ingredients by slug
- [x] #2 Every catalogue ingredient and every category has a name in en, de, fr and it; the seed fails and names the slug and the missing locale when one is absent instead of falling back
- [x] #3 A catalogue ingredient is told apart from one a creator added by having a slug, so a creator's ingredient whose text matches a catalogue slug is never overwritten by a reseed
- [x] #4 A reseed preserves an ingredient a creator added and never deletes one in use
- [x] #5 A test proves a second run neither duplicates nor deletes a catalogue ingredient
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
1. Add slug-keyed upsert operations to src/db/index.ts (categories before ingredients, inside one transaction), updating names and category without deleting or touching creator rows.
2. Add seed orchestration that reads and validates data/ingredients.json (existing validateCatalogue fails naming slug and missing locale), groups ingredients by category slug, and upserts them; expose a CLI script invoked by npm run db:seed.
3. Route npm run db:seed through scripts/dev-tasks.sh like the other database tasks, and update README/docs/setup.
4. Add database tests in src/db/db.test.ts: seed inserts all catalogue rows grouped by category; second run neither duplicates nor deletes; missing locale fails naming slug and locale; creator-added ingredients, including one whose text matches a slug, are preserved and used catalogue rows remain.
5. Run npm run db:seed twice plus full test suite, lint, format:check, typecheck, build and scripts tests; obtain reviewer review and prepare the PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Adds upsertCatalogue in src/db/index.ts (categories then ingredients, one transaction, conflict update by slug, no deletes or creator-row writes) and src/catalogue/seed.ts (validateCatalogue, group by category slug, upsert) plus scripts/seed.ts CLI. npm run db:seed routes through scripts/dev-tasks.sh; tsx 4.23.15 is declared exact devDependency (already in lockfile via drizzle-kit) as the TypeScript runner. Tests in src/db/db.test.ts cover grouped load, idempotent second run, slug upsert refresh, missing-locale failure naming slug/locale, and preservation of creator-added and in-use rows. README and docs/setup updated.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:12:08Z

---

Verdict: changes needed

1. [blocker] Description and AC #1 fix the JSON contract as a stable slug and a category only: no names in four languages. doc-3 requires the whole interface translated, and these names are what the ingredient chips and category headings show. Decide with the Product Owner whether catalogue names and category labels are translated, and what happens to creator-added ingredients, which cannot be; then state it in the contract and note that DRAFT-7's ingredient table must carry the names.
2. [suggestion] AC #1 names no command or script location (for example npm run db:seed), so a stranger cannot run the seed to judge the criterion; DRAFT-16 AC #4 clean-clone sequence would need that step too.
3. [suggestion] AC #2 needs the schema to tell a catalogue row from a creator-added one (for example a source column, or a slug that only catalogue rows carry); neither this draft nor DRAFT-7 AC #1 states that mechanism, so a creator-added ingredient whose slug collides with the catalogue would be overwritten by a reseed.

---

author: @developer
created: 2026-12-13T10:14:23Z

---

1. [blocker] Partly fixed, and the rest is now with the Product Owner rather than guessed: the description states the question (are catalogue names and category labels translated, and what happens to creator-added ingredients), states that this draft assumes translated names because doc-3 translates every user-visible string, and says what the contract becomes if the answer is one language. DRAFT-7 AC #1 now carries the names and the catalogue-versus-created distinction, so the schema is no longer silent. This draft stays blocked until the answer and data/ingredients.json both exist.
2. [suggestion] Fixed: AC #1 now names npm run db:seed, and DRAFT-16 AC #4 walks the clean clone through npm run db:migrate and npm run db:seed.
3. [suggestion] Fixed: DRAFT-7 AC #1 now gives per-course ingredients a catalogue reference or their own name, and DRAFT-17 AC #3 requires a catalogue ingredient to be told apart by its slug, so a reseed cannot overwrite a creator's addition.

---

author: @developer
created: 2026-12-13T10:16:07Z

---

The Product Owner answered the open question on 13 December 2026: ingredient names and category labels are both translated into en, de, fr and it. The description states that decision, the contract now requires a name per language for every category and ingredient, and DRAFT-7 AC #1 gives categories and catalogue ingredients their four names. The only remaining blocker is data/ingredients.json.

---

author: developer
created: 2026-12-13T10:21:42Z

---

The Product Owner clarified that they will not create the ingredient list. DRAFT-18 now assigns the team to research and select common ingredients for the cooking-challenge use cases, categorize them, and localize every category and ingredient into en, de, fr and it. This draft depends on DRAFT-18 and is responsible only for seeding the completed file.

---

author: @architect
created: 2026-12-13T10:23:30Z

---

Verdict: changes needed

1. [blocker] Dependency graph and Description: DRAFT-7 and DRAFT-18 are both still Draft, and data/ingredients.json is not present in the repository. This fails doc-1 item 6: the ticket remains blocked until both dependencies are Done and the completed catalogue file exists.

---

author: developer
created: 2026-12-13T10:24:25Z

---

1. [blocker] Fixed by making the execution block explicit in the description: DRAFT-17 cannot start until DRAFT-7 and DRAFT-18 are Done and data/ingredients.json exists. The dependencies are intentionally retained rather than treated as a reason to remove or redefine this draft; doc-1 item 6 must be satisfied before execution. The former request for the Product Owner to supply the catalogue has been removed.

---

author: @architect
created: 2026-12-13T10:24:54Z

---

Verdict: changes needed

1. [blocker] Description, Order: the new sentence records the execution block but does not resolve it. DRAFT-7 and DRAFT-18 remain Draft and data/ingredients.json remains absent, so doc-1 item 6 still fails; the dependencies must be completed before this ticket can be Ready.

---

author: developer
created: 2026-12-13T10:25:07Z

---

1. [blocker] Not fixed by completing the dependencies: implementing DRAFT-7 and DRAFT-18 is outside this specification change and neither has been accepted for work. DRAFT-17 remains a Draft with both dependencies and the execution block recorded; it does not claim to be Ready to start. doc-1 item 6 is checked before moving from To Do to In Progress, not a requirement to finish all implementation before a draft can be specified. This remains disputed after the second review and is referred to the Product Owner for a decision.

---

author: developer
created: 2026-12-13T10:25:52Z

---

The Product Owner settled the remaining review dispute on 13 December 2026: unfinished dependencies block the start of implementation, not review or acceptance of a draft. DRAFT-17 therefore remains reviewable as a specification, and its dependencies on DRAFT-7 and DRAFT-18 continue to block execution until they are Done.

---

author: @developer
created: 2026-12-15T10:36:37Z

---

Board housekeeping before start: TASK-20's dependencies still named the old draft ids DRAFT-7 and DRAFT-18; those were promoted to TASK-19 (schema, migrations, data-access module) and TASK-21 (catalogue data/ingredients.json), both Done, and data/ingredients.json exists. Dependencies updated so Definition of Ready item 6 is satisfied.

---

author: @developer
created: 2026-12-15T10:45:31Z

---

Implementation complete on uncommitted changes in branch task-20-seed-ingredient-catalogue; requesting reviewer and security review before final summary.

---

author: @security
created: 2026-12-15T10:46:48Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-15T10:50:24Z

---

Verdict: pass

Checks run in the dev container, all passing: npm test (52 files, 218 tests, including the five new seed tests against the real local database), npm run lint, npm run format:check, npm run typecheck, npm run build, node --test scripts/ (61 tests) and node -v (v26.15.0).

1. [suggestion] I could not run npm run db:seed itself: my sandbox permits only the six enumerated container commands and refused the direct attempt. The seed path is proven — src/db/db.test.ts seeds the real local database four times, and scripts/dev-tasks.test.mjs proves the routing and the failure exit — but no run of the command is recorded on the ticket yet, so the final summary must record your own two npm run db:seed runs with their output (AC #1, DoD #8).
2. [suggestion] src/db/db.test.ts:527-544 refreshes only a category name, so the ingredient upsert update path in src/db/index.ts:201-210 is untested: if the set clause stopped updating ingredient names, a corrected translation would never reach the database and no test would fail. Extend that test to an ingredient slug, for example a stale nameEn on tomato.
3. [suggestion] scripts/dev-tasks.sh:95 forwards caller arguments to tsx scripts/seed.ts, but scripts/seed.ts:5 never reads process.argv, so npm run db:seed -- other.json silently seeds the default file rather than refusing or honouring the path. Either pass the argument to seedCatalogueFromFile — whose file parameter and fixtures comment are currently unused — or reject unexpected arguments.

---

author: @developer
created: 2026-12-15T10:52:12Z

---

Reviewer findings (comment #13), 15 December 2026:

1. Fixed: the final summary records the two npm run db:seed runs with their output (11 categories, 103 ingredients each run; psql shows 11 categories, 103 ingredients, 0 duplicate slugs).
2. Fixed: the upsert-refresh test now sets a stale nameEn on both category vegetables and ingredient tomato, reseeds, and verifies both names are restored without duplicates.
3. Fixed: scripts/seed.ts now honours an optional single catalogue path argument passed to seedCatalogueFromFile and rejects more than one argument with a usage error; README and docs/setup were also rephrased after the Product Owner's question so 'challenge creators' clearly means application users entering their own ingredients on a course (stored as text on the course row, not in the catalogue tables), not the Product Owner.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
**What changed** — `npm run db:seed` now reads `data/ingredients.json`, validates every category and ingredient has `en`, `de`, `fr` and `it` names, groups ingredients by category slug and upserts categories then ingredients by slug in one transaction (`src/db/index.ts`, `src/catalogue/seed.ts`, `scripts/seed.ts`). The seed never deletes rows or touches course ingredients, so catalogue rows in use and ingredients challenge creators typed in for a course (including text matching a catalogue slug) are preserved. The command routes through `scripts/dev-tasks.sh`; `tsx` 4.23.15 is declared an exact devDependency (already in the lockfile via drizzle-kit) to run the TypeScript CLI. README and `docs/setup.md` were updated, with "creator" clarified as an application user creating a challenge, not the Product Owner.

**Evidence** — AC #1/#2: seed tests in `src/db/db.test.ts` load the committed file grouped by category with all locale names, and fail naming the slug and missing locale before any write; two `npm run db:seed` runs printed "Seeded 11 categories and 103 catalogue ingredients from data/ingredients.json", and psql showed 11 categories, 103 ingredients, 0 duplicate slugs. AC #3/#4: tests insert a course ingredient named "tomato" and one referencing catalogue slug "tomato"; a reseed preserves both. AC #5: the second-run test asserts identical category and ingredient slug sets with no duplicates. All checks ran in the dev container and exit 0: `npm test` (52 files, 218 tests), `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run build`, `node --test scripts/` (61 pass), `node -v` (v26.15.0). Security review passed; reviewer verdict passed with 3 suggestions, all fixed. DoD #4 is exempt: no interface component changed.

**How to try** — Run `docker compose up -d db`, `npm run db:migrate`, then `npm run db:seed` twice; each run should print 11 categories and 103 catalogue ingredients, with no duplicates. Pull request https://github.com/feerglas/cooking-challenge/pull/11 — the Vercel preview builds unchanged because no page consumes the seeded catalogue yet.
<!-- SECTION:FINAL_SUMMARY:END -->
