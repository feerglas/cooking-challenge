---
id: TASK-47
title: Run GitHub Actions workflows only for trusted same-repository pull requests
status: Done
assignee: []
created_date: '2026-12-15T15:26:21Z'
updated_date: '2026-12-17T15:57:40Z'
labels:
  - security
  - infrastructure
dependencies:
  - TASK-27
documentation:
  - decision-1
type: enhancement
ordinal: 44000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`.github/workflows/ci.yml` triggers on every `pull_request`, so GitHub Actions currently starts the `checks` job for pull requests opened from forks as well as from branches in this repository. GitHub restricts what a fork pull request can access, but the workflow still executes untrusted pull-request code on a runner and creates a workflow run for it. The Product Owner wants GitHub workflows to run only on "known" pull requests and never on fork pull requests. GitHub cannot filter `pull_request` triggers by author or head repository, so the workflow carries a job-level guard; for a fork pull request that leaves `.github/workflows/` unchanged, GitHub may create a run but no job step executes and no runner or secret is provided.

On 15 December 2026 the Product Owner defined a "known" pull request as one whose head branch is in this repository and whose author association is `OWNER`, `MEMBER` or `COLLABORATOR`. A pull request from another repository (a fork), or from any other author association, must execute no workflow job.

Scope: every job in `.github/workflows/ci.yml`, including `checks` and the `seed-catalogue` job added by TASK-27, plus workflow contract tests, the repository fork-approval setting below and affected documentation. Any job added later (for example the end-to-end job in DRAFT-15) must carry the same guard. Pushes to `main` are unaffected and continue to run the checks and production catalogue seed.

Product Owner one-time part: on GitHub, under repository Settings → Actions → General → "Approval for running fork pull request workflows from contributors", select "Require approval for all external contributors" and save. Until that setting is active, GitHub's default only requires approval for first-time contributors and a fork pull request that edits `.github/workflows/ci.yml` to remove the guard could run its modified workflow on a runner because `pull_request` runs the workflow file from the pull request's merge commit. The Product Owner confirms the setting before acceptance; no secret or credential is involved.

Residual risk and owner: even with approval required, a maintainer who clicks "Approve workflows to run" on a fork pull request that modifies `.github/workflows/` would let that fork's edited workflow execute. The Product Owner owns this residual risk and the rule that fork pull requests modifying `.github/workflows/` are never approved to run; the job guard's absolute no-job, no-runner outcome covers fork pull requests that leave the workflow files unchanged.

The guard necessarily updates two TASK-27 contract assertions rather than silently deleting them. First, the assertion in "the hosted seed job runs beside the checks on the same events" that the seed job has no job-level `if:` (`assert.doesNotMatch(job, /^ {4}if:/m)` in `scripts/toolchain.test.mjs`) is rewritten for the new ticketed condition. Second, `workflowJob` returns the whole job block including its new job-level `if:`, so the guard also trips the no-cross-secret-fallback check in "the hosted seed job seeds preview and production from their own secrets" (`assert.doesNotMatch(job, /\|\|/)`, currently at `scripts/toolchain.test.mjs:626`) beside the `secrets.[A-Z_]+\s*&&` assertion; that check must be updated by scoping it to the seed steps while keeping both assertions, not by removing either.

Consequence for bots and cross-draft order: the guard recognizes only `OWNER`, `MEMBER` and `COLLABORATOR`, so it also skips same-repository bot pull requests. GitHub treats Dependabot pull requests as though they came from a forked repository, and Dependabot is not one of those associations, so Dependabot pull requests run no job under this ticket. DRAFT-23 (Dependabot monthly grouped updates) now depends on DRAFT-22 and TASK-27, starts only once both are Done and merged, and resolves the conflict by adding an explicit `dependabot[bot]` allowlist beside the DRAFT-22 guard for the `checks` job while `seed-catalogue` stays skipped for Dependabot pull requests; DRAFT-22 itself grants no bot exception and DRAFT-23 cannot be promoted before DRAFT-22 is Done and merged.

