---
id: TASK-24
title: Reduce Go Plus usage with DeepSeek Flash for development and UX
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-15T09:33:58Z'
updated_date: '2026-12-15T09:39:52Z'
labels:
  - process
  - agents
dependencies: []
references:
  - opencode.json
  - .opencode/agents/
  - docs/setup.md
  - https://opencode.ai/docs/console/go/
priority: high
type: enhancement
ordinal: 22000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The Product Owner has used 70% of the weekly Go Plus allowance and wants routine development and UX on DeepSeek while keeping independent reviews. They accept Global routing for DeepSeek and will manage workspace settings themselves. Scope: project model selection, setup instructions and offline verification only. No account, billing, permission, product, subscription or network changes, direct API keys or live inference.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 In a fresh OpenCode session without a manual override, the developer default and ux resolve to opencode-go/deepseek-v4.1-flash, not the free or Console route.
- [x] #2 architect and reviewer explicitly use opencode-go/glm-5.3 independently of the developer default; security remains opencode-go/kimi-k3.1-pro#high and ui-designer remains opencode/gpt-6.3-astra with separate approval for each run.
- [x] #3 Role duties, permissions and review gates are unchanged. No automatic fallback to a different provider or model is introduced.
- [x] #4 Setup documents all six assignments, workspace Settings > Privacy > Regions > Global, the separate Go overage control, and how to reload and verify a fresh session. No model training permission or additional purchase is required.
- [x] #5 Offline checks cover default and role model selection using the sandbox configuration and agent definitions. Distinguish catalog visibility from live access and report missing routes without a paid test call.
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
1. Ready: promoted, five clear criteria, no dependencies, scope limited to model routing, documentation and offline checks.
2. Change the project default and role models; document Global, overages and activation. Verify resolved configuration, roles and catalog without inference.
3. Run project checks and reviews, then publish a scoped branch and PR for acceptance.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T09:34:45Z

---

Verdict: pass

---

author: @architect
created: 2026-12-15T09:38:24Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-15T09:38:45Z

---

Verdict: pass

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: Build and UX use DeepSeek V4.1 Flash on Go; architect and reviewer use GLM-5.3. Security retains Kimi high, UI Designer retains Console Astra with per-run approval. No product or account changes.

Evidence: #1/#2/#5 opencode reload succeeded; opencode debug config --standalone confirmed the sole default. opencode debug agents | docker compose run --rm -T dev node scripts/check-agent-models.mjs passed all six assignments. Negative checks rejected Free, an inherited architect and missing high effort. opencode models listed all four routes. Live inference not run (excluded); visibility does not prove access. #3 git diff confirmed model-only configuration changes, unchanged permissions, gates and no fallback. Optional check-ui-designer.mjs not run (tool approval blocked); git diff --exit-code main verified designer and approval rules unchanged. #4 docs/setup.md checked against Go guidance. Both reviews passed.

In cooking-challenge via docker compose run --rm -T dev: node -v v26.15.0; npm test 206/206, node --test scripts/ 57/57, npm run lint, npm run format:check, npm run typecheck and npm run build passed. git diff --check clean. No component changes.

Try: [PR #9](https://github.com/feerglas/cooking-challenge/pull/9) has no visible app changes on its Vercel preview. Allow Global in Console Settings → Privacy → Regions. Run sbx run --name cooking-challenge, then /new. Expect Build to show DeepSeek V4.1 Flash under OpenCode Go. See docs/setup.md → Agent models.
<!-- SECTION:FINAL_SUMMARY:END -->
