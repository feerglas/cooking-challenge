---
id: decision-5
title: No cookie banner or consent management today
date: '2026-12-16T17:32:51Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The Product Owner answered on 14 December 2026: EU users are included and global users expected; analytics or third-party assets may be added later - none exist today, and decision-1 forbids them on challenge pages; the publisher is a private person.
The recorded inventory (TASK-34 comment #10: repository code plus actual HTTP responses in all four locales) shows one application cookie, NEXT_LOCALE, set by next-intl middleware from src/proxy.ts to remember the chosen interface language; no other Set-Cookie, no analytics dependency, no third-party asset. Vercel logs and Neon storage are provider-side processing, not cookies.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Scope: EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, France (CNIL) and Italy (Garante) as national reference authorities; Germany via the EU-level directive and EDPB guidance, no German authority being in the allowed source set; the UK under the UK GDPR and PECR with the ICO as authority. Other jurisdictions are out of scope. eur-lex.europa.eu and ico.org.uk present site-side bot challenges (not sandbox denials): browser links for the Product Owner, with classification evidence resting on EDPB, CNIL and Garante.
Explicit no: no cookie banner, no consent-management platform, nothing built for consent today. NEXT_LOCALE, the only application cookie, is consent-exempt as strictly necessary: CNIL, quoting ePrivacy Art. 5(3), exempts language-choice trackers lorsqu'une telle personnalisation constitue un élément intrinsèque et attendu du service (https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi), and the condition holds - the LocaleSwitcher is on every screen (doc-5) and the cookie alone keeps the chosen language across a bare visit (decision-1). Garante FAQ #5 and #12 (https://www.garanteprivacy.it/faq/cookie): technical cookies need no consent, and no banner obligation rests on sites using only technical cookies. PECR regulation 6 sets the equivalent strictly-necessary test; ICO guidance is a browser link, not read directly.
The day analytics or third-party assets are added, before the first non-exempt tracker ships: re-assess Art. 5(3) ePrivacy and GDPR consent; obtain prior informed consent meeting EDPB Guidelines 05/2020 (https://www.edpb.europa.eu/system/files/documents/files/file1/edpb_guidelines_202005_consent_en.pdf; freely given, specific, informed, unambiguous; refusal and withdrawal as easy as acceptance); update the cookie inventory and the information notice, adding a banner or CMP if any non-exempt cookie exists; revisit decision-1's challenge-page third-party-asset ban rather than quietly breaking it.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Trade-offs: no banner is the simplest option meeting the brief - no dependency, no extra step on a phone-first site. Other jurisdictions stay out of scope although global users are expected; the Product Owner may widen the scope before serving them. ICO and eur-lex texts could not be read directly, so classification rests on EDPB, CNIL and Garante.
Follow-up: none for consent today (explicit no). The standing information duty (Garante FAQ #5: an Art. 13 informativa is required even for technical cookies) is settled by the companion data-privacy-page record (TASK-34 AC #4); TASK-34 files any build drafts. Hosting-provider cookies are checked on the deployed domain before launch (comment #10).
This is engineering's best assessment of the recorded evidence, not legal advice; it stays proposed until the Product Owner accepts it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. Deploy a banner or CMP today: rejected - no cookie requires consent; it adds a dependency and an interaction the brief does not need and degrades the phone-first experience; Garante FAQ #12 confirms no banner obligation rests on technical-only sites.
2. Build a minimal in-house banner in anticipation: rejected - speculative; when analytics arrives, EDPB Guidelines 05/2020 shape the mechanism, so the recorded duties are the trigger, not a pre-built banner.
3. Drop NEXT_LOCALE: rejected - decision-1 requires the chosen language to survive a bare visit; the cookie being intrinsic and expected is also what makes it exempt.
<!-- SECTION:ALTERNATIVES:END -->

