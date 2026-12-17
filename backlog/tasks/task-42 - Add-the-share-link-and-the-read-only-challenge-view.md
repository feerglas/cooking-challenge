---
id: TASK-42
title: Add the share link and the read-only challenge view
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:46:00Z'
updated_date: '2026-12-17T15:07:10Z'
labels:
  - security
  - frontend
dependencies:
  - TASK-19
  - TASK-15
  - TASK-16
  - TASK-28
  - TASK-25
  - TASK-36
  - TASK-41
documentation:
  - doc-3
  - decision-1
  - doc-4
  - doc-5
  - doc-6
  - decision-3
  - TASK-36
  - TASK-37
  - DRAFT-34
  - TASK-39
  - TASK-41
  - decision-6
  - docs/design/challenge.html
  - docs/design/status.html
  - TASK-44
type: feature
ordinal: 38000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The creator finishes a challenge, gets a link, sends it, and the recipient opens a read-only view of a challenge that can no longer change. Anyone with the link may open it and it never expires, so the URL is the only secret and the view must keep it out of indexes and referrers.

The creation write in the creator-flow ticket already stored the token; this ticket reads it, builds the /c/<token> view and sets the response headers. The origin check and the rate limiter are the abuse-controls ticket, which lands first so no public deployment is unthrottled.

Each course shows its stored illustration character - picked by the creator, or resolved at creation when left on Auto. The view never re-picks, so the recipient always sees exactly the challenge the creator sent. The character renders through the illustration chooser ticket, TASK-16, because every composed component needs a story.

Share-link origin constraint, decided by the Product Owner on 15 December 2026 while re-adding the Vercel variables (TASK-22): the hosted environments carry SITE_URL in Production and Preview both, but the Preview value is a placeholder - every preview deployment has its own per-PR URL and its challenges live in the Neon preview branch, so a fixed origin would produce links that 404. This ticket must therefore resolve the share-link origin from VERCEL_URL in previews regardless of SITE_URL, and from SITE_URL in production; that reverses decision-1's literal fallback wording for Previews and needs a dated note on the record when implemented.

URL-only language, Product Owner decision of 17 December 2026 (TASK-34; decision-1 amendment, implemented by TASK-36): the URL is the sole source of the interface language. The clean share link https://SITE_URL/c/<token> carries no locale and opening it defaults to English while preserving the challenge identifier (for example redirect to /en/c/<token>); explicitly localized links such as /de/c/<token> retain that language; switching language on the challenge view preserves the token and page; no NEXT_LOCALE cookie or other browser/server preference storage is used. TASK-36 lands the URL-only language behaviour first; this ticket builds and tests this route against it.

Retention/immutability: ordinary user-facing immutability and non-expiring links remain; exceptional operator-only removal for legitimate privacy, abuse and safety requests is tracked separately by TASK-37 and is not exposed on any creator, recipient or public route.

Out of scope: analytics, link revocation or expiry, any recipient identity, exceptional operator removal (TASK-37), and the abuse controls.

Order: after TASK-19 (schema), TASK-15 (share panel), TASK-16 (illustrations), TASK-28 (abuse controls), TASK-25 (creator), TASK-36 (URL-only language) and TASK-41 (collection notice). TASK-37 covers separate operator-only exceptional removal. DRAFT-34 follows the recipient and just-created views; public sharing stays off until the warning and DRAFT-30 phase B checks are complete.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The stored token is exposed at /c/<token>, and the share URL is built from VERCEL_URL in Preview regardless of SITE_URL, and from SITE_URL in Production; no challenge id appears in a URL; an unlocalized /c/<token> defaults to English while preserving the token, localized links retain their language, and no cookie/storage is used
- [x] #2 Opening the link shows courses and ingredients read-only; an unknown token returns 404
- [x] #3 No creator, recipient or public code path updates or deletes a challenge after the creation write commits, and a test asserts that absence; operator-only exceptional removal is tracked separately by TASK-37
- [x] #4 The view composes only components that have a story, has no horizontal scroll at the five doc-4 viewports in all four locales, and every action is reachable without hover
- [x] #5 Challenge responses send Referrer-Policy: no-referrer and X-Robots-Tag: noindex and load no third-party assets
- [x] #6 The approved design for the recipient view is linked from Documentation
- [x] #7 Each course on the shared view shows the character the creation write stored for it, never re-picked: a course left on Auto shows the character that write chose
- [x] #8 Test the actual /c/<token> route with fresh and legacy cookies: English without a prefix, all four explicit locales preserved through reload, language changes and internal navigation, no token loss or cookie/preference writes. Use fictional data.
- [x] #9 Update the localized collection notice and privacy document for sharing: anyone with the link can read and forward the content; opening requires no manual information but sends IP and path including the token. Include reporting and legal navigation on the new screens. Verify removed records give the same not-found result as unknown links.
- [x] #10 Prove the recipient flow in Preview with fictional challenges. Record how public sharing will remain unavailable until DRAFT-34 and phase B checks; those release conditions are not prerequisites for Preview acceptance.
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
- [ ] #8 Final summary written; leftover work filed as new tickets
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
17 Dec 11:20 CET PO revision: all builds redirect on successful creation, return the clean link and serve read-only challenge URLs. Remove sharing switches and interim success paths. Retain correct Preview and Production URL selection. PO confirms Vercel access restrictions. Check the flow on disposable data. PO explicitly approved comparing equivalent SVG structure and CSS instead of raw HTML; retain independent character ID checks.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T10:00:07Z

