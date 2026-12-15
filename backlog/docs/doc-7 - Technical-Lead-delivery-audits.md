---
id: doc-7
title: Technical Lead delivery audits
type: other
created_date: '2026-12-15T11:57:57Z'
updated_date: '2026-12-15T14:56:12Z'
---
## 2026-12-15 — Initial Technical Lead audit (TASK-29)

Checkpoint: 25 Done — TASK-1 through TASK-24 inclusive, plus TASK-26. Compare distinct Done IDs before work and after acceptance. Repeat after five new completions or on PO request (docs/workflow.md, Delivery audits).

Scope: active tasks and drafts, related completed work, decisions, brief, deployment, data and CI. Read-only review of records, not a live deployment check. Findings below are for the creator release, not blockers for the role itself. No audited tickets changed.

### Before release

1. **Hosted catalogue — TASK-27 → TASK-25.** An owner exists, but TASK-27 still depends on DRAFT-11 instead of the completed CI task TASK-26. TASK-25 has no structured dependency on hosted seeding. The picker could be empty. Developer: with PO approval repair the references and sequence seeding before creator verification. PO: provide the two [GitHub Actions secrets](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets) in TASK-27 before its workflow runs. Verify 11 categories and 103 ingredients on Preview and Production before relying on them.
2. **Paired release — TASK-25 + TASK-28.** TASK-25 AC 6 names DRAFT-14. Separate merges to main could expose anonymous creation without abuse controls. Before starting, developer and PO must settle how to deliver both together under the one-PR-per-ticket rule, correct the references and ensure the deployed revision contains both.
3. **Publication — DRAFT-21.** Before public creation launches, PO to settle or explicitly defer the requested privacy, cookie and disclaimer decision. Developer to track and order any resulting work before launch. This is an open product decision, not a legal conclusion.

### Before the affected work

