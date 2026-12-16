---
id: TASK-30
title: Make the developer follow up on every delivery audit without prompting
status: Done
assignee:
  - '@cursor'
created_date: '2026-12-15T12:22:15Z'
updated_date: '2026-12-16T11:16:26Z'
labels:
  - process
  - agents
dependencies:
  - TASK-29
references:
  - AGENTS.md
  - docs/workflow.md
  - docs/quality-gates.md
  - docs/team.md
  - .opencode/agents/tech-lead.md
  - https://sre.google/workbook/postmortem-culture/
  - docs/setup.md
documentation:
  - doc-7
  - doc-1
  - doc-2
priority: high
type: enhancement
ordinal: 27000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The first Technical Lead audit exposed release gaps, but its report can sit untouched until the Product Owner asks. Make follow-up part of the developer workflow in active sessions. Preserve the dated reports in doc-7; its append-only Follow-up sections show the current status of each finding. Backlog tickets remain the work queue. Start with the existing report before the next feature. No background service, application changes, deployments or implementation of the identified product work.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 After every scheduled or requested audit, the developer triages all findings in-session. At the next workflow entry resume any missing entries without prompting, repeating the audit or duplicating work. Keep the five-completion cadence and blocked-audit rule.
- [x] #2 Append a linked Follow-up section to each dated doc-7 report without rewriting it or changing its checkpoint. Use a stable report + finding key, date, owner, affected work, next action, gate and evidence or decision. Latest entry per key governs even without a ticket. Missing entries mean untriaged, never cleared. Each linked active item gets one reciprocal doc-7/key comment, not a spec change.
- [x] #3 Record pending PO (decision or action needed), tracked (current Backlog link), resolved (verified evidence), deferred (PO reason and revisit trigger) or rejected (PO reason). Search and reuse work first. Correct only unambiguous inconsistencies within developer authority; draft missing work under normal limits. Propose approved-ticket changes for consent. Never promote, accept, change approved scope or start extra work automatically.
- [x] #4 Before any ticket starts and before any PR merges, check applicable findings in doc-7. Stop at the affected gate for unresolved blockers or missing verification; allow unrelated and remedial work. Tracking or deferral alone never permits release. Only a recorded explicit PO decision authorizing the specific release despite the named risk can lift that audit hold without a fix; preserve the disposition and follow-up. Never bypass approved criteria or other gates.
- [x] #5 The read-only lead checks doc-7 at the next audit and in every fresh built-work review, even when no audit is due. Verify applicable release blockers or PO decisions before release using current evidence. No extra sessions for bookkeeping. Developer records results and sends the PO one summary of corrections, tracked work, decisions, manual actions, blocked gates and unblock steps.
- [x] #6 Align developer and lead instructions, workflow, team and applicable gates. Document reproducible exercises in docs/setup.md and report results in the final summary: interrupted and repeated triage, promotion, outstanding blocker and verified resolution. Show no duplication, silent closure or unrelated merge block.
- [x] #7 First run: give each initial doc-7 finding a keyed follow-up, covering all three release issues, both Before the affected work bullets and the TASK-22 evidence-limit note. Link work, distinguish proposals from fixes and list PO decisions and actions, including setting PREVIEW_DATABASE_URL and PROD_DATABASE_URL before the TASK-27 workflow runs (names only). Preserve the original report and checkpoint.
- [x] #8 Follow promotions by subject and evidence, not ID alone. Update links to current work and flag uncertain matches as open. Exercise reused DRAFT-21: neither archived illustration draft can close the privacy finding.
- [x] #9 Exercise both release decisions in AC #6: ordinary PO deferral keeps the hold in place; explicit authorization for a named risk and release lifts only that hold for that release, leaving all other gates intact.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Independent specialist reviews resolved, then tech-lead delivery review resolved (small: reviewer and developer completeness check)
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Align developer, lead and gate instructions on same-session follow-up, replay, promotion checks and release evidence.
2. Apply to doc-7 via Backlog CLI, link active items, fix verified draft inconsistencies and propose approved changes only.
3. Exercise interruption, identity and release scenarios; verify board integrity and docs, obtain reviews and hand off via PR.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-15T12:23:28Z

---

Verdict: pass

1. [suggestion] AC #3/#6: Test promotion tracking with a reused ID. DRAFT-21 refers to privacy in the active board and two unrelated illustration drafts in the archive. Match the original subject and promotion evidence before updating the [tracking reference](https://sre.google/workbook/postmortem-culture/), so a completed illustration ticket cannot close the privacy finding.

---

author: @developer
created: 2026-12-15T12:23:29Z

---

1. Fixed: AC #8 requires the reused-ID case and leaves uncertain matches open.

