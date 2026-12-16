---
updated_date: '2026-12-16T17:48:36Z'
id: decision-6
title: Data-privacy page with combined disclaimers, no separate imprint
date: '2026-12-16T17:39:30Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The site is public, four-language, accountless and published by a private person. Comment #10 records its data: free-text course and custom ingredient names, chosen catalogue ingredients, course illustrations and creation time in Neon Postgres, the share token in links and Vercel request logs, a salted rate-limit IP hash, the strictly necessary NEXT_LOCALE cookie, and no accounts, analytics or tracking identities. decision-5 settles consent management (no banner). Left to decide: whether a data-privacy page is needed, what it must cover, which disclaimers it carries.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Scope: EU/EEA under the ePrivacy Directive and GDPR with EDPB guidance, France (CNIL) and Italy (Garante) as reference authorities, Germany via the EU-level directive and EDPB guidance, the UK under UK GDPR and PECR with the ICO. Other jurisdictions are out of scope. Browser links for the Product Owner: GDPR (https://eur-lex.europa.eu/eli/reg/2016/679/oj), ePrivacy (https://eur-lex.europa.eu/eli/dir/2002/58/oj) and the ICO page cited below. Outward evidence rests on the machine-readable EDPB, CNIL and Garante.
Yes, a data-privacy page is needed, in all four locales, reachable from every screen. Garante FAQ cookie #5 (https://www.garanteprivacy.it/faq/cookie) requires an Art. 13 informativa always, even for technical-only sites. CNIL (https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence) reads Art. 12-14 as concise, transparent, easily accessible information when data are collected directly. The EDPB-endorsed transparency guidelines WP260 rev.01 (listed at https://www.edpb.europa.eu/about-edpb/legacy-art-29-working-party_en) govern the form.
Per CNIL's mandatory content list and the recorded facts, the page covers: the controller (the private person publishing) and contact details, the contact address being an open question. Data and purposes: creator-typed free-text course and custom ingredient names, chosen catalogue ingredients, course illustrations, creation time, the share token, the rate-limit salted IP hash, NEXT_LOCALE, with no accounts, analytics or tracking identities (decision-1). A legal basis per purpose, engineering's assessment being legitimate interests for running the service and abuse prevention, for the Product Owner to confirm. Whether each input is mandatory or optional and the consequences of not providing it: opening a shared link requires no personal data, creating a challenge requires course names and 1 to 5 ingredients per course (courses.name NOT NULL and the ingredient checks in src/db/schema.ts, the field errors in doc-5), and clearing or refusing the NEXT_LOCALE cookie only loses the remembered language, the next bare visit falling back to English (decision-1). Final wording is left to the build draft, like the disclaimers. Retention: challenges and their names kept indefinitely, links never expiring and no update or delete path existing (decision-1), rate-limit rows purged lazily once the window passes, the cookie until cleared. Recipients and processors: Vercel (hosting, its request logs carrying the share token) and Neon (database), any non-EU transfer with its safeguards stated if applicable once provider locations are confirmed. Rights: access, rectification, erasure, restriction, objection, portability where applicable, and complaint to the competent authority (CNIL, Garante or ICO). ePrivacy information for NEXT_LOCALE, satisfying Garante FAQ #5 without a banner (decision-5). The GDPR and the UK GDPR impose the same Art. 13 transparency duty, the cookie rule differs in instrument (ePrivacy Art. 5(3) in the EU, PECR in the UK, per decision-5), and ICO guidance (https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/cookies-and-similar-technologies/) is a browser link, unread here, so no statement rests on it.
Disclaimers, both on this page per the Product Owner answer, scope stated here and final wording left to the build draft: liability for the site, the private-person publisher offering the service and its content as-is, without warranty of availability, accuracy or fitness, liable beyond it only as the covered law forces. Food safety and allergies: the ingredient choices are a game, not dietary guidance, and whoever cooks checks allergens and food safety.
Explicit no: no cookie banner or consent management (decision-5), no analytics or third-party tracking, no separate disclaimer page because both disclaimers ride this page, and no separate legal-notice or imprint page. The allowed authorities are data-protection bodies and say nothing about a separate imprint duty, so none is built. Whether private-person status removes such a duty in any covered jurisdiction, notably Germany, cannot be answered from the allowed sources, so it stays an open question rather than a guessed exemption.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
One page is the simplest option meeting the duty on a phone-first site. Other jurisdictions stay out of scope although global users are expected, and the Product Owner may widen the scope. The UK is answered through the named instruments with the ICO text unread. This is engineering's best assessment of the recorded evidence, not legal advice, and it stays proposed for the Product Owner to accept.
Open questions: (1) the controller's contact address. (2) Confirmation of the legitimate-interests bases. (3) Whether a private-person site needs a separate imprint or legal notice anywhere in scope, which the allowed sources cannot answer, so the Product Owner settles it (wider source set or counsel) before launch.
Follow-up: TASK-34 files one build draft for the page in four locales, reachable from every screen and linking decision-5. Hosting-provider cookies are rechecked on the deployed domain before launch (comment #10).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. No page: rejected, Garante FAQ #5 requiring the informativa even for technical-only cookie sites and CNIL requiring information for directly collected free text and network data.
2. Separate privacy, legal-notice and disclaimer pages: rejected, no readable source requiring separate pages, one page keeping everything findable on a phone, and the imprint uncertainty becoming an open question instead of a guessed page.
3. Defer the page until analytics arrive: rejected, the duty attaching to today's cookies and processing rather than to analytics, and the doc-7 20261215-01/F3 hold blocking public creation until this is settled.
<!-- SECTION:ALTERNATIVES:END -->

