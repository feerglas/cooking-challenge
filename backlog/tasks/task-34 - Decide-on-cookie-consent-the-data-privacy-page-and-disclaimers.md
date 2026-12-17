---
id: TASK-34
title: Decide on cookie consent, the data-privacy page and disclaimers
status: Done
assignee:
  - '@developer'
created_date: '2026-12-14T14:21:10Z'
updated_date: '2026-12-17T08:47:48Z'
labels: []
dependencies: []
documentation:
  - doc-3
  - decision-1
  - decision-5
  - decision-6
  - doc-7
  - DRAFT-29
  - DRAFT-30
  - DRAFT-31
  - DRAFT-32
  - DRAFT-33
  - DRAFT-34
  - DRAFT-35
  - DRAFT-36
  - DRAFT-37
type: spike
ordinal: 33000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The application will be a public web site in four languages, three of them for EU countries (German, French, Italian), usable without an account, with share links that never expire, and it stores free-text course and ingredient names in Postgres. Before it is published, the Product Owner asked on 14 December 2026: does the site need a cookie banner and consent management, or is that obsolete for this project? And does it need a data-privacy page, with disclaimers accordingly?

What is known today: the only cookie the application sets is NEXT_LOCALE, the next-intl memory of the chosen locale, set when a locale page is visited and honoured on the next bare visit (decision-1, task-4). decision-1 also records that no analytics exist and challenge pages forbid third-party assets, so nothing tracks anyone, and no account identifies the creator or the recipient. Hosting is Vercel with Neon Postgres, so request logs and the share token appear in the logs of those providers.

This ticket settles both questions instead of building anything. It inventories and classifies every cookie the site sets as strictly necessary or consent-requiring, and produces, through `architect`, one proposed decision record per question (status `proposed`, linked from this draft): consent management yes or no, and why; data-privacy page yes or no, and if yes what it must cover and which disclaimers it carries. Build work that follows from the answers — a privacy page, a legal notice, consent management — is filed by this ticket as new drafts, not built here.

Answered by the Product Owner on 14 December 2026:

- Is the audience expected to include EU users? Yes, EU users are included and global users are expected too.
- May analytics or third-party assets ever be added? Yes, maybe. None exist today and decision-1 forbids them, so the consent decision must record what would have to happen on the day they are added.
- Is the site published by a private person or a business? By a private person.
- What must the disclaimers cover? Both: liability for the site and food-safety or allergy warnings for the challenges.

The findings are the best assessment engineering can offer for the Product Owner to decide on, not legal advice.

Scope of this ticket: the investigation and its written outputs only. It writes the cookie inventory and files the resulting build drafts, while `architect` writes the two proposed decision records (status `proposed`, linked from this draft until the Product Owner accepts them); it changes no application code, documentation or existing decision record itself. Classification evidence comes from the repository's cookie-setting code and from actual HTTP responses of the running app in all four locales, with hosting-provider cookies and logs distinguished from cookies the application sets; primary legal or regulatory sources are linked when relied on. The Product Owner settles the conclusions and orders any resulting work before public creation launches.

Jurisdictions and authorities: both proposed decision records state that they answer for the EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, with France (CNIL) and Italy (Garante) as national reference authorities, and for the UK under the UK GDPR and PECR with the ICO as the authority; ICO guidance enters the record through the browser links described under Source handling. Germany is covered by the EU-level directive and EDPB guidance because no German authority is in the allowed source set. Other jurisdictions are out of scope.

Source handling: eur-lex.europa.eu and ico.org.uk present site-side bot challenges to non-browser fetches (not sandbox denials); their links are cited for the Product Owner to open in a browser, while outward-facing classification evidence rests on the machine-readable authorities (EDPB, CNIL, Garante) and records any source that could not be read directly.

Out of scope: building the privacy page, legal notice, disclaimer copy or consent mechanism, changing analytics or third-party asset policy, and giving legal advice.

Amended 17 December 2026 on the Product Owner's return and authorization (comment #18): the Product Owner is a private individual residing and operating the non-commercial application from Switzerland, production is already publicly accessible and accepts anonymous submissions, hosting is Vercel Hobby and Neon Free, and the source set is widened to official Swiss, European, national and UK authorities, legislation and hosting-provider documentation. The jurisdiction/authority scope is therefore Swiss-first: Swiss FADP/DSV and TCA Art. 45c and UWG apply; EU/EEA and UK law (GDPR/UK GDPR/ePrivacy/PECR) apply only where territorial scope is established, not assumed from mere accessibility or Swiss national languages; German MStV §18 is not applied absent a German establishment; other jurisdictions are out of scope unless the Product Owner widens them. The Product Owner has decided to eliminate language-preference storage and authorized the dated amendment to accepted decision-1 (URL is the sole source of the interface language; no NEXT_LOCALE cookie or replacement persistence; DRAFT-31 implements it separately). This ticket's written outputs were necessarily reconciled with that return: decision-5 and decision-6 were revised through architect (still proposed), decision-1 was amended with PO authorization, and affected specifications/drafts (doc-5, DRAFT-10, DRAFT-15, DRAFT-20, DRAFT-29, DRAFT-30 and new DRAFT-31 to DRAFT-35) were updated or annotated; no application code, production configuration, secrets or user content were changed and no draft was promoted or built.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Every cookie the application sets is listed in the ticket with its purpose and classified as strictly necessary or consent-requiring, with the evidence for that classification
- [x] #2 The answers of the Product Owner to the open questions are recorded in the ticket
- [x] #3 A proposed decision record created through architect states which jurisdictions and authorities it covers, whether cookie-consent management is needed and why, records what must happen on the day analytics or third-party assets are added, and records an explicit no where nothing must be built
- [x] #4 A proposed decision record created through architect states which jurisdictions and authorities it covers, whether a data-privacy page is needed and, if yes, what the page must cover and which disclaimers it carries, including liability for the site and food-safety or allergy warnings, and records an explicit no where nothing must be built
- [x] #5 Build work that the decisions require is filed as new drafts under the normal queue rules, each resulting draft links the decision record it relies on, and each decision records an explicit no where nothing must be built; no resulting draft is promoted or built here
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
1. Record the PO's return, new confirmed facts and widened source set; inspect current deployment, repository, specifications and affected decisions/drafts.

2. Research official Swiss, EU/EEA, UK and German law/guidance (FADP, DSV, FMG Art. 45c, UWG Art. 3(1)(s), FDPIC guidance, GDPR Art. 3/27/28/9/14, ePrivacy, EDPB, national cookie rules, UK GDPR/PECR/ICO, MStV territorial scope) and Vercel/Neon terms/DPAs/subprocessors/regions.

3. Assess URL-only language behaviour against installed next-intl docs/code; propose decision-1 amendment and separate implementation draft with tests.

4. Revise decision-5 (no application cookies/storage, no banner/CMP, conditions to revisit, current deployed vs intended state) and decision-6 (single four-language privacy+legal+liability+food-safety document, controller/contact, legal bases, imprint/MStV, disclaimers under Swiss law) through architect.

5. Reconcile DRAFT-29, DRAFT-30, DRAFT-10 and other affected specs; create outline drafts for language change, retention/exception deletion, free-text sensitive-data notice/reporting, recipient food-safety warning, provider-agreement gap and any other required work.

6. Provide prioritized implementation order (launch blockers, recommended, optional, PO manual actions), unresolved Swiss-counsel questions, revised final summary and evidence; obtain security, independent architect and tech-lead reviews; move to In Review for PO acceptance.

17 Dec, direct PO-requested revision: correct the scope and notice evidence, split DRAFT-32, separate pre-release and production checks, record the F3 sequence, then validate the Backlog graph and changed records. No review round or release in this revision.
<!-- SECTION:PLAN:END -->

## Comments

<!-- COMMENTS:BEGIN -->
author: @developer
created: 2026-12-15T14:32:51Z

---

doc-7 20261215-01/F3 — Privacy decision required before public creation. No release authorization recorded.

---

author: @architect
created: 2026-12-16T07:29:18Z

---

Verdict: changes needed
Draft full-spec review before PO review, architect, round 1, revision of 2026-12-16 07:18 UTC (uncommitted working tree, branch task-25-creator-flow). The previous architect session was paused before posting a round, so this is round 1.

draft/architect/1 [suggestion] Description, PO-answer block, and AC #3/#4: the jurisdictional scope of the two decision records is never named. The description records the PO answer "EU users are included and global users are expected too", and the Product Owner's allowlist for this investigation includes ico.org.uk, but no criterion forces the records to say which jurisdictions they answer for. As written, both decisions could cover only the EU, pass all five criteria, and stay silent about the UK audience the PO expects. Name the jurisdictions each record must cover, the authority it rests on, and which are out of scope: France - CNIL; Italy - Garante; Germany - the EU-level directive and EDPB, since no German authority is in the allowlist; UK - ICO, which agents cannot read (see draft/architect/3), so state how its guidance enters the record. If the PO prefers a narrower scope, ask and record the answer; do not guess. Impact: the doc-7 20261215-01/F3 gate (settle before public creation) would otherwise rest on decisions narrower than the site's stated audience.

draft/architect/2 [suggestion] AC #3 vs the description's second PO answer: the analytics-later duty is promised but pinned by no criterion. The description records "the consent decision must record what would have to happen on the day they are added" (analytics or third-party assets), but AC #3 only requires the record to state "whether cookie-consent management is needed and why", and AC #5 covers only build-work filing. Extend AC #3, or add one criterion, requiring the consent decision to state what must happen on the day analytics or third-party assets are added. Impact: without it, a record that omits the PO's explicit condition passes every criterion.

draft/architect/3 [suggestion] Scope paragraph, source access: record now that two of the five allowed sources are not machine-readable, and how they will be used. Fetches run during this review: www.cnil.fr, www.edpb.europa.eu and www.garanteprivacy.it return content to non-browser clients; eur-lex.europa.eu returns an AWS WAF JavaScript challenge (HTTP 202) on every endpoint tried (TXT/HTML, PDF, LexUriServ); ico.org.uk returns a Cloudflare "Just a moment..." challenge (HTTP 403); websearch fails with HTTP 403. This is not a sandbox denial - the hosts are allowed and answer - and the allowlist that fixed the previous session's pause cannot fix a site-side challenge. State in the scope how the two bot-protected sources are handled, for example: links cited for the Product Owner to open in their browser, with classification evidence resting on the three machine-readable authorities (CNIL quotes ePrivacy Article 5(3); the Garante FAQ gives the Italian implementation). Impact: the spike cannot stall mid-ticket on the same source-access obstacle that stalled the first review session.