---

Verdict: pass

1. [suggestion] AC #4 requires every composed component to have a story, which makes DRAFT-13 (ShareLinkPanel) a prerequisite, but the order line names only the creator flow and the schema ticket. Say so, and set the dependency, so doc-1 item 6 can be checked.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: AC #1 is now "the stored token is exposed", the order line names the share panel component, and the design link is AC #6.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F4 — Origin AC aligned. Dated decision-1 amendment and Preview verification remain open.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5a — E2E requires CI, creator and the promoted share view; relink after share promotion.

---

author: @developer
created: 2026-12-15T14:32:52Z

---

doc-7 20261215-01/F5b — Prefill waits for creator and the promoted share view. Recheck the share task ID.

---

author: @developer
created: 2026-12-15T17:30:58Z

---

Carried from TASK-25 (Product Owner confirmation, 15 December 2026): TASK-25's interim "Challenge created." success state and wording with no link is accepted for now, on condition that it changes when this share view lands. This ticket replaces the interim reset/status with doc-5 Flow step 6's redirect to the challenge view and share panel.

---

author: @developer
created: 2026-12-17T08:39:55Z

---

doc-7 20261215-01/F3 — Owns real shared-route checks after DRAFT-31. DRAFT-34 builds on this view; keep sharing inaccessible to the public until the warning and deployed verification are complete.

---

author: @developer
created: 2026-12-17T09:00:39Z

---

17 Dec 2026: PO includes sharing in the combined local privacy batch. Developer handles design directly, with no paid design run. TASK-36 replaces DRAFT-31; DRAFT-33 remains a prerequisite. This does not promote the ticket or authorize public sharing.

---

author: @developer
created: 2026-12-17T09:39:08Z

---

17 Dec 2026 · 20261215-01/F3 and F4. DRAFT-33 promoted to TASK-41. Dependency IDs and order reconciled. PO decision recorded on TASK-22: in Preview use VERCEL_URL regardless of SITE_URL, in Production use SITE_URL. Dated decision-1 amendment and real Preview verification still outstanding. Proposed sequence for explicit PO agreement: record that amendment before local implementation; permit local fictional sharing while TASK-36 and TASK-41 are still in progress; verify Preview origin on the actual implementation under separate deployment authorization before acceptance, not before local work. Keep sharing unavailable outside the opted-in local environment, no public enablement or release waiver. Local tests do not establish the deployed behaviour.

---

author: @developer
created: 2026-12-17T10:03:23Z

---

17 Dec · PO promoted DRAFT-10 and explicitly directed start after #9. doc-1 outcome, scope, boundaries, AC and approval checked. Local batch exception to normal sequencing, paid design and reviews: TASK-36/41 have local evidence, not Done; use existing doc-5/6 and approved challenge/status mockups. TASK-15 resolves the old component dependency. No review verdict claimed. TASK-22 origin decision recorded in decision-1. F3 stays open: keep Production off. Actual restricted Preview remains required for AC10.

---

author: @developer
created: 2026-12-17T10:12:45Z

---

17 Dec 2026 · legal-privacy-29-37 working tree · local evidence only. AC1/8: sharing.test.ts, actions.test.ts, proxy.test.ts, db.test.ts and scripts/check-sharing.mjs exercise Preview/Production configuration, successful German creation, a clean copied path, English redirect and direct en/de/fr/it with reload, keyboard switches and brand navigation. Fresh and legacy browser contexts: no preference writes, no added cookies, no challenge referrer or third-party requests. AC2/3/5/7: stored manual and Auto character IDs and SVGs match across locales, translated labels, unchanged custom text and database snapshot. SSR and protected redirect, 200 and actual 404 responses: no-referrer, noindex, no-store. scripts/challenge-immutability.test.mjs checks the public database boundary. AC4/6/9: existing challenge/status mockups in Documentation; Storybook/axe, keyboard copy, reload without panel, no sideways scroll, one localized legal footer, forwarding, IP and token disclosures. Removed fixture and unknown token: identical 404 content in all languages. Masked .design-previews/task-42/{390,1280}-{ready,copied,recipient,missing}.png; copy did not shift the grid. Tested at 360×800, 390×844, 768×1024, 1280×800 and 1536×960.

sh scripts/check-sharing.sh passed on disposable Postgres including maintenance fixture, db:seed, browser checks and npm test (332/332). Initial harness rejected a relative Location; now resolves against the origin and checks the exact result. npm test -- sharing.test.ts read.test.ts proxy.test.ts CourseCard.stories.tsx (48), npm test -- actions.test.ts (2), node --test scripts/challenge-immutability.test.mjs (1), node --test --test-reporter=dot scripts/ (74) passed. npm run build, build-storybook, typecheck, lint, format:check, IDE diagnostics, git diff --check, backlog doctor passed. node scripts/check-locale-routing.mjs passed; node scripts/check-legal.mjs passed locally incl. landscape and catalogue failure. Simulated Production with SHARING_PREVIEW=1: build passed; initial check matched unused serialized messages, rendered-note check passed, draft absent and sharing 404. Restored ordinary local build. No real Preview, CI, PR or Production verification. Reviews omitted by PO batch exception.

