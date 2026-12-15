---
id: TASK-28
title: Add the origin check and rate limiter to challenge creation
status: In Progress
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-15T17:56:05Z'
labels:
  - security
dependencies:
  - TASK-19
documentation:
  - doc-3
  - decision-1
  - doc-5
type: feature
ordinal: 2500
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Anonymous creation with no accounts makes the write path the thing to protect: every creation can be scripted, and a share link is the only secret. decision-1 fixes the shape of both controls.

This ticket adds the origin check and the Postgres-backed rate limiter to the creation path TASK-25 already built. The rate-limit table already exists from the completed schema TASK-19.

Out of scope: the share token and the read-only view, accounts, and blocking reads.

Prerequisite and paired release: this ticket builds on the TASK-25 creator flow on its branch, not on TASK-25 being Done, so no circular Done dependency is created. Creation stays disabled on every deployment from the first branch push, including a creator-only Preview, until both the origin check and the rate limiter are present. Target this controls PR at the TASK-25 creator branch; accept and integrate the controls there first, then verify the combined Preview and production-bound revision before merging the accepted creator PR to main. TASK-25 and TASK-28 land together, and the deployed commit contains both.

Order: after the creator flow (TASK-25) and schema (TASK-19), landing in the same change as TASK-25 so no deployment is ever unthrottled.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A write with a foreign or missing Origin is refused before any row is written
- [ ] #2 More than 10 creations in one hour from one client are refused, the 11th writes no row, and the limit is read from one exported constant
- [ ] #3 The table stores no readable IP address, only sha256(salt || ip), and a test proves it
- [ ] #4 A creation deletes rate-limit rows whose window ended more than one hour earlier, and a test asserts the purge
- [ ] #5 A refused request shows a translated message in the active locale
- [ ] #6 Once both the origin check and the rate limiter are present, a valid same-origin, under-limit creation succeeds on a production-shaped runtime and the pre-TASK-28 deployment guard no longer refuses deployed writes
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Add pure origin check (same-origin Host/x-forwarded-host + x-forwarded-proto, missing/foreign/null refused) and rate-limit helpers (one exported limit constant, IP from first x-forwarded-for with x-real-ip fallback, sha256(salt || ip), hourly window, lazy purge boundary).
2. Add atomic data-access consumeRateLimit (conditional upsert refusing the 11th without writing, purge windows ended more than one hour earlier) and move the creation action core into a testable module passed request headers; remove the pre-TASK-28 deployment guard.
3. Add localized rate-limit messages to all four catalogues and ensure the create form shows the refusal above the button keeping input.
4. Add unit, action/DB and route tests covering ACs 1-6: foreign/missing origin no rows, 10/hour + 11th no row + exported constant, salted hash storage, purge, four-locale refusal, production-shaped runtime success with guard gone.
5. Update README; run format, lint, typecheck, tests, build and toolchain tests in the dev container; get reviewer, security, ux and tech-lead reviews; record evidence and integrate on the paired branch.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:17Z

---

Verdict: pass

1. [suggestion] AC #4 "never grow without bound" cannot be judged pass or fail. decision-1 fixes the observable behaviour: each insert of a new window deletes rows older than the window. State that instead.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #4 now says a creation deletes rate-limit rows whose window ended more than an hour earlier, and a test asserts the purge.

---

author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F2 — Paired release and prerequisite proposal awaits PO consent before work.

---

author: @developer
created: 2026-12-15T15:14:05Z

---

doc-7 20261215-01/F2 — PO approved documenting the TASK-25 creator prerequisite, linking schema TASK-19 and the paired release plan; creation stays disabled from the first branch push including creator-only Preview until both controls are present. No Done dependency on TASK-25.

---

author: @architect
created: 2026-12-15T17:43:03Z

---

Verdict: changes needed

Draft review round 2 (re-review before work starts) on the promoted To Do ticket as updated 2026-12-15 15:14 UTC; doc-3, decision-1, doc-5 and doc-7 re-read for this round.