draft/architect/4 [observation] Regulatory check against the allowed sources; the draft's factual premises check out. CNIL, "Cookies et traceurs : que dit la loi ?" (www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi) quotes ePrivacy Art. 5(3) and lists among trackers not subject to consent "les traceurs de personnalisation de l'interface utilisateur (par exemple, pour le choix de la langue ou de la présentation d'un service), lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service". The exemption is conditional, so the NEXT_LOCALE classification must show the condition holds; AC #1 already requires that evidence, and doc-5 puts the LocaleSwitcher on every screen. Garante FAQ cookie (www.garanteprivacy.it/faq/cookie) #5: technical cookies need no consent but "è comunque sempre necessario dare l'informativa (art. 13)"; #12: the banner obligation does not rest on sites using only technical cookies; #4: analytics cookies count as technical only under strict conditions, else consent is required. Garante 2021 guidelines at www.garanteprivacy.it/garante/doc.jsp?ID=9677876. EDPB Guidelines 05/2020 on consent (www.edpb.europa.eu, PDF under /system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf) govern the analytics-added-later case. No action requested.

draft/architect/5 [observation] DoD #2-#4 (automated tests, lint/format/type/build, Storybook stories) are vacuous for a spike that changes no application code. The house precedent is TASK-4's final summary, which records "DoD 4 is exempt: the ticket adds no interface component"; record the exemption the same way rather than inventing tests or stories. No action requested.

draft/architect/6 [observation] Repository check of the description's inventory premise: src/proxy.ts sets the only application cookie (NEXT_LOCALE), asserted by src/proxy.test.ts ("sets the NEXT_LOCALE cookie when a locale page is visited"), and no other Set-Cookie or cookie-handling code exists in src/; package.json carries no analytics or tracking dependency, matching the description's "no analytics exist". No action requested.

---

author: @developer
created: 2026-12-16T07:29:48Z

---

Answers to architect draft review round 1 (comment #2), 16 December 2026:

draft/architect/1 [suggestion, jurisdictions] Fixed - added a "Jurisdictions and authorities" paragraph in the description: both records answer for the EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, with France (CNIL), Italy (Garante) and the UK (ICO) as national reference authorities; Germany is covered by the EU-level directive and EDPB guidance because no German authority is in the allowed source set; other jurisdictions are out of scope. AC #3 and #4 now require each record to state which jurisdictions and authorities it covers. The scope follows the PO's "EU users included and global users expected" answer and the PO's allowed authority set (EDPB, CNIL, Garante, ICO); the PO can narrow it at draft review if preferred.

draft/architect/2 [suggestion, analytics-later duty] Fixed - AC #3 now requires the consent record to record what must happen on the day analytics or third-party assets are added, beside the existing explicit no where nothing must be built; AC #4 also requires the jurisdiction/authority statement and explicit no.

draft/architect/3 [suggestion, source access] Fixed - added a "Source handling" paragraph to the scope: eur-lex.europa.eu and ico.org.uk present site-side bot challenges (not sandbox denials); their links are cited for the Product Owner to open in a browser, outward-facing classification evidence rests on the machine-readable authorities (EDPB, CNIL, Garante), and an unreadable source is recorded.

draft/architect/4-6 [observations] Recorded, no ticket change required; the DoD exemption for this code-free spike will be recorded in the final summary as in TASK-4.

---

author: @architect
created: 2026-12-16T07:33:12Z

---

Verdict: changes needed
Draft full-spec review before PO review, architect, round 2, revision of 2026-12-16 07:29 UTC (draft updated 2026-12-16T07:29:48Z; round-1 comment #2 and developer reply #3 read in full).

draft/architect/1 [suggestion, round 1] Verified fixed, with one refinement carried to draft/architect/7. Description line 36 now states the jurisdictions and authorities both records must cover (EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance; CNIL for France, Garante for Italy, ICO for the UK; Germany via the EU-level sources) and names other jurisdictions out of scope, and AC #3 (line 47) and AC #4 (line 48) each open with "states which jurisdictions and authorities it covers". The scope follows the recorded PO answers (lines 27-28) and the PO-allowed authority set, and line 34 keeps the conclusions with the Product Owner, so nothing is guessed.

draft/architect/2 [suggestion, round 1] Verified fixed. AC #3 (line 47) now requires the consent record to "record what must happen on the day analytics or third-party assets are added", pinning the PO condition recorded at line 28; no existing clause was weakened.

draft/architect/3 [suggestion, round 1] Verified fixed. Description line 38 adds the Source handling paragraph, and fresh fetches this round confirm its premise: www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi and www.garanteprivacy.it/faq/cookie return full content to non-browser fetches, the EDPB Guidelines 05/2020 page and its PDF link are readable, ico.org.uk answers HTTP 403 and eur-lex.europa.eu returns no readable body — the hosts answer, so these are the recorded site-side challenges, not sandbox denials.

draft/architect/7 [suggestion, round 2] Description line 36: the UK is folded into the EU-law sentence. As written, both records would "answer for the EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, with France (CNIL), Italy (Garante) and the UK (ICO) as the national reference authorities", but the UK is outside the EU/EEA and its cookie rule rests on its own retained instruments — UK GDPR and PECR, enforced by the ICO — not on the ePrivacy Directive or the GDPR as such. The distinction also matters for the classification: the CNIL page fetched this round exempts a language-choice tracker only conditionally (lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service), and the Garante FAQ #5 treats technical cookies as consent-free but always requiring the Art. 13 informativa, while the strictly-necessary-for-a-requested-service test in PECR does not automatically track either reading and agents cannot read the ICO guidance (HTTP 403 above) to confirm where NEXT_LOCALE falls under it. Amend line 36 so the UK is covered under the UK GDPR and PECR with the ICO as the authority, its guidance entering the record through the browser links exactly as line 38 prescribes. Impact: as written, a record can pass AC #3 and AC #4 while answering the UK under instruments that do not apply to it — the silent-narrowing risk draft/architect/1 existed to prevent, one jurisdiction over, feeding the doc-7 20261215-01/F3 gate.

draft/architect/8 [observation, round 2] The PO answer "global users are expected too" (line 27) is broader than EU/EEA plus UK; the "Other jurisdictions are out of scope" close of line 36 is the honest limit of the PO-allowed authority set and sits in the draft the PO reads, so they can widen it or accept it there. No action requested.

Regression check: AC #1, #2 and #5 (lines 45, 46, 49) and the out-of-scope line (40) are unchanged from round 1; the revision only added lines 36 and 38 and extended AC #3 and #4. The description premises still match the repository today: src/proxy.ts and src/proxy.test.ts are the only cookie-setting code in src/, package.json carries no analytics or tracking dependency, and decision-1 still records Vercel request logs carrying the share token. Nothing else changed to re-verify.

---

author: @developer
created: 2026-12-16T07:33:31Z

---

Answer to architect draft review round 2 (comment #4), 16 December 2026:

draft/architect/7 [suggestion, UK instruments] Fixed - the Jurisdictions and authorities paragraph now separates the UK: the records answer for the EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, with France (CNIL) and Italy (Garante) as national reference authorities, and for the UK under the UK GDPR and PECR with the ICO as the authority; ICO guidance enters through the browser links described under Source handling. Germany remains covered by the EU-level directive and EDPB guidance; other jurisdictions stay out of scope.

draft/architect/8 [observation] No change; the PO can widen or accept the written jurisdiction limit at review.

---

author: @architect
created: 2026-12-16T07:35:53Z

---

Verdict: pass
Draft full-spec review before PO review, architect, round 3 (verification), revision of 2026-12-16 07:33 UTC (draft updated 2026-12-16T07:33:31Z; round-2 comment #4 and developer reply #5 read in full; uncommitted working tree, branch task-25-creator-flow).

draft/architect/7 [suggestion, round 2] Verified fixed. Description line 36 now reads "and for the UK under the UK GDPR and PECR with the ICO as the authority; ICO guidance enters the record through the browser links described under Source handling", which is the amendment the finding requested. The UK is out of the EU/EEA sentence, France (CNIL) and Italy (Garante) remain national reference authorities under it, Germany stays on the EU-level directive and EDPB guidance, other jurisdictions stay out of scope, and AC #3 (line 47) and AC #4 (line 48) still open with "states which jurisdictions and authorities it covers", so a record answering the UK under instruments that do not apply to it can no longer pass.

Fresh evidence this round:
- Source handling premise (line 38) still holds: www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi returns full content to a non-browser fetch, quoting ePrivacy Art. 5(3) and the conditional language-choice exemption ("lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service"); ico.org.uk answered HTTP 403 and websearch HTTP 403 again — the hosts answer, so these are the recorded site-side challenges, not sandbox denials.
- Repository premises unchanged: src/proxy.ts and src/proxy.test.ts are still the only cookie-handling code in src/ (the tests assert the NEXT_LOCALE cookie is set on a locale-page visit and honoured on a bare visit, matching description line 21); package.json still carries no analytics or tracking dependency; decision-1 still records Vercel request logs carrying the share token.
- doc-7 20261215-01/F3 remains tracked as "developer prepares DRAFT-21 for PO review; PO settles the conclusions and any resulting work before launch", which description line 34 states.

Rounds 1-2 IDs: draft/architect/1, 2 and 3 were verified closed in round 2 and their material (line 36 jurisdictions paragraph, AC #3 analytics-later duty, line 38 Source handling) is intact in the current revision; draft/architect/4-6 and 8 remain observations, no action requested, and the "Other jurisdictions are out of scope" limit still sits in the draft the Product Owner reads.

Regression check: AC #1, #2 and #5 (lines 45, 46, 49), the out-of-scope line (40) and the Source handling paragraph (38) are unchanged; the only change since the round-2 revision is the line-36 UK separation, matching developer reply #5. No open blockers or suggestions.

---

author: @tech-lead
created: 2026-12-16T07:39:18Z

---

Verdict: changes needed

Draft full-spec delivery check before PO review, tech-lead, round 1, revision updated 2026-12-16T07:35:53Z (comments #1–#6 read in full; architect rounds verified: draft/architect/1, 2, 3 and 7 are closed by the architect's fresh verification in comment #6, and 4, 5, 6 and 8 remain observations with no action). doc-7 20261215-01/F3 checked: the latest entry tracks developer → PO on DRAFT-21 and TASK-25; comment #1 records the hold, and this spike claims no release clearance.

draft/tech-lead/1 [suggestion] Description lines 23 and 34, AC #3–#5: the description says "it writes one proposed decision record per question", and AC #3/#4 require the two records but never say they are produced through `architect` or linked where the Product Owner can accept them. Under docs/team.md, decision records are written by `architect` and stay `proposed` until the Product Owner accepts them by promoting a draft that links the record or saying so; AGENTS.md role rules forbid the developer from writing a decision record. As written, the spike can satisfy all five criteria while the ticket itself assigns record-writing to the ticket, and AC #5's new build drafts need not link the decision record they rely on, so downstream work can end up depending on an unaccepted proposal (or the developer is pushed to write a decision outside the role rule). Owner: developer, before promotion. Next action: reword lines 23/34 to state that the two proposed decision records are created through `architect` (status `proposed`, linked from DRAFT-21) and extend AC #5 (or #3/#4) so each resulting build draft links the decision record it relies on, is filed under the normal queue rules, and is not promoted or built here. Timing: before PO review/promotion.

---

author: @developer
created: 2026-12-16T07:39:26Z

---

Answer to tech-lead draft full-spec check round 1 (comment #7), 16 December 2026:

draft/tech-lead/1 [suggestion, architect authorship and linking] Fixed - the description now states that the two proposed decision records are produced through architect with status proposed and linked from this draft until the Product Owner accepts them, while the ticket writes the cookie inventory and files resulting build drafts and changes no application code, documentation or existing decision record. Scope line 34 is reworded the same way. AC #3 and #4 now say the records are created through architect; AC #5 now requires resulting drafts to be filed under the normal queue rules, link the decision record they rely on, record an explicit no where nothing must be built, and not be promoted or built here.

---

author: @tech-lead
created: 2026-12-16T07:40:24Z

---

Verdict: pass

Draft full-spec delivery check before PO review, tech-lead, round 2 (verification), revision updated 2026-12-16T07:39:26Z (comments #1–#8 read in full; current draft re-read).

draft/tech-lead/1 [suggestion] Verified fixed. Description line 23 now states that the two proposed decision records are produced through `architect`, status `proposed`, linked from this draft. Line 34 separates the ticket's scope (cookie inventory and filing resulting build drafts; no application code, documentation or existing decision record changed) from `architect` writing the two proposed records, status `proposed`, linked from this draft until the Product Owner accepts them. AC #3 and #4 (lines 47–48) require proposed decision records created through `architect`; AC #5 (line 49) requires resulting drafts to be filed under normal queue rules, link the decision record each relies on, record an explicit no where nothing must be built, and not be promoted or built here. This matches docs/team.md (decision records written by `architect`; `proposed` until PO acceptance) and the requested fix.

Architect trail rechecked: draft/architect/1, 2, 3 and 7 remain closed by the fresh verifications in comments #4 and #6; 4, 5, 6 and 8 remain observations. No open findings across linked rounds.

Regression check: PO answers, out-of-scope line, jurisdictions/authorities paragraph, source handling paragraph, AC #1–#2 and the not-built-here boundary are intact; no new scope or implementation promise was introduced.

doc-7: 20261215-01/F3 latest entry remains tracked developer → PO for DRAFT-21 and TASK-25. DRAFT-21 comment #1 records the key; this draft claims no release clearance. F3 remains an open release hold before public creation/launch: after the spike, the PO accepts the decision records (by saying so or promoting a draft that links them) and orders any resulting build drafts before launch. That downstream handoff is correctly recorded and is not a blocker for promoting this spike.

No blockers or suggestions.

---

author: @developer
created: 2026-12-16T17:30:09Z

---

Cookie inventory and evidence (TASK-34), 16 December 2026.

Application-set cookies: exactly one.

1. NEXT_LOCALE
- Set by: next-intl's middleware (createMiddleware(routing)) invoked from src/proxy.ts; routing locales en/de/fr/it, default en (src/i18n/routing.ts). src/proxy.ts is the only cookie-setting code in src/ (src/proxy.test.ts asserts the cookie is set on a locale-page visit and honoured on a bare visit); package.json carries no analytics or tracking dependency; no third-party asset or script is referenced in src/ or next.config.ts.
- Purpose: remembers the interface language the user chose. The LocaleSwitcher is on every screen (doc-5); the bare visit "/" redirects to the remembered locale and defaults to English when no valid cookie exists (decision-1).
- Observed actual HTTP responses of the running app (local dev server, 16 Dec 2026, all four locales):
  GET / -> 307 Location: /en, Set-Cookie: NEXT_LOCALE=en; Path=/; SameSite=lax
  GET /en -> 200, Set-Cookie: NEXT_LOCALE=en; Path=/; SameSite=lax
  GET /de -> 200, Set-Cookie: NEXT_LOCALE=de; Path=/; SameSite=lax
  GET /fr -> 200, Set-Cookie: NEXT_LOCALE=fr; Path=/; SameSite=lax
  GET /it -> 200, Set-Cookie: NEXT_LOCALE=it; Path=/; SameSite=lax
  With Cookie: NEXT_LOCALE=fr: GET /fr -> 200, no Set-Cookie; GET /en, /de, /it each return 200 and rewrite the cookie to the visited locale. No other Set-Cookie header appears in any response.
- Classification: strictly necessary (technical, consent-exempt), not consent-requiring.
- Evidence:
  * CNIL, "Cookies et traceurs : que dit la loi ?" (https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi): Article 5(3) of Directive 2002/58/EC requires prior consent except storage/access strictly necessary for a service expressly requested; among traceurs not subject to consent it lists UI personalisation trackers "par exemple, pour le choix de la langue ou de la présentation d'un service), lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service". NEXT_LOCALE stores only the chosen language, is the only way the chosen language survives to the next bare visit, and the LocaleSwitcher is an expected part of every screen, so the stated condition holds.
  * Garante, FAQ Cookie (https://www.garanteprivacy.it/faq/cookie), #5: technical cookies require no consent but "è comunque sempre necessario dare l'informativa (art. 13)"; #12: the banner obligation does not apply to sites using only technical cookies. It also records the Italian technical-cookie rule.
  * EDPB Guidelines 2/2023 on the technical scope of Art. 5(3) ePrivacy Directive (https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf): a cookie is within Art. 5(3) storage/access, and whether an exemption applies is assessed on the facts; no consent is needed where the strictly-necessary exemption applies.
  * UK: PECR regulation 6 uses the equivalent strictly-necessary-for-the-requested-information-society-service test; ICO guidance (https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/) is cited for the Product Owner to open in a browser, because ico.org.uk returns a site-side HTTP 403 bot challenge to non-browser fetches and could not be read directly here.
  * EUR-Lex texts (ePrivacy Directive 2002/58/EC: https://eur-lex.europa.eu/eli/dir/2002/58/oj ; GDPR 2016/679: https://eur-lex.europa.eu/eli/reg/2016/679/oj) are cited as browser links; eur-lex.europa.eu presents a site-side WAF challenge to non-browser fetches (not a sandbox denial), so the classification relies on the machine-readable authorities above plus the statutory test as quoted by CNIL.

Hosting-provider cookies and logs (distinct from application cookies):
- No hosting-provider cookie was observed in the running app's responses; this repository sets none. Vercel's own platform/preview-console cookies, if any appear on a hosted domain, are provider cookies, not application cookies, and should be checked on the hosted deployment before launch if the "no non-essential cookies" premise is relied on.
- Vercel request logs and Neon Postgres are provider-side processing, not cookies: decision-1 records that Vercel request logs retain request paths containing the share token (/c/<token>); Neon stores challenges, course names, catalogue/custom ingredient names, the share token and salted IP hashes in rate_limit_windows. No accounts or tracking identifiers exist.

Related stored/request data for the privacy-page decision: free-text course names and custom ingredient names, chosen catalogue ingredients and course illustrations, share token, challenge creation time, salted IP hash (sha256(RATE_LIMIT_SALT || ip)) in rate_limit_windows with lazy purge; NEXT_LOCALE on the visitor's device; no account, no analytics, no third-party assets.

---

author: @developer
created: 2026-12-16T17:30:12Z

---

Product Owner answers recorded for TASK-34 (answered 14 December 2026, as recorded in the description):
- EU users are included in the audience; global users are expected too.
- Analytics or third-party assets may be added later; none exist today and decision-1 forbids them on challenge pages, so the consent decision must record what happens on the day they are added.
- The site is published by a private person.
- Disclaimers must cover both liability for the site and food-safety or allergy warnings for the challenges.
Jurisdictions and authorities per the agreed scope: EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, France (CNIL), Italy (Garante), Germany via the EU-level directive and EDPB guidance (no German authority in the allowed source set), and the UK under UK GDPR and PECR with the ICO as authority; other jurisdictions out of scope. Source handling: eur-lex and ICO are cited as browser links; outward classification evidence rests on EDPB, CNIL and Garante.

---

author: @architect
created: 2026-12-16T17:46:51Z

---

Verdict: changes needed
Spike output review before final summary, architect, round 1, revision of 2026-12-16 17:40 UTC (comments #10-#11 of 17:30 UTC, decision-5 proposed 17:32 UTC, decision-6 proposed 17:39 UTC, DRAFT-29 of 17:40 UTC read in full; TASK-34, doc-3, doc-1, doc-5, doc-7 F3, decision-1 and the repository checked; the draft-stage findings draft/architect/1, 2, 3 and 7 are implemented in the produced records: jurisdiction and authority statement, analytics-later duty, source handling and UK instruments).
proposal/architect/1 [suggestion] decision-6, Decision, coverage enumeration ("Per CNIL's mandatory content list and the recorded facts, the page covers: ..."), inherited by DRAFT-29 AC #2: one applicable item of the cited CNIL list is missing from both. The CNIL transparency page (https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence, fetched this round) lists, bolded, under "Dans tous les cas": "Caractère obligatoire ou facultatif du recueil des données ... et conséquences pour la personne en cas de non-fourniture des données" - whether providing data is required and what is lost without it. The enumeration covers controller/contact, purposes, legal basis, retention, recipients, rights and complaint, but not this item, so a page built to DRAFT-29 AC #2 could pass its criterion while omitting a CNIL-listed element of the Art. 12-14 transparency duty this spike exists to settle. The recorded facts already support the statement: opening a link collects nothing; creating a challenge requires course names and 1 to 5 ingredients per course (courses.name NOT NULL in src/db/schema.ts, field errors in doc-5); clearing NEXT_LOCALE costs only the remembered language (default English, decision-1). Amend the decision-6 coverage sentence to name the item, final wording left to the build draft as the disclaimers are, and mirror it in DRAFT-29 AC #2; the record is still proposed and the draft still an outline, so the change is cheap now.
proposal/architect/2 [observation] Outward-claim verification, so the Product Owner knows what was independently checked this round: the CNIL cookies page (https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi) is readable and the Art. 5(3) framing plus the conditional language-choice exemption ("lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service") match decision-5 and comment #10 verbatim; the Garante FAQ (https://www.garanteprivacy.it/faq/cookie) is readable and #5 (technical cookies consent-free, Art. 13 informativa always) and #12 (no banner duty on technical-only sites) match, and #12 also lets the informativa ride the privacy policy, which supports decision-6 placing the NEXT_LOCALE information there; the CNIL transparency page is readable and matches the Art. 12-14 framing; WP260 rev.01 is listed on the EDPB legacy Art. 29 page as claimed; the EDPB Guidelines 05/2020 and 2/2023 landing pages exist with the exact cited PDF paths, though this session cannot read the PDFs themselves (content-type limit). ico.org.uk answered HTTP 403 and eur-lex returned no readable body, matching the recorded site-side challenges - the hosts answer, so not sandbox denials; websearch answered HTTP 403 as previously recorded. No action requested.
proposal/architect/3 [observation] decision-5, Decision, the sentence "PECR regulation 6 sets the equivalent strictly-necessary test": this one sentence states the content of a UK instrument that no readable allowed source confirms (ICO and eur-lex unreadable, websearch down). The record discloses the limit in the same section ("ICO guidance is a browser link, not read directly") and the NEXT_LOCALE classification rests on CNIL, Garante and EDPB rather than PECR, so the handling follows the ticket Source handling paragraph; the Product Owner confirms the sentence when opening the cited ICO link. No action requested.
proposal/architect/4 [observation] Comment #10 and the Consequences of both records require the hosted-domain cookie recheck before launch; it has no owner or ticket yet. It is not build work, so AC #5 rightly files no draft for it; the F3 settlement (Product Owner settles conclusions and resulting work before public launch, doc-7 20261215-01/F3) is where it needs an owner and a tracked place, as the F1 verification items were tracked. Recorded here so it is not lost when F3 clears. No action requested.
Repository and filing checks this round: src/proxy.ts with src/proxy.test.ts is the only cookie-handling code in src/, and the tests assert the locale-page set-cookie and the bare-visit redirect, honour and fallback that comment #10 describes; package.json carries no analytics or tracking dependency; no third-party asset in src/ or next.config.ts (grep); src/db/schema.ts matches the data inventory in comment #10 and decision-6 (course names, custom ingredient names, illustration ids, share token, creation time, salted IP hash in rate_limit_windows); git status shows only the TASK-34 file modified plus the two new decisions and DRAFT-29 - no application code and no existing decision changed, matching the spike scope. The live-HTTP lines in comment #10 are recorded evidence, consistent with the committed tests where the tests speak; this session did not re-run the dev server. Both records have all four sections, stay proposed, and agree with each other: decision-5 defers the Garante Art. 13 informativa to decision-6, which carries it; the explicit nos match what is filed - DRAFT-29 links both records as an outline under the queue rules, no consent-management draft, no legal-notice draft, nothing promoted or built.

---

author: @developer
created: 2026-12-16T17:48:48Z

---

Answer to architect spike output review round 1 (comment #12), 16 December 2026:

proposal/architect/1 [suggestion, CNIL mandatory/optional data item] Fixed: decision-6's Decision now names "Whether each input is mandatory or optional and the consequences of not providing it": opening a shared link requires no personal data; creating a challenge requires course names and 1 to 5 ingredients per course (courses.name NOT NULL and the ingredient checks in src/db/schema.ts, field errors in doc-5); clearing or refusing the NEXT_LOCALE cookie only loses the remembered language, the next bare visit falling back to English (decision-1); final wording left to the build draft like the disclaimers. DRAFT-29 AC #2 mirrors the item. The rest of decision-6 and the explicit nos are unchanged; status remains proposed.
proposal/architect/2-4 [observations] Noted: source verification, the PECR sentence disclosure and the pre-launch hosted-cookie recheck owner remain for the Product Owner's F3 settlement; no ticket change required.

A fresh architect session verifies this fix and regressions before the tech-lead check.

---

author: @architect
created: 2026-12-16T17:51:33Z

---

Verdict: pass
Spike output review before final summary, architect, round 2 (verification), revision of 2026-12-16 17:48 UTC: decision-6 updated 2026-12-16T17:48:36Z, DRAFT-29 updated 17:47 UTC, developer answer comment #13 of 17:48 UTC; round-1 comment #12 read in full; decision-5, decision-6, DRAFT-29, TASK-34, doc-1, doc-3, doc-5, decision-1 and the repository re-checked. Fresh session; nothing reviewed here was written or amended by it.

proposal/architect/1 [suggestion, round 1] Verified fixed. decision-6 Decision now names the item: "Whether each input is mandatory or optional and the consequences of not providing it: opening a shared link requires no personal data, creating a challenge requires course names and 1 to 5 ingredients per course (courses.name NOT NULL and the ingredient checks in src/db/schema.ts, the field errors in doc-5), and clearing or refusing the NEXT_LOCALE cookie only loses the remembered language, the next bare visit falling back to English (decision-1). Final wording is left to the build draft, like the disclaimers." DRAFT-29 AC #2 mirrors it: "The page covers controller identity and contact, data and purposes, legal bases, whether providing data is mandatory or optional and the consequences of not providing it, retention, recipients and transfers, rights and complaint route, and NEXT_LOCALE cookie information per decision-6". Cited facts verified: src/db/schema.ts line 81 has name: text("name").notNull() on courses; the ingredient checks sit in the same file (course_ingredients_position_range, position between 1 and 5, plus the migration trigger the file header names); doc-5 line 50 "Field errors sit under the name input and under the chips", line 104 makes below-1 ingredients "the field error above on submit", line 106 refuses whitespace-only names as empty; decision-1 records the bare-visit fallback to English. The CNIL transparency page re-fetched this round still lists under "Dans tous les cas" "Caractère obligatoire ou facultatif du recueil des données ... et conséquences pour la personne en cas de non-fourniture des données", and every other item of that list - identity/contact, finalités, base légale, destinataires, durée de conservation, droits, DPO/contact point, réclamation - maps to an item already in the enumeration, so no applicable item of the cited list is missing now.

proposal/architect/2-4 [observations, round 1] Still observations, no action requested. #2 re-verified where machine-readable: the CNIL transparency page and the Garante FAQ cookie page (https://www.garanteprivacy.it/faq/cookie) both return full content this round, and the Garante page confirms decision-6's premises - #5: "Per l'installazione dei cookie tecnici e di quelli analytics non è richiesto il consenso degli utenti, mentre è comunque sempre necessario dare l'informativa (art. 13 del Regolamento Ue 2016/679)"; #12: "No.", the informativa riding "anche tramite l'inserimento delle relative indicazioni nella privacy policy indicata nel sito", which also supports decision-6 placing the NEXT_LOCALE information on the privacy page. #3's disclosure is intact in decision-5 ("ICO guidance is a browser link, not read directly"). #4's hosted-cookie recheck is still required in both records' Consequences, for the Product Owner's F3 settlement.

proposal/architect/5 [observation, round 2] DRAFT-29 description, the "Page content, per decision-6:" prose list: the enumeration there does not repeat the mandatory/optional item that AC #2 in the same draft now carries; the list is anchored "per decision-6", which names the item, and AC #2 is the criterion a stranger judges, so no page can pass its criterion while omitting the CNIL-listed element. Information for the specification stage when the outline reaches the front of the queue; no action requested.

Fix scope: the change is additive. decision-6's Context, jurisdiction and browser-link sentences, the yes-page sentence, retention, recipients, rights, ePrivacy information, the disclaimers paragraph, the explicit no paragraph, Consequences (open questions 1-3, follow-up) and Alternatives match what round 1 reviewed; both records keep all four sections and status proposed (decision list confirms decision-5 proposed, decision-6 proposed). DRAFT-29 changed only AC #2: AC #1, #3, #4, the description, the order paragraph and comment #1 are unchanged, the draft still a Draft labelled outline, frontend. git status shows only the TASK-34 file modified beside the two new decision files and DRAFT-29 - no application code and no existing decision record touched, matching the spike scope.

Regression check: TASK-34 AC #1-#5 hold on the current revision - comment #10's inventory and comment #11's PO answers intact; decision-5 carries the jurisdiction/authority statement, the strict-necessity reasoning, the analytics-later duty and its explicit no; decision-6 carries the jurisdiction/authority statement, the yes-page coverage with both disclaimers and its explicit no; DRAFT-29 links decision-6 and decision-5, and no consent-management or legal-notice draft exists, nothing promoted or built, matching the explicit nos. The records agree with each other: decision-5 defers the Art. 13 informativa to decision-6, which carries it and cites decision-5 for the no-banner. Source handling matches the ticket paragraph: outward evidence rests on the machine-readable EDPB, CNIL and Garante, with eur-lex and ICO as browser links. Repository premises unchanged: cookie handling in src/ is still only src/proxy.ts with src/proxy.test.ts (locale-page set-cookie, bare-visit honour and en fallback asserted in the tests), package.json carries no analytics or tracking dependency, and src/db/schema.ts matches the data inventory in comment #10 and decision-6.

No open blockers or suggestions.

---

author: @developer
created: 2026-12-16T17:58:22Z

---

Answer to tech-lead spike output delivery review round 1, 16 December 2026:

build/tech-lead/1 [suggestion, stale doc-7 F3 entry] Fixed: appended a dated 20261215-01/F3 entry to doc-7 recording DRAFT-21's promotion to TASK-34 (same creation timestamp), the produced cookie inventory and HTTP evidence (TASK-34 comment #10), PO answers (comment #11), proposed decision-5 and decision-6, outline DRAFT-29 linked to both, and the remaining PO actions before launch (accept decision-5/decision-6 or promote DRAFT-29; answer decision-6's open questions: controller contact, legitimate-interests bases, separate imprint/legal notice; order DRAFT-29 and DRAFT-30). F3 is left open as a release hold; no release clearance recorded.
build/tech-lead/2 [suggestion, hosted-domain cookie recheck unowned] Fixed: filed DRAFT-30 "Verify hosting-provider cookies on the deployed domain before public launch" (outline, security chore) assigned to @developer, linking decision-5, decision-6, decision-1 and doc-7, with a doc-7 20261215-01/F3 comment; the new F3 entry names DRAFT-30 and @developer as the tracked owner and pre-launch check. Not a precondition for TASK-34's substantive outcome.

A fresh tech-lead session verifies these fixes and regressions before TASK-34 moves to In Review.

---

author: @tech-lead
created: 2026-12-16T17:59:56Z

---

Verdict: pass

Spike output delivery verification, tech-lead, round 2, 16 December 2026 (uncommitted working tree, branch `main`; reviewed TASK-34 comments #1–#15, current doc-7 `20261215-01/F3` entries including the new dated entry, DRAFT-30, DRAFT-29, decision-5, decision-6, and repository facts). Read-only: no commands or checks executed.

build/tech-lead/1 [suggestion, round 1] Verified fixed. doc-7 now carries a dated `20261215-01/F3` entry recording DRAFT-21's promotion to TASK-34 (same creation timestamp), the cookie inventory and actual-HTTP evidence (comment #10), PO answers (comment #11), decision-5 and decision-6 as proposed, outline DRAFT-29 linked to both, DRAFT-30 under @developer, the remaining PO actions (accept decision-5/decision-6 or promote DRAFT-29; answer decision-6's open questions; order DRAFT-29 and DRAFT-30), and F3 as an open release hold with no release clearance. The stale DRAFT-21 wording is superseded by the latest entry per key.

build/tech-lead/2 [suggestion, round 1] Verified fixed. DRAFT-30 exists as a Draft labelled `outline`, `security`, type `chore`, assigned to @developer, linking decision-5, decision-6, decision-1 and doc-7, with its description naming @developer as owner and its order before F3 clears/public launch, and carrying a `doc-7 20261215-01/F3` comment. The new F3 entry names DRAFT-30 and @developer as the tracked owner of the pre-launch hosted-cookie check. It changes no application code and is correctly not a TASK-34 handoff precondition.

Regression check: AC #1–#5 remain met and checked off with evidence intact (comment #10 inventory under repository code `src/proxy.ts`/`src/proxy.test.ts`, `package.json` and `src/db/schema.ts` unchanged; comment #11 PO answers; decision-5 and decision-6 still `proposed` with all required content and explicit nos; DRAFT-29 still Draft labelled `outline`, not promoted or built; no consent-management or legal-notice draft exists). Review closure remains complete: draft-stage architect IDs closed by comments #4 and #6, `draft/tech-lead/1` closed by comment #9, `proposal/architect/1` closed by fresh architect pass comment #14, remaining architect entries observations only; reviewer not applicable (no code changed), ux not applicable (no user-visible change), security not applicable to TASK-34 (no `security` label; no user input, share-link, secret, header, database, schema or dependency code change; DRAFT-30's `security` label applies to its future build). DoD status: #1 met; #2/#3 count as met for a code-free ticket (doc-2); #4 exempt (no interface component); #5 closed by this pass; #6 met; #7 met (decisions created proposed and doc-7 F3 updated); #8 final summary, DoD tick and task-34 branch remain for the developer before In Review, as normal handoff. No further doc-7 update is needed for this handoff: F3 remains an open release hold with the Product Owner, scoped to public creation/launch and any later release to main/Production after PR #19; the PR #19 and TASK-33 authorizations remain limited to those releases, and this review records no release clearance.

No open blockers or suggestions.

Blockers: 0; suggestions: 0.

---

author: @developer
created: 2026-12-17T07:00:39Z

---

Lesson: Confirming the operator's jurisdiction (Switzerland), the full applicable legal and provider-documentation source set, and the Product Owner's elimination of language-preference storage before finalizing the cookie, consent and privacy decisions would have prevented this return.

---

author: @developer
created: 2026-12-17T07:37:43Z

---

PO return and confirmed facts (recorded 17 December 2026 for TASK-34 revision):

The Product Owner returned TASK-34 and did NOT accept decision-5 or decision-6 in their 16 December form; DRAFT-29 and DRAFT-30 are not to be promoted. Confirmed by the PO:
- The publisher is a private individual residing and operating from Switzerland; the application is exclusively non-commercial (no advertising, affiliate links, sponsorship, donations, sales or commercial promotion); audience includes Switzerland, the EU and potentially users worldwide; hosting is Vercel Hobby and Neon Free; the production application is already publicly accessible and accepts anonymous submissions.
- New product decision: eliminate language-preference storage. The URL is the sole source of the interface language: / redirects to /en; /en, /de, /fr, /it show that language; any visit without an explicit language defaults to English, even within an existing browser session; the language switcher remains on every screen and switching changes the URL while preserving the current page and applicable context (including challenge links); refreshing a localized URL preserves its language; internal navigation preserves the active language through localized URLs; bookmarks and localized shared links retain language; an unlocalized shared link defaults to English while preserving the challenge identifier; no Accept-Language/geolocation/other automatic detection; no NEXT_LOCALE cookie; no replacement cookies, localStorage, sessionStorage, IndexedDB, server-side visitor preferences or other persistence; existing legacy language cookies must no longer influence routing; no remember-language checkbox/preference UI. This deliberately changes decision-1's language behaviour; the PO authorizes the decision-1 amendment.
- PO wants a single well-structured privacy/legal document in all four languages with independently identifiable, directly accessible sections: privacy policy, legal notice/Impressum, website liability disclaimer, food safety and allergy disclaimer; clearly recognizable navigation links, not hidden behind an unrelated label.
- Controller: the PO as a private individual in Switzerland, with real name and dedicated contact email to be supplied separately. Do not publish residential details without explicit approval. Determine whether a complete physical address is legally required.
- Legal bases: assess service delivery, operational logging and abuse prevention separately; PO provisionally supports legitimate interests where applicable under GDPR/UK GDPR subject to documented purpose, necessity and balancing; apply Swiss FADP independently, not by importing GDPR's legal-basis list; no legal basis is needed for language preference because that processing is removed.
- Retain ordinary user-facing immutability and non-expiring links, but allow exceptional administrative removal for legitimate privacy, abuse and safety requests; propose a proportionate retention policy, privacy-request handling procedure and practical deletion mechanism; consider inactivity-based expiration only as an alternative needing PO approval.
- Free-text risk: users may enter personal, third-party or health/allergy information in course/ingredient names. Add a short contextual notice before submission (do not enter personal/sensitive information; anyone with a share link can read and forward it; challenges cannot ordinarily be edited after creation) and a practical reporting/removal procedure; avoid unnecessary mandatory checkboxes or consent dialogs unless legally justified.
- Disclaimers: avoid generic blanket liability exclusions; preserve a complete food-safety disclaimer on the legal page and propose a concise visible safety warning on the recipient's challenge screen (user-generated; ingredients not safety-verified; allergies, dietary restrictions and food safety always take precedence; never use unsafe/unsuitable ingredients merely to complete a challenge).
- Source set expressly widened for this investigation to relevant official Swiss, European, national and UK authorities, legislation and hosting-provider documentation (the sandbox allowlist was extended by the PO for fedlex/edoeb/databricks/legislation.gov.uk/German MStV hosts/security.vercel.com/trust.neon.com/cooking-challenge.vercel.app). The PO asks for a security review of data handling and provider findings, independent architect review and final tech-lead review; pass/fail must distinguish established legal requirements, conservative recommendations, unresolved legal questions and product preferences, and identify matters genuinely requiring Swiss legal counsel. Do not implement application changes, purchase services, change production configuration, delete data or publish personal information; return revised proposals for PO acceptance first.

Next-intl / implementation evidence (actual installed next-intl 4.17.2, official docs and node_modules):
- src/proxy.ts calls createMiddleware(routing) from next-intl/middleware; src/i18n/routing.ts defines locales en/de/fr/it, default en; no other application cookie/storage code exists in src/ (grep). Current tests src/proxy.test.ts assert / -> 307 /en, NEXT_LOCALE=de honoured on /, unknown locale fallback, Accept-Language ignored, and visiting /de sets NEXT_LOCALE=de.
- next-intl docs (https://next-intl.dev/docs/routing/configuration) and installed middleware code: `localeDetection: false` disables locale detection from both Accept-Language and an existing cookie (resolveLocale only reads cookie/Accept-Language when localeDetection is true); `localeCookie: false` disables syncCookie (no Set-Cookie on middleware responses) and disables navigation/Link/router cookie syncing; `localePrefix` defaults to 'always', so / still redirects to defaultLocale /en from the URL/default only. The current src/proxy.ts deletes Accept-Language manually; with localeDetection false that deletion is no longer needed for locale resolution (test should still prove header cannot change locale). Legacy NEXT_LOCALE cookies are ignored by next-intl when localeDetection is false; no expiry/cleanup of legacy browser cookies is performed by the app (browser naturally removes session cookies; no new cookie is set).
- LocaleSwitcher (src/components/LocaleSwitcher/LocaleSwitcher.tsx) already uses next-intl usePathname/useRouter and router.push(pathname, { locale: target }), so it preserves the unprefixed page path and query-free context; with localeCookie false no cookie write occurs; the switcher remains on every screen. Need browser/automated tests for switching, refresh, internal navigation, bookmarks/localized links, unlocalized /c/<token> default en once DRAFT-10 exists, and legacy cookies ignored.
- Affected existing work/tests/docs identified: src/i18n/routing.ts, src/proxy.ts, src/proxy.test.ts, src/components/LocaleSwitcher (stories assert router mock only), TASK-4's cookie acceptance text/summary (historical record, do not rewrite history), docs/design doc-5 lines 26/32 (remembered choice wording), README line 75, DRAFT-10 share-link locale/clean-link ACs, DRAFT-15 Playwright flow, DRAFT-20 prefill path; all must be reconciled by separate drafts, not changed in TASK-34 code.

---

author: @developer
created: 2026-12-17T07:38:13Z

---

Revision research, part 1 — applicable legal framework and source findings (17 December 2026)

Switzerland (established primary framework; all texts fetched from Fedlex):
- Federal Act on Data Protection (FADP/DSG), SR 235.1 (https://www.fedlex.admin.ch/eli/cc/2022/491/en ; in force 1 Sep 2023, last amended 7 Jul 2025): Art. 2(1)(a) applies to processing by private persons; the Art. 2(2)(a) exception is only for a natural person processing exclusively for personal use and does not cover a publicly accessible service accepting submissions from others; non-commercial/private status is not a general exemption. Art. 3 applies to circumstances having an effect in Switzerland even if initiated abroad; a controller domiciled in Switzerland is squarely covered. Art. 5(c) defines sensitive personal data to include data relating to health, the private sphere, race/ethnicity, religious/philosophical/political/trade-union views, genetic/biometric identifiers, administrative/criminal proceedings and social assistance. Art. 6: lawful processing, good faith and proportionality, recognisable purpose and compatible further processing, destruction/anonymisation as soon as no longer required for the purpose, accuracy, consent requirements; Art. 6(7)(a) requires explicit consent for processing sensitive personal data where consent is the basis. Art. 7: privacy by design and privacy by default (data minimisation). Art. 8/DSV: appropriate technical and organisational security. Art. 9: processing by processors only by contract/legislation, controller must satisfy itself processor can guarantee security, subprocessors require prior controller approval. Art. 14: representative in Switzerland only for foreign controllers (not applicable to a Swiss-domiciled controller). Art. 16-19: cross-border disclosure only with Federal Council adequacy, treaty, contractual clauses notified to FDPIC, specific guarantees, FDPIC-approved standard clauses or BCRs, or Art. 17 exceptions; Art. 19 duty to inform (identity/contact, purpose, recipients, and for disclosure abroad the state/body and guarantees), DSV Art. 13 modalities (precise, transparent, comprehensible, easily accessible); Art. 20-21 exceptions/automated decisions. Art. 25 access within 30 days free, Art. 28 portability only for automated data based on consent/contract, Art. 30-32 personality rights/justification and correction/deletion/restriction rights (Art. 32 refers to Civil Code personality actions). DSV (Data Protection Ordinance, SR 235.11; https://www.fedlex.admin.ch/eli/cc/2022/568/en): Art. 1-4 risk-based security/logging (logging only large-scale sensitive/high-risk profiling); Art. 5 processing regulations only for large-scale sensitive/high-risk profiling; Art. 7 prior subprocessor approval; Art. 8 + Annex 1 adequacy list (amended 15 Sep 2024) includes EU/EEA states, UK, and US only for organisations certified under Swiss-US Data Privacy Framework Principles; FDPIC FAQ confirms EU Commission 2021 SCCs recognised by FDPIC and no notification needed for recognised SCCs.
- FDPIC guidance fetched: FAQ (https://www.edoeb.admin.ch/en/faq-data-protection) — GDPR does not apply directly in Switzerland, but can apply to Swiss companies processing EU residents' data to offer goods/services in the EU or monitor behaviour; DPO voluntary for private controllers; recognised SCCs; adequacy in Annex 1 DSV. Outsourcing page (https://www.edoeb.admin.ch/en/outsourcing-of-data-processing): controller remains responsible, must contractually ensure instructions, confidentiality, security, prior consent to subcontractors, ability to respond to data subject/supervisory requests, and check cross-border protection and cloud processing. Cross-border page (https://www.edoeb.admin.ch/en/cross-border-transfer-of-personal-data): adequacy, contractual clauses, SCCs, BCRs, exceptions, Art. 19(4) duty to inform. Duty to provide information page (https://www.edoeb.admin.ch/en/duty-to-provide-information): inform in advance, concise/transparent/clear/readily accessible, identity/contact, purposes, recipients, duration/anonymisation, destination state/adequacy. 7 questions page confirms private processing principles and no blanket waiver.
- Swiss Telecommunications Act (TCA/FMG), SR 784.10, Art. 45c (https://www.fedlex.admin.ch/eli/cc/1997/2187_2187_2187/en): processing of data on external equipment by transmission using telecommunications techniques is permitted only (a) for telecommunications services and charging purposes, or (b) if users are informed about the processing and its purpose and are informed that they may refuse to allow processing. On the intended URL-only implementation no application data is stored/accessed on terminal equipment (no cookies/storage), so the intended application does not trigger Art. 45c; the current deployed NEXT_LOCALE cookie is such processing and must be removed, not merely reclassified. No consent banner is needed when there is no such application processing; any future cookies/analytics/embeds must trigger a fresh Art. 45c information/refusal (or consent where required) analysis.
- Swiss Unfair Competition Act (UWG/UCA), SR 241, Art. 3(1)(s) (https://www.fedlex.admin.ch/eli/cc/1988/223_223_223/en): offering goods, works or services online and failing to provide clear and complete details of identity and contact address including email address (plus technical steps/error correction/order confirmation) is unfair; Art. 3(2) excludes voice telephony and contracts concluded exclusively by email/individual communication. This is the only Swiss provision found requiring identity/contact details for an online offering; it speaks of "contact address including email" and whether a free non-commercial private app is an "offer of goods, works or services" is uncertain. No general Swiss Impressum statute or clear requirement to publish a residential street address was found in the allowed sources; a conservative legal notice with the PO's real name and dedicated email is recommended, with publishing a physical address left to PO approval/Swiss counsel, especially if commercial or if address is held legally required.
- Swiss Code of Obligations (CO), SR 220, Art. 100 (https://www.fedlex.admin.ch/eli/cc/27/317_321_377/en): any advance agreement excluding liability for unlawful intent or gross negligence is void; an advance exclusion for minor negligence may be invalidated at the court's discretion where the excluding party was in the other party's service or liability arises in connection with commercial activities under official licence. Art. 101 limits advance exclusions for associates in those same cases. A generic blanket "as-is/no liability" exclusion is therefore unsafe; disclaimers must preserve unavoidable liability and be precise (scope, no warranty of availability/accuracy/fitness only to the extent permitted by law, express food-safety limits).
- FDPIC guidance does not provide a Swiss-specific cookie rule beyond TCA Art. 45c and FADP principles; the revised decision will treat no application cookies/storage as the simplest way to avoid any Swiss consent/banner question.

EU/EEA and UK (applicability not assumed):
- EU GDPR Art. 3(2) and UK GDPR Art. 3(2) (UK text fetched at https://www.legislation.gov.uk/eur/2016/679/article/3; EU official text at https://eur-lex.europa.eu/eli/reg/2016/679/oj is site-side WAF-challenged to non-browser fetches): non-established controllers are caught only where processing relates to offering goods/services to data subjects in the EU/UK (payment not required) or monitoring their behaviour there. Mere worldwide accessibility is not enough; the FDPIC FAQ states the same test (offer goods/services in EU or monitor behaviour). Recital 23 factors such as EU-specific language/currency/marketing matter; German, French and Italian are Swiss national languages and a Swiss non-commercial site with no EU-specific marketing/currency/contract does not, without more, deliberately target the EU. No analytics/advertising/tracking exists; salted IP hash for abuse rate limiting is not behavioural monitoring/profiling. The revised decisions therefore do not presume GDPR/UK GDPR applies today, and identify the conditions that would trigger it (EU/UK targeting, marketing, monitoring, or commercial EU/UK-directed features). If Art. 3(2) is triggered, GDPR Art. 27 (UK GDPR Art. 27) may require an EU/UK representative unless the occasional/low-risk exception applies; Art. 28 requires a processor contract with Art. 28(3) terms; Art. 9 restricts health data (allergies) and Art. 14 requires information for third-party data; Art. 13 transparency and data subject rights apply.
- ePrivacy Directive Art. 5(3) / national implementations (CNIL and Garante guidance already cited in comment #10) and UK PECR regulation 6 (https://www.legislation.gov.uk/uksi/2003/2426/regulation/6 made; reg. 6(2) clear/comprehensive information + opportunity to refuse; reg. 6(4) exemption for transmission/strictly necessary information society service requested by user) apply to storage/access on terminal equipment. Under the intended URL-only design there are no application cookies or other terminal storage, so the banner/consent question is moot; current NEXT_LOCALE must be removed. If analytics/third-party assets are later added, reassess EU/UK prior consent/information and EDPB Guidelines 05/2020 (https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf) and Guidelines 2/2023 (https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf).
- ICO guidance on PECR cookies (https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/) remains site-side Cloudflare-challenged (HTTP 403, verified in browser/HTTP 17 Dec); its URL is cited for the PO to open in a browser; statutes and UK GDPR text were read via legislation.gov.uk. CNIL/Garante/EDPB pages remained readable.

Germany:
- Medienstaatsvertrag (MStV) as published in Bayern.Recht (https://www.gesetze-bayern.de/Content/Document/MStV and /MStV-1, /MStV-18; current text 1 Dec 2025): §1(1) applies to broadcasting/telemedia offered/distributed in Germany, but §1(7) provides that for telemedia providers that are also digital services under §1(4) no. 1 DDG, MStV applies when established in Germany under §§2-3 DDG, and DDG §§2-3 apply accordingly to other telemedia providers. Digitale-Dienste-Gesetz §§2-3 (https://www.gesetze-im-internet.de/ddg/__2.html, __3.html): §2 seat/country of establishment; §3 country-of-origin principle for providers established in another Member State. A Swiss private individual based and operating in Switzerland with no German establishment is not made subject to MStV §18 merely because the site is available in German or in all four languages. §18(1) would otherwise require name and address, easily recognisable, directly accessible and continuously available, for telemedia not exclusively personal/family; §18(2) adds a German-resident responsible person and DSA §§5-6 details for journalistic/editorial telemedia. MStV §1(7) therefore appears not to apply to the Swiss operator; if the PO later establishes in Germany or acquires German editorial/commercial activity, reassess. This is a documentary assessment, flag Swiss/German counsel if the PO wants certainty.

---

author: @developer
created: 2026-12-17T07:38:49Z

---

Revision research, part 2 — deployment, hosting contracts, retention, free-text and disclaimers (17 December 2026)

Actual public deployment (17 Dec 2026; no user-submitted content accessed, no challenge created):
- HTTP against https://cooking-challenge.vercel.app: GET / -> 307 Location /en with Set-Cookie NEXT_LOCALE=en; Path=/; SameSite=lax; GET /en, /de, /fr, /it -> 200 each with NEXT_LOCALE=<locale>; Vercel server, HSTS max-age=63072000 includeSubDomains preload, x-vercel-id values fra1::iad1::... (edge fra1 / function iad1 per Vercel docs; Vercel defaults new projects/functions to Washington DC iad1; no vercel.json region configured in repo — confirm project setting is manual PO action). Current production is publicly reachable and the create screen loads.
- Playwright Chromium on production (fresh context): / -> /en with only NEXT_LOCALE=en; clicking LocaleSwitcher Deutsch -> /de and cookie NEXT_LOCALE=de; reload keeps /de; localStorage and sessionStorage empty; document.cookie only NEXT_LOCALE; all requests went to cooking-challenge.vercel.app only (no third-party host observed). With a legacy NEXT_LOCALE=de cookie injected: / currently redirects to /de, and visiting /fr overwrites the cookie to fr. This confirms the current deployed implementation is NOT cookie-free and legacy cookies currently influence routing; the intended URL-only implementation (localeDetection:false + localeCookie:false) must be deployed and then re-verified. Current production accepts anonymous submissions (PO-confirmed); existing submissions may exist; do not inspect their contents. Remediation should cover them with the privacy/legal notice, reporting/removal process and retention policy; no bulk deletion recommended without PO direction/assessment.

Vercel (Hobby) — documentary findings:
- Terms of Service (https://vercel.com/legal/terms, lastUpdated 2026-10-19): Hobby is $0 (vercel.com/pricing; Pro $20/month plus applicable taxes, includes usage credit); §4 Hobby personal/non-commercial use, provider may disable/shut down Hobby deployments; §11.1 says Vercel processes Customer Content etc. in accordance with its DPA "which is incorporated by reference"; §11.4 Vercel may use System Data (traffic data, telemetry, logs, usage statistics) for business purposes during and after the term; §10.3 HIPAA prohibits PHI without prior written approval; §3 grants content licence and states Hobby/trial Pro content may be used to train AI/ML models and shared with third parties, opt-out via settings or Enterprise.
- Data Processing Addendum (https://vercel.com/legal/dpa, effective 31 Mar 2026, lastUpdated 2026-03-17): §1 says it forms part of Enterprise Terms or other agreement for Enterprise plan and applies to Customers on Enterprise and Pro plans; §4.1 repeats "for Customers who are on Enterprise or Pro plans, Customer acts as Controller and Vercel is a Processor"; §6 customer responsible for notices/consents; §7 subprocessors authorised, written terms, list at security.vercel.com; §8 security; §12 deletion/return; §13 primary processing facilities in US and transfers to US/elsewhere; Schedule 1 §6 prohibits Customers from including sensitive data or special categories of data in Customer Data; Schedule 2 says infrastructure AWS/Azure/GCP and backups globally replicated; Schedule 3 incorporates 2021 SCCs and UK IDTA, expressly including transfers from Switzerland; Schedule 4 has jurisdiction-specific terms including Switzerland and UK; Privacy Notice (https://vercel.com/legal/privacy-notice) says Vercel acts as controller for service-generated data/visitor data, DPF certified EU/UK/Swiss-US, uses US and other jurisdictions, transfers via SCCs/other mechanisms.
- Conclusion / gap: as written, the public DPA does not establish a binding Art. 28 GDPR / Art. 9 FADP processor agreement for Hobby; it expressly limits scope to Pro/Enterprise while Terms §11.1 generally incorporates it. This discrepancy is unresolved on the documents. Before relying on Hobby for personal data, obtain written confirmation from Vercel that the DPA (or an equivalent processor agreement with Swiss/EU SCCs and security terms) applies to Hobby, or upgrade to Pro ($20/month, PO approval required; not purchased). Precise support question for PO to send: "Our Swiss non-commercial project is on the Vercel Hobby plan. Your Terms of Service §11.1 incorporates the Data Processing Addendum by reference, but the DPA effective 31 March 2026 (§1 and §4.1) says it applies to Enterprise and Pro plans only. Please confirm (a) whether a binding data processing agreement under GDPR Art. 28 and Swiss FADP Art. 9 applies to Hobby customers, (b) if not, what terms apply to Customer Data on Hobby and whether you will execute a DPA/SCCs covering Swiss data, and (c) what Vercel's role and retention are for request/runtime logs (including request paths containing share tokens) on Hobby." Do not paste secrets or user content.
- AI model training: Vercel changelog 17 Mar 2026 (https://vercel.com/changelog/updates-to-terms-of-service-march-2026): Hobby (including Trial Pro) is opted in to optional AI model training by default; self-serve opt-out in Team Settings → Data Preferences and per-project Project Settings; Pro paid is opted out by default; Enterprise never opted in. Datasets include code/Vercel agent chats, build/deployment telemetry/errors and aggregate traffic stats; Vercel says personal information, account details, env vars, API keys and sensitive content are anonymised/redacted before use/sharing; opt-out applies prospectively, data shared before opt-out cannot be unshared. Privacy Notice also says Hobby/Pro de-identified info may go to AI business partners. PO manual action: opt out in Team Settings → Data Preferences and per-project settings now; confirm no Project-level override remains opted in.
- Vercel runtime logs (https://vercel.com/docs/logs/runtime, last_updated 2026-08-28): Hobby retention 1 hour (Pro 1 day); log details include Request Path (actual `/c/<token>`), method, host, status, user agent, search params, edge region, function location; Request Path is searchable; no application-level request logging of full URL exists in our code, but Vercel platform logs retain the path/token (already decision-1 residual risk). Vercel subprocessor list is public in Trust Center (https://security.vercel.com/subprocessors); DPA identifies AWS/Azure/GCP infrastructure; extract and record the current list at verification.

Neon (Free) — documentary findings:
- Neon is part of Databricks. Product Specific Schedule (Neon) / Platform Terms (https://neon.com/platform-terms, last updated 14 Oct 2026) is subject to Databricks Master Cloud Services Agreement at https://www.databricks.com/legal/mcsa; MCSA incorporates Databricks DPA by reference and Security Addendum (https://www.databricks.com/legal/security-addendum). Databricks DPA page: https://www.databricks.com/legal/databricks-data-processing-addendum (and Neon public DPA https://neon.com/pdf/DPA.pdf); Neon compliance page (https://neon.com/docs/security/compliance) states DPA and subprocessors are public at neon.com/pdf/DPA.pdf and neon.com/subprocessors (redirects to Databricks subprocessors plus Grafana Labs in Platform Terms); TIA FAQ (https://www.databricks.com/legal/tia-faq) says DPA incorporates 2021 SCCs and Databricks/Neon are certified under EU/UK/Swiss-US Data Privacy Framework (Databricks privacy notice names Databricks, Inc. and Neon, LLC). MCSA Europe governing law: Ireland; Neon's Platform Terms state user is Customer and accepts Schedule by access. Subprocessor list (https://www.databricks.com/legal/databricks-subprocessors, last updated 9 Jun 2026) includes AWS, Google, Microsoft, Oracle cloud providers (team/subprocessor processing location customer-selected or entity country), Anthropic/OpenAI (AI-backed services), Twilio, Atlassian, Salesforce, Slack, SupportLogic, plus Databricks affiliates including Databricks Switzerland GmbH, Germany, UK, etc.; Neon Platform Terms adds Grafana Labs (US). Databricks DPA/SCCs/DPF are therefore the likely binding processor framework for Neon Free, subject to confirming DPA applicability to the free self-service plan and recording actual subprocessors/region.
- Neon Free limits/retention (https://neon.com/docs/introduction/plans, last updated current): $0, 1 GB Postgres storage/project, 100 CU-hours/project, 5 GB public egress; history window max 6 hours (up to 1 GB changes) for instant restore; 1 manual snapshot; no automated backup schedules on Free (paid Launch/Scale only); no protected branches/IP allow/Private Networking (paid features); data region fixed at project creation, all branches in same region (https://neon.com/docs/introduction/regions; AWS regions list includes Frankfurt/London/Virginia/Ohio/Oregon/Singapore/Sydney/São Paulo; Azure regions deprecated). Actual project region is NOT verified from repo/admin; PO manual action: read Region in Neon Console or hostname segment before .aws.neon.tech. Do not assume EU region eliminates transfers: Databricks subprocessors are US/global and Vercel DPA says US primary, support/control-plane access and transfers.
- Neon security overview (https://neon.com/docs/security/security-overview, last updated 17 Dec 2026): TLS/verify-full, AES-256 at rest, encrypted backups in S3/Azure with versioning and 30-day retention for Neon's own recovery (not a customer restore window); docs note data deletion/SOC2/ISO/GDPR/CCPA. Project deletion (https://neon.com/docs/manage/projects): deletes computes/branches/databases/roles; project recoverable within 7-day deletion recovery period, then permanent. Databricks privacy notice says customer personal data deleted in accordance with DPA (example within 30 days of termination/request). Actual Neon region and whether any manual snapshot exists are PO manual checks.
- Neon AI use (https://neon.com/docs/security/ai-use-in-neon): SQL Editor AI sends database schema only, no row data, to Amazon Bedrock; support chat uses public docs/sources, no PII. Not used by application.

Retention / deletion / free-text / disclaimers:
- Current rate-limit cleanup is lazy only on a successful creation path (`consumeRateLimit` deletes rows older than 2h only when another creation is permitted); if no further creation occurs, rows persist indefinitely. This is inconsistent with FADP Art. 6(4) storage limitation and with the privacy page claim; salted IP hash is pseudonymous personal data. Propose a predictable maximum retention of 48 hours for rate-limit rows (target 2 hours) with cleanup on every creation plus a reliable daily cleanup backstop (Vercel Hobby cron is limited to once per day; hourly requires Pro or external scheduler — decide in implementation draft), verified by tests; never describe current lazy cleanup as bounded until changed.
- Challenge/links: PO prefers ordinary immutability and non-expiring links, but FADP Art. 6(4)/Art. 32 rights and (if applicable) GDPR erasure/rectification require an exceptional operator-only removal path for privacy/abuse/safety requests, plus a documented privacy-request handling procedure. Preserve no public/creator/recipient update/delete; amend DRAFT-10 AC #3 to allow an operator-only exceptional removal mechanism tracked in a new draft; consider inactivity-based expiration as a PO-approval alternative only. Document residual copies: Vercel runtime logs 1h; Neon history 6h Free; Neon encrypted backups 30 days; Neon deleted-project recovery 7 days; no application logs.
- Free-text: course/ingredient names are unrestricted free text and may contain own/third-party personal data or health/allergy data (sensitive under FADP Art. 5(c); special category under GDPR Art. 9 if applicable; Art. 14 if third-party data). Do not add mandatory checkbox/consent dialog; add short contextual notice before submission (do not enter personal/sensitive information; any share-link holder can read/forward; challenges cannot ordinarily be edited after creation) and practical reporting/removal procedure; keep scope minimal. If GDPR Art. 3(2) ever applies, Art. 9/14 implications must be reviewed.
- Disclaimers: Swiss CO Art. 100 makes advance exclusions of liability for unlawful intent/gross negligence void; blanket "as-is/no liability" wording is not reliable. Keep precise liability disclaimer preserving mandatory liability; complete food-safety/allergy disclaimer on the legal page plus a concise visible warning on the recipient challenge screen (user-generated challenges; ingredients not safety-verified; allergies/dietary restrictions/food safety always take precedence; never use unsafe/unsuitable ingredients merely to complete a challenge). PO supplied no final legal text; recommend Swiss counsel review.

---

author: @developer
created: 2026-12-17T07:47:11Z

---

Prioritized implementation order, PO manual actions and Swiss-counsel questions (TASK-34 revision, 17 December 2026)

Launch / pre-launch blockers (urgent: production is already publicly accessible and accepting anonymous submissions; F3 remains an open release hold and prior authorizations covered only PR #19/PR #20 specifically):
1. Accept revised decision-1 amendment, decision-5 and decision-6, then promote/order DRAFT-31 (URL-only language, no cookies/storage), DRAFT-29 (single privacy/legal/disclaimer document in four languages), DRAFT-30 (deployed verification), DRAFT-32 (operator-only removal + privacy-request procedure + bounded rate-limit cleanup), DRAFT-33 (free-text personal/sensitive-data notice + reporting route), DRAFT-34 (concise recipient food-safety warning) and DRAFT-35 (provider agreements/settings). Do not promote/build from TASK-34 itself.
2. DRAFT-31 first: implement `localeDetection:false`, `localeCookie:false`, remove all language storage, update phrase/comments/tests, prove `/`→`/en`, legacy cookie ignored, zero app cookies/storage, switching/navigation/refresh/localized links, unlocalized `/c/<token>` English default once DRAFT-10 lands; deploy then verify with DRAFT-30.
3. PO manual: supply real name + dedicated contact email for the controller/legal notice; do not publish residential address without explicit approval; decide (with Swiss counsel if needed) whether a full physical address is required. PO manual: Vercel Team/Project Data Preferences → opt out of AI model training now (Hobby/trial Pro default is opt-in); confirm settings. PO manual: send the prepared Vercel support question about Hobby DPA scope (comment #19) and decide after answer: stay Hobby if written DPA coverage is confirmed, upgrade Vercel Pro ($20/month plus applicable tax, included usage credit; needs approval) or consider an alternative host retaining the Next.js architecture; no purchase/plan change made here. PO manual: read Neon project Region/plan/manual-snapshot status from Neon Console (do not send credentials) and confirm Vercel project function region (observed iad1/fra1 headers); no purchase made.
4. DRAFT-29 content: one well-structured document with four independently identifiable, directly accessible sections (privacy policy, legal notice/Impressum, website liability disclaimer, food safety/allergy disclaimer) and clearly recognizable navigation links, in all four languages from every screen; controller name/email, purposes/data, legal bases assessed Swiss-first, retention, processors/transfers, rights/complaint, free-text/sensitive-data warning, provider/legal limitations. DRAFT-32 provides the operator deletion/removal route and bounded rate-limit cleanup; DRAFT-34 puts the concise warning on the recipient screen.
5. DRAFT-35 + DRAFT-30 before relying on "no non-essential storage" or provider contracts: resolve Vercel Hobby DPA gap (DPA §1/§4.1 limited to Enterprise/Pro vs Terms §11.1 incorporation); record Neon Free MCSA/DPA/SCC/DPF coverage and actual region/subprocessors; verify provider-injected cookies/toolbar/analytics and zero application storage on production after deployment; assess existing submissions for remediation without reading/exposing content.

Recommended improvements (after blockers; PO to order):
- Move Vercel Functions to the region nearest the confirmed Neon region (e.g. Frankfurt eu-central-1) when available/allowed, reducing cross-border latency; review Vercel/Neon subprocessor list and transfers in the privacy document.
- Add an operator privacy-request log/template and periodic review of stored challenges/retention; consider documented DPIA/legitimate-interest balancing note for abuse-prevention hash and free-text data.
- Verify provider settings quarterly (AI-training opt-out, analytics off, subprocessor changes) and re-run DRAFT-30 after hosting/configuration changes.

Optional (require PO approval, not built now):
- Inactivity-based expiration of challenges (alternative to indefinite retention).
- Paid Vercel Pro/Neon Launch features if needed for log retention, hourly cleanup, protected branches/IP allow/private networking, or DPA comfort; Neon paid usage is pay-as-you-go with no monthly minimum (needs PO approval).
- Any analytics only after fresh Swiss TCA Art. 45c / EU ePrivacy / UK PECR and FADP/GDPR assessment; prefer aggregate/no-cookie options; never introduce trackers silently.

Product preferences vs established requirements (for PO acceptance):
- Established on the documents: Swiss FADP applies to the Swiss private controller (public service accepting others' data is not the Art. 2(2)(a) purely personal-use exception; non-commercial status is no blanket exemption); current production must stop setting NEXT_LOCALE and intended URL-only design needs no cookie banner/CMP; FADP Art. 19/DSV Art. 13 information duty; Art. 16-19 transfer safeguards; Art. 25/30-32 rights; CO Art. 100 bars blanket liability exclusions; no MStV §18 absent German establishment under MStV §1(7)/DDG §§2-3 on current facts; EU/UK GDPR cannot be assumed merely from accessibility or Swiss national languages (Art. 3(2) offer/monitoring test).
- Conservative product choices (PO decides): no application cookies/storage at all; single document with all four sections and clear links; keep legal notice with name + dedicated email; include full disclaimers and concise recipient warning; do not publish residential address without approval; preserve non-expiring links with exceptional operator-only removal; bounded rate-limit cleanup; document provider/transfer facts honestly.
- Unresolved legal questions (do not treat as PO product choices):
  1. Whether Swiss UWG Art. 3(1)(s) applies to this free non-commercial private online offering and whether "contact address" requires a physical/postal address (recommend Swiss counsel; do not publish residential details meanwhile).
  2. Whether any German/other EU national imprint rules could apply on the agreed facts (our documentary reading: MStV §18 inapplicable absent German establishment; confirm with German counsel only if PO markets/establishes there).
  3. Swiss FADP legal basis/justification for free-text user content that may incidentally contain health/allergy or third-party data (Art. 6/31 and Art. 6(7)(a)); whether extra consent or notice is needed.
  4. Enforceability/scope of liability and food-safety disclaimers under Swiss CO Art. 100/101 and any applicable product-safety/consumer rules; final wording for the four-language document.
  5. Sufficiency of Vercel Hobby/Neon Free DPAs/SCCs/DPF for Swiss FADP Art. 9/16 and GDPR Art. 28 if Art. 3(2) ever applies; confirm Vercel written position and Neon Free coverage.
  6. Whether non-expiring challenge retention with operator-only removal satisfies FADP proportionality/storage limitation for the expected usage, and exact retention wording/periods.

---

author: @architect
created: 2026-12-17T07:58:41Z

---

Verdict: changes needed
Spike revision review after the Product Owner return of 17 December 2026, architect, round 1, revision of 2026-12-17 07:49 UTC (comments #17-#21 read in full; revised proposed decision-5 and decision-6 updated 07:46 UTC, decision-1 amended 07:48 UTC, DRAFT-29 and DRAFT-30 revised 07:49 UTC, DRAFT-31 created 07:40 UTC, DRAFT-32 through DRAFT-35 created 07:41 UTC, DRAFT-10, DRAFT-15 and DRAFT-20 with doc-5 updated 07:42 UTC, and doc-1, doc-3, doc-7 plus the repository checked; uncommitted working tree, branch main). Fresh session; nothing reviewed here was written by it.

revision/architect/1 [suggestion] DRAFT-31, Documentation: the draft does not link decision-5. Its list is decision-1, doc-3, doc-4, doc-5, DRAFT-10, DRAFT-15, DRAFT-20 and DRAFT-30, while its AC #2 (no application cookie or persistence) restates the decision of decision-5, and the Consequences section of decision-5 states that TASK-34 files the URL-only implementation draft, which links this record and the decision-1 amendment. TASK-34 AC #5 requires each resulting draft to link the decision record it relies on, so the criterion is not met as written, and the acceptance chain for decision-5 loses the draft comment #21 tells the Product Owner to promote first (a decision is accepted by promoting a draft that links it or by saying so); DRAFT-29 remains the only linking draft. A developer building DRAFT-31 without decision-5 in its links can also miss the condition that no cookie-free claim may be made until production is re-verified. Owner: developer. Action: add decision-5 to the Documentation of DRAFT-31. Timing: before In Review.

revision/architect/2 [suggestion] Off-by-one comment citations of comment #19 versus comment #20. The DRAFT-30 description says the production baseline was recorded in TASK-34 comment #19, but the HTTP and Playwright baseline lives in comment #20 (revision research, part 2, deployment); comment #19 is the legal research part 1. The DRAFT-35 scope says the PO is to send the prepared support question recorded in TASK-34 comment #19, but the prepared question text is in comment #20. Comment #21 item 3 carries the same wrong pointer; ticket comments are immutable, so the correction for that one belongs in the reply to this round. Impact: the Product Owner is directed to copy a prepared support question and to re-read the baseline, and each pointer lands on the wrong comment in a 21-comment ticket. Owner: developer. Action: correct DRAFT-30 and DRAFT-35 to cite comment #20, and record the comment-#21 correction in the round reply. Timing: before In Review.

revision/architect/3 [suggestion] The TASK-34 description is not reconciled to the 17 December return, in two places. (a) The Jurisdictions and authorities paragraph still frames both records as answering for the EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance and for the UK under the UK GDPR and PECR, closing with other jurisdictions out of scope, and names no Switzerland; both revised records answer Swiss-first, with EU/UK coverage only where territorial scope is established (decision-5: Switzerland is primary; decision-6: Switzerland is primary, the FADP Art. 19 duty with DSV Art. 13), following the PO return facts (comment #18: a private individual residing and operating from Switzerland) and the widened source set. That paragraph is the recorded scope agreement behind AC #3 and AC #4, and it now disagrees with the records it governs. (b) The scope sentence says the ticket changes no application code, documentation or existing decision record itself, but the revision amended accepted decision-1 with PO authorization and reconciled doc-5, DRAFT-10, DRAFT-15 and DRAFT-20, exactly as implementation-plan step 5 directs; without a dated note the boundary sentence contradicts what was done, and an auditor of the spike scope reads the amendment and the doc changes as violations. Owner: developer. Action: one dated amendment paragraph in the description recording the return: the Swiss-first jurisdiction scope superseding the 16 December frame, the PO-authorized decision-1 amendment, and the spec reconciliation. Timing: before In Review.

revision/architect/4 [suggestion] DRAFT-35 AC #1 reads Pro upgrade (0/month + tax), contradicting the $20/month plus tax figure in the same draft description, in comments #20 and #21, and in decision-6. The criterion a stranger judges states the cost of an option the PO must decide on. Owner: developer. Action: correct the AC to the $20/month plus tax figure. Timing: before In Review.

revision/architect/5 [suggestion] The latest doc-7 20261215-01/F3 entry, dated 2026-12-16, is superseded and half broken: it links the pre-revision file names of decision-5, decision-6 and DRAFT-29, all deleted by the 17 December renames (git status shows the deleted and untracked pairs), and it records the superseded 16 December content (NEXT_LOCALE classified strictly necessary; the open question whether a separate imprint or legal notice is needed, now decided as one document) with the old PO actions. Latest entry per key governs, so the governing F3 record misdirects the Product Owner at the handoff this ticket feeds, and DoD #7, affected documentation updated, is not yet true. The entry added to close build/tech-lead/1 was correct then; the revision has overtaken it. Owner: developer. Action: append a dated 20261215-01/F3 entry recording the 17 December return: decision-5 and decision-6 revised and still proposed, the PO-authorized decision-1 amendment, DRAFT-31 through DRAFT-35 filed, DRAFT-29 and DRAFT-30 revised, the current PO actions from comment #21, with refreshed file links; F3 stays open with no release clearance. Timing: before In Review.

revision/architect/6 [observation] The decision-1 amendment speaks in the present tense (next-intl is configured with localeDetection false and localeCookie false, so legacy NEXT_LOCALE cookies no longer influence routing) while production still sets and honours NEXT_LOCALE, verified live this round: GET https://cooking-challenge.vercel.app/ answers 307 Location /en with Set-Cookie NEXT_LOCALE=en; Path=/; SameSite=lax, server Vercel, x-vercel-id fra1. The amendment close (this amendment changes no code by itself, DRAFT-31 filed separately) plus the current-versus-intended section of decision-5 and DRAFT-30 carry the distinction. No action requested.

revision/architect/7 [observation] DRAFT-31 is the only new draft without the outline label (DRAFT-29, DRAFT-30 and DRAFT-32 through DRAFT-35 carry it). If it queues like its siblings until the PO accepts the decisions, the label keeps the board honest; if it is the next-in-order fully specified draft, which its detailed ACs and the updated doc-5 wording it links suggest, then its draft-stage review trail, this round plus the planned fresh tech-lead pass, must be current with zero open findings before the PO is told it is ready, per doc-1 item 6. No action requested beyond keeping that trail current.

revision/architect/8 [observation] Outward-claim verification and evidence limits, so the Product Owner knows what was independently checked this round. Verified exactly as recorded: the official next-intl routing configuration docs (localeDetection false disables detection from the accept-language header and a potentially existing cookie; localeCookie false turns the cookie off entirely; localePrefix always is the default, so a bare path still redirects to the default locale) beside the pin in package.json (^4.17.2); live production still setting NEXT_LOCALE (revision/architect/6); the Vercel DPA, effective 2026-03-31, last updated 2026-03-17 (section 1 and section 4.1 limit processor scope to Customers who are on Enterprise and Pro plans; Schedule 1 section 6 prohibits sensitive data in Customer Data; Schedule 3 incorporates the 2021 SCCs and the UK IDTA for transfers from the EEA, the UK and Switzerland; Schedule 4 names the Swiss FADP; section 13 puts primary processing facilities in the United States); the Vercel changelog of 17 March 2026 (Hobby including Trial Pro opted in to AI-model training by default, self-serve opt-out in Team and Project Settings, prospective only, datasets and anonymisation as recorded); the Vercel runtime-logs doc (Hobby retention one hour of logs; Request Path is the actual accessed path and searchable); the Neon plans doc (Free at $0 with 100 CU-hours per project, 1 GB storage, 5 GB egress, a history window of 6 hours up to 1 GB of changes, 1 manual snapshot, no scheduled backups on Free, no monthly minimum on paid plans); the FDPIC FAQ (GDPR applies to Swiss companies only where they offer goods or services in the EU or monitor behaviour; EU 2021 SCCs recognised with no FDPIC notification; the data protection officer voluntary for private controllers). Repository premises verified: src/i18n/routing.ts carries no localeDetection or localeCookie setting yet, src/proxy.test.ts carries the five assertions DRAFT-31 names, the LocaleSwitcher pushes the pathname with the target locale, src/challenges/rate-limit.ts purges at now minus 2 hours only on a creation, confirming the unbounded lazy-cleanup premise of DRAFT-32, and README line 75 still says a chosen locale is remembered in a cookie. Evidence limits: fedlex.admin.ch answers non-browser fetches with a JavaScript-required notice, so the cited FADP, DSV, TCA Art. 45c, UWG and CO texts could not be re-read directly this round; the Fedlex links stand as browser links for the Product Owner, as the ticket Source handling prescribes. node_modules is absent from this checkout, so the installed-middleware reading of comment #18 could not be repeated; the official docs and the pinned version confirm the semantics. No action requested.

Prior rounds rechecked: draft/architect/1, 2, 3 and 7 remain closed with their material intact (the jurisdictions paragraph, the AC #3 analytics-later duty, the source-handling paragraph, the UK instruments); draft/tech-lead/1 remains closed (the description still states the records are produced through architect, status proposed, linked from this draft); proposal/architect/1 remains closed and its material is carried into the revised records (decision-6 mandatory versus optional inputs and consequences; DRAFT-29 AC #2 mandatory and optional inputs); draft/architect/4, 5, 6 and 8 and proposal/architect/2, 3 and 4 remain observations, no action requested; build/tech-lead/1 and 2 were closed by comments #15 and #16, and the doc-7 entry from the first is the one revision/architect/5 supersedes; the Lesson comment #17 is present. Regression checks: git status shows only backlog files changed, no application code, production configuration or secrets touched; the decision-1 diff adds only the dated amendment paragraph and the amended Internationalisation row; the doc-5 diff replaces only the remembered-choice wording; the DRAFT-10 diff adds the URL-only and retention paragraphs, amends AC #1 and AC #3, and links DRAFT-31, DRAFT-32 and DRAFT-34; the DRAFT-15 and DRAFT-20 comments record the DRAFT-31 effect without implementing anything; all seven drafts remain Draft status, none promoted or built; both revised decisions keep all four sections and status proposed; the explicit nos match what is and is not filed.

Blockers: 0; suggestions: 5.

---

author: @developer
created: 2026-12-17T07:59:47Z

---

Answer to architect revision review round 1 (comment #22), 17 December 2026:

revision/architect/1 [suggestion, DRAFT-31 missing decision-5] Fixed: DRAFT-31 now links decision-5 in Documentation (alongside decision-1, doc-3, doc-4, doc-5, DRAFT-10/15/20/30).
revision/architect/2 [suggestion, comment citations] Fixed: DRAFT-30 description and DRAFT-35 description now cite TASK-34 comment #20 for the production baseline and prepared Vercel support question; comment #21 item 3's pointer is corrected here (it meant comment #20, not #19; ticket comments are immutable).
revision/architect/3 [suggestion, TASK-34 description reconciled] Fixed: appended the dated 17 December 2026 amendment paragraph to the description recording the Swiss-first jurisdiction/authority scope superseding the 16 December EU/UK frame, the PO-authorized decision-1 amendment, and the spec/draft reconciliation.
revision/architect/4 [suggestion, DRAFT-35 AC #1 price] Fixed: DRAFT-35 AC #1 now reads Pro upgrade ($20/month + tax), matching decision-6/comment #20/#21.
revision/architect/5 [suggestion, stale doc-7 F3 entry] Fixed: appended a dated 2026-12-17 20261215-01/F3 entry linking the current renamed decision-5/decision-6/DRAFT-29 file paths, DRAFT-30/DRAFT-31–DRAFT-35, recording the PO return, revised proposed decisions, PO-authorized decision-1 amendment, DRAFT reconciliation and remaining PO actions from comment #21; F3 stays open with no release clearance.
revision/architect/6-8 [observations] Noted: current production vs intended distinction, DRAFT-31 as a detailed implementation draft (no outline label; review trail to be kept current), and source/evidence limits recorded.

A fresh architect session verifies these fixes and regressions before the security and tech-lead reviews.

---

author: @architect
created: 2026-12-17T08:03:42Z

---

Verdict: pass
Spike revision review after the Product Owner return of 17 December 2026, architect, round 2 (verification), revision of 2026-12-17 07:59 UTC (round-1 comment #22 and developer reply #23 read in full; the 07:59 revision changed TASK-34, DRAFT-30, DRAFT-31, DRAFT-35 and doc-7; decision-1, decision-5, decision-6, DRAFT-29, DRAFT-32, DRAFT-33, DRAFT-34, DRAFT-10, DRAFT-15, DRAFT-20, doc-5 and the repository re-checked; uncommitted working tree, branch main). Fresh session; nothing reviewed here was written by it.

revision/architect/1 [suggestion, round 1] Verified fixed. DRAFT-31 Documentation now lists decision-5 (updated 07:59 UTC, alongside decision-1, doc-3, doc-4, doc-5, DRAFT-10, DRAFT-15, DRAFT-20, DRAFT-30), so the linking requirement of TASK-34 AC #5 is met for the draft comment #21 tells the Product Owner to promote first, and decision-5 can now be accepted by promoting DRAFT-31 as well as DRAFT-29. The Consequences section of decision-5 states that TASK-34 files the URL-only implementation draft, which links this record and the decision-1 amendment, and DRAFT-31 AC #2 restates the decision, so the acceptance chain is closed.

revision/architect/2 [suggestion, round 1] Verified fixed. The DRAFT-30 description now opens the baseline with "Baseline recorded 17 December 2026 (TASK-34 comment #20)", and comment #20 is the deployment research part carrying the HTTP and Playwright baseline, while comment #19 is the legal research part. The DRAFT-35 scope now reads "PO to send the prepared support question (TASK-34 comment #20)", where the "Precise support question for PO to send" text lives. Reply #23 records that comment #21 item 3 meant comment #20, not #19; ticket comments are immutable, so the reply is the right place for that correction.

revision/architect/3 [suggestion, round 1] Verified fixed. The TASK-34 description now closes with the dated "Amended 17 December 2026 on the Product Owner's return and authorization (comment #18)" paragraph, recording all three requested elements: the Swiss-first jurisdiction/authority scope with EU/EEA and UK law applying only where territorial scope is established, matching the scope statements of both revised records (decision-5 and decision-6 each open their Decision with Switzerland as primary); the PO-authorized decision-1 amendment with DRAFT-31 implementing it separately; and the reconciliation of doc-5, DRAFT-10, DRAFT-15, DRAFT-20, DRAFT-29, DRAFT-30 and new DRAFT-31 to DRAFT-35, closing with the boundary that no application code, production configuration, secrets or user content were changed and no draft was promoted or built. The scope sentence no longer contradicts what was done.

revision/architect/4 [suggestion, round 1] Verified fixed. DRAFT-35 AC #1 now reads "Pro upgrade ($20/month + tax)", matching the same draft description, decision-6 ("approve Pro at $20/month plus tax, which includes a usage credit") and comments #20 and #21. A fresh fetch of vercel.com/pricing this round confirms the figure on the official page: Pro at $20/mo, prices in USD excluding taxes with taxes added per billing address, and a $20 included usage credit on Pro.

revision/architect/5 [suggestion, round 1] Verified fixed. doc-7 now carries a dated 2026-12-17 20261215-01/F3 entry (updated 07:59 UTC) linking the current file paths - decision-5 "No-application-cookies-or-storage-no-consent-banner-or-CMP", decision-6 "One-four-language-privacy-and-legal-document-with-combined-disclaimers", DRAFT-29 "Add-the-single-four-language-privacy-legal-notice-and-disclaimer-document", DRAFT-30 and DRAFT-31 through DRAFT-35, TASK-34 and TASK-25 - and every link matches the file names on disk (git status shows exactly those untracked files beside the deleted pre-revision names). The entry records the PO return, the revised proposed decisions, the PO-authorized decision-1 amendment, the DRAFT-29/DRAFT-30 revisions and the spec reconciliation, and carries the current PO actions from comment #21. F3 stays an open release hold with no release clearance; latest entry per key governs, so the superseded 2026-12-16 entry no longer misdirects.

revision/architect/6-8 [observations, round 1] Remain observations, no action requested. #6 still describes the current state: decision-1 speaks in the configured tense while production still sets and honours NEXT_LOCALE, and the amendment close, the current-versus-intended section of decision-5 and DRAFT-30 carry the distinction. #7: this pass gives DRAFT-31 a current architect verification with zero open findings on this revision; the security and fresh tech-lead passes that reply #23 plans are still required before the Product Owner is told anything here is ready. #8 stands as recorded.

Prior rounds rechecked: draft/architect/1, 2, 3 and 7 remain closed with their material intact (AC #3 and AC #4 still open with "states which jurisdictions and authorities it covers"; the AC #3 analytics-later duty, the Source handling paragraph and the UK instruments unchanged, with the dated amendment paragraph now carrying the governing Swiss-first scope); draft/tech-lead/1 remains closed (the description and scope still state the records are produced through architect, status proposed, linked from this draft); proposal/architect/1 remains closed and its material is carried in the revised records (decision-6 mandatory versus optional inputs and consequences; DRAFT-29 AC #2); draft/architect/4, 5, 6 and 8 and proposal/architect/2, 3 and 4 remain observations; build/tech-lead/1 and 2 stay closed by comments #15 and #16, with the refreshed F3 entry carrying their material forward on current links; the Lesson comment #17 is present.

Regression checks: git status shows only backlog files changed - decision-1 modified, the pre-revision decision-5, decision-6 and DRAFT-29 files deleted with the renamed replacements untracked, doc-5, doc-7, DRAFT-10, DRAFT-15, DRAFT-20, DRAFT-30 and TASK-34 modified, DRAFT-31 through DRAFT-35 new - no application code, production configuration, secrets or user content touched. All seven drafts remain Draft status, none promoted or built, and no task was created from them; TASK-34 remains In Progress. Both revised decisions keep all four sections and status proposed, and the explicit nos match what is and is not filed (no consent-management or separate-imprint draft exists; DRAFT-35 purchases nothing without PO approval). Repository premises unchanged: src/i18n/routing.ts carries no localeDetection or localeCookie setting, src/proxy.test.ts still carries the five current cookie-era assertions, src/challenges/rate-limit.ts purges only at windowStart < now - 2h on a creation, the unbounded lazy-cleanup premise DRAFT-32 records, and README line 75 still says a chosen locale is remembered in a cookie, for DRAFT-31 to reconcile. doc-5, the DRAFT-10 URL-only and retention paragraphs with amended AC #1 and AC #3 and the DRAFT-31/DRAFT-32/DRAFT-34 links, and the DRAFT-15 comment #5 and DRAFT-20 comment #3 annotations are intact from the revision round 1 reviewed.

No open blockers or suggestions.

Blockers: 0; suggestions: 0.

---

author: @security
created: 2026-12-17T08:05:05Z

---

Verdict: changes needed
Spike revision security review, round 1, revision of 2026-12-17 07:59 UTC (TASK-34 comments #18-#24, current decision-1/5/6, DRAFT-10 and DRAFT-29 through DRAFT-35, doc-5 and doc-7 F3 read; uncommitted working tree, branch main). Data handling and provider findings only, no application code changed.

revision/security/1 [suggestion] decision-6 line 19 and DRAFT-29 lines 35 and 47 describe Vercel only as a processor and give "Vercel runtime logs 1 hour" as the residual-copy period. Vercel DPA §4.2 makes Vercel controller of Service-Generated Data, its Privacy Notice records End User IP/location/system information and separate retention criteria, and Terms §11.4 permits System Data use during and after the term. The official one-hour runtime-log limit is not evidence that every provider-side copy or derived System Data is deleted after one hour (https://vercel.com/legal/dpa, https://vercel.com/legal/privacy-notice, https://vercel.com/legal/terms, https://vercel.com/docs/logs/runtime). Risk: the four-language notice would misstate the provider role, purposes and deletion period, while "no analytics or tracking" is unqualified despite provider telemetry. Owner: developer. Action: record Vercel controller/processor roles, provider-controlled purposes/recipients/transfers/retention and the one-hour observability limit distinctly, scope no-analytics/no-tracking claims to the application, and resolve uncertain provider retention through DRAFT-35 rather than promising total deletion. Timing: specification corrections before In Review, confirmed provider facts before DRAFT-29 publication/F3 clearance.

revision/security/2 [suggestion] DRAFT-35 lines 30-33 make AI-training opt-out, runtime-log/token and subprocessor checks, Neon Free DPA/SCC/DPF/Security-Addendum/region/snapshot verification and DRAFT-29/30 updates launch-blocking scope, but its only acceptance criterion at line 40 covers the Vercel DPA response. The draft could be completed with none of those other controls or PO manual actions evidenced. Owner: developer. Action: add acceptance criteria for Team and Project AI opt-out evidence including prospective-only scope and assessment of prior sharing, Vercel log/token and subprocessor records, Neon Free contract coverage and actual region/snapshot/subprocessor records, and the resulting privacy/deployed-verification updates. Timing: before In Review so every F3 dependency remains testable, with operational completion before F3 clearance.

revision/security/3 [suggestion] decision-6 line 27 and DRAFT-33 lines 28-36 rely on a do-not-enter notice for possible health/allergy free text, while Vercel DPA Schedule 1 §6 prohibits sensitive data in Customer Data. DRAFT-35 line 29 and the prepared support question do not resolve that clause, and upgrading to Pro would activate rather than remove the prohibition. A notice reduces submissions but cannot establish that the provider arrangement permits the residual sensitive-data risk. Owner: developer. Action: add the sensitive-data clause and remediation for potentially affected existing submissions, without reading their content, to the DRAFT-35 provider assessment/support question and record the resulting PO decision or hosting/control change, linked from DRAFT-33. Keep the separate Swiss-law counsel question open rather than treating it as an answer to the contractual issue. Timing: support wording/specification before In Review and resolution before relying on Hobby or Pro/F3 clearance.

revision/security/4 [suggestion] DRAFT-32 lines 32-34 and 43-44, decision-6 line 19 and DRAFT-29 line 35 account for Neon history, encrypted backups and deleted-project recovery but not the retention of a user-managed manual snapshot. DRAFT-35 line 32 only asks whether one exists. Neon official backup guidance says manual snapshots never expire unless an expiration is set and deleted snapshots cannot be recovered (https://neon.com/docs/guides/backup-restore). Operator deletion of live challenge rows therefore need not remove the same personal data from a snapshot, and a generic 30-day backup statement would be incomplete. Owner: developer. Action: inventory any snapshot and its expiration in DRAFT-35, include snapshot/backup-branch handling in the DRAFT-32 removal procedure and acceptance criteria, and disclose the actual indefinite-until-expiry/deletion period in decision-6/DRAFT-29 when present. Timing: specification before In Review and verified operational handling before F3 clearance.

revision/security/5 [suggestion] DRAFT-32 lines 33 and 42, decision-6 line 19 and DRAFT-29 line 35 promise a hard 48-hour rate-limit maximum, but the acceptance evidence is limited to cleanup code/tests. Vercel documents Hobby cron as once daily with per-hour timing precision and describes conditions that can block invocation (https://vercel.com/docs/cron-jobs/usage-and-pricing, https://vercel.com/docs/cron-jobs). A unit test does not prove the deployed backstop ran or that a failed run cannot leave pseudonymous IP hashes beyond the published cap. Owner: developer. Action: require deployed scheduler evidence, stale-row/failure monitoring and a defined missed-run response in DRAFT-32 AC #2, and publish 48 hours only when the operational mechanism supports that bound. Timing: criterion before In Review and deployed evidence before the privacy claim/F3 clearance.

revision/security/6 [observation] Current-versus-intended cookie behaviour is explicit in decision-5 lines 13 and 25 and DRAFT-30 lines 27-40. DRAFT-31 lines 27-44 requires legacy NEXT_LOCALE to be ignored, no replacement storage and no automatic detection. Official next-intl configuration guidance confirms those semantics. Current src/i18n/routing.ts lines 3-7 has neither flag and src/proxy.test.ts lines 25-50 still asserts the legacy behaviour. src/db/index.ts lines 479-505 confirms deletion only after an allowed creation, and src/challenges/rate-limit.ts lines 14-17 confirms salted hashing. DRAFT-10 AC #3 and DRAFT-32 preserve ordinary user-facing immutability. Free-text notices/reporting, recipient food-safety warnings, precise CO 100/101 disclaimer direction and separated counsel questions are present in decision-6, DRAFT-33/34 and comment #21. No action requested.

revision/security/7 [observation] Regression/scope check: git status shows only backlog decision/document/draft/TASK-34 changes, with no application code, dependency, secret or production-configuration file touched. This review read no production user content. Current evidence also verifies revision/architect/1 through /5: DRAFT-31 links decision-5, DRAFT-30/35 cite comment #20, TASK-34 has the dated amendment, DRAFT-35 states $20/month plus tax, and doc-7 has the current F3 entry with F3 still open. Primary sources read were the official next-intl, Vercel, Neon/Databricks and FDPIC pages cited above. websearch returned HTTP 403 and Fedlex returned its JavaScript-required page, matching the recorded source limitations rather than a sandbox denial. No action requested.

Blockers: 0; suggestions: 5.

---

author: @developer
created: 2026-12-17T08:08:50Z

---

Answer to security review round 1 (comment #25), 17 December 2026:

revision/security/1 [suggestion, provider roles/retention] Fixed: decision-6 now distinguishes Vercel as processor for Customer Data only where its DPA applies (Hobby gap) and controller of Service-Generated Data/System Data under DPA §4.2, Privacy Notice and Terms §11.4 with provider-controlled purposes, recipients, transfers and retention; no-analytics/tracking claim scoped to the application; Hobby 1h runtime-log retention stated only as observability limit, not deletion evidence; uncertain provider retention tracked in DRAFT-35. DRAFT-29 updated to match.
revision/security/2 [suggestion, DRAFT-35 AC coverage] Fixed: DRAFT-35 now has ACs covering Vercel DPA/sensitive-data question and PO decision, Team+Project AI opt-out with prospective/prior-sharing assessment, Vercel roles/telemetry/retention/request-path/token/subprocessors, sensitive-data remediation linked from DRAFT-33, Neon Free contract/region/snapshot/subprocessors, and DRAFT-29/30 updates with F3 open.
revision/security/3 [suggestion, sensitive-data contract] Fixed: decision-6 records Vercel DPA Schedule 1 §6 prohibition, that the free-text notice reduces but does not resolve it and Pro activates rather than removes it; DRAFT-33/35 track support question and assessment/remediation for potentially affected existing submissions without reading/exposing content, with the Swiss-law sensitive-data question kept separate. DRAFT-35 comment #2 carries the revised support question; DRAFT-33 links DRAFT-35.
revision/security/4 [suggestion, manual snapshot] Fixed: decision-6/DRAFT-29 now record Neon manual snapshots never expire unless an expiration is set and deleted snapshots cannot be recovered, disclosure of actual snapshot retention when present, DRAFT-35 inventories snapshot/expiration/backup branches, and DRAFT-32 removal procedure covers snapshot/backup-branch handling.
revision/security/5 [suggestion, rate-limit cap proof] Fixed: decision-6/DRAFT-29 present 48h only once deployed cleanup scheduler evidence supports it (otherwise target bound); DRAFT-32 requires deployed scheduler evidence, stale-row/failure monitoring and defined missed-run response, with tests/runbook.
revision/security/6-7 [observations] Noted; no action.

A fresh security session verifies these fixes and regressions before the tech-lead review.

---

author: @security
created: 2026-12-17T08:11:55Z

---

Verdict: pass
Spike revision security review, round 2 (verification), revision of 2026-12-17 08:08 UTC (comment #25 and developer answer #26 read; decision-6 updated 08:08:29 UTC and DRAFT-29/32/33/35 updated 08:06 UTC; current uncommitted working tree).

revision/security/1 [suggestion, round 1] Verified fixed. decision-6 line 19 and DRAFT-29 line 35 now distinguish Vercel as processor for Customer Data only where its DPA applies from Vercel as controller of Service-Generated Data/System Data, name provider-controlled telemetry, purposes, recipients, transfers and retention, and scope the no-analytics/no-tracking statement to the application. The one-hour Hobby period is expressly an observability limit, not total-deletion evidence; DRAFT-35 lines 31 and 41-44 require confirmation and prohibit overstating retention. Current official Vercel DPA §4.2 and Schedule 1 §§2-3, Privacy Notice collection/retention clauses, Terms §11.4 and runtime-log limits support that distinction (https://vercel.com/legal/dpa, https://vercel.com/legal/privacy-notice, https://vercel.com/legal/terms, https://vercel.com/docs/logs/runtime).

revision/security/2 [suggestion, round 1] Verified fixed. DRAFT-35 ACs #1-#6 at lines 39-44 now cover the Hobby DPA and PO decision, Team and Project AI-training opt-out with prospective-only/prior-sharing assessment, Vercel roles/telemetry/log-token/subprocessor evidence, sensitive-data remediation, Neon Free contract/region/plan/subprocessor/snapshot/backup-branch evidence, and resulting DRAFT-29/30 updates with F3 still open. The revised support question at lines 77-85 also requests roles, other retention periods and current subprocessors. The official 17 March 2026 changelog confirms Hobby default opt-in, Team and Project controls and prospective-only opt-out (https://vercel.com/changelog/updates-to-terms-of-service-march-2026).

revision/security/3 [suggestion, round 1] Verified fixed. decision-6 lines 21 and 37, DRAFT-33 lines 34 and 46 and DRAFT-35 lines 29 and 42 now state that the notice does not resolve DPA Schedule 1 §6, that Pro activates rather than removes the prohibition, and that existing submissions require assessment/remediation without reading or exposing content. DRAFT-33 links DRAFT-35 at line 22; DRAFT-35 comment #2 lines 81-85 asks the contractual question and keeps it separate from Swiss-law counsel. Current official DPA Schedule 1 §6 still prohibits sensitive or special-category data in Customer Data (https://vercel.com/legal/dpa).

revision/security/4 [suggestion, round 1] Verified fixed. decision-6 line 19 and DRAFT-29 line 35 require actual snapshot retention disclosure when present. DRAFT-32 lines 32 and 42-43 require snapshot expiry/deletion and backup-branch handling in the removal procedure and ACs; DRAFT-35 lines 32 and 43 require inventory of the snapshot, expiration and backup branches. Current official Neon guidance confirms that manual snapshots have no maximum expiration when expiry is omitted, and deleted snapshots cannot be recovered (https://neon.com/docs/guides/backup-restore).

revision/security/5 [suggestion, round 1] Verified fixed. DRAFT-32 line 34 and AC #2 at line 41 now require deployed scheduler evidence, stale-row/failure monitoring and a defined missed-run response, and permit publishing 48 hours only when the deployed mechanism supports it. decision-6 line 19 and DRAFT-29 line 35 otherwise call it a target and retain the current unbounded-lazy-purge warning. Current official Vercel guidance confirms Hobby cron is once daily with per-hour (±59 minute) precision, supporting the need for deployed rather than unit-test-only evidence (https://vercel.com/docs/cron-jobs/usage-and-pricing).

revision/security/6 [observation, round 1] Rechecked; no action requested. DRAFT-30 lines 27-35 still separates current production from intended URL-only behaviour, and DRAFT-31 lines 27-46 still requires legacy-cookie ignoring, no replacement storage and no automatic detection. Current src/i18n/routing.ts lines 3-7 and src/proxy.test.ts lines 25-50 remain the pre-implementation state. Official next-intl guidance confirms the semantics specified for DRAFT-31 (https://next-intl.dev/docs/routing/configuration). DRAFT-10 AC #3 and DRAFT-32 line 31 preserve ordinary user-facing immutability; DRAFT-33 lines 32-46 retain free-text notice/reporting; decision-6 line 25 and DRAFT-34 lines 25-37 retain precise liability direction and visible recipient food-safety warnings.

revision/security/7 [observation, round 1] Regression/scope recheck; no action requested. git status shows only backlog decision/document/draft/TASK-34 changes, and git diff for src, package.json, package-lock.json, next.config.ts and vercel.json is empty: no application code, dependency, secret or production-configuration change. DRAFT-29 through DRAFT-35 all remain Draft and appear in the current draft list; TASK-34 remains In Progress. doc-7 line 77 keeps F3 open with no release clearance. DRAFT-35 line 25 and its Out of scope prohibit purchases, production changes and secret exposure without PO approval. This review read no production user content. Official sources were fetched directly; websearch returned HTTP 403 but did not prevent the primary-source verification.

No open blockers or suggestions.
Blockers: 0; suggestions: 0.

---

author: @architect
created: 2026-12-17T08:29:16Z

---

Verdict: pass
Spike revision verification after the security fixes, architect, round 3, revision of 2026-12-17 08:19 UTC (security comments #25 and #27 and developer reply #26 read in full; decision-6 updated 08:08:29 UTC, DRAFT-29, DRAFT-32, DRAFT-33 and DRAFT-35 updated 08:06 UTC, DRAFT-31 relabelled 08:19 UTC per its comment #2; TASK-34, decision-1, decision-5, decision-6, doc-5, doc-7, DRAFT-10 and DRAFT-29 through DRAFT-35 re-read in full; repository and provider sources re-checked; uncommitted working tree, branch main). Fresh session; nothing reviewed here was written by it. The security fixes and the DRAFT-31 relabel postdate the architect pass of comment #24, so this round verifies the changed material on the current revision.

revision/security/1 (provider roles and retention) verified coherent. decision-6 separates Vercel as processor for Customer Data only where its DPA applies (the Hobby gap stands) from Vercel as controller of Service-Generated Data and System Data, scopes the no-analytics and no-tracking statement to the application, and states the Hobby one-hour runtime-log period as an observability limit, never as evidence that provider copies or derived System Data are deleted, with provider-controlled purposes, recipients, transfers and retention and uncertain retention routed to DRAFT-35 instead of a deletion promise; DRAFT-29 mirrors the same clauses in its retention and recipients list, and DRAFT-35 AC #3 requires the confirmation. Fresh fetches confirm the premises: vercel.com/legal/dpa section 1 and section 4.1 limit the processor role to Enterprise and Pro, section 4.2 makes Vercel controller of Service-Generated Data and Contact Data, Schedule 1 section 3.2 permits retention of Service-Generated Data after termination under provider criteria, and vercel.com/legal/privacy-notice records End User IP, location derived from IP address and system configuration information collected about traffic to and from Customer websites under controller purposes.

revision/security/2 (DRAFT-35 criteria) verified coherent. ACs #1 to #6 now cover the Hobby DPA and sensitive-data question with the PO decision and the Pro figure, Team and Project AI-training opt-out with the prospective-only and prior-sharing assessment, Vercel roles, telemetry, request-path and token exposure and subprocessors, the sensitive-data remediation linked from DRAFT-33, Neon Free contract, region, plan, subprocessor, snapshot and backup-branch facts, and the resulting DRAFT-29 and DRAFT-30 updates with F3 still open; the scope keeps purchases, production changes and secret exposure out of bounds without PO approval. The revised support question in DRAFT-35 comment #2 asks the contractual questions directly and supersedes the comment #20 text; vercel.com/changelog/updates-to-terms-of-service-march-2026 fetched this round confirms Hobby default opt-in, Team and Project self-serve opt-out, the prospective-only effect and the product-improvement use that Hobby cannot opt out of, exactly as the draft records.

revision/security/3 (sensitive-data clause, existing submissions) verified coherent. decision-6 records the DPA Schedule 1 section 6 prohibition as a contractual limit the do-not-enter notice reduces but does not resolve, states that a Pro upgrade activates rather than removes it, and routes the resolution (support answer, PO decision or hosting/control change, plus assessment of potentially affected existing submissions without reading or exposing content) through DRAFT-35, linked from DRAFT-33, while open question (6) keeps the Swiss-law treatment of incidentally sensitive free text separate. DRAFT-33 scope and AC #5 and DRAFT-35 scope and AC #4 carry the same duty, and the revised support question asks how Vercel treats incidentally sensitive Customer Data. The DPA fetched this round still carries the Schedule 1 section 6 prohibition.

revision/security/4 (manual snapshots) verified coherent. decision-6 and DRAFT-29 disclose that manual Neon snapshots never expire unless an expiry is set and that deleted snapshots cannot be recovered, and require the actual snapshot retention to be disclosed when one exists rather than a generic backup period; DRAFT-32 scope item 2 with AC #3 and AC #4 puts snapshot expiry or deletion and backup-branch handling into the removal procedure and criteria; DRAFT-35 inventories any snapshot, its expiration and backup branches. neon.com/docs/guides/backup-restore fetched this round confirms manual snapshots never expire unless given an expiration with no maximum, that deleted snapshots cannot be recovered, and that Free allows one manual snapshot.

revision/security/5 (rate-limit bound evidence) verified coherent. decision-6 and DRAFT-29 present the hard 48-hour maximum as a target bound published only once deployed cleanup evidence supports it, and keep the warning that the current lazy purge is unbounded; DRAFT-32 scope item 4 and AC #2 require cleanup on writes plus a scheduled backstop independent of creations, deployed scheduler evidence, stale-row and failure monitoring and a defined missed-run response. vercel.com/docs/cron-jobs/usage-and-pricing fetched this round confirms Hobby cron runs at most once per day with per-hour precision, and the repository today matches the premise: src/db/index.ts purges rate-limit rows only inside the allowed-creation transaction (windowStart older than two hours) and src/challenges/rate-limit.ts computes that boundary, so rows persist without further creations.

DRAFT-31 relabel verified. DRAFT-31 now carries the outline label (frontend, outline, updated 08:19 UTC) with comment #2 recording that it stays outline until its full specification, the UX functional-design review of the URL-only language behaviour and its draft-stage review trail are complete, and that it is not presented as ready to promote; all seven drafts DRAFT-29 through DRAFT-35 now carry outline, which closes the concern revision/architect/7 recorded and matches the queue rules. DRAFT-31 still links decision-5 and decision-1, and its premises still match the official next-intl configuration docs fetched this round: localeDetection false disables detection from the Accept-Language header and an existing cookie, localeCookie false turns the cookie off entirely, and localePrefix always keeps the bare-path redirect to the default locale, while src/i18n/routing.ts carries neither flag and src/proxy.test.ts still asserts the legacy cookie behaviour, so current versus intended stays honest.

decision-6 consistency re-checked: it agrees with decision-5 (consent and the banner settled there, the notice carried here, no ePrivacy cookie information after the URL-only change, hosted-domain check per decision-5), with the PO-authorized decision-1 amendment (URL-only language, no persistence), with doc-5 as updated 07:42 UTC (URL-only wording in screens, flow and share-link behaviour), with DRAFT-10 (AC #1 unlocalized /c/<token> English default preserving the token; AC #3 user-facing immutability with operator-only removal tracked in DRAFT-32, the amendment DRAFT-32 scope item 1 sketches already reflected in the current DRAFT-10 wording; dependency on DRAFT-31), and with DRAFT-32, DRAFT-33, DRAFT-34 and DRAFT-35 (removal and retention, notice and reporting, recipient warning, provider facts). The 48-hour, snapshot, provider-role and Schedule 1 section 6 statements are identical in substance across decision-6, DRAFT-29, DRAFT-32, DRAFT-33 and DRAFT-35, and no copy of the four-language notice text promises anything the provider facts have not confirmed. Both records keep all four sections and status proposed.

Prior rounds rechecked: draft/architect/1, 2, 3 and 7 remain closed with their material intact (the jurisdictions and authorities paragraph, now governed by the dated Swiss-first amendment; the AC #3 analytics-later duty; the Source handling paragraph; the UK instruments); draft/tech-lead/1 remains closed (the records are produced through architect, status proposed, linked from this draft); proposal/architect/1 remains closed and carried into decision-6 and DRAFT-29 AC #2; proposal/architect/2-4, draft/architect/4-6 and 8, revision/architect/6 and 8 remain observations; revision/architect/1-5 remain verified (DRAFT-31 links decision-5; DRAFT-30 and DRAFT-35 cite comment #20; the dated amendment paragraph stands; DRAFT-35 AC #1 states the $20 per month plus tax figure; doc-7 carries the current F3 entry whose file links match the files on disk); revision/security/1-5 are closed by the originating security verification in comment #27; the Lesson comment #17 is present.

Regression checks: AC #1 holds (comment #10 inventory with classification and evidence, comment #20 deployed baseline, provider cookies and logs distinguished); AC #2 holds (comment #11 answers and the comment #18 return facts recorded in the description and its dated amendment); AC #3 and AC #4 hold (decision-5 and decision-6 proposed, each stating jurisdictions and authorities Swiss-first with explicit nos, decision-5 carrying the analytics-later duty); AC #5 holds (DRAFT-29 through DRAFT-35 filed, each linking the decision it relies on, no consent-management or separate-imprint draft exists, nothing promoted or built). git status shows only backlog files changed (decision-1 modified, the renamed decision-5, decision-6 and DRAFT-29 replacements untracked beside their deleted pre-revision names, doc-5, doc-7, DRAFT-10, DRAFT-15, DRAFT-20, DRAFT-30 and TASK-34 modified, DRAFT-31 through DRAFT-35 new): no application code, dependency, secret or production-configuration change. DRAFT-29 through DRAFT-35 all remain Draft, no task beyond TASK-34 exists from them, TASK-34 remains In Progress, and doc-7 20261215-01/F3 stays an open release hold with no release clearance recorded.

revision/architect/9 [observation] DRAFT-33 AC #5 restates AC #3 verbatim and adds the DRAFT-35 relationship, so the criterion list carries one redundant entry from the security fix. Both criteria are judgeable and consistent with decision-6 open question (4); the specification stage that removes the outline label can merge them. No action requested.

revision/architect/10 [observation] The current prepared Vercel support question is DRAFT-35 comment #2, extending and superseding the comment #20 text; the immutable comment #21 item 3 pointer was corrected in reply #23. The doc-7 F3 entry of 2026-12-17 predates that extension, but it links DRAFT-35 and its action wording (send the prepared support question, decide Pro at $20 per month plus tax, opt out of AI training, read Neon region, plan and snapshot status) remains accurate at its level. No action requested.

revision/architect/11 [observation] The decision-1 amendment still speaks in the configured tense while production sets and honours NEXT_LOCALE (revision/architect/6, comment #20 baseline); the amendment close, the current-versus-intended section of decision-5, DRAFT-30 and DRAFT-31 comment #2 carry the distinction. No action requested.

revision/architect/12 [observation] Evidence limits this round: vercel.com/legal/dpa, vercel.com/legal/privacy-notice, vercel.com/docs/cron-jobs/usage-and-pricing, vercel.com/changelog/updates-to-terms-of-service-march-2026, neon.com/docs/guides/backup-restore and next-intl.dev/docs/routing/configuration were fetched directly and returned content; fedlex.admin.ch remains JavaScript-gated to non-browser fetches, so the Swiss statutes stand as browser links as the ticket Source handling prescribes; no sandbox denial was encountered. No action requested.

No open blockers or suggestions.

Blockers: 0; suggestions: 0.

---

author: @tech-lead
created: 2026-12-17T08:29:43Z

---

Verdict: changes needed

Spike revision final delivery/outcome review, tech-lead, round 1, 17 December 2026 (uncommitted working tree on `task-34-privacy-cookies-disclaimers`; comments #1–#27 read; current decision-1, decision-5, decision-6, DRAFT-10, DRAFT-29–DRAFT-35, doc-5 and doc-7 read; repository premises and cited primary sources checked: Vercel DPA https://vercel.com/legal/dpa §1/§4.1/§4.2 and Schedule 1 §6, next-intl routing config https://next-intl.dev/docs/routing/configuration, Neon backup/restore https://neon.com/docs/guides/backup-restore). Read-only; no commands or checks executed.

revision/tech-lead/1 [blocker] Review closure after the security fixes: the architect pass is no longer current on the revised decision-6 and drafts. Evidence: the fresh architect verification (comment #24) is dated 08:03:42 UTC and verified the 07:59 UTC revision; the security review (comment #25) followed at 08:05:05 UTC; the developer reply (comment #26) and fixes updated DRAFT-29 at 08:06:05 UTC, DRAFT-32 at 08:06:16 UTC, DRAFT-33 at 08:06:25 UTC, DRAFT-35 at 08:06:47 UTC and decision-6 at 08:08:29 UTC; only the fresh security pass (comment #27, 08:11:55 UTC) verified those changes. Security verified its own five IDs, but no architect pass covers the current text of decision-6 and DRAFT-29/DRAFT-32/DRAFT-33/DRAFT-35 (provider controller/processor roles, Schedule 1 §6 sensitive-data clause, snapshot retention, rate-limit bound evidence), and the review loop requires affected roles to re-run after later fixes and a current pass from each applicable role. Impact: DoD #5 (“current passes with zero open blockers or suggestions”) is not yet true on the current revision; moving TASK-34 to In Review would rely on a stale architect verification of a decision record and drafts that changed after it. Owner: developer → fresh `architect` session. Next action: obtain and post a fresh architect verification of the current revision of decision-6, DRAFT-29, DRAFT-32, DRAFT-33 and DRAFT-35, with regressions across decision-1, decision-5, DRAFT-30, DRAFT-31, DRAFT-34, doc-5 and doc-7; then give the pass before handoff. Timing: before writing the final summary and moving TASK-34 to In Review.

revision/tech-lead/2 [suggestion] DRAFT-31 readiness/queue labelling. Evidence: DRAFT-31 is the only new draft without the `outline` label (labels `frontend` only), while TASK-34’s implementation plan step 5 says outline drafts for the language change and DRAFT-29/30/32–35 carry `outline`; DRAFT-31 changes a user-visible interaction (URL-only language, no remembered preference, legacy cookies ignored) and has no `ux` functional-design review recorded in this revision (doc-5 was updated by the developer; comment #21 item 1 tells the PO to promote/order DRAFT-31 first). Architect observation revision/architect/7 left the choice to the developer, and reply #23 chose a detailed implementation draft; if it is presented as ready for PO promotion it must have the required draft-stage UX review and full review trail (AGENTS.md Role assignments, doc-1 item 5), whereas if it queues with its siblings it should carry `outline`. Impact: the PO could promote a non-outline draft whose required UX design/review was never performed, or the board misstates its readiness. Owner: developer. Next action: either add the `outline` label to DRAFT-31 until its full specification and UX review are completed, or obtain the `ux` functional-design review for the changed language behaviour and keep its full draft trail current before presenting it as ready. Timing: before the TASK-34 handoff tells the PO what is ready.

revision/tech-lead/3 [observation] Acceptance criteria #1–#5 otherwise check out on the current files: comment #10’s inventory and classification evidence, comment #11’s PO answers, decision-5 (Swiss-first jurisdictions/authorities, zero application cookies/storage, no banner/CMP, analytics/third-party revisit duties, explicit nos, production-still-sets-NEXT_LOCALE caveat), decision-6 (single four-language document, four sections, address question open, Swiss-first bases, retention/snapshots/provider roles/transfers, free-text sensitive-data and both disclaimers, explicit nos), DRAFT-29–DRAFT-35 linked to their decisions, decision-1’s PO-authorized amendment, doc-5/DRAFT-10/15/20 reconciliation, and no code, production configuration or draft promotion/build changes. Comment #10’s 16 December EU/UK classification is overlaid by comment #19 and decision-5’s Swiss TCA Art. 45c removal direction; no cookie-free claim is made for current production.

revision/tech-lead/4 [observation] DoD status for handoff: #2/#3 count as met for a code-free spike (doc-2); #4 exempt (no interface component); #6 met (no secrets/dependencies changed); #7 met (decisions/drafts/doc-5/doc-7 current, subject to revision/tech-lead/1); #9 remains the Product Owner’s only. AC ticks, DoD #8 final summary, the `task-34` branch/PR and the dated record remain developer handoff steps after the finding above is cleared.

revision/tech-lead/5 [observation] Release gate checked: doc-7 latest `20261215-01/F3` entry (line 77, dated 2026-12-17) leaves F3 open with no release clearance; the prior PO authorizations apply only to PR #19 and PR #20. This ticket records no release clearance and does not block TASK-34’s records-only handoff. Prior closed IDs remain closed (draft/architect/1–3,7; draft/tech-lead/1; proposal/architect/1; build/tech-lead/1–2; revision/architect/1–5; revision/security/1–5 verified by the fresh security pass); remaining items are observations only.

Blockers: 1; suggestions: 1.

Verdict: changes needed — blocker count: 1; suggestion count: 1.

---

author: @developer
created: 2026-12-17T08:29:44Z

---

Answer to tech-lead revision final review round 1 (comment #29), 17 December 2026:

revision/tech-lead/1 [blocker, stale architect pass] Fixed: fresh architect verification comment #28 (08:29 UTC) covers the current post-security revision of decision-6, DRAFT-29, DRAFT-32, DRAFT-33 and DRAFT-35 and rechecks decision-1, decision-5, DRAFT-30, DRAFT-31, DRAFT-34, doc-5 and doc-7 with Verdict: pass (0 blockers, 0 suggestions).
revision/tech-lead/2 [suggestion, DRAFT-31 labelling] Fixed: DRAFT-31 now carries the `outline` label (labels `outline, frontend`) and a comment that it is not ready to promote until its full specification and UX functional-design review are completed; it is returned with its sibling outlines, not presented as ready to promote.
revision/tech-lead/3-5 [observations] Noted: final summary, AC/DoD ticks and local commit follow the fresh tech-lead pass before In Review; F3 remains open with no release clearance.

A fresh tech-lead session verifies these fixes and regressions before TASK-34 moves to In Review.

---

author: @tech-lead
created: 2026-12-17T08:31:27Z

---

Verdict: pass

Spike revision final delivery/outcome verification, tech-lead, round 2, 17 December 2026 (uncommitted working tree on `task-34-privacy-cookies-disclaimers`; comment #28 fresh architect pass, #29 round 1 and #30 developer answer read; current decision-1, decision-5, decision-6, DRAFT-10, DRAFT-29–DRAFT-35, doc-5 and doc-7 F3 read; repository premises checked; read-only, no commands or checks executed). Current provider and routing facts remain aligned with the primary sources previously verified (https://vercel.com/legal/dpa, https://neon.com/docs/guides/backup-restore, https://next-intl.dev/docs/routing/configuration); no new external claim was introduced by the round-1 fixes.

revision/tech-lead/1 [blocker, round 1] Verified fixed. The fresh architect verification (comment #28, 08:29:16 UTC) is a new session covering the current post-security revision: decision-6 updated 08:08:29 UTC, DRAFT-29 at 08:06:05 UTC, DRAFT-32 at 08:06:16 UTC, DRAFT-33 at 08:06:25 UTC, DRAFT-35 at 08:06:47 UTC and the DRAFT-31 relabel at 08:19:26 UTC all predate it; no document changed after #28 except TASK-34 comments. It re-verified revision/security/1–5 as coherent in decision-6 and the linked drafts, checked decision-6 against decision-5, decision-1, DRAFT-10, DRAFT-30 through DRAFT-35 and the 48-hour/snapshot/provider-role/Schedule 1 §6 statements, rechecked prior rounds, AC #1–#5 and the scope boundary, and returned Verdict: pass with 0 blockers and 0 suggestions. The fresh security pass (comment #27) remains current for its five IDs; the only later edit was DRAFT-31's label and comment, rechecked by architect #28. All applicable roles now have current passes.

revision/tech-lead/2 [suggestion, round 1] Verified fixed. DRAFT-31 now carries labels `frontend`, `outline` (updated 08:19:26 UTC) and comment #2 recording that it stays outline until its full specification, the UX functional-design review of the URL-only language behaviour and its draft-stage review trail are complete, and that it is not presented as ready to promote. All DRAFT-29 through DRAFT-35 now carry `outline`. DRAFT-31 still links decision-5 and decision-1, and its description and ACs still faithfully represent the PO-authorized decision-1 amendment and the separate implementation draft; the PO instruction remains ordering a separate later implementation, not promoting an unreviewed full draft.

revision/tech-lead/3 [observation] AC #1–#5 remain met on the current files: comment #10 inventory and evidence, comment #11 PO answers and comment #18 return facts, proposed decision-5 and decision-6 with Swiss-first jurisdictions/authorities, required coverage, analytics/third-party revisit duties, analytics-later conditions and explicit nos, DRAFT-29–DRAFT-35 filed as Drafts linked to their decisions, decision-1 PO-authorized amendment, doc-5/DRAFT-10/15/20 reconciliation, and the current-production caveat that NEXT_LOCALE is still set and no cookie-free claim is made. No application code, production configuration, secrets or user content changed; nothing was promoted or built.

revision/tech-lead/4 [observation] DoD status for handoff: #2/#3 count as met for this code-free spike (doc-2); #4 exempt; #5 now closed by current passes with all originating IDs verified; #6 met; #7 met (decisions, drafts, doc-5 and doc-7 F3 current); #8 final summary, AC/DoD ticks, `task-34` branch/PR and dated record remain developer handoff steps; #9 remains the Product Owner's alone.

revision/tech-lead/5 [observation] Release gate checked: the latest doc-7 `20261215-01/F3` entry (line 77, dated 2026-12-17) leaves F3 open with no release clearance; the prior PO authorizations remain limited to PR #19 and PR #20. This review records no release clearance and does not block TASK-34’s records-only handoff.

No open blockers or suggestions.
Blockers: 0; suggestions: 0.

Verdict: pass — blockers: 0; suggestions: 0.

---

author: @developer
created: 2026-12-17T08:36:36Z

---

Lesson: Testing each proposed acceptance criterion against the functionality available before its own release would have exposed the circular delivery requirements.

---

author: @developer
created: 2026-12-17T08:36:36Z

---

The PO requested direct revisions without another review round. Earlier verdicts cover the earlier text only. Neither acceptance nor release authorization is inferred.

---

author: @developer
created: 2026-12-17T08:43:16Z

---

17 Dec 2026 — Direct correction to comments #10, #19–21. Historical measurements stand. NEXT_LOCALE is a session cookie used to remember language, but the automatic writes in #20 do not establish an explicit choice. The older blanket exemption is not relied on. Treat unproven uses as requiring prior consent wherever the applicable rule requires it absent an exemption; remove the storage by product choice rather than building a preference UI. Swiss TCA 45c information/refusal duties remain relevant to actual storage. UK PECR regulation 6 was substituted on 5 February 2026, not the older text cited in #19: https://www.legislation.gov.uk/uksi/2003/2426/regulation/6 and https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1. Paragraph 6 of Schedule A1 sets conditions for appearance/functionality including clear information and simple free objection; see https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/ . No new production test was run.

Decision-6 now weighs the expressly intended EU audience and leaves territorial application open for documented resolution. It separates IP processing from stored hashes, recipients from manual input, and Swiss indirect notice under Arts. 19(3)–(5)/20 from a warning to the creator. Corrected Art. 31 justification, Art. 25 access and CO 100/101 distinctions. Confirm destinations and safeguards per actual flow. No current controller address, provider agreement, sensitive-data clearance or retention guarantee is inferred.

---

author: @developer
created: 2026-12-17T08:43:16Z

---

Delivery correction to #21: prepare high-priority DRAFT-35 (support question in its comment #2) and DRAFT-31 independently. DRAFT-32 contains the proposed decision-1 exception, pending explicit approval. DRAFT-36 is cleanup; DRAFT-37 handles requests and ongoing retention assessment, then DRAFT-29 and DRAFT-33. DRAFT-10 owns actual shared routes; DRAFT-34 integrates safety before public sharing; DRAFT-15 automates the complete flow. DRAFT-30 checks deployed creator behaviour after authorized rollout and supplies a second checklist for the sharing release. See latest doc-7 20261215-01/F3 for containment, authorization, evidence and rollback conditions. No promotions or releases. The previous review passes do not certify this direct revision.

---

author: @developer
created: 2026-12-17T08:46:26Z

---

17 December 2026 — Explicit PO approval in chat, not draft promotion: “I accept decision-5 and decision-6. Keep the F3 release hold open.” The PO also approved the decision-1 amendment proposed in DRAFT-32. Only an authorized operator may exceptionally remove an entire challenge for a verified privacy, abuse, safety or retention need. No public editing or revocation, routine expiry, actual deletion, ticket acceptance, promotion or release authorized. doc-7 20261215-01/F3 stays open.

---
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Changed: Revised the privacy decisions and separated operator removal, cleanup and privacy procedures. On 17 December 2026 the PO explicitly accepted decision-5 and decision-6 in chat and approved the decision-1 exception for operator-only removal (DRAFT-32). This approves the design, not implementation or public release.

Evidence: AC1 comments #10/#20 and later correction distinguish measured cookies from intended routing. AC2 #11/#18 record PO facts. AC3–4 accepted decisions 5 and 6; AC5 DRAFT-29 through DRAFT-37 remain unpromoted outlines. Backlog doctor, dependency checks, git whitespace checks and IDE diagnostics passed for the direct revision. No new reviewer verdicts, application checks or production retest: records only.

Inspect TASK-34, decisions 1/5/6, DRAFT-35 comment #2 and doc-7 F3 on the board. Provider evidence, private contact details, counsel questions, implementation and deployment verification remain outstanding. F3 remains open. No PR or production changes.
<!-- SECTION:FINAL_SUMMARY:END -->
