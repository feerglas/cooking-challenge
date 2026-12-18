---
id: TASK-51
title: Give the dev container a real sans-serif for offline renders
status: Done
assignee: []
created_date: '2026-12-14T12:43:05Z'
updated_date: '2026-12-17T17:07:55Z'
labels:
  - tooling
dependencies: []
references:
  - docs/setup.md#ui-designer
documentation:
  - doc-4
type: bug
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: found during TASK-12. The dev container's fontconfig maps every font family - system-ui, sans-serif, even serif - to Liberation Mono, so every offline render shows monospaced type: the ui-designer's mockup inspection saw it, and every future Storybook screenshot and visual comparison will inherit it. The application and the approved mockups use system-ui, which is a modern proportional sans on real devices; offline renders should show the same class of type so typography can be judged from them.

The fix belongs in the dev image (docker/dev/Dockerfile or the fontconfig it ships), so it survives a rebuild; no application code changes. Out of scope: changing the app font stack, adding webfonts or dependencies to the application, and any change to the approved mockups.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 fc-match sans-serif inside the dev container resolves to a proportional sans font, not Liberation Mono
- [x] #2 A rendered fixture at the five doc-4 viewports shows proportional type
- [x] #3 The fontconfig mapping lives in the dev image, so docker compose build reproduces it
- [x] #4 The full check suite (tests, lint, preview-design test) still passes in the container
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5e — Later work, not a prerequisite for starting the creator. The draft remains open.

---

created: 2026-12-17T16:49:11Z

---

PO 17 Dec 2026: the proportional sans is Liberation Sans, already provided by fonts-liberation. serif maps to Liberation Serif. monospace stays Liberation Mono.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
The dev image fontconfig binds sans-serif and system-ui to Liberation Sans, serif to Liberation Serif, and monospace to Liberation Mono. The image build asserts fc-match for those four families, and the e2e container prints the same mapping before its tests. Playwright measures system-ui text at the five doc-4 viewports and checks that the width matches Liberation Sans, differs from Liberation Mono, and stays proportional. npm run test:browser, lint, typecheck, 107 node tests and 79 script tests passed.
<!-- SECTION:FINAL_SUMMARY:END -->
