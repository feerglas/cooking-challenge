---
id: TASK-28
title: Add the origin check and rate limiter to challenge creation
status: In Review
assignee:
  - '@developer'
created_date: '2026-12-13T09:53:36Z'
updated_date: '2026-12-15T18:37:12Z'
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
- [x] #1 A write with a foreign or missing Origin is refused before any row is written
- [x] #2 More than 10 creations in one hour from one client are refused, the 11th writes no row, and the limit is read from one exported constant
- [x] #3 The table stores no readable IP address, only sha256(salt || ip), and a test proves it
- [x] #4 A creation deletes rate-limit rows whose window ended more than one hour earlier, and a test asserts the purge
- [x] #5 A refused request shows a translated message in the active locale
- [x] #6 Once both the origin check and the rate limiter are present, a valid same-origin, under-limit creation succeeds on a production-shaped runtime and the pre-TASK-28 deployment guard no longer refuses deployed writes
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [x] #5 Reviewed by someone other than the author; findings resolved
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written; leftover work filed as new tickets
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

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Implemented on task-25-creator-flow in b83f577: pure same-origin check (host/x-forwarded-host + x-forwarded-proto, missing/null/foreign refused), isolated internal action core passing request headers, atomic consumeRateLimit in src/db with one exported RATE_LIMIT_MAX_CREATIONS (10), sha256(salt || ip), hourly window, lazy purge of windows ended >1h earlier, four localized rate-limit messages, route browser coverage of the refusal, TASK-25 deployment guard removed, README updated.
Checks in dev container at b83f577, all exit 0: format:check, lint, typecheck, npm test (58 files / 257 tests), build, node --test scripts/ (69). Reviews pending; paired Preview/production-bound verification still required for TASK-25 AC6.
<!-- SECTION:NOTES:END -->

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

author: @ux
created: 2026-12-15T18:03:17Z

---

Verdict: pass
Build review round 1 on commit b83f577 (parent f499ed2), branch task-25-creator-flow. Read TASK-28, doc-3, doc-4, doc-5 and the changed sources; ignored unrelated uncommitted board files. No blockers or suggestions.

