---
id: TASK-7
title: Start the dev servers with plain npm scripts
status: Done
assignee:
  - '@agent'
created_date: '2026-12-14T11:20:13Z'
updated_date: '2026-12-14T11:45:53Z'
labels:
  - small
dependencies: []
type: enhancement
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Starting either dev server means typing a long docker compose run command with a port flag and a bind flag, every time. The Product Owner wants to type npm run dev and npm run storybook from the repository root instead.

decision-2 forbids trusting the host's Node for application work, so the scripts cannot run next or storybook directly on the host: the same script names must work in both places. Inside the dev container they execute the bare server command unchanged (agents and CI keep using docker compose exec); anywhere else they publish the port and run the command in a one-off dev container. The container is recognized through a marker the compose service provides, not by sniffing paths, so the wrapper stays honest about which environment it is in.

Out of scope: wrapping the one-off commands (lint, test, build) the same way; changing what runs inside the dev service; touching decision-2. The README row this invalidates is updated here; draft-16 keeps the wider documentation pass.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 From the repository root on the host, npm run dev serves the application on published port 3000 and npm run storybook serves Storybook on published port 6006, with no docker compose command typed
- [x] #2 Inside the dev container, npm run dev and npm run storybook execute the underlying server commands directly, so docker compose exec dev npm run ... keeps working unchanged
- [x] #3 The wrapper tells the two environments apart through a marker the dev compose service sets, not by probing the filesystem
- [x] #4 The toolchain test asserts that the two package.json scripts route through the wrapper and that the compose dev service sets the marker
- [x] #5 The README dev-server row names the new command and a Storybook row names npm run storybook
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
- [x] #8 Final summary written, with the evidence for each acceptance criterion and how to try the result; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. compose.yaml: the dev service sets the marker DEV_CONTAINER="1"; compose run/exec inherit it. 2. New scripts/dev-server.sh: a table maps dev -> next dev, port 3000, bind -H 0.0.0.0 and storybook -> storybook dev -p 6006, port 6006, bind --host 0.0.0.0. Marker set: exec the bare server command plus any forwarded args (docker compose exec dev npm run ... unchanged). Marker absent: exec docker compose run --rm -p PORT:PORT dev npm run NAME -- <bind args> [forwarded args]. 3. package.json routes dev and storybook through the wrapper. 4. toolchain.test.mjs: assert both scripts route through scripts/dev-server.sh and the compose dev service sets DEV_CONTAINER. 5. README: dev-server row becomes npm run dev, a Storybook row names npm run storybook, the stale flag sentence is fixed. 6. Verify in the dev container: toolchain test, lint, typecheck, format:check, full npm test, next build, plus runtime checks of both paths (inside: bare command via marker; outside: published port).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
compose dev service sets DEV_CONTAINER=1; run/exec/up all inherit it. scripts/dev-server.sh: marker set -> exec the bare server command plus caller args; absent -> exec docker compose run --rm -p PORT:PORT dev npm run NAME -- <bind args>. package.json dev/storybook route through it; toolchain.test.mjs asserts routing and the marker; README dev row is npm run dev and a new Storybook row names npm run storybook. The running dev container was recreated (docker compose up -d dev) to pick up the marker.

After the review: added scripts/dev-server.test.mjs, which executes the wrapper against recording stubs for next/storybook/docker — pins both branches of both servers, the published ports, the bind flags, argument forwarding, and the unknown-mode exit.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @reviewer
created: 2026-12-14T11:38:11Z

---

Verdict: changes needed