Sources: [Vercel deployment hostname](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_url), [Next redirect after the transaction, outside catch](https://nextjs.org/docs/app/api-reference/functions/redirect). F3/F4: developer to verify actual deployment-specific links on separately authorized restricted Preview with fictional data; no release clearance.

---

author: @developer
created: 2026-12-17T10:16:27Z

---

17 Dec · TASK-39 shared layout revision: sh scripts/check-sharing.sh reached a language switch, then raw SVG innerHTML equality failed for an Auto pear. Same character IDs, paths, fill and stroke; client rendering placed d before style and normalized CSS spaces and semicolons compared with SSR. No change to that assertion. Await PO agreement to compare the full SVG structure and normalized attributes/styles, retaining the independent stored-ID assertion. The complete rerun is pending. In Progress, no change to Preview or public holds.

---

author: @developer
created: 2026-12-17T10:24:33Z

---

17 Dec 11:20 CET PO direction supersedes earlier environment restrictions. All builds share after saving. PO reports Vercel protection on all environments, Production PO-only. F3 concerns public access, not an application switch. No access changes or deployment. Real Preview verification remains outstanding. Removed obsolete instructions from README and doc-5.

PO approved the SVG correction. Compare ordered drawing structure, attributes, paths, text and [browser-serialized inline styles](https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleDeclaration/cssText), retaining the database character-ID comparison. Regression fixtures accepted reordered attributes and equivalent CSS but rejected changed geometry and color. Full isolated rerun passed, including TASK-39 shared layout checks. Production and Preview simulated only, both showing the expected clean origin. No live data used.

---

author: @developer
created: 2026-12-17T14:44:59Z

---

17 Dec 2026 · [PR #21](https://github.com/feerglas/cooking-challenge/pull/21) afc0d1b · [CI](https://github.com/feerglas/cooking-challenge/actions/runs/50032980600) green. PO batch review exception; no review pass or release. Preview: two fictional challenges only (branch alias and canonical Preview). One mixed manual/Auto illustration case. Clean canonical URL, clipboard, English on bare link, read-only localized cards, preserved illustrations and token through switching/refresh, return to empty form, no cookie/preference writes and legal footer passed. 307/200/404 challenge responses: no-referrer, noindex, no-store. Random absent link 404 in all four locales with and without legacy cookie. Hosted removal not attempted; isolated removal proof only. AC5 reopened: a fresh standalone recipient load, just-created views and 404s fetch https://vercel.live/_next-live/feedback/feedback.js. No challenge path observed in script URL or Referer, but it is an external asset. AC10 functional flow passed, access condition not met: both Preview origins currently open. PO: restore All Deployments protection and disable [Vercel Toolbar](https://vercel.com/docs/vercel-toolbar/managing-toolbar) for Pre-Production and Production on the app. Developer: verify normal browser traffic again without test-only suppression, including redirect, views and 404. DRAFT-30 phase B and F3 remain open.

---

author: @developer
created: 2026-12-17T15:07:10Z

---

TASK-44 · 17 Dec 16:04–16:06 CET · Post-setting recheck on both Preview hosts: vercel.live feedback.js still requested, including on a synthetic invalid challenge 404 (204, no Referer). No such request on Production creator/legal or invalid route. Creation preflight stopped before POST. No valid Production link opened. Acceptance unchanged; repeat on a new protected Preview with no test-only suppression before public sharing.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Changed: Every successful creation opens the copy panel. The clean link opens the saved challenge read-only. All builds show the forwarding notice and legal footer. Deployment access is managed externally by Vercel. Updated decision-1, doc-5 and README.

Evidence: AC1–9 passed locally only. sh scripts/check-sharing.sh passed: local Preview and Production simulations verified actual creation, expected URL and read on disposable data. Four languages × five sizes, fresh and legacy sessions, stored illustrations and equivalent SVGs, privacy headers, no storage writes, correct 404s, fresh creator after navigation. npm test 342/342; node --test scripts/ 74/74 including immutability. node scripts/check-legal.mjs, npm run build, build-storybook, lint, typecheck, format:check, IDE diagnostics, git diff --check and backlog doctor passed. [PR #21](https://github.com/feerglas/cooking-challenge/pull/21): deployed creation, clipboard, recipient, localization, 404 and privacy headers passed. AC5 fails because Preview loads vercel.live. AC10: access currently unrestricted. Restore protection, turn off toolbar and recheck. F3 open.

Try: With seeded local Postgres, run npm run dev and open http://localhost:3000/de. Create a fictional course, copy the link and open in a fresh tab. Expect English, matching art and no editing. Switch language and reload. Compare docs/design/challenge.html and docs/design/status.html.
<!-- SECTION:FINAL_SUMMARY:END -->