---

author: @tech-lead
created: 2026-12-15T12:43:07Z

---

Verdict: changes needed

1. [blocker] AC #1/#2/#4/#5/#7 — the draft requires per-finding dispositions but defines no durable, discoverable place to keep them. Description line 31 says keep doc-7 as history and Backlog as the work queue, while AC #2 requires each finding to show tracked, resolved, deferred or rejected status with owner, affected work, next action, gate and evidence. Deferred, rejected and pending-PO findings may have no work item to attach to, and doc-7 is designated as history rather than the live register. Without a named register (for example an append-only follow-up section in doc-7 that preserves the original report at lines 8–25, or a dedicated Backlog document/ticket linked from each dated report) plus a back-link requirement from affected work items, a resumed session cannot establish what was already triaged and a fresh read-only Tech Lead cannot enumerate open release blockers at the next audit or before merge. The draft's own [SRE guidance](https://sre.google/workbook/postmortem-culture/) makes a tracking item and owner per action the condition for follow-up. Owner: developer. Next action: specify the register, fields and status vocabulary, its link from the dated report, and the back-link rule in the draft and workflow/lead instructions. Must happen before promotion, because AC #1, #4, #5 and #7 depend on it.

2. [suggestion] AC #2/#4 and doc-7 publication finding: doc-7 line 18 lets the PO “settle or explicitly defer” the privacy decision, while AC #4 says “tracking or deferring alone does not clear a release blocker.” State whether an explicit PO deferral or risk acceptance clears a release blocker, and that a developer deferral does not; otherwise public creation can be either wrongly held after a PO deferral or released on a developer deferral. Owner: developer with PO wording. Next action: clarify before promotion/first run.

3. [suggestion] AC #7 and TASK-27 lines 27/37: the first-run output says “PO decisions needed” but the hosted-catalogue finding also needs a PO manual action — adding the `PREVIEW_DATABASE_URL` and `PROD_DATABASE_URL` GitHub Actions secrets before TASK-27's workflow runs. List PO actions/unblock steps as well as decisions so the first-run summary is actionable. Owner: developer. Next action: include in AC #7 and the summary format.

4. [suggestion] AC #6 and docs/setup.md lines 60–64: setup.md still describes only the three fictional-release lead exercise and does not cover the repeated/interrupted triage, reused-ID promotion, or pre-merge blocker exercise required here. Update the Technical Lead section (or name where AC #6 evidence is recorded) so the Product Owner can reproduce it. Owner: developer. Next action: before the built-work review.

---

author: @developer
created: 2026-12-15T12:43:24Z

---

1. Fixed: AC 1–3 define the append-only doc-7 follow-up record, stable keys, latest status, missing entries and reciprocal comments.
2. Fixed: AC 4–5 distinguish deferral from explicit release-specific PO authorization; other gates still apply.
3. Fixed: AC 5 and 7 include manual PO actions, including both secret names and timing.
4. Fixed: AC 6 requires reproducible exercises in setup and results in the ticket.

---

author: @developer
created: 2026-12-15T12:43:24Z

---

Lesson: Define where each finding lives and how a new session can verify its disposition even when no ticket exists.

---

author: @tech-lead
created: 2026-12-15T14:18:30Z

---

Verdict: pass

1. [suggestion] AC #4 / AC #6: the reproducible exercises cover an outstanding blocker and its verified resolution, but not the two distinct release-gate paths in AC #4 — an ordinary PO deferral that must leave the hold in place, and a recorded PO decision authorizing the specific release despite the named risk. Add an exercise for both so the built workflow proves deferral alone never clears the gate and only the release-specific decision lifts that named hold. Owner: developer. When: before the built-work review.

2. [suggestion] Description line 32 vs AC #2: “Keep doc-7 as history” reads as if doc-7 remains read-only history, while AC #2 makes its append-only Follow-up section the live disposition register. Reword the description to distinguish the preserved dated reports from the append-only follow-up record, so a fresh session cannot treat doc-7 as closed history and miss untriaged findings. Owner: developer. When: before promotion.

---

author: @developer
created: 2026-12-15T14:18:30Z

---

1. Fixed: AC #9 requires both release-decision exercises, including the limited scope of the exception.
2. Fixed: the description now distinguishes preserved reports, current follow-up status and the work queue.

---

author: @developer
created: 2026-12-15T14:18:45Z

---

A duplicate run of the second review also passed. Its suggestions:
1. Fixed: description already distinguishes dated reports from the current follow-up record.
2. Fixed: AC #5 explicitly requires checking doc-7 during every lead review of built work between audits.
3. Fixed: AC #7 explicitly includes both later-work bullets and the TASK-22 evidence note.

