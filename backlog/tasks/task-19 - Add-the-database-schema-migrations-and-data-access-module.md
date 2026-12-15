---
id: TASK-19
title: Add the database schema, migrations and data-access module
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T07:06:46Z'
labels:
  - database
dependencies: []
documentation:
  - doc-3
  - decision-1
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The brief's rules have to live where the application cannot silently break them: 1 to 10 courses, 1 to 5 ingredients per course, the same ingredient allowed in several courses, and a challenge that never changes once sent. The share token and the rate-limit table also belong here, so no later ticket invents schema.

A course also stores its illustration: one character id from the roster the application ships, resolved to a concrete value by the creation write when the creator leaves the course on Auto, so the stored challenge never changes its characters and nothing re-picks later. The roster is application artwork, not database content: no table holds it, and the write validates the id against the shipped list.

This ticket is the schema, its migrations and the single data-access module. Drizzle owns the schema; `npm run db:migrate` applies it against `DIRECT_URL`, and the app connects through the pooled URL with `prepare` disabled. decision-1 makes migrations a deliberate pre-release step: `preview` first, then `main`, never during a Vercel build. The catalogue content is the seed ticket that follows; this ticket only creates the tables it fills.

Out of scope: the seed and the catalogue content, the pages that write these rows, and the messages those pages show.

Order: after the database ticket, before the seed and the creator flow.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Committed migrations create challenges with a unique share token of at least 26 base32 characters, courses, categories and catalogue ingredients each carrying a name in en, de, fr and it, per-course ingredients that reference a catalogue row or carry their own name, and a rate-limit table keyed by salted IP hash with a window start
- [ ] #2 npm run db:migrate applies them to an empty database, and a second run makes no changes
- [ ] #3 Database constraints reject more than 10 courses per challenge and more than 5 ingredients per course; the messages shown to a creator are tested in the creator-flow ticket
- [ ] #4 The same ingredient can be linked to two courses in one challenge, and a test proves it
- [ ] #5 Every table is reached through one data-access module that connects with the pooled URL and prepare disabled, and no query exists outside it
- [ ] #6 npm run db:migrate is documented as a pre-release step against Neon's preview branch first and main second, never during a Vercel build
- [ ] #7 Committed migrations give each course an illustration column storing one shipped character id, written once by the creation write and never updated after the challenge commits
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add drizzle-orm, drizzle-kit (dev) and postgres per decision-1, installed in the dev container under the settle window.
2. src/db/schema.ts: challenges (unique share token, CHECK >=26 base32 chars), courses (position 1-10, illustration_id NOT NULL), categories and catalogue_ingredients (slug keys, four locale names), course_ingredients (catalogue_slug or own name, CHECK exactly one), rate_limit_windows (ip_hash + window_start PK); drizzle-kit generates the migration, and its SQL gains the triggers that reject an 11th course and a 6th ingredient.
3. src/db/index.ts: the one data-access module — postgres-js on DATABASE_URL with prepare disabled, exported functions only (per-table inserts, getChallengeByShareToken, recordRateLimitHit upsert, migrateDatabase), the course write validating illustration_id against CHARACTER_IDS; ESLint forbids drizzle/postgres imports outside src/db.
4. Route npm run db:migrate (and db:generate) through scripts/dev-tasks.sh like npm test; the dev Compose service passes .env.local through env_file so containerized runs see DATABASE_URL/DIRECT_URL; extend the script and toolchain tests.
5. src/db/db.test.ts applies the committed migrations and proves AC #3-#4 plus the token, roster, one-source and rate-limit constraints; AC #2 shown on an empty database with db:migrate run twice.
6. Document db:migrate in README and docs/setup.md as the deliberate pre-release step (Neon preview first, then main, never in a Vercel build); full checks in the dev container; reviewer and security reviews; one branch, one PR.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:58Z

---

Verdict: pass

1. [suggestion] The draft is blocked on data/ingredients.json from the Product Owner, which doc-1 item 6 treats as blocking promotion. Splitting the schema and migrations from the seed would let the first part be promoted while the catalogue is written.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: the seed is split out into DRAFT-17, so this ticket's schema and migrations are no longer blocked on data/ingredients.json. The seed criteria moved there. The Neon migration order is now AC #6.

---

author: @developer
created: 2026-12-13T10:14:23Z

---

Changed after a cross-draft finding from this round, for the record: the title no longer says "and ingredient seed" because the seed moved to DRAFT-17, and AC #1 now names the four-language catalogue names and the catalogue-versus-created distinction that DRAFT-17 depends on.

---
<!-- COMMENTS:END -->
