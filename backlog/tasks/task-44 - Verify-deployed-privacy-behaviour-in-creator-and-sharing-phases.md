---
id: TASK-44
title: Verify deployed privacy behaviour in creator and sharing phases
status: Done
assignee:
  - '@developer'
created_date: '2026-12-16T17:57:33Z'
updated_date: '2026-12-17T15:17:21Z'
labels:
  - security
dependencies:
  - TASK-36
documentation:
  - decision-5
  - decision-6
  - decision-1
  - doc-7
  - TASK-35
  - TASK-38
  - TASK-42
  - TASK-43
  - TASK-37
  - TASK-39
  - TASK-40
  - TASK-41
  - TASK-45
type: chore
ordinal: 40000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Record the actual cookie, storage and network comparison on the tested revisions, including failures and the toolbar retest, and supply the reusable Phase B checklist. A recorded failure is not a deployment pass. No code, provider change, migration, deletion, publication, production submission or release authority. Keep evidence redacted. Require separate approval for any live fixture, removal or access change.

17 Dec PO split: original AC1 → TASK-45 AC5; AC3 → TASK-45 AC6. See the transfer ledger for the complete outstanding scope. F3 remains open.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Compare response Set-Cookie including redirects, browser cookies including HttpOnly, localStorage, sessionStorage, IndexedDB and contacted hosts before and after each flow. Record source, attributes, lifetime, purpose and classification, separating initial state, app/framework, protection, toolbar, analytics and other provider injections. Use normal browser traffic, without suppression flags. Record failures and retest remediation. Do not clear non-exempt processing without consent or other verified resolution.
- [x] #2 Provide a repeatable Phase B checklist: on both Preview alias and canonical deployment, verify restrictions, create synthetic data, check origin, clipboard, clean and localized links, English default, legacy cookie ignored, token and art preserved on switches/reload, read-only recipient and just-created views. Repeat Phase A storage and request checks; require no third-party challenge assets or token referrers, no-referrer/noindex/no-store on redirects and responses, generic 404 for unknown and authorized removed fixtures, the three safety tooltips and legal footer to #safety. Record separate final-environment verification and any gaps under F3 before public sharing. Execution is not a Phase A prerequisite.
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [x] #1 All acceptance criteria are met and checked off
- [x] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [x] #3 Lint, format, type checks and build pass
- [x] #4 Interface components have Storybook stories at every doc-4 viewport in all four locales, with rendering and accessibility checks passing; changed interactions have in-context browser evidence and UX checks conformity and usability (small: reviewer verifies the fix)
- [ ] #5 All required reviews pass with zero open blockers or suggestions; originating roles verify closure, tech-lead checks all rounds and doc-7 last (small: reviewer and developer completeness check); recheck before merge
- [x] #6 No secrets or credentials added; new dependencies justified in the ticket
- [x] #7 Affected documentation and decision records updated
- [x] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Pin e53c36b and compare anonymous HTTP and Chromium behavior with afc0d1b Preview. Read-only Production; fictional Preview tests only. Record cookie and storage deltas, toolbar, legal and reporting facts, unverified operational dependencies and the reusable Phase B checklist. Ask PO to restore protection immediately after sampling.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-16T17:57:37Z

---

doc-7 20261215-01/F3 — Tracked pre-launch check from TASK-34 comment #10, decision-5/decision-6 Consequences and tech-lead review build/tech-lead/2: verify hosting-provider cookies on the deployed domain before public launch. Owner @developer; not a precondition for TASK-34 In Review; F3 remains open.

---

author: @developer
created: 2026-12-17T07:49:09Z

---