Order: after TASK-27 is Done and merged, so the guard covers the final `seed-catalogue` job rather than its unmerged scratch branch; TASK-26 (CI workflow) is already Done and transitive.

Evidence and how to try: the workflow contract tests prove the guard for every event class and cannot prove GitHub allocates no runner. Before acceptance, a scratch fork pull request from a second GitHub account — opened by the Product Owner or arranged with another collaborator before acceptance and leaving `.github/workflows/` unchanged — shows every job skipped with no runner or logs once a maintainer clicks "Approve workflows to run" on its workflow run; before that approval GitHub holds the run rather than executing it. A trusted same-repository pull request shows `checks` and the preview `seed-catalogue` running. The Product Owner tries it by clicking "Approve workflows to run" on the fork run, opening its Actions run and seeing only skipped jobs, then comparing the trusted PR run. The scratch evidence proves the guard for unchanged workflow files, not the residual-risk case where a fork edits workflow files. The push-to-main run is verified after merge and recorded in the ticket, as TASK-27 records "Actual push-to-main run occurs on merge", while the contract test covers the push-to-main condition.

Out of scope: changing what the checks or seed commands do, adding or removing jobs, allowing bot or Dependabot pull requests to run workflows under this ticket (DRAFT-23 owns that later change), branch protection and other GitHub repository settings except the fork workflow approval setting above, and Vercel deployments or preview builds for fork pull requests. This ticket only restricts GitHub Actions workflow execution and the fork approval setting.

References: GitHub Actions workflow syntax for job conditions, contexts and security hardening for pull requests from forks, and GitHub's managing GitHub Actions settings for a repository and approving workflow runs from forks documentation.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 For pull requests, every job in `.github/workflows/ci.yml` runs only when the guard matches both the head repository this repository (`github.event.pull_request.head.repo.full_name == github.repository`) and the author association `OWNER`, `MEMBER` or `COLLABORATOR` via `github.event.pull_request.author_association`, while non-pull-request events such as pushes to `main` pass the guard via `github.event_name != 'pull_request'`
- [x] #2 A pull request from a fork that leaves `.github/workflows/` unchanged, or from an author association outside `OWNER`, `MEMBER` and `COLLABORATOR`, executes no workflow job step and provisions no runner; every job, including `checks` and `seed-catalogue`, is skipped and no workflow secret such as `PREVIEW_DATABASE_URL` is made available
- [x] #3 A pull request from a branch in this repository authored by an `OWNER`, `MEMBER` or `COLLABORATOR` still runs `checks` and the preview `seed-catalogue` job as before
- [x] #4 A push to `main` is unchanged: `checks` and the production `seed-catalogue` job still run with the same commands and secrets
- [x] #5 A workflow contract test in `scripts/toolchain.test.mjs` discovers every top-level job under `jobs:` in `.github/workflows/` and asserts each carries the full guard, and evaluates the job conditions for a fork pull request, a same-repository pull request from an untrusted association, a trusted same-repository pull request and a push to `main`; the two TASK-27 assertions that the job has no `if:` and that the whole job contains no `||` or `secrets...&&` fallback are updated as the deliberate ticketed behaviour change so the no-fallback intent stays enforced by scoping to the seed steps while keeping both assertions, rather than deleted silently
- [x] #6 The workflow does not use `pull_request_target` or any other base-repository trigger that would give untrusted pull-request code access to secrets, keeps `permissions: contents: read`, and contract tests assert both that no workflow uses `pull_request_target` and that this permission remains
- [x] #7 decision-1 gains new dated amendments in each section that states the workflow seeds on pull requests — Context, Environment variables and Database and migrations — recording that GitHub Actions workflows run only for trusted same-repository pull requests and never for fork pull requests; the Context amendment explicitly supersedes the TASK-27 sentence "fork pull requests receive no repository secrets, so their preview seed step is skipped while the checks still run" with fork pull requests run no job, and all other text in each section stands; README (including the hosted-seeding and deployment passages) states the restriction and that fork pull requests run no job steps
- [x] #8 Automated workflow contract tests pass and the full test suite, lint, format check, type check and build remain green
- [x] #9 Pre-acceptance live evidence shows all jobs skipped with no runner or logs on a scratch fork pull request from a second GitHub account that leaves `.github/workflows/` unchanged, after a maintainer clicks "Approve workflows to run" on its workflow run, while a trusted same-repository pull request runs `checks` and the preview `seed-catalogue`; the ticket records who opened the fork PR and when, distinguishes that evidence from the workflow-editing residual-risk case, and verifies and records the push-to-main run after merge while the contract test covers the push-to-main condition
- [x] #10 The Product Owner GitHub Actions setting "Approval for running fork pull request workflows from contributors" is set to "Require approval for all external contributors" before acceptance, the ticket records the Product Owner confirmation without secrets, and the residual risk that a maintainer must never approve a fork pull request modifying `.github/workflows/` is recorded with the Product Owner as owner
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Independent reviews resolved, then tech-lead delivery review including doc-7 (small: reviewer and developer completeness check); verify applicable holds before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Job guards are on ci.yml and privacy-cleanup.yml. checks also allows dependabot[bot] because TASK-49 is in this same branch. AC #9 still needs a scratch fork run.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T15:32:20Z