Prior finding, verified closed:

draft/architect/1 (comment #1 item 1, AC #4 wording) — Closed. AC #4 now reads "A creation deletes rate-limit rows whose window ended more than one hour earlier, and a test asserts the purge": observable and judgeable by a stranger (seed stale rows, run a creation, assert the purge), matching decision-1's lazy purge ("each insert of a new window deletes rows older than the window, so no cron job is needed") and src/db/schema.ts:173-175, which leaves the limit constant and the lazy purge to the creator flow.

New findings from the full re-read:

draft/architect/2 [suggestion] Documentation (linked docs): AC #5 depends on doc-5, which is not linked. doc-5 fixes the refusal copy this ticket must show — "Too many challenges were created from this network in the last hour. Try again later." (States, Error and Limits) — its placement above the button with typed content kept (Flow step 6), and it is the English the de/fr/it catalogues translate from. DoR item 5 requires documents a ticket depends on to be linked from the ticket; doc-3 and decision-1 do not carry the wording. Impact: a tester cannot judge AC #5's correct message from the ticket alone, and the board treats a missing linked decision as a repair to approve (doc-7 20261215-01/F5d added decision-4 to TASK-25 with PO approval). Action: add doc-5 to Documentation, metadata only, no description or criterion change; the ticket is promoted, so confirm with the Product Owner first, as F5d did.

draft/architect/3 [suggestion] Acceptance criteria: all five cover refusals; none pins the enablement this ticket exists to unlock. The repository assigns that change here: src/challenges/deployment.ts:13-14 — "TASK-28 replaces this guard with the real controls when its PR is integrated" — and the PO-approved paired-release text keeps creation disabled "until both the origin check and the rate limiter are present", enabled once present. As written, every criterion can pass while isCreationEnabled() (src/challenges/deployment.ts:16-24) still refuses every deployed write, and no automated check on either ticket fails: TASK-25's tests run under NODE_ENV=test. Impact: the paired release could merge a write path that never writes, caught only at the manual combined-Preview step. Action: with the Product Owner's consent (promoted ticket; criteria change only when the PO says so), add one criterion pinning the outcome — for example, with both controls present a valid same-origin, under-limit creation succeeds on a production-shaped runtime and the guard no longer refuses deployed writes — or record the PO's direction that the F2 combined-Preview verification is the acceptance for the guard replacement.

draft/architect/4 [observation] No action requested; research for this round. Next.js 16.5.1's built-in Server Action origin check (https://nextjs.org/docs/app/guides/server-actions and https://nextjs.org/docs/app/api-reference/config/next-config-js/serverActions) rejects a foreign Origin with a generic framework error before the action runs and passes a missing Origin through with a warning, and the null-origin bypass (GHSA-mq59-m269-xvcx, patched 16.1.7) does not affect the installed 16.5.1. The app-level check is therefore what enforces the missing-Origin refusal and produces AC #5's translated message — the framework docs state their protections are not a substitute for application-level checks — and the AC #1 and AC #5 tests should exercise the app-level check directly rather than through the framework POST pipeline. Vercel sets x-forwarded-for from the connection and overwrites any supplied value (https://vercel.com/docs/headers/request-headers), matching decision-1's first-entry rule; next.config.ts sets no serverActions.allowedOrigins, so no framework-allowed host diverges from an app-level same-origin rule.

Regression check: the TASK-19 dependency is Done and the rate-limit facts hold as the ticket claims (drizzle/0000_initial_schema.sql:44-49; src/db/index.ts:428-452); the paired-release prerequisite matches the PO-approved doc-7 F2 plan recorded in comments #3 and #4 and on TASK-25; the ticket adds no dependency or service; the four catalogues carry createFailed but no rate-limit key today, so the rate-limit message is this ticket's to add.

---

author: @developer
created: 2026-12-15T17:46:34Z

---

Product Owner approved both pre-start review suggestions in chat on 15 December 2026.

draft/architect/2 — Fixed: doc-5 added to Documentation so the rate-limit wording, placement and four translations are linked.

draft/architect/3 — Fixed: added AC #6 pinning enablement on a production-shaped runtime once both controls are present and the pre-TASK-28 guard is removed.

---

author: @architect
created: 2026-12-15T17:49:28Z

---

Verdict: pass

Draft review round 3 (verification before work starts) on TASK-28 as updated 2026-12-15 17:46 UTC; doc-3, doc-1, decision-1, doc-5, doc-7 and the paired TASK-25 re-read for this round.

Prior open findings, verified against the revised ticket:

draft/architect/2 (doc-5 link) - Closed. Documentation now reads doc-3, decision-1, doc-5; the only other changes to the ticket since round 2 are AC #6 (verified under draft/architect/3) and comment #6. doc-5 carries what the finding said a tester needs for AC #5: the refusal copy "Too many challenges were created from this network in the last hour. Try again later." (States, Error, and Wording, Submit errors), placement above the button with typed content kept (Flow step 6), and the rule "This section fixes the English; the component tickets translate the rest of it from this English". The promoted-ticket consent the finding required is recorded in comment #6 (Product Owner approved both pre-start suggestions in chat, 15 December 2026). The four catalogues still hold only createFailed (messages/de.json:25, en.json:25, fr.json:25, it.json:25) and no rate-limit key, so the translations stay this ticket work, sourced from the doc-5 English.

draft/architect/3 (enablement criterion) - Closed. AC #6 now pins the outcome: "Once both the origin check and the rate limiter are present, a valid same-origin, under-limit creation succeeds on a production-shaped runtime and the pre-TASK-28 deployment guard no longer refuses deployed writes." The guard it names exists as claimed: src/challenges/deployment.ts:13-14 records that the TASK-28 PR replaces it, and isCreationEnabled (lines 16-24) refuses every deployed runtime. Production-shaped is already operationalized in the repository tests added with the fail-closed guard (security comment #24, commit 2ec0b02), so a stranger can judge the criterion pass or fail. It agrees with the paired-release text in the description and with TASK-25 AC #6, and the criteria change carries the recorded Product Owner chat approval (comment #6).

draft/architect/1 remains closed: AC #4 is unchanged and still matches the decision-1 lazy purge and the schema boundary that leaves the constant and the purge to this ticket (src/db/schema.ts:173-175, src/db/index.ts:424-426).

Regression check: TASK-19 [completed] stays the only dependency, so no circular Done dependency on TASK-25 (in progress on task-25-creator-flow, PR #19), matching the applied doc-7 F2 disposition. The rate-limit facts still hold: drizzle/0000_initial_schema.sql:44-49 (ip_hash under the sha256-hex check, PK on ip_hash + window_start) and src/db/index.ts:428-452 (recordRateLimitHit upsert with hits increment). next.config.ts still sets no serverActions.allowedOrigins and package.json pins next 16.5.1; re-checked this round, GHSA-mq59-m269-xvcx affects only >=16.0.1 <16.1.7 and the current Next.js serverActions documentation still states requests without an Origin header bypass the framework comparison, so round-2 observation #4 stands as recorded information: AC #1 and AC #5 tests must exercise the app-level check directly. The two round-2 changes introduced no contradiction with doc-3, decision-1, doc-5 or TASK-25.

[observation] No action requested: per doc-1 item 6 the fresh tech-lead check of this ticket and its linked records follows this pass; doc-7 F2 and F3 bind the paired merge and the public launch, not the start of this work.

---

author: @tech-lead
created: 2026-12-15T17:56:05Z

---

Verdict: pass

Full-draft delivery check before work starts (missing doc-1 item 6 tech-lead gate) on TASK-28 as updated 2026-12-15 17:49 UTC, building on `task-25-creator-flow` (PR #19) per the PO-approved paired-release plan. Reviewed TASK-28, TASK-25, doc-3, doc-5, decision-1, doc-7, doc-1/doc-2, TASK-19, TASK-22, TASK-27, README and the current branch sources.

No blockers or suggestions. Prior draft findings are closed: draft/architect/1 (AC #4 wording), draft/architect/2 (doc-5 link, PO-approved), and draft/architect/3 (AC #6 enablement criterion, with PO chat approval recorded in comment #6) are verified in the revised ticket; draft/architect/4 remains information only.

Scope, prerequisites and handoffs checked:
- TASK-19 Done: `rate_limit_windows` exists with the sha256-hex CHECK (`drizzle/0000_initial_schema.sql:44-49`), schema and data-access boundary are in place (`src/db/schema.ts:177-190`, `src/db/index.ts:428-452`). TASK-28 adds the origin check, one exported limit constant, hashing/purge through the data-access module and the four-locale refusal copy; no schema change or migration is needed.
- TASK-25 is In Progress on `task-25-creator-flow` (PR #19) and is a branch prerequisite, not a Done dependency; the PO-approved F2 plan and TASK-28 description record the prerequisite, branch-targeted controls PR and paired merge with no circular dependency. Creation stays fail-closed on every deployment, Preview included, until both controls land.
- Hosted prerequisites are in place: F1 is resolved (TASK-27 Done, push-to-main run green, hosted catalogues verified at 11 categories / 103 ingredients on Preview and Production). TASK-22 records preview-then-prod migrations including the rate-limit table and `RATE_LIMIT_SALT`/`SITE_URL`/etc. set as Config in both Vercel environments. No new PO manual setup is required for TASK-28.
- Acceptance criteria #1–#6 cover: foreign/missing Origin refused before any row is written; more than 10 creations/hour refused with the 11th writing no row and the limit from one exported constant; salted SHA-256-only storage with a test; lazy purge with a test; active-locale translated refusal using doc-5's copy and placement; and AC #6's production-shaped runtime success with the pre-TASK-28 guard no longer refusing deployed writes. doc-5 now links the wording, placement and translation rule; the four catalogues still lack the rate-limit key, which is this ticket's work.
- Re-checked public primary sources: Vercel overwrites `x-forwarded-for` (and `x-real-ip` is identical) — https://vercel.com/docs/headers/request-headers — and Next.js compares `Origin` to `Host` but states framework protections do not replace application-level checks — https://nextjs.org/docs/app/guides/server-actions. As recorded in draft/architect/4, the framework passes a missing Origin through, so the app-level check is the enforcement point and AC #1/#5 tests must exercise it directly.
- Build phase still needs applicable reviews when built: reviewer, security (label `security`), ux (visible translated refusal in the create form), then a fresh tech-lead last; combined Preview and production-bound verification follows integration on `task-25-creator-flow`.

Release holds (not start blockers; not cleared by this pass):
- **20261215-01/F2** — scope: paired TASK-25 + TASK-28 release before PR #19 merges to main; creation stays disabled from the first branch push including creator-only Preview. Current evidence: fail-closed guard at 2ec0b02 with passing guard/action tests on `task-25-creator-flow`; PO approved DRAFT-24. Missing: TASK-28 built and integrated, combined Preview and production-bound verification, updated doc-7 evidence, current lead verification; no release clearance. Owner: developer. Next: build TASK-28 against `task-25-creator-flow`, integrate, verify combined Preview and production-bound revision, update doc-7 and obtain fresh tech-lead verification; PR #19 stays unmerged until then.
- **20261215-01/F3** — scope: privacy, consent and disclaimers before public creation/launch (before the combined merge to main/Production). Current evidence: PO approved scheduling DRAFT-21 for PO review, but DRAFT-21 is still an outline with no proposed decisions or resulting work; no fix or PO authorization naming this risk and this release. Owner: developer → PO. Next: prepare DRAFT-21 for PO review and settle its conclusions/resulting work, or record explicit PO authorization naming this risk and this release, verified by the lead before the merge to main. It does not block TASK-28 branch work.

---
<!-- COMMENTS:END -->
