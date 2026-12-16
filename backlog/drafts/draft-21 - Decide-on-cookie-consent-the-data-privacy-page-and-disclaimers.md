---
id: DRAFT-21
title: Decide on cookie consent, the data-privacy page and disclaimers
status: Draft
assignee: []
created_date: '2026-12-14T14:21:10Z'
updated_date: '2026-12-16T07:40:24Z'
labels: []
dependencies: []
documentation:
  - doc-3
  - decision-1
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
- [ ] #1 Every cookie the application sets is listed in the ticket with its purpose and classified as strictly necessary or consent-requiring, with the evidence for that classification
- [ ] #2 The answers of the Product Owner to the open questions are recorded in the ticket
- [ ] #3 A proposed decision record created through architect states which jurisdictions and authorities it covers, whether cookie-consent management is needed and why, records what must happen on the day analytics or third-party assets are added, and records an explicit no where nothing must be built
- [ ] #4 A proposed decision record created through architect states which jurisdictions and authorities it covers, whether a data-privacy page is needed and, if yes, what the page must cover and which disclaimers it carries, including liability for the site and food-safety or allergy warnings, and records an explicit no where nothing must be built
- [ ] #5 Build work that the decisions require is filed as new drafts under the normal queue rules, each resulting draft links the decision record it relies on, and each decision records an explicit no where nothing must be built; no resulting draft is promoted or built here
<!-- AC:END -->

## Definition of Done
<!-- DOD:BEGIN -->
- [ ] #1 All acceptance criteria are met and checked off
- [ ] #2 Automated tests cover the change and the full test suite passes; no test or check was weakened to get there
- [ ] #3 Lint, format, type checks and build pass
- [ ] #4 Interface components have Storybook stories at every viewport in doc-4, in all four locales, with rendering and accessibility checks passing
- [ ] #5 Reviewed by someone other than the author; findings resolved
- [ ] #6 No secrets or credentials added; new dependencies justified in the ticket
- [ ] #7 Affected documentation and decision records updated
- [ ] #8 Final summary written, with evidence for each acceptance criterion, how to try the result and any approved mockup with its matching page or story; leftover work filed as new tickets
- [ ] #9 Accepted by the Product Owner
<!-- DOD:END -->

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
<!-- COMMENTS:END -->
