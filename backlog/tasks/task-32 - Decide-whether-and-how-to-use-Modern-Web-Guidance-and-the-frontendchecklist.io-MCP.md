---
id: TASK-32
title: >-
  Decide whether and how to use Modern Web Guidance and the frontendchecklist.io
  MCP
status: To Do
assignee: []
created_date: '2026-12-15T15:44:17Z'
updated_date: '2026-12-17T15:24:06Z'
labels:
  - tooling
dependencies: []
references:
  - https://developer.chrome.com/blog/modern-web-guidance-v1
  - https://developer.chrome.com/docs/modern-web-guidance
  - https://github.com/GoogleChrome/modern-web-guidance
  - https://www.npmjs.com/package/modern-web-guidance
  - https://frontendchecklist.io
  - https://frontendchecklist.io/mcp
  - https://frontendchecklist.io/privacy
  - https://github.com/thedaviddias/Front-End-Checklist
  - https://mcp.frontendchecklist.io
  - https://opencode.ai/docs/skills
  - https://opencode.ai/docs/mcp-servers
documentation:
  - decision-1
  - decision-2
type: spike
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
On 15 December 2026 the Product Owner asked the developer to evaluate two external tools and decide whether and how this project should use them.

1. **Modern Web Guidance** — the Google article ["Modern Web Guidance 1.0: The web platform expertise your coding agent is missing"](https://developer.chrome.com/blog/modern-web-guidance-v1) (published 10 November 2026) proposes installing a package that gives coding agents web-platform knowledge. Primary sources checked on 15 December 2026: version 1.0 is a set of skills, built with Chrome and joined by Firefox and Edge, that embed web-platform best practices and Baseline compatibility data; the README lists 284 modern web features while the docs describe 200+ guides. The docs say it works with any coding agent that supports skills. The recommended install is `npx modern-web-guidance@latest install` (Node.js 22 or later, zero runtime dependencies, Apache-2.0 software and CC-BY-4.0 guide content), with automatic updates through the CLI's `update` command, or alternative installs through `npx skills add GoogleChrome/modern-web-guidance`, plugins and other agent-specific mechanisms. OpenCode is not named in the README's install list, though OpenCode discovers skills under `.opencode/skills`, `.claude/skills` or `.agents/skills`. The agent retrieves guides by calling the CLI (`search`, `retrieve`, and `legacy-scan` for modernization); unknown features are governed by a Baseline target configured in `AGENTS.md`, defaulting to Baseline Widely available if unset. Anonymous usage telemetry is on by default and can be opted out of with `--telemetry=false`, a `.mwgrc` setting or `DISABLE_TELEMETRY=1`; the README says the CLI works offline once cached. The sandbox has no Node.js or npm; application Node runs only in the `dev` container (docs/setup.md, decision-2).

2. **frontendchecklist.io** — an open-source MIT Front-End Checklist (`thedaviddias/Front-End-Checklist`) whose GitHub README reports 386 English rules across 11 categories (the frontendchecklist.io/mcp page currently shows 385). It exposes 11 MCP tools — including `review_code`, `audit_url`, `search_rules`, `get_rule`, `check_rule`, `fix_rule`, `explain_rule`, `list_categories`, `get_checklist_rules`, `get_workflow` and `get_quick_reference` — through a no-authentication hosted server at `https://mcp.frontendchecklist.io` (Streamable HTTP), a local stdio server in its repository, and installable skills through `npx skills add frontendchecklist/skills`. Its privacy policy says MCP tool inputs such as source snippets, search queries and URLs are sent to the hosted service; `review_code` snippets are not persisted as review records, but hosting/diagnostic systems may retain request metadata, and live URL audits fetch the target from their server and may save the audited URL and findings as a shareable report. It also records anonymous tool-usage counters and IP-based rate limiting. OpenCode supports remote MCP servers under `mcp.servers` and has per-agent permissions; using either the hosted MCP or URL audits also depends on sandbox network policy and on how project code or URLs may leave the sandbox.

This ticket is a research and decision spike, not an implementation. It establishes what each tool actually does and delivers an explicit recommendation for each: adopt (with the exact way it fits this project), defer (with a revisit trigger) or reject (with reasons). It also records any question only the Product Owner can answer instead of guessing. Work that follows from an adoption — installing a package or skill, adding MCP configuration to `opencode.json`, changing agent permissions, `AGENTS.md`, documentation or sandbox network policy — is filed as new draft tickets by this ticket and is not built here.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 For each tool the ticket records what it is, the version/date checked, licence, maintainer or steward, install and update path, supported agent integrations and primary-source links; any claim that could not be verified from a primary source is marked unverified
- [ ] #2 The evaluation covers fit with this repository: OpenCode and its agent permissions, the sandbox's lack of Node/npm versus the dev container and npm scripts, the Next.js/React/Tailwind stack, the four-locale phone-first UI, the existing lint/typecheck/test/Storybook and review gates, any overlap or conflict with AGENTS.md, docs and accepted decisions, and decision-2's npm settle window and lockfile review
- [ ] #3 The evaluation covers cost and risk for each tool, including dependency and supply-chain exposure, network egress and sandbox policy changes, telemetry, data sent to hosted services (source code, file paths, URLs), licence and attribution, update and maintenance burden, and impact on the Definition of Done and existing review roles
- [ ] #4 Modern Web Guidance has an explicit adopt, defer or reject recommendation with reasons against the alternatives; if adopted, the ticket states exactly how it is installed and used in this project (paths, agents/roles, how guides are retrieved, telemetry handling, update ownership, and how decision-2's .npmrc settle window and lockfile review apply to the recommended install/update path or that no package or lockfile entry is added) and what workflow or documentation changes it requires
- [ ] #5 The frontendchecklist.io MCP has an explicit adopt, defer or reject recommendation with reasons against the alternatives; if adopted, the ticket states whether it uses the hosted MCP, local stdio server or skills, which agents may call it, what is sent to it and when, what network allowlist and opencode.json/permission changes are required, and how its findings fit the existing review and check gates
- [ ] #6 For each recommended adoption, the ticket records the result of an ephemeral trial that needs no committed application/tooling file or sandbox-policy change (for example a one-off dev-container CLI query or a direct MCP endpoint probe), showing the tool or endpoint responds under this project's tooling and sandbox constraints; any part that cannot be verified without those forbidden changes is explicitly named with what remains unverified and in which follow-up draft
- [ ] #7 Any question that only the Product Owner can answer is recorded in the ticket, and sandbox-blocked primary sources are requested from the Product Owner before a recommendation is issued
- [ ] #8 Any adoption or follow-up work is filed as new draft tickets under the normal queue rules without promoting or starting them here; an adopt recommendation produces a proposed decision record through architect linked from TASK-32, any current tracking draft explicitly identified by subject, and the follow-up drafts; and this ticket changes no application or tooling file (package.json, opencode.json, AGENTS.md, docs or sandbox policy)
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Independent reviews resolved, then tech-lead delivery review including doc-7 (small: reviewer and developer completeness check); verify applicable holds before merge
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T15:53:52Z

---

Verdict: pass

1. [suggestion] Acceptance criterion #8: "this ticket changes no ... repository file" can be read as "no file in the repository changes at all", yet the same criterion requires filing new draft tickets and proposing decision records, and both are committed repository files (docs/setup.md records that tickets and documents are ordinary files committed like everything else). Reword, for example to "no application or tooling file (package.json, opencode.json, AGENTS.md, docs, sandbox policy)", so a stranger judging pass or fail reads the criterion one way.
2. [suggestion] Description, tool 2: the "386 English rules across 11 categories" figure matches the GitHub README (its category counts sum to 386), but the linked frontendchecklist.io/mcp page currently says 385. When AC #1 records the checked facts, name the source of the count and note the differing figure on the MCP page so the number stays traceable.

---

author: @developer
created: 2026-12-15T15:54:20Z

---

Answers to the architect review findings (comment 1):

1. [suggestion, AC #8] Fixed — AC #8 now says the ticket changes no application or tooling file (package.json, opencode.json, AGENTS.md, docs or sandbox policy) while still requiring it to file new draft tickets and decision records.
2. [suggestion, rule count] Fixed — the description now attributes the 386 count to the GitHub README and notes that the frontendchecklist.io/mcp page currently shows 385.

---

author: @tech-lead
created: 2026-12-15T15:59:26Z

---

Verdict: pass

doc-7 checked: no open release hold blocks this tooling spike. `20261215-01/F1`, `F2` and `F3` remain tracked creator/privacy gates on TASK-27, TASK-25, TASK-28 and DRAFT-21; none is affected by DRAFT-24. This is the active tooling draft, not the archived `20261215-01/F2` PO-decision card that previously used the DRAFT-24 ID.

1. [suggestion] AC #6: "a verification step" or a reason for deferral lets the spike pass without any observed compatibility check, so the Product Owner could adopt a tool the sandbox and OpenCode 2.5.0 cannot actually run. Require an ephemeral trial where no committed app/tooling file or sandbox-policy change is needed (for example a one-off dev-container CLI query, or a direct MCP endpoint probe), and reserve deferral for the parts that would require those forbidden changes, naming what remains unverified and in which follow-up draft. Owner: developer, before promotion. This matters because the sandbox has no Node/npm and OpenCode's current agent permissions allow only narrow shell commands ([OpenCode skills](https://opencode.ai/docs/skills), [MCP servers](https://opencode.ai/docs/mcp-servers), [permissions](https://opencode.ai/docs/permissions)).

2. [suggestion] AC #2/#4: the recommended install/update path (`npx modern-web-guidance@latest install` / `update`, or `npx skills add ...`) can bypass the committed `.npmrc` `min-release-age=3` rule and lockfile pinning in decision-2, while a committed skill or `.mwgrc` becomes repository tooling. State how decision-2's settle window, lockfile review and update ownership apply to the recommended path, or explicitly that no package or lockfile entry is added, so the implementation ticket does not silently follow `@latest` outside the project rule. Owner: developer, before promotion. The upstream README recommends the unpinned `@latest` installer ([Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)).

3. [suggestion] AC #8: "any required decision record" leaves adoption optional to document, although docs/team.md requires an accepted decision record before later work can rely on it. Require an adopt recommendation to produce a proposed decision record through `architect`, linked from DRAFT-24 and from the follow-up drafts; file follow-up drafts under the normal outline/queue rules without promoting or starting them here. Otherwise the Product Owner accepts the spike but downstream implementation has only a comment, not an accepted record it may rely on. Owner: developer, before promotion.

---

author: @developer
created: 2026-12-15T15:59:38Z

---

Answers to the @tech-lead review findings (comment 3):

1. [suggestion, AC #6] Fixed — AC #6 now requires an ephemeral trial with no committed application/tooling file or sandbox-policy change (for example a one-off dev-container CLI query or direct MCP endpoint probe), and deferral only for parts needing those forbidden changes, naming what remains unverified and in which follow-up draft.
2. [suggestion, decision-2 / AC #2 and #4] Fixed — AC #2 now includes decision-2's npm settle window and lockfile review in the fit check, and AC #4 requires stating how `.npmrc` settle window, lockfile review and update ownership apply to the recommended install/update path (or that no package or lockfile entry is added).
3. [suggestion, AC #8] Fixed — AC #8 now requires an adopt recommendation to produce a proposed decision record through architect linked from DRAFT-24 and from the follow-up drafts, and files follow-up drafts under the normal outline/queue rules without promoting or starting them here.

---

author: @developer
created: 2026-12-16T11:16:26Z

---

doc-7 20261216-01/F4b — Pending PO decision: AC #8's DRAFT-24 reference now points to the unrelated active creator-view UX draft; approval requested to relink to TASK-32 and the current follow-up drafts. See DRAFT-26.

---

author: @developer
created: 2026-12-16T11:16:29Z

---

doc-7 20261216-01/F4a — Before TASK-32 starts: obtain a fresh tech-lead full-spec check of the current specification, including the three 15:59 suggestion fixes and AC #8 wording.

---

author: @developer
created: 2026-12-17T15:24:06Z

---

20261216-01/F4b: PO approved the DRAFT-26 correction in chat on 17 Dec 2026. Only AC8 tracking references changed. TASK-32 remains To Do; its separate pre-start specification check (F4a) is unchanged.

---
<!-- COMMENTS:END -->
