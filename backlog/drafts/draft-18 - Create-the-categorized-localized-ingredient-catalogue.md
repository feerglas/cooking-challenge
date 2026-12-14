---
id: DRAFT-18
title: Create the categorized, localized ingredient catalogue
status: Draft
assignee: []
created_date: '2026-12-13T10:21:26Z'
updated_date: '2026-12-13T10:25:52Z'
labels:
  - content
  - localization
dependencies:
  - DRAFT-5
documentation:
  - doc-3
  - decision-1
type: feature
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
- [ ] #1 data/ingredients.json contains 80 to 120 common, unbranded ingredients grouped into 8 to 12 categories, including vegetables and fruits, with at least 5 ingredients in every category
- [ ] #2 Every category and ingredient has a stable unique slug, and every ingredient references an existing category by its slug
- [ ] #3 Every category label and ingredient name has an idiomatic, commonly used translation in en, de, fr and it, with no missing or fallback-language values
- [ ] #4 Implementation notes record one concrete aperitif challenge, one concrete main-dish challenge and one concrete dessert challenge, each listing 1 to 5 catalogue ingredients commonly used together for that course and requiring no custom ingredient
- [ ] #5 Automated content-validation tests run without the database or DRAFT-17's seed code and reject malformed entries, duplicate slugs, unknown category references, missing locale names, and violations of the catalogue and category size limits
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
<!-- COMMENTS:END -->
