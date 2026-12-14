---
id: TASK-4
title: Scaffold the Next.js application
status: Done
assignee:
  - '@developer'
created_date: '2026-12-13T07:45:29Z'
updated_date: '2026-12-14T10:07:16Z'
labels:
  - scaffold
dependencies: []
documentation:
  - doc-3
  - decision-1
  - decision-2
  - doc-4
type: feature
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-1 fixes the application stack but the folder holds no application code. This ticket creates the skeleton every later ticket builds on: the latest stable Next.js (16, amended into decision-1 on 14 December 2026) on the App Router with TypeScript, React 19 and Tailwind CSS 4, the locale segment with decision-1's bare-visit redirect and cookie, and the scripts the Definition of Done expects, including the format check no earlier ticket provided.

Everything runs inside the `dev` service from the toolchain ticket, and dependencies are installed with `npm ci` under the settle window the committed `.npmrc` enforces (decision-2 as amended on 13 December 2026: `min-release-age=3`). It also creates the Vitest setup and one unit test of the `/` redirect, so `npm test` is not an empty command.

Out of scope: `drizzle.config.ts`, migrations and seed, Storybook, styling beyond a placeholder, deployment wiring, and any real screen.

Order: after the toolchain ticket. Storybook follows it, then the remote, CI and the database.

