---
id: DRAFT-21
title: Decide on cookie consent, the data-privacy page and disclaimers
status: Draft
assignee: []
created_date: '2026-12-14T14:21:10Z'
updated_date: '2026-12-15T14:32:51Z'
labels:
  - outline
dependencies: []
documentation:
  - doc-3
  - decision-1
type: spike
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The application will be a public web site in four languages, three of them for EU countries (German, French, Italian), usable without an account, with share links that never expire, and it stores free-text course and ingredient names in Postgres. Before it is published, the Product Owner asked on 14 December 2026: does the site need a cookie banner and consent management, or is that obsolete for this project? And does it need a data-privacy page, with disclaimers accordingly?

What is known today: the only cookie the application sets is NEXT_LOCALE, the next-intl memory of the chosen locale, set when a locale page is visited and honoured on the next bare visit (decision-1, task-4). decision-1 also records that no analytics exist and challenge pages forbid third-party assets, so nothing tracks anyone, and no account identifies the creator or the recipient. Hosting is Vercel with Neon Postgres, so request logs and the share token appear in the logs of those providers.

This ticket settles both questions instead of building anything. It inventories and classifies every cookie the site sets as strictly necessary or consent-requiring, and writes one proposed decision record per question: consent management yes or no, and why; data-privacy page yes or no, and if yes what it must cover and which disclaimers it carries. Build work that follows from the answers — a privacy page, a legal notice, consent management — is filed by this ticket as new drafts, not built here.

Answered by the Product Owner on 14 December 2026:

- Is the audience expected to include EU users? Yes, EU users are included and global users are expected too.
- May analytics or third-party assets ever be added? Yes, maybe. None exist today and decision-1 forbids them, so the consent decision must record what would have to happen on the day they are added.
- Is the site published by a private person or a business? By a private person.
- What must the disclaimers cover? Both: liability for the site and food-safety or allergy warnings for the challenges.

The findings are the best assessment engineering can offer for the Product Owner to decide on, not legal advice.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Every cookie the application sets is listed in the ticket with its purpose and classified as strictly necessary or consent-requiring, with the evidence for that classification
- [ ] #2 The answers of the Product Owner to the open questions are recorded in the ticket
- [ ] #3 A proposed decision record states whether cookie-consent management is needed and why
- [ ] #4 A proposed decision record states whether a data-privacy page is needed and, if yes, what the page must cover and which disclaimers it carries
- [ ] #5 Build work that the decisions require is filed as new drafts, and each decision records an explicit no where nothing must be built
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F3 — Privacy decision required before public creation. No release authorization recorded.

---
<!-- COMMENTS:END -->
