---
id: TASK-9
title: Route npm test and the dev-image build through the container
status: Done
assignee:
  - '@agent'
created_date: '2026-12-14T12:05:13Z'
updated_date: '2026-12-14T13:30:13Z'
labels: []
dependencies: []
documentation:
  - decision-2
type: enhancement
ordinal: 11000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
From outside the dev container, the two remaining everyday commands are incantations: build the image with `docker compose build dev`, run the suite with `docker compose run --rm dev npm test`. Meanwhile plain `npm test` on the host runs vitest on the untrusted host Node (decision-2) and its pretest hook downloads a chromium build host-side — exactly the pollution the container exists to prevent. TASK-7 set the wrapper pattern for the servers; these two commands should follow it.

The Product Owner chose the design: `npm test` reroutes through a one-off dev container when run outside it, and runs vitest directly when already inside; the playwright install moves from the pretest hook into the wrapper in-container path — which runs it before vitest, preserving the TASK-5 fix for a clean container and volume — so nothing downloads browsers on the host. A new `npm run build:dev` wraps `docker compose build dev`; invoked inside the container, where no Docker daemon exists, it prints that the image cannot build itself and exits non-zero. Both commands route through one shell wrapper beside scripts/dev-server.sh, sharing the DEV_CONTAINER marker detection. The toolchain test gains static routing assertions, a behavioral test stub-executes the wrapper branches, and the README command table names the new forms.

One contract change to name: after this ticket, `npm test` needs either the compose dev environment or a Docker daemon. The planned CI (DRAFT-11) runs in a container that has neither, so that pipeline must set DEV_CONTAINER or call vitest directly; building that pipeline is not this ticket.

Out of scope: lint, typecheck and build keep their current documented forms; compose.yaml, the Dockerfile and vitest.config.ts do not change; the reviewer permissions are DRAFT-19, not this ticket.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Outside the dev container npm run build:dev builds the dev image via docker compose; inside it prints that the image cannot build itself and exits non-zero
- [x] #2 Outside the dev container npm test runs the full suite in a one-off dev container and exits with the suite result; inside it runs vitest directly without nesting another container
- [x] #3 package.json has no pretest hook; playwright install runs only on the wrapper in-container path, so a host-side npm test downloads no browsers
- [x] #4 scripts/toolchain.test.mjs asserts the static routing of both scripts, and a behavioral test in the style of scripts/dev-server.test.mjs stub-executes the wrapper through both DEV_CONTAINER states and the build:dev inside-container failure path
- [x] #5 The README command table names npm run build:dev and npm test as the ways to build the image and run the suite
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add scripts/dev-tasks.sh routing test and build:dev on the DEV_CONTAINER marker, the way dev-server.sh routes the servers: outside, docker compose run --rm dev npm test and docker compose build dev; inside, playwright install chromium (the old pretest, preserving the TASK-5 volume fix) then exec vitest run, and build:dev prints that the image cannot build itself and exits non-zero. Extra caller arguments pass through to vitest, as dev-server.sh passes them to the servers. 2. package.json: drop pretest, point test at the wrapper, add build:dev. 3. toolchain.test.mjs: static routing assertions for both scripts plus the no-pretest fact. 4. Add scripts/dev-tasks.test.mjs, stub-executed in the style of dev-server.test.mjs: both marker states, call order, forwarding, and the inside build:dev failure path. 5. README command tables name npm run build:dev and npm test; routing paragraph beside the dev-server one; docs/setup.md's pretest reference (offline check) becomes npx playwright install chromium. 6. Live proofs: sh scripts/dev-tasks.sh test (outside), docker compose run --rm dev npm test (inside), sh scripts/dev-tasks.sh build:dev (image rebuild), docker compose run --rm dev npm run build:dev (refusal), plus the full check suite. 7. Reviewer session.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Wrapper mirrors dev-server.sh; no -T needed (compose run works non-interactively here). npm consumes the trailing -- in the outside test form - verified live. playwright install is silent on a warm cache volume. setup.md pretest line replaced with npx playwright install chromium.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-14T12:13:13Z

---

Verdict: changes needed

1. [blocker] AC #4 pins all automated coverage to static assertions in scripts/toolchain.test.mjs, a test that by its own design only reads files ("No network, no clock: the files are the input"), so none of the new wrapper branches is ever executed by a required test: outside it must call docker compose run, inside it must run playwright install then vitest, and build:dev inside must print and exit non-zero. The TASK-7 reviewer made exactly this gap a blocker (task-7 comment #1), fixed by the behavioral scripts/dev-server.test.mjs; as specified, this ticket can be delivered with the new wrapper never run by any test. Require a stub-executed behavioral test of both marker states and the inside-build failure path, in the style of dev-server.test.mjs.
2. [suggestion] After this change, npm test needs either the compose dev environment or a Docker daemon, and AC #3 removes the pretest that today makes a plain-Node npm test self-sufficient; the planned CI (DRAFT-11, decision-1 follow-up work) runs in a container that has neither. Name that interplay in the draft, for example that CI must set DEV_CONTAINER or call vitest directly, so the contract change is visible where it will bite.
3. [suggestion] DoR item 5: the draft rests on accepted decision-2 and cites it in prose, but its frontmatter links no documentation. Add decision-2 (backlog draft edit draft-20 --add-doc decision-2) so the promotion record shows the basis.

