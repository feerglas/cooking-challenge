---
id: TASK-19
title: Add the database schema, migrations and data-access module
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T07:30:13Z'
labels:
  - database
dependencies: []
documentation:
  - doc-3
  - decision-1
type: feature
ordinal: 19000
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
- [x] #1 Committed migrations create challenges with a unique share token of at least 26 base32 characters, courses, categories and catalogue ingredients each carrying a name in en, de, fr and it, per-course ingredients that reference a catalogue row or carry their own name, and a rate-limit table keyed by salted IP hash with a window start
- [x] #2 npm run db:migrate applies them to an empty database, and a second run makes no changes
- [x] #3 Database constraints reject more than 10 courses per challenge and more than 5 ingredients per course; the messages shown to a creator are tested in the creator-flow ticket
- [x] #4 The same ingredient can be linked to two courses in one challenge, and a test proves it
- [x] #5 Every table is reached through one data-access module that connects with the pooled URL and prepare disabled, and no query exists outside it
- [x] #6 npm run db:migrate is documented as a pre-release step against Neon's preview branch first and main second, never during a Vercel build
- [x] #7 Committed migrations give each course an illustration column storing one shipped character id, written once by the creation write and never updated after the challenge commits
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
1. Add drizzle-orm, drizzle-kit (dev) and postgres per decision-1, installed in the dev container under the settle window.
2. src/db/schema.ts: challenges (unique share token, CHECK >=26 base32 chars), courses (position 1-10, illustration_id NOT NULL), categories and catalogue_ingredients (slug keys, four locale names), course_ingredients (catalogue_slug or own name, CHECK exactly one), rate_limit_windows (ip_hash + window_start PK); drizzle-kit generates the migration, and its SQL gains the triggers that reject an 11th course and a 6th ingredient.
3. src/db/index.ts: the one data-access module — postgres-js on DATABASE_URL with prepare disabled, exported functions only (per-table inserts, getChallengeByShareToken, recordRateLimitHit upsert, migrateDatabase), the course write validating illustration_id against CHARACTER_IDS; ESLint forbids drizzle/postgres imports outside src/db.
4. Route npm run db:migrate (and db:generate) through scripts/dev-tasks.sh like npm test; the dev Compose service passes .env.local through env_file so containerized runs see DATABASE_URL/DIRECT_URL; extend the script and toolchain tests.
5. src/db/db.test.ts applies the committed migrations and proves AC #3-#4 plus the token, roster, one-source and rate-limit constraints; AC #2 shown on an empty database with db:migrate run twice.
6. Document db:migrate in README and docs/setup.md as the deliberate pre-release step (Neon preview first, then main, never in a Vercel build); full checks in the dev container; reviewer and security reviews; one branch, one PR.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Dependencies added under the settle window, per decision-1: drizzle-orm ^0.45.4 and postgres ^4.3.0 (runtime), drizzle-kit ^0.31.11 (dev). npm audit reports 4 moderate advisories in drizzle-kit's deprecated @esbuild-kit chain (old esbuild, GHSA-67mh-4wv8-2f99, a dev-server vulnerability): dev-only CLI, no dev server runs, never shipped to Vercel; audit fix --force would downgrade drizzle-kit to 0.18 and was refused. Recorded for the security review.

Review round: reviewer and security both returned changes needed (test-only delete in the production module, a concurrency hole in the limits, unrestricted ip_hash); all findings fixed in commit 0a2bca4 and both roles passed the second round.
<!-- SECTION:NOTES:END -->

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

author: @developer
created: 2026-12-15T07:17:04Z

---

Evidence, run in the sandbox's Docker and quoted verbatim (TASK-18 lesson).

