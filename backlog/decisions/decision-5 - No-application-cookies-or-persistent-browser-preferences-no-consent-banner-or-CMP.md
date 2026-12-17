---
updated_date: '2026-12-17T08:46:05Z'
title: >-
  No application cookies or persistent browser preferences; no consent banner or
  CMP
id: decision-5
date: '2026-12-16T17:32:51Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The Product Owner returned TASK-34 on 17 December 2026 (comment #18) without accepting the 16 December record, which classified NEXT_LOCALE as a strictly necessary, consent-exempt cookie. New confirmed facts: the publisher is a private individual residing and operating from Switzerland, exclusively non-commercial; production is already publicly accessible; and a new product decision eliminates language-preference storage - the URL becomes the sole source of the interface language, and the Product Owner authorizes amending decision-1's locale-cookie wording. The Swiss FADP applies to processing by private persons (Art. 2); non-commercial or private status is not an automatic exemption.

The deployed state is not cookie-free: on 17 December 2026 production still sets NEXT_LOCALE on /, /en, /de, /fr and /it and honours legacy cookies (comment #20). The installed next-intl 4.17.2 documents that localeDetection: false disables locale detection from both the Accept-Language header and an existing cookie, and localeCookie: false disables the cookie write entirely (https://next-intl.dev/docs/routing/configuration, verified this round).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
**Product choice.** Keep the interface language in the URL only. Do not set application cookies, use application-managed browser storage or persist visitor preferences on the server. This does not prohibit in-memory form state or the database processing described in decision-6. No application analytics, advertising, tracking, consent banner, CMP or speculative preference UI.

**Routing.** DRAFT-31 implements localeDetection: false and localeCookie: false. Ignore browser language, location and old NEXT_LOCALE values. Do not refresh, replace or write a deletion cookie. Bare paths default to English even within an existing session. Localized navigation and language switches preserve page context and unsaved form input. DRAFT-10 owns the actual shared-link behaviour. See [next-intl](https://next-intl.dev/docs/routing/configuration).

**Current versus intended.** TASK-34 comment #20 observed a session cookie set automatically, even on a first bare visit. Do not equate that with an express request to remember a choice. The [FDPIC guidance](https://www.edoeb.admin.ch/en/cookie-guidelines-updated-version) discusses necessary language selection; removal is the PO choice, not a universal legal requirement. Do not assume the exemption for automatic writes. Until removal, assess and disclose current processing and refusal options under Swiss TCA Art. 45c and any applicable foreign rules. Once removed and verified, do not describe this as an active application cookie.

**Scope.** Swiss FADP/DSV and TCA Art. 45c are primary. Decision-6 assesses the expressly intended EU audience, EU and UK GDPR Arts. 3 and 27 separately. Assess national ePrivacy implementations and UK PECR independently of GDPR: device access can matter even without personal data or cookies. [PECR reg. 6](https://www.legislation.gov.uk/uksi/2003/2426/regulation/6) as substituted 5 February 2026 refers to [Schedule A1](https://www.legislation.gov.uk/uksi/2003/2426/schedule/A1). Its para. 6 appearance exception requires the sole permitted purpose, clear comprehensive information, a simple free way to object and no objection. We do not need to rely on that exception for removed storage.

**Verification and changes.** DRAFT-30 checks production for the deployed routes, including provider and framework behaviour; repeat for sharing when available. No blanket cookie-free claim from source or Preview. Before adding analytics, embeds, external assets, tracking or changing providers, inventory storage, access and requests again. Reassess Swiss information/refusal duties, relevant national ePrivacy law and PECR, EDPB Guidelines 2/2023 and 05/2020, data transfers and the decision-1 ban on third-party challenge assets. Update notices first. Block non-exempt uses until valid prior consent, with equally accessible refusal and withdrawal, or remove them. No PO risk decision substitutes for consent.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
An unlocalized visit always uses English. Old session cookies may still be sent by browsers until discarded but must never influence locale. Current host settings and production results remain unverified beyond the recorded baseline. Unexpected processing must be resolved before public clearance under doc-7 F3. Engineering assessment, not legal advice.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
Remembering an explicit preference, a generic banner, browser storage and server-side preference profiles are all unnecessary for URL-only routing. Reject them by product choice; their legal treatment is not necessarily identical.
<!-- SECTION:ALTERNATIVES:END -->