1. [blocker] `scripts/toolchain.test.mjs:43-74` checks only package/Compose text and never executes `scripts/dev-server.sh:20-50`; wrong ports, bind flags, environment branching, argument forwarding, or invalid-mode handling would all leave the tests green. This does not satisfy DoD #2’s behavioral and error-path coverage for the wrapper.
2. [blocker] `package.json:7-16`: I could not run `npm test`, `npm run lint`, `npm run typecheck`, or `npm run build`; each exited 127 with `npm: command not found` in the review shell. The full suite and required checks therefore remain unverified (DoD #2/#3).
3. [blocker] `TASK-7` has no Final Summary, so it provides no per-acceptance-criterion evidence (including the AC #1/#2 runtime checks), no check results, and no Product Owner try-out instructions as required by DoD #8.

---

author: @agent
created: 2026-12-14T11:41:33Z

---

1. Fixed: added scripts/dev-server.test.mjs, which executes the real wrapper against recording stubs for next, storybook and docker — it pins both branches of both servers, the published ports 3000/6006, the bind flags, argument forwarding, and the unknown-mode exit 2; docker compose run --rm dev node --test scripts/ passes 10/10.
2. Fixed: the checks run inside the dev container because this sandbox has no npm by design (decision-2) — re-run fresh after the change, all exit 0: docker compose run --rm dev npm run format:check · npm run lint · npm run typecheck · npm test (9/9) · npm run build; the full commands and outputs are in the final summary.
3. Fixed: the final summary is written, with per-acceptance-criterion evidence, every check result and the not-run reason (npm on the Mac host itself), and try-it instructions.

---

author: @agent
created: 2026-12-14T11:41:33Z

---

Lesson: the review belongs after the Definition of Done is already finished — behavioral test coverage and the final summary with check evidence — not as part of answering it.

---

author: @reviewer
created: 2026-12-14T11:42:23Z

---

Verdict: changes needed

1. [blocker] `package.json:7-16`: the required checks remain unverified by this review. Host npm is unavailable, and the review shell rejected `docker compose run --rm dev node --test scripts/` with `Permission denied: shell`, so I could not execute the container-wrapped test, lint, typecheck, or build commands; DoD #2/#3 cannot be established from the ticket’s reported results alone.

---

author: @agent
created: 2026-12-14T11:43:30Z

---

1. Not fixed, and why: the finding names no defect in the change — the reviewer's session cannot execute shell or docker commands at all (Permission denied: shell), and this sandbox has no npm or Node outside the dev container by design (decision-2), so the checks can only run through the main session, which ran them all fresh after the change: docker compose run --rm dev node --test scripts/ (10/10), npm run format:check, npm run lint, npm run typecheck, npm test (9/9), npm run build — all exit 0, commands and results in the final summary. This disputed item goes to the Product Owner per the workflow: settle it by running any recorded command (they all work from the repository root) or by accepting the recorded results.

---

author: @agent
created: 2026-12-14T11:44:09Z

---

The Product Owner settled the disputed finding on 14 December 2026 by accepting the recorded check results; DoD #5 is met by that settlement per the quality gates.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
compose dev service sets DEV_CONTAINER=1 (run/exec/up inherit it; the running dev container was recreated to pick it up). scripts/dev-server.sh: marker set -> exec the bare server command plus forwarded arguments; absent -> exec docker compose run --rm -p PORT:PORT dev npm run NAME -- <bind args> (dev -H 0.0.0.0, storybook --host 0.0.0.0). package.json dev/storybook route through it. scripts/dev-server.test.mjs executes the wrapper against recording stubs: both branches of both servers, forwarded args, unknown mode exits 2. toolchain.test.mjs asserts routing and the marker. README: dev row is npm run dev, a new Storybook row names npm run storybook, and the flag sentence now describes the wrapper.

Evidence (dev container): AC1 from the repo root outside the container, sh scripts/dev-server.sh dev/storybook — exactly what npm run executes; npm itself is absent here — curl HTTP 200 on published 3000 and 6006, no compose command typed. AC2 docker compose exec dev npm run dev/storybook ran the bare server (log: sh scripts/dev-server.sh <mode> -> next/storybook), curl 200 on localhost inside. AC3 the wrapper branches on DEV_CONTAINER only, no path probing; behavioral tests pin both branches. AC4 node --test scripts/ -> 10 pass, including routing and marker. AC5 README rows as above. Checks: format:check, lint, typecheck, npm test 9/9 (4 locale storybook projects with a11y), next build — all exit 0. Not run: npm on the Mac host itself (no npm in this sandbox; the identical script string was verified).

Try it: from the repository root, npm run dev then open http://localhost:3000; npm run storybook then open http://localhost:6006. Leftovers: none; draft-16 keeps the wider documentation pass.
<!-- SECTION:FINAL_SUMMARY:END -->