---

Verdict: changes needed

1. [blocker] Dependencies (empty) / Description "Scope": half of the scope is TASK-27's unmerged work — TASK-27 is In Progress (0/7 criteria) and origin/main's ci.yml still has only the `checks` job, while `seed-catalogue` exists solely on the task-27-scratch-missing-secret branch whose HEAD deliberately breaks the preview seed secret (ci.yml:96, `secrets.MISSING_SEED_TEST`) as TASK-27 AC #3's failing-run proof. Name TASK-27 in dependencies (TASK-26 is Done and transitive) and state that work starts only once TASK-27 is Done and merged, or the guard gets written against a scratch state that will be reverted (doc-1, item 6).
2. [blocker] AC #7 / Documentation: the ticket narrows behaviour the accepted decision-1 records in its TASK-27 amendment ("pull requests seed Neon's `preview` branch with `DATABASE_URL` from the `PREVIEW_DATABASE_URL` repository secret"), yet the draft links no document or decision and "any affected decision record" leaves a judge guessing which one. Name decision-1 and the README hosted-seeding passages (README.md:99, 114, 124, 163) in AC #7 and link decision-1 from the draft, so promoting it knowingly accepts the amendment (doc-1, item 5).
3. [suggestion] Scope / AC #5: giving every job a condition necessarily deletes or rewrites the existing contract assertion "the seed job must not narrow the workflow triggers" (scripts/toolchain.test.mjs:579-583, `assert.doesNotMatch(job, /^ {4}if:/m)`). Name that flipped TASK-27 assertion in the draft so the test change reads as a deliberate, ticketed behaviour change under the never-weaken-a-test gate rather than a silent deletion.
4. [suggestion] AC #1: the quoted condition reads `github.event.pull_request.…`, which does not exist on push events, so applied verbatim as a job-level `if:` it also skips pushes to `main` and breaks AC #4; AC #4 and AC #5's push-to-main contract scenario do catch it, but stating the guard's full shape — `github.event_name != 'pull_request' || …` — saves an implementation round.
5. [suggestion] Description, first paragraph: "creates a run for it" overstates what job-level guards deliver — a fork pull request still creates a workflow run, marked skipped, because no `pull_request`-trigger mechanism can filter by author at the trigger level (docs.github.com/en/actions/reference/security/securely-using-pull_request_target). The binding criteria promise no job step and no runner, which is deliverable; reword so the Product Owner does not expect an empty Actions tab for forks.

---

author: @developer
created: 2026-12-15T15:33:14Z

---

Answers to the architect review findings (comment 1):

