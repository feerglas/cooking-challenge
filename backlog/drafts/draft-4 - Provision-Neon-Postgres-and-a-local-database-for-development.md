---
id: DRAFT-4
title: Provision Neon Postgres and a local database for development
status: Draft
assignee: []
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-13T10:14:23Z'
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
<!-- COMMENTS:END -->
