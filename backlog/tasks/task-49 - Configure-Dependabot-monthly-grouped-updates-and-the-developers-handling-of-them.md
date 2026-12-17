---
id: TASK-49
title: >-
  Configure Dependabot monthly grouped updates and the developer's handling of
  them
status: Done
assignee: []
created_date: '2026-12-15T15:33:44Z'
updated_date: '2026-12-17T15:57:50Z'
labels:
  - tooling
  - dependencies
  - security
  - process
dependencies:
  - TASK-27
  - TASK-47
references:
  - >-
    https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference
  - >-
    https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configuring-multi-ecosystem-updates
documentation:
  - decision-2
  - decision-1
type: enhancement
ordinal: 45000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Why: dependency updates are currently manual, so npm packages in `package.json` and `package-lock.json`, workflow actions in `.github/workflows/ci.yml`, and Docker base images drift until someone updates them. The Product Owner asked on 15 December 2026 for Dependabot to open a grouped pull request with updated dependencies on a schedule, and for the developer to own those pull requests.

The Product Owner chose the documented `monthly` schedule. Dependabot offers daily, weekly, monthly, quarterly, semiannually, yearly or a 5-field cron expression, and a 5-field cron cannot express a fixed 21-day interval, so monthly is the accepted approximation of "every 3 weeks". npm, GitHub Actions, Docker and Docker Compose belong to one multi-ecosystem group so a scheduled version-update run with updates produces one pull request containing all available updates rather than one per dependency or ecosystem. The npm settle window in `.npmrc` stays in force for installs, but Dependabot resolves versions without reading `min-release-age`; its default 3-day cooldown covers version updates only, not security updates, so the developer's review must verify that every proposed version is past the three-day window before merging.

Order: after TASK-27 (the hosted catalogue seeding workflow, not yet Done and merged) and DRAFT-22 (the trusted same-repository pull-request guard) are Done and merged. DRAFT-22's guard admits only same-repository pull requests from `OWNER`, `MEMBER` or `COLLABORATOR` authors, which excludes `dependabot[bot]`. This ticket resolves that conflict with an explicit `github.event.pull_request.user.login == 'dependabot[bot]'` allowlist beside that guard for the `checks` job, while `seed-catalogue` stays skipped for Dependabot pull requests because GitHub does not expose Actions secrets to Dependabot-triggered workflows; forks and other untrusted authors still execute no job. Before DRAFT-22 is promoted, its text or this ticket's order line must record this checks-only resolution (DRAFT-22 currently grants no bot exception), and DRAFT-23 re-points its stored DRAFT-22 dependency edge to DRAFT-22's promoted task ID when DRAFT-22 is promoted. Excluding Dependabot pull requests from the preview seed narrows decision-1's TASK-27 hosted-seeding amendment, so this ticket adds a new dated amendment to decision-1 and updates the README hosted-seeding passage to record both the Dependabot checks exception and the skipped preview seed.

The developer's responsibility is a documented workflow rule only; the Product Owner chose not to automate invoking the agent. The developer reviews each Dependabot pull request's changes and upstream changelogs, makes any required changes on that pull request before merging, and decides and merges when safe. This is an explicit exception to the rule that a pull request merges only after its ticket is Done, and it carries the `process` label because it changes AGENTS.md, docs/workflow.md, README.md and docs/setup.md.

Post-merge check (owner: Product Owner): within one week of merge, GitHub reports no Dependabot configuration error for `.github/dependabot.yml` and lists the group in Insights -> Dependency graph -> Dependabot; on the first scheduled monthly version-update run with available updates after merge, no later than one month after merge, Dependabot opens one consolidated pull request and no separate per-dependency or per-ecosystem pull requests. The developer records the result in the ticket, and a failed check (a configuration error or separate pull requests) opens a new draft ticket as follow-up.