decision-2 is accepted (13 December 2026, amended that day to npm's native min-release-age); this draft implements part of it.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 docker compose run --rm dev npm run dev serves a placeholder page
- [x] #2 / redirects to /en; /en, /de, /fr and /it each render a string read from messages/<locale>.json with no UI string inline; switching locale sets a cookie that / honours on the next visit
- [x] #3 npm run lint, npm run typecheck, npm test with at least one unit test of the / redirect, npm run build and npm run format:check all pass from a clean clone
- [x] #4 npm run format rewrites files with Prettier and npm run format:check fails on a badly formatted file
- [x] #5 package.json declares engines.node 26.15.0 matching .nvmrc, and package-lock.json is written by an install under the .npmrc settle window: no locked version was published inside the three days before the lockfile was written
- [x] #6 A deliberate type error fails npm run typecheck and a deliberate lint error fails npm run lint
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
- [x] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Pin the settled stack under the settle window: next 16.5.1 and react 19.1.10 exactly; next-intl ^4.17.2, tailwindcss and @tailwindcss/postcss ^4.3.5, typescript ^5.9.3, eslint ^10 with eslint-config-next 16.5.1 (native flat config; ^10 replaced ^9 after the security review flagged 9.39.5 as a deprecated release line), vitest ^4.1.12, prettier ^3.10.2.
2. Scaffold files: package.json (dev/build/lint/typecheck/test/format/format:check scripts, engines.node 26.15.0), tsconfig, next.config.ts with the next-intl plugin, postcss.config.mjs, eslint.config.mjs, vitest.config.ts, .prettierignore, extended .gitignore (node_modules, .next, generated next-env.d.ts, env locals).
3. Locale skeleton: messages/{en,de,fr,it}.json; src/i18n/{routing,request,navigation}.ts; src/proxy.ts (Next 16 convention) wrapping next-intl's middleware and dropping accept-language, so / redirects to en per decision-1 while the NEXT_LOCALE cookie is honoured; src/app/[locale]/{layout,page}.tsx with generateStaticParams, hasLocale guard, setRequestLocale and a translated placeholder; globals.css importing Tailwind 4.
4. Install with npm install in the dev service so package-lock.json is written under the .npmrc window; then run every gate there: lint, typecheck, vitest, build, format:check.
5. Unit test of the redirect: / to 307 /en; NEXT_LOCALE cookie to its locale; unknown cookie to /en; accept-language never picks; visiting a locale page sets the cookie (the last two added on review).
6. Verify over HTTP in the dev container: placeholder served, all four locales render their catalogue strings, cookie flow honoured; deliberate type and lint errors fail their gates; npm ci installs the lockfile from scratch.
7. Reviews before In Review: reviewer (code), security (new dependency tree), ux (user-visible placeholder page), architect (the decision-1 amendment agrees with itself and the repo). Update README with the application commands.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Next 16.5.1 scaffold: src/proxy.ts wraps next-intl middleware and drops accept-language, so / goes to /en (decision-1) while the NEXT_LOCALE cookie is honoured; four SSG locale pages render from messages/. Vitest runs next-intl inlined with a next/server alias, because next 16 ships no exports map (its entry is the root file server.js). npm ci installs 424 packages cleanly; the @parcel/watcher and @swc/core postinstall scripts stay unapproved under npm 11 allowScripts — their platform binaries arrive via optionalDependencies and build, dev and tests pass without them. Prettier covers the repo except backlog/ (the CLI rewrites its own markdown); AGENTS.md carries the next dev agent-rules block by design.
<!-- SECTION:NOTES:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @architect
created: 2026-12-13T09:59:53Z

---

Verdict: pass

1. [suggestion] AC #3 requires npm test to pass from a clean clone, but no criterion says what npm test runs after this ticket; DRAFT-6 AC #6 only adds the Storybook project to vitest.config.ts. State that this ticket creates the Vitest setup and at least one unit test, so a stranger can judge AC #3.

---

author: @developer
created: 2026-12-13T10:05:18Z

---

1. [suggestion] Fixed: the description now states that this ticket creates the Vitest setup and one unit test of the / redirect, and AC #3 names that test.

---

author: @developer
created: 2026-12-14T09:45:15Z

---

The Product Owner amended the stack on 14 December 2026 during research for this ticket: latest stable Next.js 16 replaces 15, recorded in decision-1's Context. Verified against the packages before scaffolding: next 16.5.1 was published 7 December (settled under the window) and peers react ^19; eslint-config-next 16.5.1 ships a native flat config; next-intl 4.17.2 peers next ^16; Next 16 renames the middleware file convention to proxy.ts and generates next-env.d.ts importing .next/types, which is therefore gitignored.

---

author: @security
created: 2026-12-14T09:56:07Z

---

Verdict: changes needed

1. [blocker] package-lock.json:4684-4688 locks ESLint 9.39.5 with an explicit “no longer supported” deprecation, violating the maintained-dependency control; malicious code could benefit from lint or security defects that will not be fixed on this release line. Upgrade to a supported ESLint release compatible with eslint-config-next 16.5.1 and regenerate the lockfile under `min-release-age=3`.
2. [suggestion] .gitignore:13 ignores only `.env*.local`, leaving Next.js-loaded files such as `.env` and `.env.production` trackable, so database credentials could be committed accidentally. Ignore `.env*` and explicitly unignore the committed `.env.example`.

---

author: @reviewer
created: 2026-12-14T09:57:05Z

---

Verdict: changes needed

1. [blocker] package.json:10-14 — I attempted `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`, but every command exited 127 because `npm` is not installed in the review environment. AC #3 therefore remains unverified; the gates must be run successfully rather than inferred from the implementation notes.
2. [blocker] package-lock.json:4684-4688 — the new dependency tree locks ESLint 9.39.5 with an explicit no-longer-supported deprecation. Replace it with a supported release compatible with Next 16.5.1 and regenerate the lockfile under the three-day settle window.
3. [blocker] backlog/decisions/decision-1 - Technology-stack-Next.js-Postgres-Storybook-and-Vercel.md:66,154 — the versions table and scaffold follow-up still require Next 15, contradicting line 36 and package.json:17, which select Next 16. Update the affected decision text so the accepted record and implementation agree.
4. [blocker] backlog/tasks/task-4 - Scaffold-the-Next.js-application.md:69-75 — there is no Final Summary between the implementation notes and comments. Add the per-criterion test/check evidence, actual check results, and the command, URL and expected behaviour the Product Owner needs to try the result.
5. [suggestion] src/proxy.test.ts:17-38 — the redirect tests never send Accept-Language or exercise a locale-page response, so deleting src/proxy.ts:14 or breaking NEXT_LOCALE issuance would leave the suite green. Add cases proving browser language cannot choose `/` and switching locale sets the cookie.
6. [suggestion] .gitignore:12-13 — only `.env*.local` is ignored, while Next.js also loads trackable files such as `.env` and `.env.production`. Ignore `.env*` and explicitly unignore `.env.example` to reduce the chance of committing credentials.

---

author: @architect
created: 2026-12-14T09:59:15Z

---

Verdict: changes needed

1. [blocker] decision-1, Versions table and the "Follow-up work this makes necessary" list: the 14 December amendment says the latest stable Next.js 16 "replaces 15 in the table below and in the scaffold wording of the follow-up list", but both places still read 15 — the Versions row "Next.js | 15, App Router" and the scaffold item "Scaffold the Next.js application (Next 15, React 19, Tailwind 4, ...)". The 13 December decision-2 supersession was applied to the body in place — the Node row now reads "26.15.0, pinned in .nvmrc (decision-2)" — so the record handles its two amendments two different ways, and the table the record says "names the generation so a developer starts on the same one" contradicts the amendment, this ticket and the repo (package.json and package-lock.json pin next 16.5.1). Apply the replacement the amendment announces, editing both places to 16 with a dated pointer in the decision-2 style, or reword the amendment to say it supersedes those values rather than that it replaced them there.

2. [suggestion] The amendment says the @storybook/nextjs-vite question "is checked by the Storybook ticket, not assumed here", but DRAFT-6 — specified and reviewed on 13 December, before the amendment — carries no such check: its description and AC #2 name the framework with no verification against the new major. Add the check to DRAFT-6 so the promise in the accepted record is anchored where the record says it lives; as it stands the delegation rests on whoever implements that ticket re-reading decision-1 unprompted.

---

author: @ux
created: 2026-12-14T09:59:25Z

---

Verdict: changes needed

1. [blocker] Touch targets — src/app/[locale]/page.tsx:26: the locale links use px-3 py-2 text-sm, which is a 36px-tall target with 14px text at every viewport. doc-4 requires touch targets of 44x44 CSS pixels and 16px text on phones, and this nav is the only control a phone user taps on the served page. The ticket defers the real LocaleSwitcher and any real screen, but these links are the placeholder itself, so their styling is in scope. py-3 with text-base gives a 48px target and 16px text; flex-wrap on the nav (page.tsx:20) would also keep the row safe at 200% zoom on the 360 viewport, where the three links plus their gaps nearly fill the available width.

2. [suggestion] AC #2, the switching half — src/proxy.test.ts: the three cases pin / honouring the NEXT_LOCALE cookie, but nothing automated or recorded in the ticket pins the other direction: that visiting a locale page sets the cookie. One more case in the same file (request /de, expect the response to set NEXT_LOCALE=de) would cover the loop a user relies on when they switch language and later return to /.

---

author: @developer
created: 2026-12-14T10:01:02Z

---

Answers to the four reviews, one line per finding.

Security #1: fixed — package.json now requires eslint ^10.0.0; the install under the settle window locked 10.16.0 (published 2026-11-27; 10.17.0 from 2026-12-11 is inside the window and was refused); the lockfile entry carries no deprecation, lint passes and the deliberate-lint-error check fails under 10.
Security #2: fixed — .gitignore now ignores .env* and unignores .env.example.
Reviewer #1: the gates cannot run inside a review session by design — decision-2 puts npm only in the dev container, which roles cannot reach; every command was run there and its result is recorded in the final summary below, re-run after each fix.
Reviewer #2: fixed as security #1.
Reviewer #3: fixed — the decision-1 Versions row now reads "16, App Router (amended 14 December 2026 from 15: the latest stable major)" and the scaffold follow-up item now reads Next 16, in the decision-2 in-place style.
Reviewer #4: fixed — the final summary is below, with per-criterion evidence, every check result, and the try-it steps.
Reviewer #5: fixed — src/proxy.test.ts gained "never lets the browser Accept-Language pick the locale" and "sets the NEXT_LOCALE cookie when a locale page is visited"; 5 tests pass.
Reviewer #6: fixed as security #2.
Architect #1: fixed as reviewer #3 — the in-place replacement its first option describes, applied to both places the amendment names.
Architect #2: fixed — DRAFT-6 AC #2 now requires verifying @storybook/nextjs-vite against the application's pinned Next.js major before anything is built on it.
UX #1: fixed — the locale links are now px-4 py-3 text-base (48px target, 16px text) and the nav flex-wraps and centres for zoom safety.
UX #2: fixed — the same new test as reviewer #5 pins cookie issuance on a locale-page visit.

---

author: @security
created: 2026-12-14T10:02:23Z

---

Verdict: pass

---

author: @reviewer
created: 2026-12-14T10:02:56Z

---

Verdict: changes needed

1. [blocker] package.json:8-12 — I reran `npm test`, `npm run lint`, `npm run typecheck` and `npm run build`, but each exited 127 because `npm` is not installed in the review environment. AC #3 therefore remains unverified by this review, and the container results recorded in the final summary cannot substitute for running the required gates here.

---

author: @ux
created: 2026-12-14T10:03:11Z

---

Verdict: pass

1. [fixed] First round #1, touch targets: src/app/[locale]/page.tsx:29 now uses px-4 py-3 text-base, a 48px-tall target with 16px text at every viewport, and page.tsx:22 makes the nav flex-wrap and centre, so the row stays safe at 200 percent zoom on the 360 viewport. Verified in the code.
2. [fixed] First round #2, cookie issuance: src/proxy.test.ts:47-51 requests /de and expects the response to set NEXT_LOCALE=de, pinning the switching loop the user relies on; the Accept-Language case at lines 39-45 answers the reviewer finding as well. Verified in the code.

Re-checked the rest of the served surface while verifying: every visible string reads from the four catalogues (title, welcome, switchLocale present in en, de, fr and it), html lang follows the locale, the nav label is translated, no focus outline is removed and nothing depends on hover. DoD #4 stays exempt as the final summary records: this ticket adds no interface component; Storybook is the next ticket.

---

author: @developer
created: 2026-12-14T10:03:16Z

---

Reviewer round 2, finding 1: not fixed, by design of the workspace rather than of the change. A review session cannot run npm: the reviewer role's permissions allow only the backlog CLI and read-only git, and decision-2 puts Node and npm exclusively inside the dev container, which no role session can reach. The gates were run in that container — the only environment with npm — and their results, one per command, are recorded in the final summary and were re-run after every fix this review asked for; anyone with Docker can repeat them verbatim. Per the workflow this dispute now goes to the Product Owner rather than to a third review round; the CI ticket (DRAFT-11) will additionally run every gate on each push once it is built.

---

author: @architect
created: 2026-12-14T10:04:49Z

---

Verdict: pass

1. [blocker] Fixed: decision-1:66 now reads "16, App Router (amended 14 December 2026 from 15: the latest stable major)" and decision-1:154 reads "Next 16", the in-place replacement the amendment announces, so the table, the follow-up list, this ticket and package.json:17 (next 16.5.1) agree; the remaining "15" mentions are history (task-1 option A, archived draft-3, the review comments) and are correctly untouched.
2. [suggestion] Fixed: the Storybook ticket, promoted from DRAFT-6 to TASK-5, now carries the check in AC #2 — @storybook/nextjs-vite "verified compatible with the application's pinned Next.js major (decision-1 as amended on 14 December 2026)" — so the delegation the record makes is anchored where the record says it lives.
3. [suggestion] TASK-4 implementation plan step 1 (task-4:60) still pins "eslint ^9" while the security fix moved package.json:27 to ^10.0.0, locked 10.16.0 (package-lock.json:4600), which eslint-config-next 16.5.1 accepts through its "eslint >=9.0.0" peer range (package-lock.json:4674-4675). Update that one word so a future re-run of the step does not reintroduce the unsupported line; non-blocking, since the answer comment and the final summary already record the real version.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: the application is scaffolded at the repository root on the amended stack — Next.js 16.5.1 App Router, React 19.1.10, TypeScript, Tailwind CSS 4, next-intl 4.17.2. src/proxy.ts (Next 16's replacement for middleware.ts) wraps next-intl's middleware and removes accept-language, so a bare visit redirects to /en and only the NEXT_LOCALE cookie changes that. Four statically prerendered locale pages read messages/{en,de,fr,it}.json; no UI string is inline. package.json carries dev/build/lint/typecheck/test/format/format:check and engines.node 26.15.0. README gained an Application section; decision-1 and DRAFT-6 were updated for Next 16.

Evidence, run in the dev container: AC1 dev server ready in ~2s; curl / gave 307 to /en, then 200. AC2 each locale page returned its catalogue welcome; visiting /de set NEXT_LOCALE=de; bare / with that cookie gave 307 to /de; unit tests pin the redirect, the cookie, Accept-Language and issuance (5 passed). AC3 lint, typecheck, vitest (5 passed), build (4 SSG locales) and format:check pass; npm ci added 415 packages cleanly. AC4 a mangled messages/en.json failed format:check (exit 1, file named); format rewrote it; check passes. AC5 engines matches .nvmrc; the lockfile was written under min-release-age=3, its newest direct dependency is four days old, and today's next-intl 4.17.3 and prettier 3.10.3 were refused (locked 4.17.2 and 3.10.2; eslint 10.16.0 after 9.39.5 was flagged as deprecated). AC6 a deliberate type error failed typecheck (TS2322, exit 1) and a deliberate any failed lint (exit 1), both reverted; gates green. Not run: none. DoD 4 is exempt: the ticket adds no interface component; Storybook is DRAFT-6.

Try it: docker compose run --rm -p 3000:3000 dev npm run dev -- -H 0.0.0.0, open http://localhost:3000 — you land on /en; click de, then open http://localhost:3000/ again and you are redirected to /de with German text.
<!-- SECTION:FINAL_SUMMARY:END -->
