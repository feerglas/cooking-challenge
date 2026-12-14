---
id: DRAFT-17
title: Seed the ingredient catalogue
status: Draft
assignee: []
created_date: '2026-12-13T10:04:23Z'
updated_date: '2026-12-13T10:25:52Z'
labels:
  - database
dependencies:
  - DRAFT-7
  - DRAFT-18
documentation:
  - doc-3
  - decision-1
type: feature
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
- [ ] #1 npm run db:seed loads data/ingredients.json, grouping ingredients by their category slug and upserting both categories and ingredients by slug
- [ ] #2 Every catalogue ingredient and every category has a name in en, de, fr and it; the seed fails and names the slug and the missing locale when one is absent instead of falling back
- [ ] #3 A catalogue ingredient is told apart from one a creator added by having a slug, so a creator's ingredient whose text matches a catalogue slug is never overwritten by a reseed
- [ ] #4 A reseed preserves an ingredient a creator added and never deletes one in use
- [ ] #5 A test proves a second run neither duplicates nor deletes a catalogue ingredient
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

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
<!-- COMMENTS:END -->