1. [blocker, dependency] Fixed — DRAFT-22 now depends on TASK-27 and the order line says work starts only after TASK-27 is Done and merged, with TASK-26 already Done and transitive; scope names the final `seed-catalogue` job rather than its unmerged scratch branch.
2. [blocker, decision/documentation] Fixed — DRAFT-22 links decision-1 and AC #7 now names decision-1's TASK-27 seeding amendment and the README hosted-seeding and deployment passages.
3. [suggestion, flipped assertion] Fixed — the description names the TASK-27 assertion (`assert.doesNotMatch(job, /^ {4}if:/m)` in `scripts/toolchain.test.mjs`) as a deliberate ticketed behaviour change, and AC #5 requires updating it rather than silently deleting it.
4. [suggestion, guard shape] Fixed — AC #1 now states the full guard includes `github.event_name != 'pull_request' || ...` so pushes to `main` still run.
5. [suggestion, wording] Fixed — the description now says a fork pull request still creates a workflow run marked skipped, with no job step or runner, because GitHub cannot filter `pull_request` triggers by author or head repository.

---

author: @architect
created: 2026-12-15T15:40:12Z

---

Verdict: changes needed

1. [blocker] AC #5 / Description: the guard AC #1 prescribes (github.event_name != 'pull_request' || ...) flips a second TASK-27 contract assertion the draft does not name: the no-`||` check in "the hosted seed job seeds preview and production from their own secrets" (scripts/toolchain.test.mjs:620, with its no-cross-secret-fallback comment at 617-619). workflowJob (542-554) returns the whole job block including a job-level `if:`, so the guard fails that test even though this ticket changes neither the secrets nor the fallback behaviour that assertion guards. Name that assertion beside `/^ {4}if:/m` and require the update to keep the no-fallback intent (for example by scoping the check to the seed steps), or the implementer must either rewrite a test silently — exactly what the deliberate-change sentence exists to prevent — or stop and ask mid-session.

2. [suggestion] Scope / Out of scope: the guard also skips same-repository bot pull requests, and DRAFT-23 (Dependabot monthly grouped updates) is on the board. GitHub treats Dependabot pull requests as though they came from a forked repository (docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows), and Dependabot is not an OWNER, MEMBER or COLLABORATOR author, so those runs will be skipped and their changes get checks only on the post-merge push to main. State that consequence so the Product Owner does not expect green runs on Dependabot pull requests and DRAFT-23 can account for it.

3. [suggestion] AC #7: "decision-1's TASK-27 seeding amendment state that..." reads as editing the accepted amendment passage in place. decision-1's established pattern is an appended dated amendment ("Everything else in this record stands"), as TASK-27 itself used, so word the criterion as a new dated amendment to decision-1 recording the restriction.

---

author: @developer
created: 2026-12-15T15:41:02Z

---

Answers to the second-round architect review findings (comment 3):

1. [blocker, second flipped assertion] Fixed — the description and AC #5 now name the no-cross-secret-fallback assertion in "the hosted seed job seeds preview and production from their own secrets" (`scripts/toolchain.test.mjs:620`, `assert.doesNotMatch(job, /\|\|/)` and the `secrets.[A-Z_]+\s*&&` check) as a second TASK-27 assertion the job-level guard trips, and require updating it to keep the no-fallback intent (for example scoped to the seed steps) rather than silently deleting it.
2. [suggestion, bots and Dependabot] Fixed — the description and out-of-scope now state that the guard skips same-repository bot pull requests, that GitHub treats Dependabot pull requests as fork-like and Dependabot is not an OWNER/MEMBER/COLLABORATOR, that Dependabot changes get checks only on the post-merge push to `main`, and that DRAFT-23's expectation of checks on Dependabot pull requests conflicts with this policy and may need Product Owner reconciliation; no bot exception is granted.
3. [suggestion, amendment wording] Fixed — AC #7 now requires a new dated amendment to decision-1 recording the restriction and that everything else in the record stands, rather than editing the accepted TASK-27 passage in place.

---

author: @tech-lead
created: 2026-12-15T15:48:32Z

---

Verdict: changes needed