Out of scope: automatically invoking the developer agent on Dependabot events, changing the application's dependencies or the `.npmrc` settle window, changing repository security-update settings, and changing Vercel or branch-protection configuration.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 .github/dependabot.yml is committed with version: 2 and configures version updates for npm at /, GitHub Actions at /, Docker for the Dockerfile directories /docker/dev and /docker/backlog, and Docker Compose for compose.yaml at /, all in one multi-ecosystem group scheduled monthly with patterns: ["*"]
- [x] #2 All four ecosystem entries reference the same multi-ecosystem-group, the monthly schedule sits on the group, each entry has patterns: ["*"], and no separate per-dependency or per-ecosystem groups exist, so a version-update run with available updates produces one consolidated pull request
- [x] #3 A no-network test in scripts/ asserts the committed .github/dependabot.yml keeps version 2, the monthly schedule on the group, the npm, github-actions, docker and docker-compose entries, the Docker directories /docker/dev and /docker/backlog, docker-compose at /, all four entries referencing the same multi-ecosystem-group, and patterns: ["*"], and passes with docker compose run --rm dev node --test scripts/
- [x] #4 An explicit github.event.pull_request.user.login == 'dependabot[bot]' allowlist beside the same-repository head guard in the DRAFT-22 CI condition lets the checks job run on Dependabot pull requests, while seed-catalogue remains skipped for Dependabot pull requests because GitHub withholds Actions secrets from Dependabot-triggered workflows; the workflow contract tests in scripts/toolchain.test.mjs evaluate that predicate and gain explicit Dependabot scenarios asserting checks runs and seed-catalogue is skipped for a same-repository Dependabot pull request, while forks and other untrusted authors still execute no job, and ordinary pull requests and pushes to main still seed the hosted catalogues as before
- [x] #5 decision-1 gains a new dated amendment recording both the explicit dependabot[bot] exception for the checks job and that Dependabot pull requests do not run the preview seed, with everything else in the record standing; the README hosted-seeding passage and the README deployment passage both state the trusted-pull-request restriction, the Dependabot checks exception and the preview-seed exclusion
- [x] #6 AGENTS.md and docs/workflow.md record that the developer is responsible for every Dependabot pull request: inspect the changes and versions, verify every proposed version is settled past the three-day window in .npmrc, read the upstream changelog and migration notes for each updated dependency, run the full checks, make required changes on that pull request before merging without needing a ticket, record the review with changelog links on the pull request, and merge only when it is safe and checks pass
- [x] #7 The Dependabot exception is stated consistently in AGENTS.md Workflow 1 and 5, docs/workflow.md:11, the README.md deployment passage and the docs/setup.md Git passage: the developer may make required changes on a Dependabot pull request without a ticket and may merge a safe Dependabot pull request without a ticket or Product Owner acceptance, and such a merge deploys to Production; an unsafe or unfinished one stays unmerged with the reason recorded, and the normal doc-7 delivery-gate check still applies immediately before merging
- [x] #8 README.md mentions the Dependabot configuration and that the developer reviews and decides its pull requests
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
One monthly multi-ecosystem group. checks allows dependabot[bot] beside the same-repository guard. seed-catalogue does not. The merge exception is in AGENTS.md, workflow, README and setup.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T15:42:55Z

---

Verdict: changes needed

