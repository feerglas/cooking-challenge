---
id: TASK-23
title: Scope the Vercel CLI auth volume to vercel-only runs
status: Done
assignee:
  - '@developer'
created_date: '2026-12-15T08:11:09Z'
updated_date: '2026-12-15T09:31:53Z'
labels:
  - security
dependencies: []
documentation:
  - decision-1
  - decision-2
ordinal: 21000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The TASK-22 security review (15 December 2026, comment #5) found a hardening gap in the accepted design: compose.yaml mounts the vercel-cli volume — the Vercel CLI's auth.json, a token with account-wide access — into every run of the dev service, so any code executing in a dev container (npm test, next build, a compromised dependency) can read it. The exposure is bounded today by the settle window, npm 11 denying install scripts by default, and, in agent sessions, the sandbox network policy blocking egress to hosts it does not allow; TASK-22 kept the single dev service because its accepted specification pinned the CLI as runnable through the dev container like everything else. This ticket proposes the scoping the review suggested — a dedicated compose service (same image, DEV_CONTAINER marker, the auth volume mounted) used only by vercel login, link and the env pulls, so the token is absent from every unrelated dev-container run — or an equivalent per-run volume override. It amends decision-1's TASK-22 paragraph and the README/setup wording, which are deliberately service-agnostic today. The Product Owner decides whether the extra service definition and the small divergence from the recorded single-container shape are worth the reduced exposure.

On 15 December 2026, answering the question the paragraph above leaves open, the Product Owner chose the dedicated service: a run-only `vercel` service in compose.yaml — same image as dev, the DEV_CONTAINER marker, the workspace and the auth volume mounted, kept out of bare `docker compose up -d` by a compose profile — used only by the one-time `vercel login`, the one-time `vercel link` and the two env pulls; the dev service loses the mount, so the token is absent from every unrelated dev-container run. The per-run override was rejected: the credential path would live in command-line flags a future command can forget — a login run without the flag silently loses the login state.

Out of scope: any change to how test, build:dev, db:generate, db:migrate, db:migrate:preview and db:migrate:prod route — they keep the dev service, the migrate commands need no Vercel auth and take DIRECT_URL from their own env files; the Vercel CLI version, the npm script names and the pull semantics; the sandbox network policy, whose allowances stay with the Product Owner; token rotation; and no application code, interface component or CI change.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 compose.yaml defines a run-only vercel service — same image as dev, working_dir /workspace, the DEV_CONTAINER marker plus a VERCEL_CONTAINER marker distinguishing it from dev, the workspace and the vercel-cli volume mounted at the CLI data path — that bare docker compose up -d (the board start in README) does not start, via a compose profile
- [x] #2 The dev service no longer mounts the vercel-cli volume, proven live: a one-off dev container has no /root/.local/share/com.vercel.cli — npm test, next build and every other dev-container run cannot read the token — while a one-off vercel container mounts it
- [x] #3 npm run env:pull:preview and npm run env:pull:prod route through scripts/dev-tasks.sh into a one-off vercel service container from outside, exec the Vercel CLI directly inside the vercel service — gated on the VERCEL_CONTAINER marker, never a probe of the mounted path — and refuse with a message naming the vercel service when attempted inside the plain dev service; every other routed command (test, build:dev, db:generate, db:migrate, db:migrate:preview, db:migrate:prod) still targets the dev service unchanged
- [x] #4 The one-time setup in README teaches docker compose run --rm vercel npx vercel login and the same with vercel link; every place that today puts the login state on the dev service volume — the setup and environment-agnostic paragraphs in README, the container paragraph in docs/setup.md, the comments in compose.yaml and the header of scripts/dev-tasks.sh — names the vercel service as the only place it exists; and the two single-service claims this ticket retires — the dev-service comment in compose.yaml (every node/npm command for the application) and the toolchain sentence in README (npm and node commands run inside the dev service) — stop asserting that exclusivity
- [x] #5 Behavioral tests cover the change the way the existing scripts cover today: the compose shape (dev service without the volume, vercel service with it, the markers, the profile), the env-pull routing into the vercel service and the refusal inside the plain dev service, in scripts/dev-tasks.test.mjs and scripts/toolchain.test.mjs
- [x] #6 decision-1 gains a dated TASK-23 amendment recording the scoping — the vercel-cli volume mounted only by the run-only vercel service used by the one-time login and link and the two env pulls, the token absent from every other dev-container run — in both places the record names that volume, with everything else standing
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
1. compose.yaml — add the run-only vercel service (same build/image as dev, working_dir /workspace, profiles [vercel], DEV_CONTAINER plus VERCEL_CONTAINER, workspace and vercel-cli volume); the dev service drops the vercel-cli mount; reword the dev-service header comment (no more every-command exclusivity) and the volume comment.
2. scripts/dev-tasks.sh — env:pull branches: in-container requires VERCEL_CONTAINER=1 and refuses naming the vercel service otherwise; out-of-container routes docker compose run --rm vercel; header comment updated.
3. README — one-time login and link through the vercel service, toolchain bullet and environment-agnostic paragraph reworded; docs/setup.md — four services, the vercel paragraph.
4. Tests — toolchain.test.mjs pins dev without the volume, vercel with it, the markers and the profile; dev-tasks.test.mjs pins the vercel-service routing and the in-dev refusal.
5. decision-1 — dated 15 December 2026 TASK-23 amendments in the Context paragraph and the Environment variables section, everything else standing.
6. Checks — node --test scripts/, npm test, lint, typecheck, format:check, build; live proofs for AC #2 through the sandbox docker (dev one-off lacks the auth path, vercel one-off mounts it).
7. Reviews (reviewer, security, architect), final summary, one branch and PR, In Review.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented: run-only vercel service in compose.yaml (same image, DEV_CONTAINER + VERCEL_CONTAINER, workspace + auth volume, profiles [vercel]); the dev service mounts no vercel-cli volume; dev-tasks.sh routes env pulls to docker compose run --rm vercel and refuses in-container pulls without the marker, naming the vercel service. README/setup reworded off the single-service claims; decision-1 amended in both places. Checks in the dev container, all exit 0: node --test scripts/ (57 pass), npm test (206 pass), lint, typecheck, format:check (after a prettier rewrap of the two test files), build. Live proofs: one-off dev ABSENT at the auth path while one-off vercel PRESENT; markers DEV-only in dev, both in vercel; compose config and up --dry-run exclude the vercel service from the bare board start.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T08:58:16Z

---

DoR check on 'start with task-23' (doc-1), 15 December 2026: not ready for In Progress. Missing: acceptance criteria (item 2 — none defined); the scoping shape the description reserves to the Product Owner — dedicated service, per-run override, or keeping today's mount (items 5-6); and the outline label, which comes off only when the specification is complete (item 6). The shape question is with the Product Owner now; the acceptance criteria and boundaries follow their answer, then the completed specification gets its architect review before the label comes off.

---

author: @developer
created: 2026-12-15T09:01:44Z

---

Product Owner decision, 15 December 2026: the dedicated service, answering the open question in the description — the run-only vercel service carries the login state for the one-time login and link and the two env pulls; the dev service loses the mount. The per-run override was rejected: the credential path must not live in command-line flags a future command can forget. The decision and the out-of-scope list are appended to the description, the acceptance criteria are added; next is the architect review of the completed specification, then the outline label comes off.

---

author: @architect
created: 2026-12-15T09:15:47Z

---

Verdict: pass

1. [suggestion] AC #3 requires the wrapper to exec the Vercel CLI inside the vercel service but refuse inside the plain dev service, while AC #1 pins the same DEV_CONTAINER marker on both services, and scripts/dev-tasks.sh gates its whole in-container branch on that marker alone (line 64). Name the distinguishing signal in the spec — a second compose-set marker on the vercel service fits the recorded "marker, never probing" rule (README line 81) — so the refusal is not left to a filesystem probe that would silently stop refusing if the volume ever returned to dev.

2. [suggestion] Two claims become false the moment the pulls move, and no criterion names them: compose.yaml lines 13-14 ("Every node/npm command for the application runs in this service") and README line 58 ("npm and node commands run inside the dev service"). Add them to AC #4's list or name them out of scope, so the repository stops asserting the single-service routing this ticket retires.

3. [suggestion] DRAFT-22 — same title and created date as TASK-23 — still sits in `backlog draft list` with the pre-decision text ("The Product Owner decides whether...") and no acceptance criteria. Archive or update it when the outline label comes off, so the board cannot promote a stale second copy of this spec.

4. [note] Amending decision-1 in both places is sufficient: it names the vercel-cli volume in exactly two spots, the 15 December TASK-22 Context paragraph and the Environment variables amendment, both service-agnostic. decision-2 needs no dated touch — its wording pins the dev service's existence and purpose ("a dev service in Compose mounts the repository and stays running"), not exclusivity, and the vercel service reuses the same image and Node pin.

5. [note] The compose-profile mechanism behaves as the spec assumes, per the current Compose reference: profiled services are skipped by bare up, and an explicitly targeted service runs without its profile being enabled. compose.yaml already relies on the long-form env_file syntax with required, so the installed Compose is modern; this role's shell cannot run docker (backlog and git only), so the exact installed version is the one detail left unverified.

---

author: @developer
created: 2026-12-15T09:17:59Z

---

Architect findings answered, 15 December 2026 (comment #3):
1. Fixed: the spec now names the distinguishing signal — a VERCEL_CONTAINER marker, compose-set on the vercel service and pinned in AC #1, gating the in-container exec in AC #3 — so the refusal never probes the mounted path and cannot silently stop refusing if the volume ever returned to dev.
2. Fixed: AC #4 now also retires the two single-service claims — the dev-service comment in compose.yaml and the toolchain sentence in README — so no text survives this ticket asserting the exclusivity it ends.
3. Fixed: DRAFT-22 archived as stale (the pre-decision copy without acceptance criteria), the same cleanup draft-2 received after its promotion; TASK-23 is the single live record of this spec.
On the notes: docker compose in this sandbox is v5.8.1, so the one unverified detail — the installed Compose supporting profiles — is closed; decision-1 needs no decision-2 touch, per note #4, and the amendment stays scoped to its two TASK-22 paragraphs.

---

author: @security
created: 2026-12-15T09:24:43Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-15T09:26:22Z

---

Verdict: changes needed

1. [blocker] AC #2 could not be proven live in this review. `docker compose run --rm dev test ! -e /root/.local/share/com.vercel.cli` and `docker compose run --rm vercel test -d /root/.local/share/com.vercel.cli` were both rejected with `permission.rejected: shell`, so the required absent/present mount evidence is still missing even though compose.yaml:39-79 has the expected static shape.
2. [blocker] README.md:82 still says that "inside" the dev container "the pulls run the Vercel CLI". The new script at scripts/dev-tasks.sh:126-129 refuses exactly that case, so this environment-routing paragraph still teaches the retired single-service behavior and AC #4 is not met.
3. [blocker] TASK-23 has only Implementation Notes (backlog/tasks/task-23 - Scope-the-Vercel-CLI-auth-volume-to-vercel-only-runs.md:62-66) and no Final Summary. DoD #8 requires per-criterion evidence, every check result and Product Owner try instructions with the PR link, which the notes do not supply.
4. [suggestion] scripts/toolchain.test.mjs:331-390 checks the volume, markers and profile but not AC #1’s same image, working_dir or workspace mount, so those service-shape regressions would pass the new test.
5. [suggestion] docs/setup.md:79 still describes compose.yaml’s services/images as only the board, dev container and database, omitting the new vercel service from the storage inventory.

Checks run: `node --test scripts/` passed 57/57, `npm test` passed 206/206, and lint, format:check, typecheck and build all exited 0 in the dev container. `node -v` printed v26.15.0.

---

author: @architect
created: 2026-12-15T09:27:45Z

---

Verdict: changes needed

1. [blocker] README line 82, the Application routing paragraph, still ends "and the pulls run the Vercel CLI" under its own "outside the dev container ... inside" frame, so it teaches that an env pull inside the dev container runs the CLI. The built wrapper refuses there naming the vercel service (scripts/dev-tasks.sh, the VERCEL_CONTAINER guard) and the CLI runs only inside the vercel service — exactly what decision-1's TASK-23 amendment records. The one paragraph that explains all eight routed commands must name the vercel service and the refusal, as the rest of the reworded text does.

2. [suggestion] docs/setup.md line 79, the compose.yaml row in "Where things are stored", still enumerates "the board, the dev container and the local database", while line 8 of the same file says compose.yaml defines four services. Add the vercel service so the file agrees with itself.

---

author: @developer
created: 2026-12-15T09:29:38Z

---

Reviewer findings answered, 15 December 2026 (comment #5), and architect findings answered (comment #6):
1. (reviewer #1, blocker) Not fixed in code — evidence supplied instead: the reviewer shell cannot run docker, so the live proofs ran in the sandbox Docker and are quoted verbatim below; the Product Owner can re-run every command on their machine, and the how-to-try names them.
2. (reviewer #2, blocker; also architect #1) Fixed: the routing paragraph in README now says the two env pulls start the vercel service one-off container and that the pulls run the Vercel CLI only inside the vercel service, refusing inside the plain dev service.
3. (reviewer #3, blocker) Fixed by completion: the final summary is written below, with per-criterion evidence and the pull request for the Product Owner.
4. (reviewer #4, suggestion) Fixed: the compose-shape test now also pins the vercel service image (the dev one), working_dir /workspace and the repository mount.
5. (reviewer #5, blocker-level gap; also architect #2) Fixed: the docs/setup.md inventory row now names the run-only vercel service reusing the dev image, matching the four services its own Container paragraph counts.
Live proof outputs, verbatim, from the sandbox Docker before the wording fixes (the compose shape they probe was final and is untouched by the fixes): docker compose run --rm dev sh -c "test -e /root/.local/share/com.vercel.cli && echo PRESENT || echo ABSENT" → ABSENT; the same in the vercel service → PRESENT; docker compose run --rm dev sh -c "echo DEV=$DEV_CONTAINER VERCEL=${VERCEL_CONTAINER:-unset}" → DEV=1 VERCEL=unset; the same in vercel → DEV=1 VERCEL=1; docker compose config --services → backlog db dev (no vercel); docker compose up --dry-run | grep -c vercel → 0.
Checks rerun on the final state, all exit 0 in the dev container: node --test scripts/ (57 pass), npm test (51 files / 206 tests), lint, typecheck, format:check, build.

---

author: @architect
created: 2026-12-15T09:30:36Z

---

Verdict: pass — second round: both findings resolved.

---

author: @reviewer
created: 2026-12-15T09:31:06Z

---

Verdict: pass — second round: all five findings resolved.

---

author: @developer
created: 2026-12-15T09:31:34Z

---

Lesson: before sending a change to review, grep the repository for every sentence the change retires — the claims' own wording, not only the files the acceptance criteria name; both second-round findings (README's routing paragraph, the setup inventory) were single-service sentences an AC implied but no sweep had covered.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the Vercel CLI's auth token is mounted in one place only. compose.yaml gains a run-only `vercel` service — same dev image, DEV_CONTAINER plus a VERCEL_CONTAINER marker, the vercel-cli volume — kept out of bare `docker compose up -d` by a compose profile; the dev service loses the mount, so npm test, next build and every other dev-container run cannot read the token. scripts/dev-tasks.sh routes both env pulls into that service and refuses them inside the plain dev service on the missing marker; README, docs/setup.md and the compose comments retire the single-service claims; decision-1 carries the dated TASK-23 amendment in both places it names the volume. No interface components, no mockup.
Evidence: script tests 57 pass — new coverage: the in-dev refusal, the vercel-service routing, the compose shape including markers, profile, image and mounts; full suite 51 files / 206 tests, lint, typecheck, format:check and build, all exit 0 in the dev container, rerun on the final state. AC #2 proven live and quoted verbatim in the findings answer: one-off dev ABSENT at the auth path, one-off vercel PRESENT; markers DEV-only in dev, both in vercel; compose config and up --dry-run exclude the vercel service from the bare board start. Not run in-session: a live env pull or login — vercel.com is not in the sandbox network policy; your machine's volume already holds the login and needs no re-login.
How to try: pull request https://github.com/feerglas/cooking-challenge/pull/8 — its Vercel preview builds unchanged; nothing application-facing moved. From the repository root: docker compose run --rm vercel npx vercel login and vercel link still work (service name swapped from dev); npm run env:pull:preview now starts the vercel container; docker compose run --rm dev sh -c 'ls /root/.local/share/com.vercel.cli' fails — the token is gone from every dev run.
<!-- SECTION:FINAL_SUMMARY:END -->