AC #1, constraints after migration: docker compose exec db psql -U postgres -d cooking_challenge -c "SELECT conname, contype FROM pg_constraint WHERE connamespace = 'public'::regnamespace ORDER BY conname;" → 14 rows including challenges_share_token_base32 (c), course_ingredients_one_source (c), courses_position_range (c), course_ingredients_position_range (c), rate_limit_windows_ip_hash_window_start_pk (p) and the four foreign keys; pg_trigger → courses_course_limit and course_ingredients_ingredient_limit; pg_indexes → challenges_share_token_key, courses_challenge_position_key. The migration SQL is drizzle/0000_initial_schema.sql, committed.

AC #2: empty database recreated with docker compose exec db psql -U postgres -d postgres -c "DROP DATABASE cooking_challenge;" -c "CREATE DATABASE cooking_challenge;" → DROP DATABASE / CREATE DATABASE. First run: docker compose exec dev npm run db:migrate → "[✓] migrations applied successfully!". Second run → NOTICE 42P06 'schema "drizzle" already exists, skipping', NOTICE 42P07 'relation "__drizzle_migrations" already exists, skipping', "[✓] migrations applied successfully!" — no migration applied. \dt lists the six tables.

AC #3, AC #4, AC #7 and the token rule: src/db/db.test.ts, 13 tests through the module, all passing (see checks below): the 11th course rejects with "a challenge has at most 10 courses", the 6th ingredient with "a course has at most 5 ingredients", the same catalogue slug links to two courses of one challenge and the read returns both, insertCourse with "banana" rejects with "not in the shipped character roster", tokens under 26 chars or outside the base32 alphabet reject.

AC #5: the module connects with postgres(databaseUrl, { prepare: false }) and exports functions only; the drizzle instance stays private. Probe: a file at src/probe.ts importing postgres failed lint with "'postgres' import is restricted … Database access lives only in src/db (TASK-19)" (no-restricted-imports). Grep across src for drizzle-orm/postgres imports outside src/db → no matches (exit 1). Tests import no driver themselves.

AC #6: README Database section — "Migrations are a deliberate pre-release step … preview branch first … then main … never during a Vercel build, never concurrently" — and docs/setup.md's storage table and Not-set-up-yet list.

Checks, all exit 0 in the dev container: format:check, lint, typecheck, node --test scripts/ (42 pass), npm test (51 files, 201 tests: node + four Storybook locale projects, db service up), next build (routes prerendered). Not run: db:migrate against Neon — the sandbox network is closed; the hosted run is the Product Owner's pre-release step per decision-1.

---

author: @security
created: 2026-12-15T07:19:06Z

---

Verdict: changes needed

1. [blocker] src/db/index.ts:127-136 exports deleteAllRowsForTests, which deletes every challenge and cascades through its content. Any application caller that imports this production data-access function can destroy frozen, sent challenges; move cleanup into a test-only helper that application code cannot import and keep no challenge delete in the production module.
2. [blocker] drizzle/0000_initial_schema.sql:74-89 counts existing ingredients without locking, and course_ingredients has no uniqueness on (course_id, position). Concurrent inserts can all observe fewer than five rows and then commit more than five, letting parallel anonymous writes bypass the limit; add a unique (course_id, position) constraint (positions are already 1–5) or serialize per-course inserts with appropriate locking, and test concurrent writers.
3. [blocker] src/db/schema.ts:162-171 and src/db/index.ts:248-268 accept unrestricted text as ipHash (the test even stores "test-hash"), so the privacy control does not prevent a caller from persisting a readable IP address. Enforce the SHA-256 representation (64 hexadecimal characters) at the data-access boundary and in a migrated CHECK, with tests rejecting raw IPv4 and IPv6 input.
4. [suggestion] src/db/index.ts:71-92 and 296-308 include internal challenge and course UUIDs in the share-page read result. They are unnecessary for rendering and could be serialized into a public response, disclosing internal identifiers; return only display fields and keep those IDs inside the module.

---

author: @reviewer
created: 2026-12-15T07:19:42Z

---

Verdict: changes needed

