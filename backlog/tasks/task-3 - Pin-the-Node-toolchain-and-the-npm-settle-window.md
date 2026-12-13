---
id: TASK-3
title: Pin the Node toolchain and the npm settle window
status: In Progress
assignee:
  - '@opencode'
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-13T18:11:06Z'
labels:
  - toolchain
  - infrastructure
dependencies: []
documentation:
  - decision-1
  - decision-2
type: chore
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-2 fixes the development toolchain, but nothing implements it: the repository has no `.nvmrc`, no container that guarantees the Node version, and no way to install a dependency that respects the three-day settle window. The scaffold depends on all three, so this comes first.

Every command here runs inside the `dev` service from decision-2, because the agent sandbox has neither Node nor npm and is not going to get them. The Product Owner installs Node 26.15.0 on the host separately; that is not this ticket.

decision-2 was accepted directly by the Product Owner on 13 December 2026, separately from this ticket, which the Product Owner then promoted to To Do and work started the same day.

Out of scope: `docker/backlog` and its own Node 22, the production deployment, and installing anything on the host.

Order: first, alongside the design proposal. The scaffold depends on it.

On 13 December 2026, with the ticket in progress, the Product Owner changed the mechanism: npm itself now ships a native `min-release-age` setting, so the settle window is enforced by a committed `.npmrc` instead of a wrapper script that computes a cutoff and verifies the installed tree. `scripts/install-deps.sh` and its library are therefore not shipped at all; README documents `npm ci` inside the dev container as the install command, and `npm install` for adding or updating a dependency under the same window. The acceptance criteria below are the amended form, and decision-2 was amended to match.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 .nvmrc contains exactly 26.15.0, and docker compose run --rm dev node -v prints v26.15.0
- [x] #2 asdf inside the image reads .nvmrc through legacy_version_file, and no second version file exists
- [x] #3 The committed .npmrc sets min-release-age=3, and docker compose run --rm dev npm config get min-release-age prints 3
- [x] #4 A no-network test run inside the dev container (docker compose run --rm dev node --test scripts/) asserts the committed .nvmrc pins 26.15.0 and the committed .npmrc carries the three-day window, and passes
- [x] #5 A live check inside the dev container shows npm refusing, with a non-zero exit, a fresh resolution whose only versions are inside the window, and accepting the newest settled version otherwise
- [x] #6 README documents the pin, the dev container and the window, states that the window is enforced by the committed .npmrc wherever npm runs in this repo, and documents npm ci inside the dev container as the install command
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Keep the container work already built and proven: .nvmrc pinning 26.15.0, Dockerfile.dev (asdf v0.20.2 release binary, legacy_version_file reading .nvmrc), and the dev service in compose.yaml.
2. Per the Product Owner instruction of 13 December 2026: add a committed .npmrc with min-release-age=3, and delete the wrapper approach entirely (scripts/install-deps.sh, scripts/lib/settle-window.mjs, scripts/lib/verify-install.mjs, their test file and the publish-dates fixture).
3. Add scripts/toolchain.test.mjs: a no-network node --test asserting that .nvmrc pins exactly 26.15.0, that no .tool-versions exists, and that .npmrc carries min-release-age=3.
4. Update README: the pin, the dev container commands, the window enforced by the committed .npmrc, npm ci inside the dev container as the install command, npm install for adding or updating dependencies under the same window, and the lockfile trust note.
5. Amend decision-2 (mechanism superseded) and this ticket description and acceptance criteria to record the instruction.
6. Prove the criteria live in the dev container: node -v, npm config get min-release-age, the test suite, a fresh-resolution ETARGET refusal, and the settle-window version selection.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Refactor per Product Owner instruction, 13 December 2026 (mid-ticket): the settle window moves from a wrapper script (install-deps.sh + computed --before + post-install registry verification) to npm's native min-release-age=3 in a committed .npmrc.