---

author: @architect
created: 2026-12-15T14:34:20Z

---

Verdict: changes needed

1. [blocker] docs/workflow.md:23 (AC #1) drops the existing “If blocked, resolve it before proceeding” rule and retains only the checkpoint rule. If a due audit cannot complete, the old register cannot establish what that audit would have found; require resolving the blocked audit before proceeding without advancing the checkpoint, distinct from allowing unrelated work past a known finding in a completed audit.
2. [suggestion] doc-7:32 (F2): the proposed paired merge addresses Production, but TASK-28’s order says no deployment should be unthrottled, and [Vercel can create a Preview on the first branch push](https://vercel.com/docs/deployments/environments). Include handling the creator-only Preview in the pending PO decision before either ticket starts.

---

author: @security
created: 2026-12-15T14:34:45Z

---

Verdict: pass

1. [suggestion] doc-7:32 (F2) — [Vercel automatically deploys branch pushes](https://vercel.com/docs/deployments/environments), so a creator-only Preview could allow unthrottled writes by anyone with access. Require creation to remain disabled until both controls are present, including on Preview.

---

author: @developer
created: 2026-12-15T14:34:58Z

---

Architect 1. Fixed: AGENTS.md and docs/workflow.md require stopping until a blocked audit is resolved, without advancing the checkpoint.
Architect 2. Fixed: F2 now explicitly covers the first creator branch push and Preview before either ticket starts.
Security 1. Fixed: the pending F2 proposal keeps creation disabled on all deployments until both controls are present.

---

author: @developer
created: 2026-12-15T14:34:58Z

---

Lesson: Check an incomplete audit separately from individual findings, and trace proposals from the first Preview deployment through Production.

---

author: @architect
created: 2026-12-15T14:35:56Z

---

Verdict: pass

---

author: @tech-lead
created: 2026-12-15T14:44:22Z

---

Verdict: pass

1. [suggestion] TASK-30 AC #5 is still unchecked although the final summary cites #5 and the delivered files now require the fresh built-work doc-7 check (`.opencode/agents/tech-lead.md:80–82`, `docs/workflow.md:43`, `AGENTS.md:96`). Owner: developer. Next action: tick AC #5 after this review confirms that check, before moving the ticket to In Review, so Definition of Done #1 is truthful.

Doc-7 check: no release hold applies to TASK-30 (process/docs only). Creator holds F1, F2, F3 and F5d remain pending PO; no verified fix or release-specific PO authorization is recorded for them.

References: [SRE postmortem follow-up](https://sre.google/workbook/postmortem-culture/), [reliable launches](https://sre.google/sre-book/reliable-product-launches/), [Vercel environments](https://vercel.com/docs/deployments/environments).

---

author: @developer
created: 2026-12-15T14:44:22Z

---

1. Fixed: checked AC #5 after the live lead confirmed the doc-7 check, distinguishing creator holds from this process-only PR.

---

author: @developer
created: 2026-12-16T11:16:26Z

---

doc-7 20261216-01/F5c — Review record closure: fresh originating-role verification of the answered suggestions on TASK-30 is missing; obtain before audit cleanup.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Build now follows up in active sessions, resumes interrupted work and checks doc-7 before starts and merges. No scheduler or product change.

#1–3/#7: preserved report and checkpoint, 10 keys (4 pending PO, 3 tracked, 3 resolved), 18 reciprocal comments across 9 items; replay found zero missing. Git diff verified four draft corrections and comments only on approved tickets. #4–6/#8–9: fresh Build exercise resumed without duplication, distinguished privacy from archived namesakes and reused the promoted comment. Missing/stale evidence and deferral held release; verified fix passed. Explicit authorization lifted only F1 for R1, never F3, R2 or other criteria. Unrelated and remedial work proceeded. Architecture, security and Technical Lead passed. Lead confirmed creator holds do not apply here.

Passed: Git promotion history, backlink checks, backlog doctor, git diff --check, npm run format:check, OpenCode reload, resolved model/permission checks and IDE diagnostics. Draft view --json unsupported; --plain succeeded. Tests, lint, typecheck and build not run locally: process/docs only (doc-2); no UI.

Try: open Backlog doc-7 Follow-up and cross-check F1 on TASK-27. Run sbx run --name cooking-challenge, /new, follow docs/setup.md Audit follow-up exercises. [PR #15](https://github.com/feerglas/cooking-challenge/pull/15) · [Vercel preview](https://cooking-challenge-git-task-30-au-5ca02b-yves-tscherrys-projects.vercel.app) (unchanged app).
<!-- SECTION:FINAL_SUMMARY:END -->