1. [blocker] src/db/index.ts:123-130 exports deleteAllRowsForTests from the production data-access module, allowing any application caller to delete every challenge and its courses. That violates the frozen-challenge/no-delete-path rule; move cleanup into test-only code that application code cannot import.

2. [blocker] drizzle/0000_initial_schema.sql:76-89 checks the ingredient count without locking, while src/db/schema.ts:128-154 has no uniqueness on (course_id, position). Concurrent inserts can all observe fewer than five rows and commit more than five, so AC #3 is not enforced; serialize per-course writes or add the position uniqueness constraint and test concurrent writers.

3. [blocker] src/db/schema.ts:164-172 and src/db/index.ts:236-254 accept unrestricted text as ipHash, and src/db/db.test.ts:310-315 even stores "test-hash". A caller can therefore persist a readable IP address instead of the salted SHA-256 hash required by decision-1; enforce 64 hexadecimal characters at both the data-access boundary and in a migrated CHECK, with IPv4/IPv6 rejection tests.

4. [blocker] backlog/tasks/task-19 - Add-the-database-schema-migrations-and-data-access-module.md:110-122 provides evidence but no instructions for the Product Owner to try the result and no pull-request preview link. The final summary therefore does not satisfy Definition of Done #8.

5. [blocker] backlog/tasks/task-19 - Add-the-database-schema-migrations-and-data-access-module.md:35 (AC #2) could not be independently checked: both docker compose run --rm dev npm run db:migrate and docker compose exec dev npm run db:migrate were denied by the reviewer shell permission policy. The passing Vitest run exercises migrateDatabase, not the db:migrate CLI or its second-run behavior.

---

author: @developer
created: 2026-12-15T07:23:20Z

---

Evidence refreshed after the review fixes, run in the sandbox's Docker and quoted verbatim.

AC #2, with the regenerated migration: empty database recreated (DROP DATABASE / CREATE DATABASE). First run: docker compose exec dev npm run db:migrate → "[✓] migrations applied successfully!". Second run → two NOTICEs ('schema "drizzle" already exists, skipping'; 'relation "__drizzle_migrations" already exists, skipping') and "[✓] migrations applied successfully!" — no migration applied. psql then confirms the fix's own facts: constraint rate_limit_windows_ip_hash_sha256_hex (1 row), unique index course_ingredients_course_position_key (1 row), triggers courses_course_limit and course_ingredients_ingredient_limit (2 rows).

Concurrency (review finding 2): src/db/db.test.ts now proves it — eleven racing course inserts land exactly ten (positions 1-10) with position 11 rejected; eight racing ingredient inserts land exactly five (positions 1-5) with 6-8 rejected; the reads show ten and five. The unique (course_id, position) index plus the position range check hold both limits; the triggers remain as the named rejection.

ipHash (review finding 3): recordRateLimitHit validates ^[0-9a-f]{64}$ at the boundary — tests reject a raw IPv4 address, a raw IPv6 address, an uppercase digest and a half digest; the migrated CHECK rate_limit_windows_ip_hash_sha256_hex is the backstop.

Checks after the fixes, all exit 0 in the dev container: format:check, lint, typecheck, node --test scripts/ (42 pass), npx vitest run src/db/db.test.ts --project node (18 pass), next build. The full npm test run and the module-level details are in the answer comments below.

---

author: @developer
created: 2026-12-15T07:23:27Z

---

Security review answered (comment #5), 15 December 2026:

1. Fixed: deleteAllRowsForTests no longer exists in the production module; the suite's own throwaway drizzle connection in src/db/db.test.ts (a test file, never importable as application code) resets the tables around a run. The module exposes no delete or update path to a challenge.
2. Fixed: course_ingredients gains unique (course_id, position) — the pair courses already had — and the position range check 1 to 5 stays, so racing writes cannot exceed the ceiling the trigger names; the migration was regenerated and re-applied. Tests race eleven courses and eight ingredients and prove exactly ten and five land.
3. Fixed: the migrated CHECK rate_limit_windows_ip_hash_sha256_hex pins ip_hash to ^[0-9a-f]{64}$, and recordRateLimitHit validates the same shape at the boundary; tests reject a raw IPv4 address, a raw IPv6 address, an uppercase digest and a half digest.
4. Fixed (suggestion, adopted): getChallengeByShareToken returns display fields only — StoredChallenge carries shareToken, createdAt and courses; courses carry position, name, illustrationId and ingredients; no UUIDs cross the boundary. Insert functions still return ids on the write path, where the creator flow needs them to link rows.

---

author: @developer
created: 2026-12-15T07:23:32Z

---

Reviewer answered (comment #6), 15 December 2026:

1. Fixed: as answered to security finding 1 — deleteAllRowsForTests is gone from the production module; the suite's own throwaway connection in src/db/db.test.ts resets fixtures, and no delete path is importable by application code.
2. Fixed: as answered to security finding 2 — unique (course_id, position) plus the range check hold the ceiling under concurrency, and tests race eleven courses and eight ingredients to prove it.
3. Fixed: as answered to security finding 3 — the sha256 hex shape is enforced at the boundary and by the migrated CHECK, with IPv4/IPv6 rejection tests.
4. Acknowledged, not yet due: the final summary is written after the review round per the workflow (docs/team.md), and it will carry the how-to-try and the pull request's Vercel preview link; this comment thread already records the evidence half of DoD #8.
5. The runtime outputs are quoted verbatim in comment #4 and re-quoted post-fix in comment #7, per the TASK-18 precedent (its comment #6): the reviewer sandbox session is denied docker by the permission layer, so recorded evidence is the contract — the commands are the README's own, re-runnable anywhere. The full suite passing does exercise migrateDatabase; the CLI runs quoted in #7 are the db:migrate evidence, including the second run's already-exists NOTICEs and no-op apply.

---

author: @reviewer
created: 2026-12-15T07:24:51Z

---

Verdict: pass

---

author: @security
created: 2026-12-15T07:24:53Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the schema, its committed migrations and the single data-access module. Six tables — challenges with a unique share token of at least 26 base32 characters, courses with a frozen illustration id, slug-keyed categories and catalogue ingredients named in en, de, fr and it, per-course ingredients referencing a catalogue row or carrying their own name, and rate-limit windows keyed by the sha256-hex salted IP hash and a window start. Triggers in the migration reject an 11th course and a 6th ingredient; unique positions plus range checks hold both under concurrent writes. src/db/index.ts reaches every table — pooled DATABASE_URL, prepare disabled, exported functions only, ESLint guarding the boundary — with no update or delete path to a stored challenge. npm run db:migrate routes through the dev container, and README records it as the deliberate pre-release step: Neon preview first, then main, never during a Vercel build.

Evidence: command outputs quoted verbatim on the ticket (comments #4 and #7): an empty database migrated, the second run applying nothing; constraint, index and trigger listings. 18 database tests — limits, their concurrency races, the token rule, roster validation, ip-hash rejections — pass inside the full suite (51 files, 206 tests); format:check, lint, typecheck, 42 toolchain tests and next build all exit 0. Not run: db:migrate against Neon — the sandbox network is closed; that pre-release run is the Product Owner's. Reviews: reviewer and security both pass after one answered round.

How to try: pull request https://github.com/feerglas/cooking-challenge/pull/6 — its Vercel preview builds unchanged, since no page touches the database yet. Locally: docker compose up -d db, npm run db:migrate (run it twice; the second applies nothing), then docker compose exec db psql -U postgres -d cooking_challenge -c "\dt" lists the six tables. Before the next release: point DIRECT_URL at the Neon preview branch and run npm run db:migrate from your machine.
<!-- SECTION:FINAL_SUMMARY:END -->
