---
id: TASK-34
title: Decide on cookie consent, the data-privacy page and disclaimers
status: In Review
assignee:
  - '@developer'
created_date: '2026-12-14T14:21:10Z'
updated_date: '2026-12-16T18:00:12Z'
labels: []
dependencies: []
documentation:
  - doc-3
  - decision-1
  - decision-5
  - decision-6
type: spike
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
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Inventory every cookie from repository code and actual HTTP responses of the running app in all four locales, distinguishing hosting-provider cookies and logs.

2. Collect primary regulatory evidence (EDPB, CNIL, Garante; record browser-only eur-lex/ICO links) for classifying NEXT_LOCALE as strictly necessary or consent-requiring.

3. Record the Product Owner answers and the classified cookie inventory with evidence on TASK-34.

4. Call architect to write the two proposed decision records (cookie-consent management; data-privacy page and disclaimers), each covering the stated jurisdictions and authorities and recording explicit no where applicable, linked from TASK-34.

5. File resulting build work as new drafts under normal queue rules, each linking the decision record it relies on; build nothing and promote nothing.

6. Obtain required independent reviews, write the final summary and move TASK-34 to In Review; commit on a task-34 branch.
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
<!-- COMMENTS:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
What changed: TASK-34 settles the cookie-consent, data-privacy page and disclaimer questions with no application code or existing decision record changed. Comment #10 inventories every application cookie from repository code and live HTTP responses in all four locales: only NEXT_LOCALE (next-intl middleware in src/proxy.ts), remembering the chosen language, classified strictly necessary/consent-exempt on CNIL/Garante/EDPB evidence, with the ICO/eur-lex browser links recorded; hosting-provider logs/cookies are distinguished. Comment #11 records the PO answers. Through architect, decision-5 (proposed) decides consent management: no banner/CMP today, explicit no, analytics/third-party duties recorded for when they are added. decision-6 (proposed) decides the data-privacy page: yes, all four locales from every screen, covering CNIL Art. 12-14 content plus liability and food-safety/allergy disclaimers, explicit no to separate imprint/legal-notice/disclaimer pages, with three open PO questions. DRAFT-29 files the page build outline linked to both decisions; DRAFT-30 tracks the pre-launch hosted-cookie check; doc-7 F3 is updated and remains open.

Evidence: AC1 comment #10; AC2 comment #11/description; AC3 decision-5; AC4 decision-6; AC5 DRAFT-29/DRAFT-30 and no consent/legal-notice drafts. Reviews: architect pass comments #12-#14; tech-lead pass comment #16. Tests/lint/format/type/build not run: the ticket changes no code (DoD #2/#3 count as met, #4 exempt).

Try it: read TASK-34, decision-5, decision-6, DRAFT-29 and DRAFT-30 on the board. Answer decision-6's open questions (controller contact, legal bases, separate imprint/legal notice), accept both decisions or promote DRAFT-29, and order the drafts before public launch. No PR: board-only records left local per docs/workflow.md push policy.
<!-- SECTION:FINAL_SUMMARY:END -->