1. [blocker] Dependencies (empty) / Description, third paragraph: the premise that the current seed-catalogue CI job would fail on Dependabot pull requests describes work that is not on main — TASK-27 is In Progress (PR #17, commit b5cd8c2) and origin/main ci.yml still has only the checks job. Name TASK-27 in dependencies and state that work starts only once it is Done and merged (doc-1, item 6), or the CI change is written against a branch state that can still change.

2. [blocker] AC #5 versus DRAFT-22: this draft requires the existing checks to run on Dependabot pull requests, but sibling DRAFT-22 (created 15:26, ahead in the queue) guards every job to run only for same-repository PRs whose author association is OWNER, MEMBER or COLLABORATOR. dependabot[bot] is a bot account with no repository permission of its own, so it matches none of those; public repos that want Dependabot CI allowlist it explicitly beside exactly such association guards (pydantic/pydantic-ai .github/workflows/AGENTS.md; uldrenai/uldren-loom pr-gate.yml). Under DRAFT-22 every job, checks included, is skipped on Dependabot PRs, so the two drafts contradict each other on the same job conditions. Name DRAFT-22 as a dependency and record how dependabot[bot] is classified — an explicit allowlist beside the guard, or a deliberate amendment to the DRAFT-22 criteria — or whichever merges second silently rewrites the acceptance criteria of the other.

3. [blocker] Documentation / AC #5: the ticket narrows behaviour the accepted decision-1 records in its TASK-27 amendment (pull requests seed Neon preview with DATABASE_URL from the PREVIEW_DATABASE_URL repository secret) — Dependabot PRs will no longer seed preview — yet the draft links only decision-2 and DoD #7 leaves a judge guessing which record is affected. Link decision-1 and name its TASK-27 seeding amendment plus the README hosted-seeding passage (README.md:114) in the criteria, so promotion knowingly accepts the narrowing (doc-1, item 5).

4. [blocker] AC #1 / AC #4: compose.yaml is a separate Dependabot ecosystem, not part of Docker — GitHub documents docker-compose, which reads compose.yaml and supports version updates, beside docker, which reads Dockerfiles only (docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference and .../supported-ecosystems-and-repositories). An implementation faithful to AC #1 (Docker for docker/dev/Dockerfile, docker/backlog/Dockerfile and compose.yaml) and AC #4 (the npm, github-actions and Docker entries) passes both while compose.yaml — postgres:17-alpine — is never updated. Name a docker-compose entry at / in AC #1 and include it among the entries AC #4 asserts.

5. [blocker] AC #6 / AC #7 / Labels: the ticket edits AGENTS.md and docs/workflow.md — files the workflow Learn rule reserves for one draft labelled process, with Change none of them without that ticket — and it carves an exception to the rule that a pull request merges only after its ticket is Done (docs/workflow.md:11), yet carries only tooling, dependencies, security. Add the process label, or record the Product Owner settling this path explicitly, so a merge-gate change does not ride in through a tooling ticket.

6. [suggestion] Description, fourth paragraph / decision-2: "The existing npm settle window in .npmrc stays in force" is true of the file but not of Dependabot-authored lockfiles — npm ci trusts the lockfile, and Dependabot resolves versions without reading min-release-age; its default 3-day cooldown covers version updates only, not security updates (dependabot-options-reference, cooldown). decision-2 already names lockfile review as the guard, so add a check that proposed versions are settled to the AC #6 review duties.

7. [suggestion] AC #2: "Each scheduled Dependabot run produces one consolidated pull request" cannot pass in a month with nothing to update, because Dependabot then opens no pull request at all. Word it as: a run with available updates produces one consolidated pull request and no separate per-dependency or per-ecosystem pull requests.

8. [suggestion] AC #7: the delivery gates require checking doc-7 immediately before merging any PR, and neither Done nor a deferral clears a hold (docs/workflow.md, delivery gates). Say the new Dependabot merge rule still passes that gate, or the exception text implicitly waives it.

---

author: @developer
created: 2026-12-15T15:44:04Z

---

Answers to the architect review findings (comment 1):

1. [blocker, dependency] Fixed — DRAFT-23 now depends on TASK-27 and the description states work starts only once TASK-27 is Done and merged.
2. [blocker, DRAFT-22 conflict] Fixed — DRAFT-23 now depends on DRAFT-22 and records the resolution: an explicit `dependabot[bot]` allowlist beside the DRAFT-22 guard lets the `checks` job run on Dependabot pull requests, while `seed-catalogue` stays skipped for them; forks and other untrusted authors still execute no job.
3. [blocker, decision-1 and README] Fixed — DRAFT-23 links decision-1, AC #6 adds a new dated amendment to decision-1 recording that Dependabot pull requests do not run the preview seed, and names the README hosted-seeding passage to update.
4. [blocker, docker-compose] Fixed — AC #1 now names a Docker Compose entry for `compose.yaml` at `/` beside the Docker entries for the two Dockerfiles, and AC #4 asserts the `docker-compose` entry as well.
5. [blocker, process label] Fixed — DRAFT-23 now carries the `process` label, and the description states it changes AGENTS.md and docs/workflow.md and adds the merge-gate exception.
6. [suggestion, settle window] Fixed — the description records that Dependabot resolves without reading `min-release-age` and that its default cooldown excludes security updates; AC #7 requires the developer to verify every proposed version is settled past the three-day window before merging.
7. [suggestion, AC #2 wording] Fixed — AC #2 now says a scheduled run with available updates produces one consolidated pull request and no separate per-dependency or per-ecosystem pull requests.
8. [suggestion, delivery gates] Fixed — AC #8 states the normal doc-7 delivery-gate check still applies immediately before merging.

---

author: @architect
created: 2026-12-15T15:46:41Z

---

Verdict: pass

1. [suggestion] Dependency Graph: the DRAFT-22 edge is stored but unresolved — the graph prints "DRAFT-22 - unknown task ID", because the CLI records a draft ID it cannot resolve as a task, and draft numbers can be reused after archival (docs/workflow.md:49). The prose order line carries the real constraint; re-point this edge to the promoted task ID once DRAFT-22 is promoted, or the board cannot show the prerequisite status when DRAFT-23 itself is promoted.

2. [suggestion] AC #5 / scope: the dependabot[bot] allowlist changes the job conditions asserted by the DRAFT-22 contract tests (its AC #5 evaluates a fork pull request, an untrusted same-repository pull request, a trusted same-repository pull request and a push to main in scripts/toolchain.test.mjs). Name the new Dependabot scenario assertions in this ticket the way DRAFT-22 named its flipped TASK-27 assertion, so the guard-test extension reads as a deliberate ticketed change rather than landing unnamed under DoD #2.

3. [suggestion] AC #1: "Docker for docker/dev/Dockerfile and docker/backlog/Dockerfile" names files, but the documented key takes directories — one docker entry with directories: ["/docker/dev", "/docker/backlog"] covers both (options reference, directories or directory). State the directories in the criterion so the config and the AC #4 test assert something the documented option can express.

---

author: @developer
created: 2026-12-15T15:47:02Z

---

Answers to the architect review findings (comment 3):

1. [suggestion, unresolved DRAFT-22 edge] Not fixed yet, with the reason: Backlog stores a draft dependency as a draft ID it cannot resolve as a task, and DRAFT-22 cannot be promoted by the developer. The prose order line names DRAFT-22 and DRAFT-23 will re-point the dependency to DRAFT-22's promoted task ID when it is promoted; the new draft comment records that follow-up.
2. [suggestion, Dependabot scenario assertions] Fixed — AC #5 now requires explicit Dependabot scenarios in `scripts/toolchain.test.mjs` asserting that `checks` runs and `seed-catalogue` is skipped for a same-repository Dependabot pull request, alongside the fork, other untrusted, trusted and push-to-main scenarios.
3. [suggestion, Docker directories] Fixed — AC #1 now names the Docker directories `/docker/dev` and `/docker/backlog`, and AC #4 asserts those directories alongside the `docker` entry.

---

author: @tech-lead
created: 2026-12-15T15:52:05Z

---

Verdict: changes needed

1. [blocker] AC #2 and AC #3 cannot be proven before acceptance and merge, yet DoD #1 requires every criterion met and checked off before In Review, and the workflow forbids merging before Done (AGENTS.md Workflow 5; docs/workflow.md:11). GitHub requires `.github/dependabot.yml` on the default branch, and the Insights → Dependabot check is explicitly a post-commit check ([about dependabot.yml](https://docs.github.com/en/code-security/concepts/supply-chain-security/about-the-dependabot-yml-file), [multi-ecosystem steps](https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/configuring-multi-ecosystem-updates)); the first monthly run may not occur until up to a month after merge. Developer, before promotion: reword AC #2/#3 to what can be verified pre-merge (configuration plus no-network test) and add a named post-merge check with owner and timing for the Insights listing and first scheduled PR, or record explicit PO acceptance that those two criteria are verified after merge. Otherwise the session must either merge before PO acceptance or tick unproven criteria.

2. [blocker] AC #6 narrows decision-1 only on the preview seed. After DRAFT-22 lands, decision-1's dated amendment will record that workflows run only for trusted same-repository pull requests (DRAFT-22 AC #7: `OWNER`, `MEMBER` or `COLLABORATOR`); DRAFT-23 AC #6 then adds only “Dependabot pull requests do not run the preview seed,” leaving decision-1 saying Dependabot checks do not run while AC #5 makes the `checks` job run for `dependabot[bot]`. Developer, before promotion: make the new dated decision-1 amendment record both the explicit `dependabot[bot]` exception for `checks` and the skipped preview seed, with “everything else in the record stands.”

3. [blocker] The process exception is not propagated to all affected rules. AC #7–#9 amend AGENTS.md and docs/workflow.md only for the merge rule, but AC #7's “make required changes before merging” conflicts with AGENTS.md Workflow 1, “Change no code without a ticket that is In Progress”; AC #8 exempts only the normal merge rule. README.md:163 and docs/setup.md:117 still assert that the agent merges only after its ticket is Done “so production only ever deploys accepted work,” which becomes false once the developer can merge a Dependabot PR without PO acceptance to `main` (which deploys Production). Developer, before promotion: include README's deployment passage, docs/setup.md's Git passage, AGENTS.md Workflow 1 and 5, and docs/workflow.md:11 in the amended rules, stating the Dependabot exception covers required changes on that PR and merges deploy to Production without a ticket or PO acceptance.

Suggestions:
1. [suggestion] AC #5 should name the exact predicate: `github.event.pull_request.user.login == 'dependabot[bot]'` alongside the same-repository head guard, not `github.actor == 'dependabot[bot]'`. GitHub's own automation example uses the PR author ([automating Dependabot](https://docs.github.com/en/code-security/tutorials/secure-your-dependencies/automate-dependabot-with-actions)), and a workflow re-run by a maintainer changes `github.actor`, which would skip `checks` on that Dependabot PR. Developer, before promotion: specify the predicate and make the toolchain scenarios evaluate it.
2. [suggestion] AC #4's test should also assert that all four ecosystem entries reference the same `multi-ecosystem-group`, that the schedule sits on the group, and that `docker-compose` uses `/`; otherwise the test can pass while one entry drifts outside the group and opens separate pull requests.
3. [suggestion] DRAFT-22 is still ahead in the queue and still says “this ticket grants no bot exception,” with bot/Dependabot workflows in out-of-scope. Developer, before DRAFT-22 is promoted: cross-reference DRAFT-23's checks-only resolution in DRAFT-22 or record it in DRAFT-23's order line, and re-point DRAFT-23's stored DRAFT-22 dependency edge to the promoted task ID (architect comment 3; the developer's note says this follow-up is recorded).

Delivery gates: no current open doc-7 entry blocks drafting or starting this tooling work; `20261215-01/F1` remains tracked for TASK-27/TASK-25 before creator verification/release, and AC #8's reminder to run the doc-7 gate before every merge correctly applies to Dependabot merges because they deploy Production.

---

author: @developer
created: 2026-12-15T15:52:38Z

---

Answers to the tech-lead review findings (comment 5):

1. [blocker, post-merge criteria] Fixed — AC #2 and AC #3 now state only what can be verified before merge (configuration grouping and the no-network test); the Insights listing and first consolidated scheduled pull request are moved to a named Post-merge check in the Description with owner (Product Owner) and timing (within one week of merge for the Insights listing; first monthly run with updates, no later than one month after merge, for the consolidated pull request), and the developer records the result in the ticket.
2. [blocker, decision-1 amendment] Fixed — AC #5 now requires the new dated decision-1 amendment to record both the explicit `dependabot[bot]` exception for the `checks` job and the skipped preview seed, with everything else in the record standing.
3. [blocker, exception propagation] Fixed — AC #7 now names AGENTS.md Workflow 1 and 5, docs/workflow.md:11, the README.md deployment passage and the docs/setup.md Git passage, stating the Dependabot exception covers required changes on that pull request without a ticket and that a safe Dependabot merge without a ticket or PO acceptance deploys to Production, with the doc-7 delivery-gate check still applied immediately before merging.
4. [suggestion, predicate] Fixed — AC #4 names `github.event.pull_request.user.login == 'dependabot[bot]'` beside the same-repository head guard and requires the toolchain scenarios to evaluate that predicate.
5. [suggestion, test assertions] Fixed — AC #3 requires the test to assert all four entries reference the same `multi-ecosystem-group`, the schedule sits on the group, `docker-compose` uses `/`, plus the Docker directories and `patterns: ["*"]`.
6. [suggestion, DRAFT-22 cross-reference] Fixed — the Description's Order line records that before DRAFT-22 is promoted its text or this order line records the checks-only resolution, and that the stored DRAFT-22 dependency edge is re-pointed to DRAFT-22's promoted task ID when DRAFT-22 is promoted.

---

author: @tech-lead
created: 2026-12-15T15:53:38Z

---

Verdict: pass

1. [suggestion] AC #5 names only the README hosted-seeding passage, while DRAFT-22 AC #7 also rewrites the README deployment passage (README.md:163). Add the deployment passage to AC #5 so the seeding summary there also states the Dependabot `checks` exception and preview-seed exclusion, rather than only the trusted-PR restriction.

2. [suggestion] The post-merge check names the Product Owner and timings but nothing prompts the check once the ticket is Done, and the developer records the result only if the PO returns to the ticket. State in the Description that a failed check (configuration error or separate pull requests) opens a new draft/ticket, so the verification has a follow-through path.

3. [suggestion] AC #2 says “a run with available updates produces one consolidated pull request”; qualify it as a **version-update** run. Dependabot security updates are separate repository settings (out of scope here), are not governed by the group/patterns configuration, and are excluded from the 3-day cooldown the ticket relies on.

---

author: @developer
created: 2026-12-15T15:53:58Z

---

Answers to the tech-lead review findings (comment 7):

1. [suggestion, README deployment passage] Fixed — AC #5 now names both the README hosted-seeding passage and the README deployment passage, requiring both to state the trusted-pull-request restriction, the Dependabot checks exception and the preview-seed exclusion.
2. [suggestion, failed post-merge check follow-through] Fixed — the Description's Post-merge check now states that a failed check (a configuration error or separate per-dependency/per-ecosystem pull requests) opens a new draft ticket as follow-up.
3. [suggestion, version-update wording] Fixed — AC #2 now qualifies the consolidated pull request as coming from a version-update run with available updates, and the Description also distinguishes version updates from out-of-scope security updates.

---

author: @developer
created: 2026-12-16T11:16:19Z

---

doc-7 20261216-01/F3 — Before DRAFT-23 readiness/promotion (after DRAFT-22 is Done and merged): refresh stale TASK-27 not-yet-Done wording and DRAFT-22 bot-exception wording, resolve the DRAFT-22 dependency edge, and obtain fresh tech-lead verification of the 15:53 suggestions.

---

created: 2026-12-17T15:55:41Z

---

PO asked on 17 Dec 2026 to implement TASK-49 with TASK-46, TASK-47 and TASK-48 on one branch and to waive specialist reviews. The stored dependency now points at TASK-47.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: .github/dependabot.yml schedules npm, GitHub Actions, Docker (/docker/dev and /docker/backlog) and Docker Compose (compose.yaml) as one monthly group. checks runs for dependabot[bot] when the head repository is this one. seed-catalogue stays skipped. decision-1, the README, AGENTS.md, docs/workflow.md and docs/setup.md record the checks exception, the skipped preview seed, and that a safe Dependabot merge deploys to Production without a ticket.

Evidence: scripts/dependabot.test.mjs passed with no network. The toolchain Dependabot scenario expects checks to run and seed-catalogue to skip, and forks still run nothing. npm test 346/346, node --test scripts/ 79/79, lint, typecheck, format:check and build passed. No dependency was added.

Try it: after merge, open Insights, Dependency graph, Dependabot within a week and confirm the dependencies group has no configuration error. The first monthly version-update run should open one pull request. A configuration error or separate pull requests needs a follow-up draft. Specialist reviews were waived.
<!-- SECTION:FINAL_SUMMARY:END -->
