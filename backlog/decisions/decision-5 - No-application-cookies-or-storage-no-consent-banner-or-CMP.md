---
updated_date: '2026-12-17T07:46:38Z'
title: No application cookies or storage; no consent banner or CMP
id: decision-5
date: '2026-12-16T17:32:51Z'
status: proposed
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The Product Owner returned TASK-34 on 17 December 2026 (comment #18) without accepting the 16 December record, which classified NEXT_LOCALE as a strictly necessary, consent-exempt cookie. New confirmed facts: the publisher is a private individual residing and operating from Switzerland, exclusively non-commercial; production is already publicly accessible; and a new product decision eliminates language-preference storage - the URL becomes the sole source of the interface language, and the Product Owner authorizes amending decision-1's locale-cookie wording. The Swiss FADP applies to processing by private persons (Art. 2); non-commercial or private status is not an automatic exemption.

The deployed state is not cookie-free: on 17 December 2026 production still sets NEXT_LOCALE on /, /en, /de, /fr and /it and honours legacy cookies (comment #20). The installed next-intl 4.17.2 documents that localeDetection: false disables locale detection from both the Accept-Language header and an existing cookie, and localeCookie: false disables the cookie write entirely (https://next-intl.dev/docs/routing/configuration, verified this round).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Scope: Switzerland is primary - the FADP/DSV (SR 235.1, SR 235.11) and Telecommunications Act Art. 45c (SR 784.10), with FDPIC guidance (https://www.edoeb.admin.ch). The EU/EEA (ePrivacy Art. 5(3), GDPR, EDPB) and the UK (UK GDPR, PECR reg. 6, ICO) are answered only where territorial scope is established: GDPR and UK GDPR Art. 3(2) catch a non-established controller only when processing relates to offering goods or services to EU/UK data subjects or to monitoring their behaviour, and neither worldwide accessibility nor the use of Swiss national languages establishes that (FDPIC FAQ, https://www.edoeb.admin.ch/en/faq-data-protection). If Art. 3(2) is ever triggered, an Art. 27 representative may also be required. German MStV §18 does not apply absent a German establishment (MStV §1(7), DDG §§2-3).

Product objective: zero application cookies, zero application-managed storage, no consent banner or CMP, no analytics, advertising or tracking. Intended implementation (a separate draft, not built here): next-intl with localeDetection: false and localeCookie: false - the URL alone carries the language, no automatic detection runs, and legacy NEXT_LOCALE cookies are ignored; the application sets no expiry or cleanup for them, and the browser discards the session cookie naturally.

Explicit no: no cookie banner, no consent-management platform, no replacement persistence (cookie, localStorage, sessionStorage, IndexedDB or server-side visitor preference), no consent infrastructure built on speculation.

Current versus intended: production still sets NEXT_LOCALE and honours legacy cookies (comment #20), so no cookie-free claim may be made until the implementation ships and production is re-verified; DRAFT-30 tracks that verification. Hosting-provider and injected cookies or storage are independent of the application and must be checked on the deployed domain before launch, whatever the application does.

The removed language preference needs no legal basis: the processing is eliminated. The companion privacy and legal document (decision-6) carries any required notice; no cookie notice exists for application cookies that no longer exist.

Revisit this decision the day any of these appears: analytics, embedded services, third-party assets, advertising, other tracking technologies, or a provider or hosting change. Then: assess Swiss Art. 45c information and refusal duties; assess EU ePrivacy Art. 5(3) and UK PECR prior consent, with EDPB Guidelines 05/2020 (consent) and 2/2023 (technical scope); update the storage inventory and the notice, adding a banner or CMP only if a non-exempt tracker exists; and revisit decision-1's third-party-asset ban rather than quietly breaking it.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Trade-offs: the chosen language is no longer remembered - a bare visit resolves to English even within the same browser session, and users switch explicitly or follow localized URLs. Legacy NEXT_LOCALE cookies linger harmlessly in old browsers until discarded. This is engineering's best assessment of the recorded evidence, not legal advice; it stays proposed for the Product Owner to accept.

Unresolved legal question, stated separately from the conservative recommendations: whether any hosting-provider or framework-injected storage exists on the production domain and, if so, how Swiss Art. 45c and, where applicable, ePrivacy or PECR treat it. It stays open until DRAFT-30 inspects the deployed domain; no provider cookie was observed on the create screen, but that evidence is partial. Conservative recommendation: keep the pre-launch hosted-domain check regardless of application changes.

Follow-up: TASK-34 files the URL-only implementation draft (language behaviour, tests, production re-verification), which links this record and the decision-1 amendment; DRAFT-30 verifies the deployed domain.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. Keep NEXT_LOCALE as a strictly necessary, consent-exempt cookie (the superseded 16 December position): rejected - the Product Owner eliminated language-preference storage; removal is simpler than classification and ends every Swiss Art. 45c, ePrivacy and PECR terminal-equipment question for application storage.

2. Deploy a banner or CMP today: rejected - nothing would feed it; it adds a dependency and an interaction the brief does not need.

3. Replace the cookie with localStorage or a server-side visitor preference: rejected - the same terminal-equipment processing and information duties under another name; the Product Owner said no replacement persistence.
<!-- SECTION:ALTERNATIVES:END -->