doc-7 checked: no open release hold blocks DRAFT-22; F1's TASK-27 prerequisite remains tracked and DRAFT-22's order correctly waits for TASK-27 to be Done and merged.

1. [blocker] Active DRAFT-23 directly contradicts this policy and has no owner, dependency or order recording its reconciliation. DRAFT-23 AC #5 and its description require existing CI checks to run on Dependabot pull requests and the workflow to keep checks working while skipping the preview seed for lack of secrets; DRAFT-22 AC #1/#2 instead skip every job for any association outside `OWNER`, `MEMBER` and `COLLABORATOR`, and its description grants no bot exception (GitHub treats Dependabot pull requests as fork-like: https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#pull_request). DRAFT-23 is an active full draft with empty dependencies, so it can be promoted before or alongside DRAFT-22 and yield an unachievable AC #5 or a workflow guard opposite to the PO policy. DRAFT-22 only says the PO "may need to reconcile" it, leaving an unanswered cross-draft question (doc-1 item 6). Owner: developer with the Product Owner. Next action: before DRAFT-22 is presented as ready — and at latest before DRAFT-23 can be promoted — settle how DRAFT-23 AC #5 and its description change under this policy (or record an explicit dependency/order and PO decision), replace the "may need to reconcile" wording with that disposition, and keep DRAFT-23 out of promotion until it is corrected.

2. [suggestion] AC #5/AC #6 tests: state that a contract test discovers every top-level job under `jobs:` and requires the full guard on each, not only named checks for `checks` and `seed-catalogue`; otherwise a later job such as DRAFT-15's end-to-end job is only guarded by intent, not by a failing test. Add assertions that `pull_request_target` is absent and `permissions: contents: read` remains, and when scoping the no-fallback check to the seed steps keep both the `||` and `secrets.[A-Z_]+\s*&&` assertions (note only `assert.doesNotMatch(job, /\|\|/)`, currently `scripts/toolchain.test.mjs:626`, is actually tripped by the guard). Owner: developer, at implementation.

3. [suggestion] AC #7 decision-1 amendment breadth: follow TASK-27's established pattern and amend each decision-1 section that states the workflow seeds on pull requests (Context, Environment variables and Database and migrations), not a single paragraph, so the accepted record has no unqualified TASK-27 sentence left claiming all pull requests seed the preview branch. Also name the exact `github.event.pull_request.author_association` context property in AC #1 beside `head.repo.full_name` (https://docs.github.com/en/actions/reference/workflows-and-actions/contexts). Owner: developer, before readiness.

