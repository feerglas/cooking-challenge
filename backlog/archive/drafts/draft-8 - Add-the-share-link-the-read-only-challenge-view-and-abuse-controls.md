---
id: DRAFT-8
title: Add the share link, the read-only challenge view and abuse controls
status: Draft
assignee: []
created_date: '2026-12-13T07:09:36Z'
updated_date: '2026-12-13T07:26:54Z'
labels:
  - security
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The brief's second half: the creator finishes a challenge, gets a link, sends it, and the recipient opens a read-only view of a challenge that can no longer change. The brief also says anyone with the link may open it and it never expires, which on a public host makes the URL the only secret and makes anonymous creation worth throttling.

This ticket covers the token, the `/c/<token>` view, the guarantee that no write path exists after creation, the response headers that keep the token out of indexes and referrers, the origin check and the Postgres-backed rate limiter from decision-1.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Finishing a challenge returns a link whose token is 128 bits of randomness; the challenge id never appears in a URL
- [ ] #2 Opening the link shows courses and ingredients read-only; an unknown token returns 404
- [ ] #3 No code path updates or deletes a challenge after creation, and a test asserts that absence
- [ ] #4 Challenge responses send Referrer-Policy: no-referrer and X-Robots-Tag: noindex and load no third-party assets
- [ ] #5 More than 10 creations per hour from one client are refused, the table stores only salted hashes of client IPs, and a write with a foreign Origin is refused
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