- Developer: reconcile DRAFT-10 AC 1 with the [Preview origin](https://vercel.com/docs/environment-variables/system-environment-variables) decision in its description and track the decision-1 amendment. Otherwise Preview links may open the wrong site.
- Developer: check the missing structured CI dependency on TASK-26 in DRAFT-15 (DRAFT-11 is only in historical comments), the old draft reference on DRAFT-20, the service count on DRAFT-16, decision-4 on TASK-25 and prerequisites on TASK-28. Ask the PO before changing approved scope. DRAFT-19, DRAFT-20 and DRAFT-15 need not block creator development.

Evidence limit: the lead could not read TASK-22 because its title mentions .env. Developer verified its implementation notes record Preview then Production migrations and no-op repeats on 15 December. This does not verify seeding. TASK-29 adds a permission regression check for such titles.

### Follow-up — 20261215-01

[Initial report](#2026-12-15--initial-technical-lead-audit-task-29) · 2026-12-15 · F1–F3: release issues; F4–F5: later work (TASK-28 prerequisites in F2); F6: evidence limit. Latest entry per key governs.

- **20261215-01/F1** · 2026-12-15 · pending PO · PO → developer · [TASK-27](../tasks/task-27%20-%20Seed-the-hosted-ingredient-catalogue-automatically-from-GitHub-Actions.md), [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md) — Before starting hosted seeding: approve replacing DRAFT-11 with completed TASK-26 (0b2f8f6) and making creator work depend on hosted seeding. PO sets PREVIEW_DATABASE_URL and PROD_DATABASE_URL as GitHub Actions secrets before the workflow runs. Developer verifies 11 categories and 103 ingredients on both branches before creator verification/release. No seed evidence yet.
- **20261215-01/F2** · 2026-12-15 · pending PO · PO → developer · [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md), [TASK-28](../tasks/task-28%20-%20Add-the-origin-check-and-rate-limiter-to-challenge-creation.md) — Before starting either: approve replacing DRAFT-14 with TASK-28 in creator text and AC 6 (e43bd73), link the completed schema TASK-19 and specify the creator prerequisite on TASK-28. Proposed: review the controls PR against the creator branch, accept and integrate controls there first, then verify both in a single production revision before merging the accepted creator PR. No circular Done dependencies. No unprotected release.
- **20261215-01/F3** · 2026-12-15 · pending PO · PO → developer · [DRAFT-21](../drafts/draft-21%20-%20Decide-on-cookie-consent-the-data-privacy-page-and-disclaimers.md), [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md) — Before public creation: schedule the privacy, consent and disclaimer decision and settle it with any resulting work before launch. Active privacy draft created 2026-12-14 14:21:10 UTC, not the archived illustration drafts at 13:31 and 13:40. No release exception recorded; deferral alone keeps the hold.
- **20261215-01/F4** · 2026-12-15 · tracked · developer · [DRAFT-10](../drafts/draft-10%20-%20Add-the-share-link-and-the-read-only-challenge-view.md) — Before share implementation: AC 1 now matches the recorded PO direction (Preview VERCEL_URL, Production SITE_URL). Keep the dated decision-1 amendment and verification of Preview links in this draft; those are still outstanding.
- **20261215-01/F5a** · 2026-12-15 · tracked · developer · [DRAFT-15](../drafts/draft-15%20-%20Add-the-Playwright-create-and-share-test-and-run-it-in-CI.md), [DRAFT-10](../drafts/draft-10%20-%20Add-the-share-link-and-the-read-only-challenge-view.md), [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md) — Before end-to-end work: CI dependency TASK-26 and creator TASK-25 now explicit; old CI comments are historical. Add the confirmed share task ID after promotion. Wait for the share view.
- **20261215-01/F5b** · 2026-12-15 · tracked · developer · [DRAFT-20](../drafts/draft-20%20-%20Prefill-the-create-screen-from-a-shared-challenge.md), [DRAFT-10](../drafts/draft-10%20-%20Add-the-share-link-and-the-read-only-challenge-view.md), [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md) — Before prefill: creator dependency and order now name TASK-25 (confirmed DRAFT-9 rename e43bd73). DRAFT-10 is not yet a task. Keep this outline blocked until its share dependency is promoted, relinked and complete.
- **20261215-01/F5c** · 2026-12-15 · resolved · developer · [DRAFT-16](../drafts/draft-16%20-%20Bring-README-and-AGENTS.md-up-to-date-with-the-built-stack.md) — Before stack documentation: verified AC 1 against compose.yaml; it now names backlog, db, dev and profile-only vercel. Only the service-count discrepancy is closed; the draft remains open.
- **20261215-01/F5d** · 2026-12-15 · pending PO · PO → developer · [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md) — Before creator work: approve adding accepted decision-4 to Documentation. Its component CSS rule applies to pages; the current links omit it. Proposal only.
- **20261215-01/F5e** · 2026-12-15 · resolved · developer · [DRAFT-19](../drafts/draft-19%20-%20Give-the-dev-container-a-real-sans-serif-for-offline-renders.md), [DRAFT-20](../drafts/draft-20%20-%20Prefill-the-create-screen-from-a-shared-challenge.md), [DRAFT-15](../drafts/draft-15%20-%20Add-the-Playwright-create-and-share-test-and-run-it-in-CI.md) — Creator start: checked the offline font, prefill and end-to-end scopes against creator prerequisites. None is a creator prerequisite. Keep these as later work; this closes only the ordering check.
- **20261215-01/F6** · 2026-12-15 · resolved · developer · TASK-22 / TASK-29 (completed) — Evidence note: TASK-22 implementation notes record Preview then Production migrations and no-op repeats on 15 December. TASK-29 added a ticket-title exception; resolved OpenCode permission checks passed. This closes the evidence-access gap only, not F1. No database touched.

- **20261215-01/F2** · 2026-12-15 · pending PO · PO → developer · [TASK-25](../tasks/task-25%20-%20Let-a-creator-build-a-challenge.md), [TASK-28](../tasks/task-28%20-%20Add-the-origin-check-and-rate-limiter-to-challenge-creation.md) — Updated proposal, before either starts: approve correcting DRAFT-14 to TASK-28 in TASK-25 including AC 6, linking TASK-19 and documenting the creator prerequisite for TASK-28. Keep creation disabled on every deployment from the [first branch push](https://vercel.com/docs/deployments/environments), including creator-only Preview, until both origin check and rate limiter are present. Target the controls PR at the creator branch; accept and integrate controls there first, then verify the combined Preview and production-bound revision before merging the accepted creator PR to main. No approval or verification yet.

#### PO inbox — 20261215-01 · 2026-12-15

Backlog → Drafts → `po-decision`. Reply on the card or in chat using its key. Do not promote these cards. This index does not change any disposition or release hold.

- 20261215-01/F1 · [DRAFT-23](../drafts/draft-23%20-%20PO-decision-20261215-01-F1-Seed-both-hosted-catalogues-before-creator-work.md) — Seed both hosted catalogues before creator work?
- 20261215-01/F2 · [DRAFT-24](../drafts/draft-24%20-%20PO-decision-20261215-01-F2-Ship-creation-and-abuse-controls-together.md) — Ship creation and abuse controls together?
- 20261215-01/F3 · [DRAFT-25](../drafts/draft-25%20-%20PO-decision-20261215-01-F3-Schedule-the-privacy-investigation-before-launch.md) — Schedule the privacy investigation before launch?
- 20261215-01/F5d · [DRAFT-26](../drafts/draft-26%20-%20PO-decision-20261215-01-F5d-Link-the-accepted-CSS-decision-to-the-creator-ticket.md) — Link the accepted CSS decision to the creator ticket?