---

author: @agent
created: 2026-12-14T12:14:34Z

---

Answers to review #1:

1. Fixed. AC #4 now requires a behavioral test in the style of scripts/dev-server.test.mjs, stub-executing the wrapper through both DEV_CONTAINER states and the build:dev inside-container failure path, alongside the static toolchain assertions.
2. Fixed. The description names the CI interplay: after this ticket npm test needs compose or a Docker daemon, and the DRAFT-11 pipeline must set DEV_CONTAINER or call vitest directly.
3. Fixed. decision-2 is linked as documentation.

---

author: @architect
created: 2026-12-14T12:15:18Z

---

Verdict: pass

1. Round-1 finding 1 is resolved: AC #4 now requires the behavioral test — stub-executed in the style of scripts/dev-server.test.mjs through both DEV_CONTAINER states and the build:dev inside-container failure path — so the wrapper branches can no longer ship untested.
2. Round-1 findings 2 and 3 are resolved: the description names the npm-test contract change and the DRAFT-11 interplay as outside this ticket, and decision-2 is linked in the draft metadata.

---

author: @reviewer
created: 2026-12-14T13:20:10Z

---

Verdict: changes needed

1. [blocker] TASK-9 has no Final Summary section, so Definition of Done #8 is unmet: there is no evidence naming the test or check for each acceptance criterion, no record of the required check results, and no instructions for the Product Owner to try `npm test` and `npm run build:dev`. Add that summary before this ticket can pass review.
2. [suggestion] `scripts/dev-tasks.test.mjs:82-140` uses only zero-exit stubs on the test paths, leaving AC #2’s suite-result propagation and the failed-browser-install guard unexecuted. Add non-zero `vitest`, `playwright`, and outside `docker` cases to prove failures propagate and a failed install prevents Vitest from running.

---

author: @agent
created: 2026-12-14T13:23:49Z

---

Answers to review #4:

1. Fixed. The final summary is now written with the evidence for each acceptance criterion, every check result as run, and how to try both commands; DoD #8 is met.
2. Fixed. Three failure-propagation tests added to scripts/dev-tasks.test.mjs: a failed playwright install stops the suite (vitest never runs, calls log holds only playwright), a failing vitest exits with its own code on the inside path, and a failing docker exits with its own code on the outside path. docker compose run --rm dev node --test scripts/ now passes 24 tests.

---

author: @agent
created: 2026-12-14T13:23:50Z

---

Lesson: write the final summary before launching the review, not after it - the reviewer checks DoD #8 up front, and its absence blocks a change whose checks have already passed.

---

author: @reviewer
created: 2026-12-14T13:25:28Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the last two everyday commands are now plain npm scripts routed through the dev container. scripts/dev-tasks.sh - beside dev-server.sh, sharing its DEV_CONTAINER marker - routes npm test: outside, docker compose run --rm dev npm test, exiting with the suite result; inside, playwright install chromium then vitest run. It routes npm run build:dev: outside, docker compose build dev; inside, it prints that the dev image cannot build itself and exits non-zero. package.json has no pretest hook, so nothing outside the container ever downloads a browser.

Evidence: AC #1 live - sh scripts/dev-tasks.sh build:dev rebuilt the image; docker compose run --rm dev npm run build:dev printed the refusal and exited 1. AC #2 live - sh scripts/dev-tasks.sh test ran the full suite in a one-off container, 9 tests, exit 0; behavioral tests prove the inside path runs vitest directly, no nested container, and exits with the suite's failure. AC #3 - the no-pretest assertion plus the outside-path test showing only docker runs locally. AC #4 - node --test scripts/: 24 pass, ten dev-tasks behavioral tests (both marker states, install-before-suite order, forwarding, three failure propagations, the refusal) plus two static routing assertions. AC #5 - README's command tables name npm run build:dev and npm test.

Checks as I ran them: npm test 9 passed; toolchain 24 passed; lint, typecheck, build, format:check all green. docs/setup.md's stale pretest reference became npx playwright install chromium. CI note: npm test now needs compose or a Docker daemon; DRAFT-11 must set DEV_CONTAINER or call vitest directly.

Try it: on the Mac run npm test (the suite runs in a one-off dev container) and npm run build:dev (rebuilds the image); inside the container npm run build:dev refuses.
<!-- SECTION:FINAL_SUMMARY:END -->
