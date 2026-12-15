---
id: DRAFT-10
title: Add the share link and the read-only challenge view
status: Draft
assignee: []
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-15T17:30:58Z'
labels:
  - security
  - frontend
dependencies: []
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
  - decision-3
type: feature
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The creator finishes a challenge, gets a link, sends it, and the recipient opens a read-only view of a challenge that can no longer change. Anyone with the link may open it and it never expires, so the URL is the only secret and the view must keep it out of indexes and referrers.

The creation write in the creator-flow ticket already stored the token; this ticket reads it, builds the /c/<token> view and sets the response headers. The origin check and the rate limiter are the abuse-controls ticket, which lands first so no public deployment is unthrottled.

Each course shows its stored illustration character - picked by the creator, or resolved at creation when left on Auto. The view never re-picks, so the recipient always sees exactly the challenge the creator sent. The character renders through the illustration chooser ticket, TASK-16, because every composed component needs a story.

Share-link origin constraint, decided by the Product Owner on 15 December 2026 while re-adding the Vercel variables (TASK-22): the hosted environments carry SITE_URL in Production and Preview both, but the Preview value is a placeholder - every preview deployment has its own per-PR URL and its challenges live in the Neon preview branch, so a fixed origin would produce links that 404. This ticket must therefore resolve the share-link origin from VERCEL_URL in previews regardless of SITE_URL, and from SITE_URL in production; that reverses decision-1's literal fallback wording for Previews and needs a dated note on the record when implemented.

Out of scope: analytics, link revocation or expiry, any recipient identity, and the abuse controls.

Order: after the creator flow, the share panel component, the illustration chooser component (TASK-16), the abuse controls and the schema ticket.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 The stored token is exposed at /c/<token>, and the share URL is built from VERCEL_URL in Preview regardless of SITE_URL, and from SITE_URL in Production; no challenge id appears in a URL
- [ ] #2 Opening the link shows courses and ingredients read-only; an unknown token returns 404
- [ ] #3 No code path updates or deletes a challenge after the creation write commits, and a test asserts that absence
- [ ] #4 The view composes only components that have a story, has no horizontal scroll at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [ ] #5 Challenge responses send Referrer-Policy: no-referrer and X-Robots-Tag: noindex and load no third-party assets
- [ ] #6 The approved design for the recipient view is linked from Documentation
- [ ] #7 Each course on the shared view shows the character the creation write stored for it, never re-picked: a course left on Auto shows the character that write chose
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
created: 2026-12-13T10:00:07Z

---

Verdict: pass

1. [suggestion] AC #4 requires every composed component to have a story, which makes DRAFT-13 (ShareLinkPanel) a prerequisite, but the order line names only the creator flow and the schema ticket. Say so, and set the dependency, so doc-1 item 6 can be checked.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #1 is now "the stored token is exposed", the order line names the share panel component, and the design link is AC #6.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F4 — Origin AC aligned. Dated decision-1 amendment and Preview verification remain open.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5a — E2E requires CI, creator and the promoted share view; relink after share promotion.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5b — Prefill waits for creator and the promoted share view. Recheck the share task ID.

---

author: @developer
created: 2026-12-15T17:30:58Z

---

Carried from TASK-25 (Product Owner confirmation, 15 December 2026): TASK-25's interim "Challenge created." success state and wording with no link is accepted for now, on condition that it changes when this share view lands. This ticket replaces the interim reset/status with doc-5 Flow step 6's redirect to the challenge view and share panel.

---
<!-- COMMENTS:END -->
