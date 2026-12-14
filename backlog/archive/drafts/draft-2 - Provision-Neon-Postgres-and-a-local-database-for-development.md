---
id: DRAFT-2
title: Provision Neon Postgres and a local database for development
status: Draft
assignee: []
created_date: '2026-12-13T07:09:35Z'
updated_date: '2026-12-13T07:26:52Z'
labels:
  - infrastructure
dependencies: []
documentation:
  - doc-3
  - decision-1
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 chooses PostgreSQL, with Neon in Preview and Production and a local container for development, but none of it exists yet: compose.yaml starts only the board, and there is no database, no connection configuration and no example environment file. Vercel Functions have no persistent disk, which is why this replaced the SQLite version.

The Product Owner provisions Neon through the Vercel Marketplace, since it is their account: one project with a `main` branch for Production and a `preview` branch for Previews. The repository gains the Compose service, the committed `.env.example` and a small data-access module that both the app and the tests use.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 docker compose up starts a local Postgres 17 with a named volume and a healthcheck
- [ ] #2 A committed .env.example lists DATABASE_URL, DIRECT_URL, SITE_URL and RATE_LIMIT_SALT, and the local values connect
- [ ] #3 The app reaches the database through the postgres driver with prepare disabled for the pooled connection, and a trivial query succeeds locally
- [ ] #4 Neon has a main branch for Production and a preview branch for Previews, and both Vercel projects carry the four variables
- [ ] #5 README explains how to start the database and apply migrations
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