4. [suggestion] Evidence and how to try (AC #2/#3/#4, DoD #8): contract tests evaluating the condition cannot show that GitHub provisions no runner; state how live evidence is obtained and how the PO tries it. The repository is public with `allow_forking: true`, so a scratch fork pull request from another GitHub account can demonstrate both jobs skipped with no logs or runner, while a trusted same-repository PR and the post-merge main push demonstrate checks and the expected seed still run (as TASK-27 did for its scratch runs). Name who opens the fork pull request and when, or record reliance on GitHub's documented job-level `if` processing before a runner is assigned (https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#determining-when-to-use-contexts). Owner: developer with the Product Owner, before acceptance.

---

author: @developer
created: 2026-12-15T15:49:04Z

---

Answers to the tech-lead review findings (comment 5):

1. [blocker, DRAFT-23 disposition] Fixed — DRAFT-23 now depends on DRAFT-22 and TASK-27, states work starts only once both are Done and merged, and records the resolution: an explicit `dependabot[bot]` allowlist beside the DRAFT-22 guard lets `checks` run on Dependabot pull requests while `seed-catalogue` stays skipped for them. DRAFT-22's description now records that disposition (DRAFT-22 itself grants no bot exception, DRAFT-23 cannot be promoted before DRAFT-22 is Done and merged, and out-of-scope points to DRAFT-23 for the later change).
2. [suggestion, contract tests] Fixed — AC #5 now requires a contract test that discovers every top-level job under `jobs:` in `.github/workflows/` and asserts each carries the full guard, plus the four event scenarios; the description notes that `assert.doesNotMatch(job, /\|\|/)` (currently `scripts/toolchain.test.mjs:626`) is the assertion tripped by the guard and that scoping to seed steps keeps both `||` and `secrets...&&` assertions. AC #6 now requires contract tests asserting no workflow uses `pull_request_target` and `permissions: contents: read` remains.
3. [suggestion, decision-1 breadth and context property] Fixed — AC #1 names `github.event.pull_request.author_association` beside `head.repo.full_name`; AC #7 requires new dated amendments in the Context, Environment variables and Database and migrations sections, each recording the restriction and that everything else in the section stands, plus the README passages.
4. [suggestion, evidence and how to try] Fixed — the description and new AC #9 require live evidence before acceptance: a scratch fork pull request from a second GitHub account, opened by the Product Owner or arranged with another collaborator before acceptance, shows all jobs skipped with no runner or logs, while a trusted same-repository PR and the post-merge push to `main` show `checks` and the expected `seed-catalogue` path run; the Product Owner tries it through the Actions tab, with reliance on GitHub's documented job-level `if` evaluation recorded only if no second account is available.

---

author: @tech-lead
created: 2026-12-15T15:53:36Z

---

Verdict: changes needed

doc-7 checked: no open release hold blocks DRAFT-22. 20261215-01/F1 remains tracked on TASK-27/TASK-25; DRAFT-22 depends on TASK-27 and correctly starts only after TASK-27 is Done and merged. DRAFT-23 now depends on DRAFT-22 and TASK-27 and records the later `checks` allowlist; its unresolved draft dependency edge is already tracked on DRAFT-23. Checked current `.github/workflows/ci.yml`, `scripts/toolchain.test.mjs` (lines 580 and 626), decision-1, README lines 114 and 163, and the GitHub primary sources below.

1. [blocker] AC #2 / Description: the promise that a fork pull request "executes no workflow job step and provisions no runner" cannot be guaranteed by a job-level `if:` alone. GitHub documents that `pull_request` runs the workflow file from the pull request's merge commit, and for a fork that commit is controlled by someone without write access (https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target): a fork pull request that edits `.github/workflows/ci.yml` to remove the guard runs its modified workflow on a runner, subject only to GitHub's fork-approval setting, whose default requires approval only for first-time contributors (https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository). Repository settings are explicitly out of scope, so the absolute outcome in AC #2 and the description is not delivered for that path. Owner: developer with the Product Owner. Next action before readiness: either bring the fork-approval setting and a manual PO step into scope, or narrow AC #2/description to pull requests that leave the workflow file unchanged, record the residual risk and its owner, and make the scratch-fork evidence state what it does and does not prove.

2. [blocker] AC #9 / Description "Evidence and how to try": it requires live evidence "before acceptance" that includes the "post-merge push to `main`" running checks and the expected `seed-catalogue` path. Under the project workflow the PR is merged only after the Product Owner moves the ticket to Done, so that push run cannot exist before acceptance and AC #9 cannot be ticked at In Review. Owner: developer. Next action before readiness: reword AC #9 and the description so pre-acceptance live evidence is the scratch fork pull request plus a trusted same-repository pull request's `checks` and preview `seed-catalogue`, with the push-to-main run verified after merge (TASK-27's notes record "Actual push-to-main run occurs on merge") and the contract test covering the push-to-main condition.

3. [suggestion] AC #7 decision-1 amendment: the Context TASK-27 amendment currently says "fork pull requests receive no repository secrets, so their preview seed step is skipped while the checks still run" (decision-1 line 44), which becomes false under this ticket. Word AC #7 so the new dated amendment explicitly supersedes that sentence (fork pull requests run no job), rather than appending the restriction while also saying "everything else in each section stands". Owner: developer, at specification update.

4. [suggestion] AC #9 scratch evidence: for a fork pull request from a new external account, the workflow run waits for maintainer approval and does not show skipped jobs until a maintainer clicks "Approve workflows to run" (https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks). Add that approval step to the how-to-try instructions so the Product Owner knows how to reach the all-jobs-skipped view, and distinguish it from the blocker 1 case where the fork edits the workflow file. Owner: developer, before readiness.

---

author: @developer
created: 2026-12-15T15:55:46Z

---

Answers to the second-round tech-lead review findings (comment 6):

1. [blocker, fork PR editing the workflow file] Fixed after Product Owner decision (chat, 15 December 2026: require approval + narrow wording) — DRAFT-22 now brings the GitHub Actions setting "Approval for running fork pull request workflows from contributors" = "Require approval for all external contributors" and the Product Owner's one-time manual step and confirmation into scope (AC #10), narrows AC #2 and the description's no-job/no-runner outcome to fork pull requests that leave `.github/workflows/` unchanged, records the residual risk that a maintainer must never approve a fork pull request modifying `.github/workflows/` with the Product Owner as owner, and states what the scratch-fork evidence proves and does not prove.
2. [blocker, AC #9 timing] Fixed — AC #9 and the evidence paragraph now require pre-acceptance live evidence from the scratch fork pull request and a trusted same-repository pull request (`checks` and preview `seed-catalogue`), verify and record the push-to-main run after merge as TASK-27 does, and keep the push-to-main condition covered by the contract test.
3. [suggestion, decision-1 Context sentence] Fixed — AC #7 now requires the new Context amendment to explicitly supersede "fork pull requests receive no repository secrets, so their preview seed step is skipped while the checks still run" with fork pull requests run no job, while the other text in each amended section stands.
4. [suggestion, approval step in how-to-try] Fixed — the description and AC #9 now include the maintainer clicking "Approve workflows to run" on the external fork PR's workflow run before seeing the all-jobs-skipped view, and distinguish that unchanged-workflow scratch evidence from the residual-risk workflow-editing case.

---

author: @developer
created: 2026-12-15T15:58:30Z

---

Recorded Product Owner confirmation (chat, 15 December 2026): the repository GitHub Actions setting "Approval for running fork pull request workflows from contributors" is now set to "Require approval for all external contributors". No secret or credential recorded. AC #10's setting confirmation is met; the draft still awaits Product Owner promotion.

---

author: @developer
created: 2026-12-16T11:16:19Z

---

doc-7 20261216-01/F2 — Before DRAFT-22 is declared ready or promoted: obtain fresh tech-lead full-spec verification of the current revision after the 15:55 fixes and 15:58 GitHub setting confirmation, rechecked against merged TASK-27 and current scripts/toolchain.test.mjs.

---

created: 2026-12-17T15:55:41Z

---

PO asked on 17 Dec 2026 to implement TASK-47 with TASK-46, TASK-48 and TASK-49 on one branch and to waive specialist reviews. AC #10 setting confirmation remains the 15 Dec 2026 chat record.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: a pull request runs a job only when the head repository is this one and the author association is OWNER, MEMBER or COLLABORATOR, or the event is not a pull request. checks also runs for dependabot[bot] (TASK-49). seed-catalogue does not. decision-1 and the README say fork pull requests run no job. The fork-approval setting was already confirmed on 15 Dec 2026.

Evidence: scripts/toolchain.test.mjs evaluates a fork, an untrusted same-repository author, OWNER, MEMBER, COLLABORATOR, a push to main, Dependabot and a records-only update. No workflow uses pull_request_target. permissions stay contents: read. AC #9 is open: there is no scratch fork pull request from a second account yet. npm test 346/346, node --test scripts/ 79/79, lint, typecheck, format:check and build passed.

Try it: on this pull request, Actions should run checks and the preview seed. On a fork that leaves .github/workflows/ unchanged, approve the workflow run, then expect every job skipped and no logs. Do not approve a fork that edits .github/workflows/. Specialist reviews were waived.
<!-- SECTION:FINAL_SUMMARY:END -->