Checked for the user-visible delta:
- Design match: doc-5 Flow step 6, State/Error and Wording fix the English refusal copy, placement above Create challenge, and keeping typed input. src/challenges/create.ts:225 returns the localized rateLimitError (and createFailed for origin/other refusals); src/app/[locale]/create-form.tsx:372 renders it through ErrorMessage directly above the submit button, and the error path does not reset courses. messages/en.json:26 matches doc-5 verbatim; messages/de.json:26, fr.json:26 and it.json:26 carry all four translations in the informal register (Versuche / Réessaie / Riprova).
- Accessibility and layout: ErrorMessage renders a semantic p with role=alert, giving the dynamically inserted server refusal an alert announcement, consistent with W3C WAI Forms Tutorial User Notification (https://www.w3.org/WAI/tutorials/forms/notifications/). It reuses the approved doc-6 error token and measure and adds no interactive target. src/app/[locale]/create-screen.browser.tsx:382-413 covers the refusal in all four locales, asserts it precedes the submit button, keeps the typed name and card, and checks no horizontal overflow at all five doc-4 viewports; German and French, the longest translations, wrap within the measure.
- Stories: no new or changed Storybook component is introduced; ErrorMessage retains its existing story and the create route state is covered by the route browser test, matching the route-composition coverage rule in doc-5 Components.

[observation] No action requested: source review cannot verify the rendered appearance. This state adds no new mockup because it reuses the approved error treatment from docs/design/create.html and doc-6; the Product Owner can compare it on the create screen of task-25-creator-flow.

---

author: @security
created: 2026-12-15T18:24:10Z

---

Verdict: pass
Build round 1, revision b83f577
build/security/1 [observation] No action requested. Primary sources consulted: OWASP CSRF origin verification (https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html#using-standard-headers-to-verify-origin), Next.js Server Action security (https://nextjs.org/docs/app/guides/server-actions#security), Vercel request headers (https://vercel.com/docs/headers/request-headers), PostgreSQL 17 INSERT/ON CONFLICT semantics (https://www.postgresql.org/docs/17/sql-insert.html), and Drizzle upsert/transaction guidance (https://orm.drizzle.team/docs/insert#on-conflict-do-update, https://orm.drizzle.team/docs/transactions). Websearch remained unavailable with HTTP 403; direct primary-source webfetch succeeded.

---

author: @reviewer
created: 2026-12-15T18:24:44Z

---

Verdict: changes needed

Build review round 1 for TASK-28 at revision b83f577 on task-25-creator-flow (parent f499ed2); the working tree matches the commit in every code file, differing only in uncommitted board files outside this review.

Checks I ran in the dev container at this revision, all exit 0: node -v (v26.15.0), npm test (58 files / 257 tests), npm run lint, npm run format:check, npm run typecheck, npm run build, node --test scripts/ (69 passed).

Acceptance criteria mapped to the code and tests that prove them: #1 db.test.ts refuses a foreign, missing, null or malformed Origin before writing any row (no challenge row, no rate-limit row, all four locales) plus origin.test.ts; #2 db.test.ts refuses more than the exported hourly limit from one client with the 11th writing no row, reading the one exported constant RATE_LIMIT_MAX_CREATIONS (src/challenges/rate-limit.ts:9), including the fresh next-hour window; #3 db.test.ts stores no readable IP address, only sha256(salt || ip), asserting the digest and that the serialized rows carry no address; #4 db.test.ts deletes rate-limit windows that ended more than one hour earlier (09:00 purged, 11:00 kept at now 12:30, matching purgeBeforeFor = now - 2h); #5 the route browser test shows doc-5 copy above the submit button keeping typed input in all four locales, and db.test.ts asserts the localized refusal per active locale; #6 db.test.ts drives a Vercel preview-shaped and a production-shaped runtime to success with the guard removed (src/challenges/deployment.ts and its test deleted; no dangling references remain). Scope is the ticket plan and nothing else; nothing was loosened to pass - the deleted deployment.test.ts covered the guard this ticket removes by order, replaced by the production-shaped enablement test, and the only other test-infrastructure change (vitest optimizeDeps for next/headers) is justified by its comment and by the passing route project.

Behaviours verified against version-matched sources (the three initially denied by sandbox policy were re-fetched and verified after the Product Owner allowed the hosts): PostgreSQL 17 documents that a row locked but not updated because an ON CONFLICT DO UPDATE ... WHERE condition was not satisfied is not returned (postgresql.org/docs/17/sql-insert.html), the exact atomic refusal consumeRateLimit (src/db/index.ts:464) relies on, re-proven by the passing 11th test against the pinned postgres:17 container; installed drizzle-orm 0.45.4 builds setWhere into that DO UPDATE ... WHERE clause (pg-core/query-builders/insert.cjs:165-176; orm.drizzle.team/docs/insert); OWASP standard-header origin verification (cheatsheetseries.owasp.org) requires what this change does - missing headers and Origin: null are not evidence of a same-origin request, the full serialized origin must match so a suffix-host attacker origin cannot pass, and x-forwarded-host is trustworthy only where the proxy overwrites client-supplied forwarded headers, which Vercel does (vercel.com/docs/headers/request-headers); Next.js 16.5.1 (bundled docs and nextjs.org) passes a missing Origin through the framework comparison and states framework protections are not a substitute for application-level checks; GHSA-mq59-m269-xvcx (patched in 16.1.7) does not affect the installed 16.5.1, and the app-level check refuses Origin: null regardless.

build/reviewer/1 [blocker] Local trial path: every local browser creation is now refused with the generic failure, and nothing records it. src/challenges/rate-limit.ts:25-37 reads the client IP only from x-forwarded-for and x-real-ip and returns null otherwise; src/challenges/create.ts:96-101 then refuses a null IP with the generic createFailed message. The local runtime this repository documents (npm run dev runs next dev with port 3000 published, scripts/dev-server.sh:21-26; compose.yaml declares no ingress; src/proxy.ts only reroutes locales) carries neither header on a direct browser connection: browsers never send x-forwarded-for, nothing in the repo sets x-real-ip (only the tests inject these headers), and the origin check passes on loopback, so the refusal comes solely from the missing IP. Before this commit the removed guard allowed NODE_ENV=development, so the local flow worked; the accepted TASK-25 final summary hands the Product Owner exactly that trial (npm run dev, open http://localhost:3000/en, submit, expect "Challenge created."), and the TASK-25 review record made the local path the trial precisely because the guard refused every Vercel deployment (TASK-25 reviewer comment #25 item 3, tech-lead comment #32). After b83f577 those steps fail on every submit with "The challenge could not be created. Please try again." No automated check catches it: the route browser test mocks @/challenges/actions (create-screen.browser.tsx:87-90) and db.test.ts injects headers (db.test.ts:675-688); the fail-closed test pins the refusal but not its local-trial consequence. decision-1 records x-real-ip as the fallback in local development, assuming a local proxy that does not exist in this dev setup, and the README paragraph this commit rewrites (README.md:74) documents the new controls without recording the local refusal. Impact: the accepted trial path and local dogfooding are dead with a message indistinguishable from a broken app; the first local submit after this PR reads as a regression. Action: settle it with the Product Owner and record the outcome - either accept and document the local refusal (README plus the final summary how-to-try pointing at the paired Preview, with a test pinning the local-shape refusal as intended), or restore a working local path, for example an explicit dev-only accommodation the PO accepts.

build/reviewer/2 [observation] The hourly limit is a fixed UTC hour-window, not a sliding hour: windowStartFor (src/challenges/rate-limit.ts:38-42) floors to the hour, so a client can create 10 at 11:59 and 10 at 12:01 with none refused. That is the model decision-1 and the TASK-19 schema fix (rate_limit_windows primary key on ip_hash + window_start, src/db/schema.ts:185), and the new test codifies it (the next hourly window starts fresh for the same client); the AC #2 wording "in one hour" should be read as that window. No action requested.

---

author: @developer
created: 2026-12-15T18:28:35Z

---

Answer to reviewer build round 1 (comment #11), 15 December 2026, revision a3d5c65 on task-25-creator-flow.

build/reviewer/1 [blocker, local trial path] Fixed after the Product Owner chose in chat to restore the working local path with the explicit loopback fallback. `src/challenges/rate-limit.ts` now has `clientIpForCreation`: deployed runtimes keep using only the `x-forwarded-for` first entry or `x-real-ip` fallback and still fail closed when both are missing, while a direct local `next dev` request (NODE_ENV=development and neither VERCEL nor VERCEL_ENV) uses `127.0.0.1`, still hashed with RATE_LIMIT_SALT and rate-limited. `src/challenges/create.ts` calls that helper. Tests: rate-limit.test.ts pins loopback only for local development and null for Vercel/preview/production/test; db.test.ts adds "allows a direct local dev request without proxy IP headers under the loopback fallback" (origin valid, no proxy IP, creation succeeds and the stored row is hash(salt || 127.0.0.1)) and keeps the deployed missing-IP refusal in the fail-closed test under a production-shaped runtime. README records the local fallback and the deployed refusal.

Checks in the dev container at a3d5c65, all exit 0: format:check, lint, typecheck, npm test (58 files / 259 tests), build, node --test scripts/ (69).

---

author: @security
created: 2026-12-15T18:30:18Z

---

Verdict: pass
Build round 2, revision a3d5c65
build/security/2 [observation] No action requested. Re-reviewed delta b83f577..a3d5c65; tip 967d58b changes only the TASK-28 ticket file. src/challenges/rate-limit.ts:47-60 returns loopback only for NODE_ENV=development with neither Vercel marker; production, test and Vercel development/preview shapes remain fail-closed. src/challenges/create.ts:96-100,217-223 still refuses a missing IP or salt and passes the selected address through hashClientIp into the same atomic rate limiter. src/challenges/rate-limit.test.ts:42-56 pins local/deployed selection; src/db/db.test.ts:1159-1197 proves the local row contains only sha256(salt || 127.0.0.1), and src/db/db.test.ts:1200-1247 retains deployed missing-IP and missing-salt refusals without rows. The delta adds no readable-IP storage, logging, secret or dependency. Primary sources consulted: Vercel system environment variables (https://vercel.com/docs/environment-variables/system-environment-variables), Vercel request headers (https://vercel.com/docs/headers/request-headers), and Next.js environment-variable behaviour (https://nextjs.org/docs/app/guides/environment-variables). Websearch remained unavailable with HTTP 403; direct primary-source webfetch succeeded.

---

author: @reviewer
created: 2026-12-15T18:32:29Z

---

Verdict: pass

Build review round 2 (verification of the round-1 fix) for TASK-28 at revision a3d5c65 on task-25-creator-flow. The branch tip 967d58b adds only this ticket's comment record and touches no code; the working tree matches a3d5c65 in every code path, differing only in unrelated uncommitted board files, ignored as in round 1.

Prior open finding, verified closed:

build/reviewer/1 (local trial path) - Closed by the option the finding offered, with the Product Owner decision recorded in comment #12: restore the working local path through an explicit dev-only loopback accommodation. Code: clientIpForCreation (src/challenges/rate-limit.ts:47-60) preserves the round-1 source order (first x-forwarded-for entry, then x-real-ip) and returns 127.0.0.1 only when NODE_ENV=development with no VERCEL/VERCEL_ENV marker; every other runtime still returns null, and src/challenges/create.ts:96 keeps the fail-closed refusal for a null IP or missing salt. Local premise re-verified: the dev Compose service exports only DEV_CONTAINER plus .env.local (compose.yaml:28-38), .env.example declares no Vercel marker, npm run dev runs next dev (scripts/dev-server.sh:22, NODE_ENV=development) behind no ingress that adds proxy headers, and a direct browser connection sends neither header - so the accepted TASK-25 trial (npm run dev, open http://localhost:3000/en, submit) succeeds again, still salted and rate-limited through the shared loopback bucket. Tests pin both sides: rate-limit.test.ts:42-56 returns loopback only for local development and null with VERCEL/VERCEL_ENV, production and test; db.test.ts:1159-1198 proves a direct local dev creation succeeds without proxy headers and stores hash(RATE_LIMIT_SALT || 127.0.0.1), extending the AC #3 hash-only proof to the fallback path; db.test.ts:1200-1247 keeps the deployed missing-IP refusal, now explicitly under NODE_ENV=production with the Vercel markers deleted, beside the missing-salt refusal, with no challenge row and no rate-limit row in either case. README.md:74 records the deployed refusal and the local fallback. Vercel sets VERCEL=1 and x-forwarded-for on every deployment (verified in round 1), so the fallback cannot trigger there; the origin check, atomic 11th refusal, purge, hash-only storage and localized refusal verified in round 1 are untouched by a3d5c65.

Regression check: ACs #1-#6 re-verified on the current revision - the origin refusals, the exported RATE_LIMIT_MAX_CREATIONS with the 11th writing no row, hashed-only storage, the over-one-hour purge, the four-locale refusal, and the production-shaped success with the guard gone (db.test.ts:1110-1157 runs under NODE_ENV=production with no Vercel markers, so the fallback cannot mask it). The former fail-closed test was split and made stricter (explicit production runtime), not loosened; the suite grew from 257 to 259 tests, matching the two additions, with nothing deleted or skipped. build/reviewer/2 stands as recorded information; the fixed-hour window model is unchanged by this fix.

[observation] Records check, no action requested: decision-1's rate-limit line still names x-real-ip as the local development fallback, which a3d5c65 preserves as header precedence without falsifying it; the PO-settled loopback tier for the direct-dev runtime is recorded in comment #12 and README.md:74, where the round-1 finding asked for the outcome.

Checks I ran in the dev container at a3d5c65, all exit 0: node -v (v26.15.0), npm test (58 files / 259 tests), npm run lint, npm run format:check, npm run typecheck, npm run build, node --test scripts/ (69 passed).

---

author: @tech-lead
created: 2026-12-15T18:37:12Z

---

Verdict: pass

Fresh technical-lead built-work review (build round 1, DoD #5) for TASK-28 on `task-25-creator-flow` at code revision a3d5c65 (commits b83f577 and a3d5c65 on parent f499ed2; ticket records through tip 566d57e). Reviewed TASK-28, TASK-25, doc-3, doc-5, decision-1, doc-1, doc-2, doc-7, README and the changed sources and tests; ignored unrelated uncommitted board files. Evidence basis: the recorded dev-container runs at a3d5c65 (format:check, lint, typecheck, npm test 58 files / 259 tests, build, node --test scripts/ 69), not re-executed by this read-only lead. No blockers or suggestions.

Prior findings are closed and no ID remains open:
- Draft: draft/architect/1–3 verified closed and the earlier tech-lead draft check passed (comment #8); draft/architect/4 remains information only.
- Build: ux #9 pass at b83f577 (a3d5c65 changes no interface); security #13 pass round 2 on the a3d5c65 delta; reviewer #14 pass round 2 verifying build/reviewer/1 at a3d5c65; build/reviewer/2 remains an observation with no action.

Built outcome checked against ACs #1–#6:
- #1: `src/challenges/origin.ts` refuses missing, null, malformed and foreign Origins; `src/challenges/create.ts:92-94` runs before client-IP, payload parsing, catalogue read or any DB call; proven by `origin.test.ts` and the four-locale no-row assertions in `db.test.ts:948-978`.
- #2: one exported `RATE_LIMIT_MAX_CREATIONS = 10` (`rate-limit.ts:9`); atomic conditional upsert in `consumeRateLimit` (`src/db/index.ts:464-507`) refuses the 11th without writing; `db.test.ts:980-1018` proves 10 allowed, 11th refused with no row and fresh next window.
- #3: `hashClientIp` stores `sha256(RATE_LIMIT_SALT || ip)`; schema CHECK remains the backstop; `db.test.ts:1045-1071` proves hash-only storage, and `:1159-1198` extends it to the loopback fallback.
- #4: `purgeBeforeFor` deletes windows that ended more than one hour earlier inside the same transaction; `db.test.ts:1073-1108` proves 09:00 purged and 11:00 kept at 12:30.
- #5: `rateLimitError` matches doc-5 English in all four catalogues; `create-form.tsx:371-375` renders it above the submit button while keeping input; `db.test.ts:1020-1043` and `create-screen.browser.tsx:382-415` cover all four locales, placement, preserved input and five-viewport overflow.
- #6: the pre-TASK-28 guard and its test are removed with no dangling references; `db.test.ts:1110-1157` proves Preview-shaped and production-shaped success under `NODE_ENV=production`.

Journey and handoffs checked:
- Local fresh setup remains workable: `.env.example` carries the local `RATE_LIMIT_SALT`; the loopback fallback applies only to `NODE_ENV=development` without Vercel markers; deployed missing-IP and missing-salt paths stay fail-closed.
- Hosted setup is covered by completed TASK-22 (preview-first migrations including `rate_limit_windows`, `RATE_LIMIT_SALT` in both Vercel environments) and CI carries `RATE_LIMIT_SALT` (`.github/workflows/ci.yml:44`).
- Origin comparison uses the request's own `host`/`x-forwarded-host` and `x-forwarded-proto`, so per-PR Preview URLs work. Primary sources re-checked: Vercel request headers (https://vercel.com/docs/headers/request-headers: `x-forwarded-host` equals `host`, `x-forwarded-for` is overwritten and `x-real-ip` is identical), Vercel system environment variables (https://vercel.com/docs/environment-variables/system-environment-variables), and Next.js Server Actions security (https://nextjs.org/docs/app/guides/server-actions: framework CSRF compares Origin to Host/X-Forwarded-Host and states framework protections are not a substitute for application-level checks).

Release holds — none cleared by this pass:
- **20261215-01/F2** (paired TASK-25 + TASK-28 release): TASK-28 is now built and reviewed on the paired branch, but combined Preview and production-bound revision verification, updated doc-7 evidence and current lead verification remain missing. Owner: developer. Next: PO accepts TASK-28, developer verifies the combined Preview and production-bound revision on `task-25-creator-flow`, appends the evidence to doc-7 and obtains fresh lead verification before any merge. PR #19 must remain unmerged; TASK-25 AC #6 and DoD #1 stay open and TASK-25 stays In Progress until then.
- **20261215-01/F3** (privacy, consent and disclaimers before public creation): unchanged; DRAFT-21 is still an outline with no settled conclusions, resulting work or explicit PO authorization naming this risk and this release. Blocks the combined merge to main/Production/public launch, not TASK-28 In Review or branch work. Owner: developer → PO.

With this pass, DoD #5 is true: the developer may tick it and move TASK-28 to In Review for the Product Owner (DoD #9). The Product Owner's acceptance step is to compare the create screen's rate-limit error with `docs/design/create.html` and try the local flow; no new manual PO setup is required for TASK-28 itself. This pass does not authorize merging PR #19.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: every anonymous creation now passes a same-origin Origin check (missing, null, malformed and foreign Origins refused before any row), then an atomic Postgres rate limiter limited to 10 creations per hourly window from the exported RATE_LIMIT_MAX_CREATIONS constant. The table stores only sha256(RATE_LIMIT_SALT || ip); each allowed creation lazily purges windows that ended over one hour earlier. The 11th creation and origin refusals show localized messages (doc-5 rate-limit copy in all four catalogues) above the submit button while typed input stays. The TASK-25 deployment guard is removed, the local `next dev` runtime uses the salted 127.0.0.1 fallback, and deployed missing-IP requests remain fail-closed. README updated.

Evidence: AC1 `origin.test.ts` and `db.test.ts` origin refusals (no challenge/rate row, four locales); AC2 `db.test.ts` 10 allowed, 11th refused with no row, constant asserted, next hour resets; AC3 `db.test.ts` sha256(salt || ip) only, no address stored; AC4 `db.test.ts` purge 09:00 kept 11:00 at now 12:30; AC5 `db.test.ts` four locales and route browser test (message above button, input kept, five viewports); AC6 `db.test.ts` production-shaped and Preview-shaped success with guard deleted. Checks in dev container at a3d5c65, all exit 0: format:check, lint, typecheck, npm test (58 files / 259 tests), build, node --test scripts/ (69). Not run: combined Preview and production-bound revision verification, which follows acceptance/integration on `task-25-creator-flow` under doc-7 F2 before PR #19 can merge.

How to try: run `docker compose up -d db`, `npm run db:migrate`, `npm run db:seed`, `npm run dev`; open http://localhost:3000/en (or /de, /fr, /it), build a challenge and submit - expect "Challenge created." locally and on PR #19's combined Preview. After ten creations in one local hour, submit again: expect the doc-5 rate-limit message above the button with the typed form kept; error styling matches docs/design/create.html. Pull request: https://github.com/feerglas/cooking-challenge/pull/19 (branch `task-25-creator-flow`; TASK-28 integrated on the paired branch).
<!-- SECTION:FINAL_SUMMARY:END -->