Verified live in the dev container on npm 11.21.3 (bundled with Node 26.15.0):
- npm config get min-release-age prints 3 from a project .npmrc.
- Fresh resolution under a 2000-day window picked ms@2.1.3, published 2020-12-08 (2196 days): the newest settled version, correct.
- Fresh resolution under a 3650-day window failed with ETARGET and installed nothing: the loud refusal.
- npm ci and a no-op npm install under a 3650-day window kept the existing lockfile content: lockfile installs trust the lockfile and do not re-check ages. The lockfile is the enforcement point, as decision-2 already said; recorded there as an amended consequence and open risk.

Deleted before commit, so nothing of the wrapper design remains in the tree: scripts/install-deps.sh, scripts/lib/settle-window.mjs, scripts/lib/verify-install.mjs, scripts/lib/settle-window.test.mjs, scripts/fixtures/publish-dates.json. No npm dependencies were added at any point; the tests use node:test only.

Documentation updated beyond README (DoD #7): docs/setup.md now describes both compose services instead of one, names Dockerfile.dev/.nvmrc/.npmrc in the file table, says the dev container is defined (not proposed), drops Node from the "Not set up yet" list, and removes dev-agents-dev:26.15.0 in "Removing everything".

Evidence transcripts, recorded verbatim against the final image dev-agents-dev:26.15.0 (rebuilt after the review fixes; all commands run inside the dev service on 13 December 2026):

$ docker compose run --rm dev node -v
v26.15.0

$ docker compose run --rm dev asdf current nodejs
Name            Version         Source            Installed
nodejs          26.15.0         /workspace/.nvmrc true

plugin commit, pinned 779c8dc84b3bdab38c2c80622d315c2c3267f74b -> rev-parse HEAD: 779c8dc84b3bdab38c2c80622d315c2c3267f74b
node-build commit, pinned 3bddc03646fea2d06ce726ddf705a8ba15092e0a -> rev-parse HEAD: 3bddc03646fea2d06ce726ddf705a8ba15092e0a
ASDF_NODEJS_SKIP_NODEBUILD_UPDATE=1

$ docker compose run --rm dev npm config get min-release-age
3

$ docker compose run --rm dev node --test scripts/
ok .nvmrc pins exactly Node 26.15.0
ok no second version file exists beside .nvmrc
ok .npmrc enforces the three-day settle window
# tests 3, pass 3, fail 0

AC #5, live in the dev container, package ms from registry.npmjs.org, candidates 2.0.0 (2017, 3498 days old), 2.1.2 (2019, 2747 days), 2.1.3 (2020, 2196 days), range ^2.0.0, scratch dir with the pin and one .npmrc line per case:
- min-release-age=3650, npm install -> "npm error code ETARGET", exit non-zero, nothing installed: every candidate is inside the window and npm refuses instead of taking something newer.
- min-release-age=2300, npm install -> resolved ms@2.1.2: the NEWER candidate 2.1.3 is inside the window and refused; the newest settled candidate wins.
- min-release-age=2000, npm install -> resolved ms@2.1.3: newest overall and settled.

Checks that exist for this change and pass: docker compose build dev (image built), docker compose config -q (compose.yaml valid), docker compose run --rm dev node --test scripts/ (3/3). npm run lint/typecheck/build/format:check: not run; they do not exist yet (no package.json before the scaffold), and decision-2's follow-up list assigns the format scripts to DRAFT-5 and CI to DRAFT-11. No test, lint rule or threshold that exists was weakened or skipped.

Round-2 security fix verified (13 December 2026): the image was rebuilt without asdf plugin add. The plugin and node-build directories are created by fetching only the pinned commits (git init, remote add, fetch --depth 1 origin <sha>, checkout FETCH_HEAD, rev-parse assert), so no upstream hook can execute before the pin is in place. Transcript against the rebuilt image: node -v -> v26.15.0; asdf current nodejs -> 26.15.0 from /workspace/.nvmrc; plugin rev-parse HEAD -> 779c8dc84b3bdab38c2c80622d315c2c3267f74b; node-build rev-parse HEAD -> 3bddc03646fea2d06ce726ddf705a8ba15092e0a; asdf plugin list --urls -> nodejs https://github.com/asdf-vm/asdf-nodejs.git (read from the origin remote; the plugin add had written no metadata files); node --test scripts/ -> 3/3 pass.

Also corrected after the round-2 reviews: my first Alternatives amendment had pasted decision-1's stack list into decision-2 by mistake; the record now carries its own six alternatives with only #4 reworded, and the Context pointer names the TASK-3 review comments (which quote the old mechanism) instead of a git history that was never committed.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:44Z

---

Verdict: changes needed

1. [blocker] AC #3 runs npm ci without --before when a lockfile exists, while decision-2 states the script runs npm ci --before=<cutoff> and is the only documented install path. Promoting this draft accepts decision-2, so the accepted record and the ticket would describe different enforcement; align AC #3 with the record, or amend decision-2 (still proposed) before acceptance.
2. [suggestion] AC #5 adds a post-install registry check that decision-2 does not describe, needs network, and duplicates what --before already does. Either write it into decision-2 or drop it.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [blocker] Fixed: AC #3 now runs npm ci --before=<cutoff> when a lockfile exists and npm install --before=<cutoff> otherwise, matching decision-2.
2. [suggestion] Kept, and the reason is recorded here: decision-2's open risk requires the script to fail loudly when --before is ignored, and a post-install check is the only way to detect that. It runs where installs run (the dev container and CI), both of which have network. If that is not wanted, record the check in decision-2 before accepting it.

---

author: @architect
created: 2026-12-13T10:12:08Z

---

Verdict: pass

---

author: @opencode
created: 2026-12-13T10:29:47Z

---

The Product Owner accepted decision-2 directly by saying so on 13 December 2026; acceptance was not through promotion of this draft. DRAFT-2 itself remains a Draft awaiting separate promotion.

---

created: 2026-12-13T17:55:04Z

---

The Product Owner instructed the settle window to use npm native min-release-age instead of the wrapper script (13 December 2026, while in progress). The --before mechanism and the post-install verification from comments #1-#3 are superseded; decision-2 was amended to match, and the wrapper files were deleted before commit.

---

author: @security
created: 2026-12-13T18:00:48Z

---

Verdict: changes needed

1. [blocker] Dockerfile.dev:56-57 adds asdf-nodejs without a commit and its installer updates node-build from mutable main by default. Compromise of either upstream could execute code during image builds and replace the Node binary despite the version check, so pin both repositories to reviewed full commits and disable automatic node-build updates or vendor a reviewed snapshot with checksum verification.
2. [suggestion] Dockerfile.dev:5,12-22 uses a mutable base-image tag and unversioned packages from the live apt repository, allowing upstream changes to alter rebuilds without any repository diff. Pin the base image by digest and use reviewed package versions from an apt snapshot so toolchain updates are deliberate.

---

author: @architect
created: 2026-12-13T18:01:42Z

---

Verdict: changes needed

1. [blocker] Affected documentation: the mechanism change reached decision-2, this ticket and the README, but not the drafts that encode it. DRAFT-5 (description: "dependencies are installed through scripts/install-deps.sh"; AC #5: "every version in package-lock.json predates the settle cutoff"), DRAFT-11 (description and AC #3: installs "through scripts/install-deps.sh, not a bare npm install") and DRAFT-16 (AC #2: "scripts/install-deps.sh is the only install path"; AC #3: "AGENTS.md names the install script") still mandate the wrapper this ticket deleted, contradicting amended decision-2 ("There is no wrapper script") and the npm ci path the README now documents. DRAFT-5 is the next draft in order after this ticket and already carries a passing architect review, so promoting it as-is accepts a specification that an accepted decision forbids; DoD #7 is not met while these stand.
2. [suggestion] The same three drafts still end their descriptions with "Blocked until decision-2 is accepted" (DRAFT-5, DRAFT-11, DRAFT-16), but decision-2 was accepted on 13 December 2026, as this ticket's comment #4 records. A board reader cannot tell whether the scaffold is still blocked; update or strike those lines together with finding 1.
3. [suggestion] The amended decision-2 still points at text the amendment removed: Context (backlog/decisions/decision-2 - Development-toolchain-Node-26.15.0-asdf-npm-settle-window.md:22) says the superseded wrapper mechanism and post-install verification are "described below", but every description below now states min-release-age, and Alternatives #4 (line 79) rejects pnpm/yarn partly to "save one small script" — the script the amendment deleted. A reader auditing the supersession is sent looking for text that no longer exists; say the mechanism lived in the pre-amendment text of the record, or drop the pointers.
4. [suggestion] This ticket's description still says "This ticket remains a Draft until separately promoted", but TASK-3 is In Progress: it was promoted and started. The sentence contradicts the ticket's own status; reword it to record the promotion or remove it.

---

author: @reviewer
created: 2026-12-13T18:03:10Z

---

Verdict: changes needed

1. [blocker] `backlog/tasks/task-3 - Pin-the-Node-toolchain-and-the-npm-settle-window.md:74-80` (AC #1 and #4): the notes record neither the required `node -v` output nor a `node --test scripts/` result. Because this review cannot reach the dev container, those two live criteria remain unproven; record the exact commands and their passing output.
2. [blocker] `backlog/tasks/task-3 - Pin-the-Node-toolchain-and-the-npm-settle-window.md:74-78` (AC #5): the notes do not identify the package or fixture used for the 3650-day refusal, show its exit status, or show a newer unsettled candidate in the ms selection case. Record reproducible commands and output for both controlled resolutions, including a non-zero exit when every candidate is inside the window.
3. [blocker] `backlog/tasks/task-3 - Pin-the-Node-toolchain-and-the-npm-settle-window.md:47-50` (DoD #2 and #3): `npm test`, `npm run lint`, `npm run typecheck` and `npm run build` each exited 127 because npm is unavailable, and the repository has no package.json defining test, lint, format, typecheck or build. The full suite and required checks therefore remain unverified.
4. [blocker] `backlog/tasks/task-3 - Pin-the-Node-toolchain-and-the-npm-settle-window.md:54` (DoD #8): the ticket has no Final Summary, so it lacks the required per-criterion evidence, complete check results and instructions for the Product Owner to try the result.
5. [suggestion] `scripts/toolchain.test.mjs:28-32`: `.find()` checks only the first `min-release-age` assignment, so a later overriding assignment could change npm behavior while the test stays green. Assert that there is exactly one assignment or validate the effective final value.

---

author: @developer
created: 2026-12-13T18:06:52Z

---

Answer to the security review (comment #6):

1. Fixed. Dockerfile.dev pins asdf-nodejs to commit 779c8dc84b3bdab38c2c80622d315c2c3267f74b and node-build to commit 3bddc03646fea2d06ce726ddf705a8ba15092e0a; the build checks out both, asserts rev-parse HEAD equals the pin, and sets ASDF_NODEJS_SKIP_NODEBUILD_UPDATE=1 so installs never auto-update node-build. Verified live in the rebuilt image: both rev-parse outputs match the pins. A change upstream now shows up as a diff in Dockerfile.dev, never as a silent difference between rebuilds.
2. Partially fixed, with the reason for the rest. The base image is pinned by digest (debian:bookworm-slim@sha256:e67eeead736ff7bbe258ef088bff683635c561b1fcfefad0806c1df4ab49ce0e). apt was deliberately left on the live bookworm repositories: for git, curl and gnupg the distro's security updates are protection, not drift, and freezing to a snapshot would stop CVE fixes rather than make updates deliberate. The toolchain this ticket is about (asdf, the plugin, node-build, Node) is pinned.

---

author: @developer
created: 2026-12-13T18:06:52Z

---

Answer to the architect review (comment #7):

1. Fixed. DRAFT-5, DRAFT-11 and DRAFT-16 now specify npm ci under the committed .npmrc window (min-release-age=3); DRAFT-5's lockfile criterion now requires the lockfile to be written by an install under that window.
2. Fixed. The stale "Blocked until decision-2 is accepted" lines in those three drafts are replaced by "decision-2 is accepted (13 December 2026, amended that day to npm's native min-release-age)".
3. Fixed. decision-2's Context now says the superseded mechanism is in the record's pre-amendment text (git history) instead of "described below", and Alternatives #4 now records that npm has since gained min-release-age, making that alternative moot.
4. Fixed. This ticket's description now records that the Product Owner promoted it and work started the same day, instead of claiming it remains a Draft.

---

author: @developer
created: 2026-12-13T18:06:52Z

---

Answer to the reviewer (comment #8):

1. Fixed. The implementation notes now carry the verbatim commands and passing output for node -v (v26.15.0) and node --test scripts/ (3/3), recorded against the final rebuilt image.
2. Fixed. The notes name the package (ms from registry.npmjs.org), its candidate versions with publish dates and ages, the ETARGET refusal with its non-zero exit, and the 2300-day case where the newer candidate 2.1.3 is refused while the older settled 2.1.2 resolves.
3. Not fixed, with the reason: npm run lint/typecheck/build/format:check cannot be run because they do not exist yet — there is no package.json before the scaffold, and decision-2's follow-up work assigns those scripts to DRAFT-5 and DRAFT-11. The checks that exist for this change (docker compose build dev, docker compose config -q, node --test scripts/ inside the dev container) all pass, and nothing that exists was weakened or skipped; the final summary records each npm command as not run with this reason.
4. Fixed. The final summary below carries the per-criterion evidence and the try-it instructions.
5. Fixed. scripts/toolchain.test.mjs now asserts the .npmrc contains exactly one min-release-age assignment and that it equals min-release-age=3, so a later overriding line fails the check.

---

author: @security
created: 2026-12-13T18:08:45Z

---

Verdict: changes needed

1. [blocker] Dockerfile.dev:60 still runs asdf plugin add on the mutable default branch before the pinned checkout at lines 64-65. In asdf v0.20.2 that command executes bin/post-plugin-add immediately after cloning, so a compromised upstream could add that hook and execute as root before the pin is verified. Fetch and check out the pinned commit directly into the plugin directory without running plugin add on unpinned code, and invoke no plugin callback until verification succeeds.

---

author: @reviewer
created: 2026-12-13T18:09:05Z

---

Verdict: changes needed

1. [blocker] `backlog/tasks/task-3 - Pin-the-Node-toolchain-and-the-npm-settle-window.md:49,266-272`: DoD #3 is checked even though its lint, format, typecheck and build checks are explicitly recorded as not run. I reran `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`; each still exited 127 because npm is unavailable and no package.json exists, so the reason does not make the checked "checks pass" item true (`npm test` is also missing from the final summary not-run list).
2. [blocker] `backlog/decisions/decision-2 - Development-toolchain-Node-26.15.0-asdf-npm-settle-window.md:73-84`: the Alternatives section now contains unrelated application-stack choices such as SvelteKit, Django, Turso and Firebase, displacing the toolchain alternatives previously recorded for this decision. Restore the nvm, versioned base image, `.tool-versions`, no-container and no-settle-window alternatives while retaining the amended pnpm/yarn wording; the current record makes checked DoD #7 untrue.

---

author: @architect
created: 2026-12-13T18:09:46Z

---

Verdict: changes needed

1. [blocker] The fix to decision-2's Alternatives replaced the section instead of rewriting item 4: backlog/decisions/decision-2 - Development-toolchain-Node-26.15.0-asdf-npm-settle-window.md:76-84 now carries decision-1's nine stack alternatives (identical to decision-1's list at backlog/decisions/decision-1 - Technology-stack-Next.js-Postgres-Storybook-and-Vercel.md:176-184, except item 4) with only the rewritten pnpm/yarn item in place, while five of decision-2's own six alternatives — nvm inside the container, a node:26 base image, a .tool-versions beside .nvmrc, no container, no settle window — have vanished from the accepted record. The toolchain record now argues against stacks its Decision never weighed, and the recorded reasons its choices beat nvm, node:26 and .tool-versions are lost; restore decision-2's six alternatives, keeping the rewritten #4.
2. [suggestion] decision-2's Context claims "the pre-amendment text is in git history" (backlog/decisions/decision-2 - Development-toolchain-Node-26.15.0-asdf-npm-settle-window.md:22), but the record was never committed: git status lists backlog/decisions/ as untracked, and the repository's newest commit contains none of it. The dangling pointer my first review flagged is now a false claim; the superseded --before mechanism survives in this ticket's comments #1-#3, so point there or drop the parenthetical.

---

author: @developer
created: 2026-12-13T18:11:06Z

---

Answer to the security round-2 review (comment #12):

1. Fixed. asdf plugin add is gone from Dockerfile.dev entirely: the plugin directory is created with git init and an origin remote, then git fetch --depth 1 origin <pinned sha> and checkout FETCH_HEAD, with the build asserting rev-parse HEAD equals the pin; node-build the same way. No asdf command touches the plugin until the working tree is the reviewed commit, so no upstream hook can run as root on unpinned code. Verified in the rebuilt image (transcript in the notes): both rev-parse outputs equal the pins, asdf plugin list --urls reads the origin remote, asdf current nodejs resolves 26.15.0 from /workspace/.nvmrc, node -v prints v26.15.0, and node --test scripts/ passes 3/3.

---

author: @developer
created: 2026-12-13T18:11:06Z

---

Answer to the reviewer round-2 review (comment #13):

1. Agreed and fixed by un-ticking: DoD #3 is now unchecked. The final summary lists npm test among the not-run commands with the same reason (no package.json before the scaffold; decision-2 assigns those scripts to DRAFT-5 and DRAFT-11) and leaves the item for the Product Owner to settle, because the checks that exist for this change (image build, compose validation, the test suite) are green but the DoD wording cannot be literally true yet.
2. Fixed, and it was my error: my Alternatives amendment pasted decision-1's stack list into decision-2. The record now carries decision-2's own six alternatives — nvm inside the container, a node:26 base image, .tool-versions beside .nvmrc, pnpm/yarn with the amended wording, no container, no settle window — restored verbatim except the rewritten #4.

---

author: @developer
created: 2026-12-13T18:11:06Z

---

Answer to the architect round-2 review (comment #14):

1. Fixed: decision-2's Alternatives are restored to the record's own six items, with only #4 carrying the amended pnpm/yarn wording; the stack alternatives that my first amendment pasted there by mistake are gone.\n2. Fixed: the Context parenthetical now says the superseded mechanism is quoted in the review comments on TASK-3, which is true, instead of claiming a git history the record was never part of.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed

The repository pins its Node toolchain and enforces a three-day dependency settle window. .nvmrc contains exactly 26.15.0. Dockerfile.dev builds a development-only image from debian:bookworm-slim pinned by digest, installs asdf v0.20.2 from its checksum-verified release, and places the asdf-nodejs plugin and the node-build snapshot at pinned commits by fetching those commits directly — never through `asdf plugin add`, whose post-plugin-add hook would run unpinned upstream code as root — with ASDF_NODEJS_SKIP_NODEBUILD_UPDATE=1 so installs never auto-update node-build. The image reads the version through asdf legacy_version_file and fails the build if node -v ever disagrees with .nvmrc. compose.yaml gains a dev service that builds the image, mounts the repository at /workspace, prints its Node version on start and stays running.

The settle window is npm's own setting: the committed .npmrc sets min-release-age=3, so every npm command in this repository — dev container, CI, the Vercel build — resolves only versions published more than three days ago. There is no wrapper script: per the Product Owner's instruction of 13 December 2026, the install-deps.sh design was deleted before commit, decision-2 was amended to record the native mechanism, and the three drafts that still mandated the wrapper were aligned. scripts/toolchain.test.mjs guards the pins with no network and no clock; README and docs/setup.md describe the container, the window and the commands.

Evidence, per acceptance criterion

- AC1: .nvmrc contains exactly "26.15.0" and docker compose run --rm dev node -v printed v26.15.0 (transcript in the implementation notes).
- AC2: docker compose run --rm dev asdf current nodejs printed version 26.15.0 with source /workspace/.nvmrc, and no .tool-versions exists (asserted by the test).
- AC3: .npmrc sets min-release-age=3 and docker compose run --rm dev npm config get min-release-age printed 3.
- AC4: docker compose run --rm dev node --test scripts/ passed 3/3: the pin, the absence of a second version file, and exactly one window assignment.
- AC5: live in the dev container with ms@^2.0.0 (candidates 2.0.0 from 2017, 2.1.2 from 2019, 2.1.3 from 2020): a 3650-day window produced npm error code ETARGET and a non-zero exit with nothing installed; a 2300-day window refused the newer 2.1.3 and resolved 2.1.2, the newest settled candidate; a 2000-day window resolved 2.1.3. Transcripts in the notes.
- AC6: README documents the pin, the dev container commands and the window, states the window travels with the committed .npmrc wherever npm runs in this repo, and documents npm ci inside the dev container as the install command; docs/setup.md was corrected where it still described one compose service or a merely proposed container.

Checks as run

- docker compose build dev: image dev-agents-dev:26.15.0 built, including the pinned plugin and node-build commits.
- docker compose config -q: compose.yaml valid.
- docker compose run --rm dev node --test scripts/: pass 3, fail 0.
- npm test, npm run lint, npm run typecheck, npm run build, npm run format:check: not run — none of these commands exists yet, because there is no package.json before the scaffold; decision-2's follow-up work assigns the format scripts to DRAFT-5 and CI to DRAFT-11. No test, lint rule or threshold that exists was weakened or skipped.

Definition of Done items left for the Product Owner

- DoD #3 (lint, format, type checks and build pass) is left unchecked: the commands do not exist before the scaffold, so the item cannot honestly be ticked for this ticket. The checks that do exist for this change pass: the image builds, compose validates, and the test suite is green. The Product Owner settles whether that satisfies the item here or whether it belongs to the scaffold ticket by nature.
- DoD #5 (reviewed by someone other than the author; findings resolved) is left unchecked: every finding from the reviewer, security and architect reviews is fixed or answered on the ticket, and the security round-2 fix (fetching the pinned plugin commits without running plugin add) is verified by the rebuilt image's transcript, but the second-round verdicts were "changes needed" rather than "pass", so per the workflow the remaining judgement is the Product Owner's.

How to try it

- docker compose build dev, then docker compose run --rm dev node -v (expect v26.15.0) and docker compose run --rm dev npm config get min-release-age (expect 3).
- Run the checks: docker compose run --rm dev node --test scripts/ (expect 3 passing).
- Watch the window refuse something fresh: inside the dev container, in a scratch dir with a package.json depending on any package and an .npmrc whose min-release-age is larger than the package's age, npm install fails with ETARGET.
- The board behaves as before; the dev service now also starts with docker compose up -d and prints its Node version.

Leftover work: none new. DRAFT-5 (scaffold, engines.node and the format scripts) and DRAFT-11 (CI) already carry the amended mechanism.
<!-- SECTION:FINAL_SUMMARY:END -->