Revised per PO return 17 Dec 2026 (TASK-34 comment #18/#20): expanded verification covers initial visits, language switching, navigation/refresh, legacy NEXT_LOCALE, browser storage, challenge creation/shared-link view (preview/test data), third-party network requests, provider-injected functionality/cookies and production configuration; expected zero application cookies/storage after DRAFT-31. Baseline currently still sets NEXT_LOCALE (comment #20).

---

author: @developer
created: 2026-12-17T09:10:38Z

---

17 Dec 2026: TASK-38 exercised the worker and independent monitor only against synthetic PostgreSQL. Before any published bound, require a separately approved host, verified least privileges, independent process supervision, external alert delivery, actual timing and recovery. TASK-37 also needs verified operator access separation before use. No production changes made.

---

author: @developer
created: 2026-12-17T14:45:36Z

---

17 Dec 2026, 15:41–15:45 CET · developer, PO-authorized anonymous verification · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b / Vercel 9kWTLCpqgusheo6Rs346j1bbnXiq, [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600) green. Production main 7fe7d80 (GitHub successful deployment status; no claim of independent alias pinning). Node 26.15.0 HTTP and Playwright Chromium 160.0.8195.19, Italian locale. Initial HTTP formatter errored; repeated complete matrix using explicit records. No test-only suppression. Both app environments anonymous 200; Storybook redirected to Vercel login. No hosted settings changed.

Production cooking-challenge.vercel.app, read-only baseline: / 307 to /en fresh or /de with legacy German. Locale paths 200; NEXT_LOCALE session cookie on new/changed locale (Path=/, SameSite=Lax, no Secure/HttpOnly, host only), used by old locale routing. Last choice affected next root visit. Form edits lost on switches. No other cookie, storage or outside host seen. No footer; /en/legal returned 404. Not the target revision. Repeat after authorized rollout, not a pass.

Preview cooking-challenge-git-legal-priv-fece69-yves-tscherrys-projects.vercel.app and copied origin cooking-challenge-e4fr8aw6o-yves-tscherrys-projects.vercel.app. Branch / → /en with or without legacy preference. All four explicit locales, bookmarks, reloads, navigation, switch retention and legal links passed. No new Set-Cookie, changed browser cookies, local/session storage or IndexedDB observed. Preview loaded the Vercel feedback script from vercel.live (external project tooling, not app locale logic; no consent exemption inferred). No other outside host or analytics observed. [x-vercel-id](https://vercel.com/docs/headers/response-headers) samples fra1::iad1 for dynamic creator responses in both environments; verify locations with TASK-35. No inference about logs, transfers or console settings.

Two fictional Preview creations, no live submissions or existing content inspected. Alias→canonical and canonical→canonical, clipboard and read-only navigation passed; localized recipient and just-created views, creator tooltip, keyboard/geometry across en/de/fr/it × five widths, 404s and #safety passed. 307/200/404 no-referrer, noindex, no-store; no challenge path seen in external request URL or Referer. TASK-42 AC5 fails: ordinary recipient, just-created and missing pages load vercel.live feedback.js. PO to restore [All Deployments](https://vercel.com/docs/deployment-protection), turn off [Toolbar](https://vercel.com/docs/vercel-toolbar/managing-toolbar) for app previews and production, then developer rechecks. No hosted deletion or scheduler exercise, mailbox delivery, provider dashboard, authenticated configuration or final Production proof. TASK-35, 37–42 and F3 retain those obligations. PO batch review exception: no specialist pass. Keep draft until PO promotion; TASK-36 is still In Review.

---

author: @developer
created: 2026-12-17T14:54:28Z

---

Readiness, 17 Dec 2026 15:50:33 CET · TASK-36 now Done, promotion confirmed, no outline. doc-1 #6 not met: no evidence of a separately authorized Production rollout of the candidate. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) is open at afc0d1b, all six checks green; remote main 7fe7d80, not the candidate. Release gate 20261215-01/F3 is open. No change to access, provider settings, code, data or release authorization. Keep To Do pending controlled rollout. The batch review exception and scheduled audit are not release verification.

After the PO confirmed settings changes: first status formatter errored, corrected read-only Node HTTP recheck returned 302 to Vercel SSO on /, /en, /en/legal and a synthetic invalid challenge path for each of Production, Preview alias and canonical Preview (same hosts as #4). All 12 set a protection nonce, _vercel_sso_nonce, Max-Age 3600s, Path=/, Secure, HttpOnly, SameSite=Lax. Provider authentication, not evidence of app locale writes. No sign-in redirects followed or values recorded. [Vercel authentication](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) is hostname-specific. Anonymous restriction confirmed only. PO reports toolbar disabled; absence of vercel.live remains unverified after sign-in. Retain prior negative result until retested. Do not disable protection.

Before Phase A: PO/developer identify an approved restricted release, exact SHA, controlled rollback and redacted settings; obtain applicable lead verification. Developer repeats the full AC1–3 matrix on the actual revision, separating protection cookies from normal app traffic. TASK-35 supplier and prior processing, TASK-39–41 legal, contact and retention evidence still outstanding. Do not infer operational readiness from the local fixtures.

---

author: @developer
created: 2026-12-17T14:54:28Z

---

Phase B checklist for the F3 release record (preparation only; do not mark a run from this list). For each host and stage record timestamp, exact revision, access mode, browser/version, result, owner and next action. Redact identifiers; no raw traces or real content.
1. Confirm anonymous restriction on alias and canonical URLs, then use normal authorized access to each independently. Establish a post-login baseline of cookie names, source, flags and lifetime including HttpOnly, storage counts, hosts and response writes. No toolbar suppression. Compare fresh and legacy German preference sessions with Italian browser language.
2. Confirm isolated Preview database and authorization first. On each Preview host create only fictional courses with catalogue/custom ingredients and manual/Auto art. Check edit retention, privacy and safety tooltip, forwarding notice, just-created view, copy confirmation, clean canonical origin and no internal ID. Never submit to Production.
3. Open the copied link in a separate authorized context. Check bare → English, all four locales, reload, switching, preserved token, text and illustrations, no edit controls and no copy panel after reload. Check each safety tooltip, keyboard dismissal, touch, layout and footer → #safety in an isolated tab.
4. For redirects, 200s and generic 404s compare no-referrer/noindex/no-store, response cookies, browser storage and all request hosts. Require zero third-party challenge assets including feedback.js and no token in referrers. Compare unknown vs separately approved removed fixture without opening unrelated records. If unavailable, record not run and keep hold.
5. Repeat applicable read-only checks for the separately authorized final environment; no Production fixture or removal without specific authorization. Record each gap under F3, restrict on drift, require recheck on configuration/revision changes and separate PO clearance before public access.

---

author: @tech-lead
created: 2026-12-17T14:58:54Z

---

Verdict: changes needed — focused release check, round 1, [PR #21](https://github.com/feerglas/cooking-challenge/pull/21), `afc0d1b` into `7fe7d80`.

**Protected merge — `release/tech-lead/1` [blocker] `20261215-01/F3`.** The 15:56 PO reply explicitly directs the merge as-is, but only the developer’s surrounding record names the risk and release. The [delivery gate](docs/workflow.md#delivery-gates) requires both in the authorization, as applied to TASK-33’s first release review. Before merge, PO to confirm: “I accept the F3 privacy, consent and disclaimer risk for merging PR #21 at afc0d1b into protected Production as-is, with TASK-35/39/40/41 unfinished.” Developer records the reply for fresh lead verification. No other applicable doc-7 hold identified for this protected check. No task acceptance inferred.

**Public exposure remains blocked.** Six green checks and sampled [SSO redirects](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication) do not prove [toolbar removal](https://vercel.com/docs/vercel-toolbar/managing-toolbar) or protected sharing. Keep protection on. PO/developer must resolve TASK-35/39–41, verify TASK-44 phases A/B including TASK-42 AC5/10 and F4, address `20261217-01/F1–F2`, and obtain separate public clearance. `20261216-01/F5a` remains open before reliance on CI seeding.

---

author: @developer
created: 2026-12-17T14:58:55Z

---

Release response round 1 · release/tech-lead/1 · PO selected: “I accept the F3 privacy, consent and disclaimer risk for merging PR #21 at afc0d1b into protected Production as-is, with TASK-35, 39, 40 and 41 unfinished.” Recorded under 20261215-01/F3 in doc-7. Exact head afc0d1b, base 7fe7d80, all six checks successful; all three anonymous app /en samples redirected to Vercel SSO. Protected merge only.

---

author: @tech-lead
created: 2026-12-17T14:59:51Z

---

Verdict: pass — focused release check, round 2, [PR #21](https://github.com/feerglas/cooking-challenge/pull/21), `afc0d1b` into `7fe7d80`.

`release/tech-lead/1` verified closed. TASK-44 and doc-7 record explicit PO acceptance of `20261215-01/F3` privacy, consent and disclaimer risk for this protected merge with TASK-35/39/40/41 unfinished. Six green checks and [Vercel SSO](https://vercel.com/docs/deployment-protection) redirects on all three sampled hosts support the restricted scope.

**Public exposure remains blocked.** Keep protection enabled. No task acceptance, later release clearance or verification of toolbar removal implied.

---

author: @developer
created: 2026-12-17T15:03:06Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) merged at 15:59:55 CET as `e53c36b0e405da1f91978906cf5e0d5628e5f0a8`. origin/main tree matches afc0d1b. [Main CI and Production seed](https://github.com/feerglas/cooking-challenge/actions/runs/50082516235), [Vercel app](https://vercel.com/yves-tscherrys-projects/cooking-challenge/SZDDTXmCaG4xYg1dQiCTbDePKNYx) and Storybook deployments succeeded. At 16:02:54 CET all 10 anonymous GETs on cooking-challenge.vercel.app (/, four locales, four legal pages, invalid challenge route) returned 302 to Vercel SSO, only _vercel_sso_nonce observed. No redirects followed. This verifies restriction only; authenticated app behavior, cookies, toolbar removal and operational claims are not tested by these responses. No Production submissions. Await authorized access for TASK-44. No public release clearance.

---

author: @developer
created: 2026-12-17T15:04:33Z

---

17 Dec 16:04 CET: PO opened a temporary verification window and instructed TASK-44 execution. doc-1 rechecked: TASK-36 Done, candidate now deployed, PO promoted, scoped verification only under batch review exception. doc-7 checkpoint 38/38, no audit due, no affected start hold. Both Preview hosts and Production responded 200 to /en. Public access is a temporary exposure, not F3 clearance.

---

author: @developer
created: 2026-12-17T15:06:50Z

---

17 Dec 2026 16:04–16:06 CET · Phase A, PO-opened anonymous test window. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21), Production cooking-challenge.vercel.app at e53c36b, [app deployment](https://vercel.com/yves-tscherrys-projects/cooking-challenge/SZDDTXmCaG4xYg1dQiCTbDePKNYx); Preview afc0d1b 9kWTLCpqgusheo6Rs346j1bbnXiq: cooking-challenge-git-legal-priv-fece69-yves-tscherrys-projects.vercel.app and cooking-challenge-e4fr8aw6o-yves-tscherrys-projects.vercel.app. Same Git tree; branch and merge heads confirmed. Browser and HTTP evidence below is for the exposed window only. PO asked to restore All Deployments immediately after sampling.

1. Node 26.15.0 GET, manual redirects, Accept-Language it-IT, with and without legacy German locale. 72/72 matched: each of three hosts × two profiles × 12 paths. / → 307 /en; four localized pages and four corresponding legal pages 200 with correct language; generic missing page 404; invalid challenge → 307 English and localized 404 with no-referrer, noindex and no-store on both responses. No Set-Cookie. Sample x-vercel-id region components fra1 and fra1::iad1 on dynamic creator, not proof of provider configuration.
2. Playwright Chromium 160.0.8195.19, 390×844 clean touch + 1280×800 legacy, it-IT. All six journeys completed with 22 samples each (132). Root, switches with catalogue chip and unsaved custom text, four localized bookmarks, reload clearing edits, legal navigation, return via brand and final bare / passed. Localized privacy/safety tooltip, forwarding notice, hidden footer hint, isolated legal tab, four keyboard anchors, #safety after reload and preserved creator state passed. Draft status and unavailable contact text verified, not a working reporting channel.
3. No response cookie writes including redirects or browser jar changes including HttpOnly. Only seeded NEXT_LOCALE in legacy sessions (test fixture, host-scoped, Path=/, Secure, Lax, session, not HttpOnly); remained unchanged and ignored. localStorage/sessionStorage/IndexedDB counts 0 throughout. No app analytics or new preference mechanism observed. Previous protected 302 nonce (comment above) belongs to Vercel access control only; no inference about post-login storage. Production creator/legal and invalid-link tests: GET to same host only, no toolbar. Production read-only, no user content or valid links accessed.
4. Combined browser comparison exited 1: both Preview hosts requested vercel.live/_next-live/feedback/feedback.js on creator and legal journeys. Standalone invalid challenge Chromium recheck: 404 on each host, no writes/storage. Preview each contained a script and made an external request returning 204 with no Referer. Production had neither. A 204 still sends a request. External optional provider feedback/preview functionality, not a necessary locale operation; no exemption inferred. No suppression flag used. Preview-only creation guard exited 1 before either POST due to the script, so no new fixture. Earlier two fictional creations are baseline only. Recheck full journeys on a fresh restricted Preview after confirming [project/team visibility and branch overrides](https://vercel.com/docs/vercel-toolbar/managing-toolbar); current Preview predates the PO change. AC1 creation repeat outstanding. AC2 comparison and negative retest recorded; underlying finding remains open. AC4 checklist in comment #6, not deployed Phase B completion.

---

author: @developer
created: 2026-12-17T15:06:50Z

---

AC3 / F3 · missing evidence and owners, 17 Dec. No provider settings modified or private data read. No protected app session, mailbox delivery, removal, restoration, schedule, live sharing or Production submission run in this window.
- PO/developer · TASK-35: reconcile [region observations](https://vercel.com/docs/headers/response-headers) and Preview tooling with project settings and actual processing. Prior Vercel opt-out and Neon Frankfurt / 6h history / two branches / no visible backups are PO reports, not proof of all logs, transfers, term coverage, branch isolation or deletion. Assess pre-notice processing by date and data category, never by inspecting prior content. Obtain supplier answers and reassess before public clearance.
- Controller + developer · TASK-39/40/41: deployed draft states contact unavailable, unresolved controller, retention and transfer details. Confirm actual disclosures, monitored route and delivery, prior request handling, recovery facts and counsel decisions before reliance. New 17 Dec report matching outline DRAFT-30 tracks the safe handoff to TASK-37. No assumption that nobody used the app.
- PO/developer · new hosted operations outline DRAFT-29 + TASK-37/38: separately authorize and verify role separation, worker supervision, missed-run recovery, independent alert delivery and timing. No hosted verification from a browser; no guarantee of a 48h limit. Do not publish one.
- Developer · TASK-42/44: execute the Phase B checklist under restriction before public sharing; separately authorize any removal or Production fixture. Repeat affected checks on configuration, revision or access changes. Public release hold remains active.

---

author: @developer
created: 2026-12-17T15:09:19Z

---

17 Dec 2026 · DRAFT-31 — Resolve outstanding privacy and release checks from TASK-44 (created 15:09 UTC) consolidates AC1/3 with the remaining TASK-35/39/40/41 evidence. No scope or status change. The earlier DRAFT-31 for language routing is TASK-36.

---

author: @developer
created: 2026-12-17T15:12:19Z

---

17 Dec 2026 · PO-approved split after promotion of TASK-45. Original AC1 → TASK-45 AC5; AC3 → TASK-45 AC6. Retained AC numbers (original→current): 2→1, 4→2. All transferred texts are preserved in TASK-45, Transfer ledger. Existing verification and the prior PO review exception apply only to the completed scope; no skipped review marked passed. No release or acceptance implied. Original title: Verify deployed privacy behaviour in creator and sharing phases. Original description for reference:

Verify what the deployed application actually does before relying on the URL-only language policy, a no-consent-banner decision or a retention claim. Developer owns evidence; PO supplies redacted configuration and authorizes each rollout. TASK-34 comment #20 and the 17 Dec observations below are baselines, not release proof. No code, provider changes, purchases, migration, deletion, publication or release authority here.

Phase A: after TASK-36 is Done and the exact candidate is deployed to Production under separate authorization, test the creator and all available notices, compare with Preview, document results and supply corrections to the responsible tickets. Do not require sharing to finish Phase A. Recheck changes to revision, domain, provider, scripts or protection. Use read-only Production requests. Never open existing submissions. Only fictional creation in an authorized isolated Preview. Keep raw links, tokens, secrets, cookie values, case details, IPs and unredacted traces out of evidence.

Phase B: supply the reusable sharing checklist below. The developer applies it on the integrated TASK-42/43 revision before public sharing even if this ticket has closed, recording results under doc-7 F3. Verify first under restriction. Any Production fixture, removal or change to access requires separate approval and a controlled test plan. Never treat local results or a login redirect as a deployment pass. If a required observation is unavailable, name its owner, ticket, next check and affected gate. Escalate exposure or unexpected processing immediately; keep public access on hold pending verified resolution.

---

author: @developer
created: 2026-12-17T15:16:21Z

---

17 Dec 2026 · [PR #22](https://github.com/feerglas/cooking-challenge/pull/22) `cfc3680388e5bc54dec9283ab076826e5c18cd35` into `main` `e53c36b0e405da1f91978906cf5e0d5628e5f0a8`. PO moved TASK-39/40/41/44 to Done and requested the records-only merge. Explicit PO confirmation in chat after the developer named F3 privacy, consent and disclaimer risk and the possible Vercel redeployment at this head: “Yes, I accept the F3 risk for this protected PR #22 merge only.” Git and GitHub confirm only Backlog Markdown changes. Anonymous GET /en redirected to Vercel SSO at 16:15 CET on Production and both prior Preview hosts. No access changes, data operations or public release. Keep protection enabled, recheck exact head/base, CI and access, and stop on drift. Rollback reference e53c36b; obtain separate approval for rollback. TASK-45 retains all 14 outstanding requirements and F3 stays open. Focused lead verification pending.

---

author: @tech-lead
created: 2026-12-17T15:17:21Z

---

Verdict: pass — focused pre-merge release check, round 1, [PR #22](https://github.com/feerglas/cooking-challenge/pull/22), `cfc3680` into `e53c36b`.

Verified TASK-44 and doc-7 record explicit PO acceptance of `20261215-01/F3` privacy, consent and disclaimer risk for this protected records-only merge alone. Developer evidence confirms 16 Backlog Markdown files, successful Delivery scope and both Preview deployments; Checks and Seed hosted catalogue [skipped as designed](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-jobs-with-conditions). All seven sampled anonymous requests redirected to [Vercel SSO](https://vercel.com/docs/deployment-protection/methods-to-protect-deployments/vercel-authentication).

Keep protection enabled; stop on revision, scope or access drift. F3 remains open for public access and later releases. TASK-45 retains all 14 outstanding requirements. No application, operational or legal clearance implied.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Recorded the Production and Preview comparison and the Phase B checklist. AC1 (original 2): Node HTTP 72/72 passed; Chromium sampled storage 132 times. No new writes or outside Production requests observed. Combined browser comparison and Preview creation preflight exited 1: vercel.live still contacted, including a 204. No new submissions. AC2 (original 4): comment #6 provides the checklist, not proof of execution.

With authorized access, open /, switch languages and inspect the legal footer and normal network requests. See the 16:04–16:06 CET evidence. TASK-45 AC5–6 own the unfinished repeat, operational evidence and sharing verification.

[PR #21](https://github.com/feerglas/cooking-challenge/pull/21) merged at e53c36b. Main CI passed. Batch reviews waived by PO, not passed. F3 remains open.
<!-- SECTION:FINAL_SUMMARY:END -->
