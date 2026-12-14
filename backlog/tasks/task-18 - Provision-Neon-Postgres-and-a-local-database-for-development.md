---
id: TASK-18
title: Provision Neon Postgres and a local database for development
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-14T15:17:04Z'
labels:
  - infrastructure
dependencies:
  - TASK-17
documentation:
  - doc-3
  - decision-1
  - decision-2
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 chooses PostgreSQL, with Neon in Preview and Production and a local container for development, but none of it exists: compose.yaml starts only the board, and there is no database, no connection configuration and no example environment file.

The Product Owner provisions Neon through the Vercel Marketplace, since it is their account: one project with a `main` branch for Production and a `preview` branch for Previews. The repository gains the `db` service and the committed `.env.example`. Connecting from application code is proven in the schema ticket, where the data-access module lives.

Out of scope: schema, migrations and seed, application queries, and any production data.

Order: after the Vercel ticket, because the app project holds the four variables.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 docker compose up -d db starts a Postgres 17 service named db with a named volume and a healthcheck
- [ ] #2 docker compose exec db psql connects and a trivial query succeeds
- [ ] #3 .env.example lists DATABASE_URL, DIRECT_URL, SITE_URL and RATE_LIMIT_SALT with local values that work, and is committed
- [ ] #4 Neon has a main branch and a preview branch; Production uses the main URLs and Preview the preview URLs, the app's DATABASE_URL is the pooled connection and DIRECT_URL the direct one
- [ ] #5 The app project carries the four variables; the Storybook project needs none, because it is a static build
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
1. Add the db service to compose.yaml: postgres:17-alpine (the engine decision-1 pins for Neon and the local image alike), named volume db-data, healthcheck, port published on loopback only.
2. Commit .env.example with DATABASE_URL, DIRECT_URL, SITE_URL and RATE_LIMIT_SALT as working local values for the containerized dev flow — the Postgres host is the Compose service name db, because the application always runs in a container (decision-2) and localhost would not connect; amend decision-1's sketched localhost:5432 example with a dated note.
3. Extend scripts/toolchain.test.mjs with the db service facts (image pin, volume, healthcheck, loopback publishing) and the .env.example facts (four variables, db:5432 values, placeholder salt).
4. Update README.md (database subsection) and docs/setup.md (three services, storage table, volume in the removal steps).
5. Prove AC #1-#2 with the sandbox's own Docker: docker compose up -d db, then docker compose exec db psql with a trivial query; run the toolchain tests and the full checks in the dev container.
6. Hand the Product Owner the two Vercel values to set by hand (SITE_URL, RATE_LIMIT_SALT) and collect their Neon evidence for AC #4-#5.
7. Reviews (reviewer, security for credentials handling, architect for the decision-1 amendment), final summary, one branch and one pull request.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Repo half built on branch task-18-provision-neon-postgres-and-a-local-db (PR #1): db service up (healthy) on the named volume db-data; docker compose exec db psql runs SELECT 1; from the dev container db:5432 is reachable while localhost:5432 is ECONNREFUSED, so .env.example uses db as the host. Checks in the dev container, all exit 0: format:check, lint, typecheck, node --test scripts/ (30 pass, 4 new), npm test (9 pass), next build. Awaiting the Product Owner's Neon evidence for AC #4-#5.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:50Z

---

Verdict: pass

1. [suggestion] AC #5 puts all four variables, including DATABASE_URL and RATE_LIMIT_SALT, into both Vercel projects, but the Storybook project is a static build that reads none of them. Narrow it to the app project and note that this also corrects the wording in decision-1, rather than carrying database credentials into a static project.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #5 now limits the four variables to the app project and says the Storybook project is a static build that needs none. decision-1's follow-up line said "both Vercel projects" and was corrected to match.

---

author: @developer
created: 2026-12-13T10:14:23Z

---

Order line corrected after the cross-draft finding: it said the four variables go into both Vercel projects, contradicting AC #5 and decision-1 after the Storybook project was dropped from the variable list. It now says the app project holds them.

---

author: @security
created: 2026-12-14T15:13:55Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-14T15:15:21Z

---

Verdict: changes needed

1. [blocker] AC #1’s healthy start and AC #2 remain unverified in this review: the sandbox denied both `docker compose ps db` and `docker compose exec db psql -U postgres -d cooking_challenge -c "SELECT 1;"`. The added tests at scripts/toolchain.test.mjs:137-228 only assert file contents, so they do not prove that the database becomes healthy or that psql connects and executes a query.

---

author: @developer
created: 2026-12-14T15:16:08Z

---

Finding answered, 14 December 2026 (reviewer comment #5):

1. [blocker] Fixed as recorded evidence: the sandbox permission layer denied the reviewer session's docker calls; the commands themselves ran in the developer session against the same compose.yaml this pull request ships, and their outputs are quoted here verbatim so anyone can judge AC #1-#2 without running them — and can re-run them anywhere (they are the README Database section commands). The toolchain tests are file pins by design — their stated contract is no network, no clock — so the runtime proofs are the commands, not the tests.

AC #1: docker compose up -d db → "Container dev-agents-db-1 Started"; docker compose ps db → dev-agents-db-1, image postgres:17-alpine, "Up (healthy)", "127.0.0.1:5432->5432/tcp"; docker inspect → image=postgres:17-alpine health=healthy; docker volume inspect → volume=dev-agents_db-data.

AC #2: docker compose exec db psql -U postgres -d cooking_challenge -c "SELECT version();" → "PostgreSQL 17.12 on aarch64-unknown-linux-musl"; docker compose exec db psql -U postgres -d cooking_challenge -c "SELECT 1 AS trivial_query_ok;" → 1 (1 row).

---

author: @reviewer
created: 2026-12-14T15:16:26Z

---

Verdict: pass

---

author: @architect
created: 2026-12-14T15:16:48Z

---

Verdict: pass

1. [suggestion] Ticket front matter, Documentation list: the plan and the decision-1 amendment both rest on decision-2 — it is why the local database host must be db, not localhost — but the list links only doc-3 and decision-1, leaving a decision this ticket depends on a name in the plan text rather than a link. Add decision-2 to the Documentation list so DoR item 5 is met in form as well as substance.

---

author: @developer
created: 2026-12-14T15:17:04Z

---

Architect finding answered, 14 December 2026 (comment #8):

1. [suggestion] Fixed: decision-2 added to the Documentation list — the containerized toolchain it records is why the local database host is db, not localhost, and the decision-1 amendment names it; DoR item 5 now links every decision the ticket depends on, not only names it in the plan.

---
<!-- COMMENTS:END -->
