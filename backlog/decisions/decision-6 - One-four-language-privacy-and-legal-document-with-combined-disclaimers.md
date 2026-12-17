---
updated_date: '2026-12-17T10:29:33Z'
title: One four-language privacy and legal document with combined disclaimers
id: decision-6
date: '2026-12-16T17:39:30Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
A Swiss private individual operates this non-commercial application. The PO expressly includes EU users in the intended audience and expects worldwide access. The creator is already public; TASK-34 comment #20 is a baseline, not a new production check. Sharing is planned in DRAFT-10. Decision-5 describes the intended removal of language storage, not current production. The information duty exists now, independently of cookies.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
### Public document

DRAFT-29 provides one document in en/de/fr/it, reachable from every screen via recognizable localized links and four directly addressable sections: privacy, legal notice/Impressum, website liability, food safety and allergies. Present the important information at collection. Publish only verified current practices in plain language. Keep vendor correspondence, risk assessments, ticket numbers, unimplemented features and internal rollout instructions out of the notice. Revise it when processing changes.

### Scope and legal assessment

- Switzerland: the public service processes information about others, not exclusively personal activity. Apply [FADP](https://www.fedlex.admin.ch/eli/cc/2022/491/en) Arts. 6–9, 16–20 and 30–32, [DSV](https://www.fedlex.admin.ch/eli/cc/2022/568/de) Art. 13 and decision-5. Use data proportionately for recognizable purposes; destroy or anonymise it when no longer needed. Art. 31 justifies a personality-rights infringement under Art. 30 by consent, an overriding private or public interest, or law. It does not require a GDPR-style basis for every operation. Do not presume justification or consent for sensitive content.
- EU: a free service can be an offer. Expressly intending to serve EU users weighs in favour of targeting. Swiss establishment, Swiss national languages, global accessibility and no documented EU-specific promotion or behavioural profiling do not settle the question either way. Rate limiting is for abuse prevention, not evidence by itself of monitoring. Before clearance, document actual outreach, invitations, domains, audience-specific features, provider purposes and monitoring against [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) recital 23 and Art. 3 and [EDPB 3/2018](https://www.edpb.europa.eu/documents/guideline/guidelines-32018-on-the-territorial-scope-of-the-gdpr-article-3-version-adopted_en). No EU exclusion assumed. Assess UK targeting and monitoring separately; English alone does not settle it. Resolve uncertainty with counsel and reassess on change.
- Where applicable, assess EU and UK representative obligations separately under Art. 27; do not presume routine public processing is occasional. Document applicable legal bases, rights, transfers and processor terms. For any reliance on Art. 6(1)(f), record purpose, necessity, less intrusive alternatives and balancing for delivery, logging and abuse separately; disclose the interests and highlight the right to object separately. Assess Arts. 9, 13–14 and 28 independently. Provide a route to the [competent local authority](https://www.edpb.europa.eu/contact/contact-dpas_en), not a closed list. If UK rules apply include the [complaints procedure](https://ico.org.uk/about-the-ico/media-centre/news-and-blogs/2026/06/new-data-protection-complaints-law-now-in-force/), including acknowledgement within 30 days.

### Processing and public disclosures

- Controller: PO, real name and monitored dedicated email supplied separately. State how to request access, correction, restriction or removal and contact the FDPIC. [Swiss access](https://www.edoeb.admin.ch/en/knowing-and-asserting-my-rights) is generally free within 30 days, subject to exceptions and delay information; not every request has that deadline. Describe Art. 28 portability only for applicable automated consent/contract processing.
- Delivery: no account. Creating requires 1–10 courses with names and 1–5 ingredients each. Catalogue choices can replace optional custom text; illustrations can be automatic. Missing required input prevents creation. Store course and ingredient data, illustrations, creation time and a generated link token. Once sharing exists, anyone with a forwarded link can read the challenge; identify link holders as recipients. Opening requires no manual input, not zero processing.
- Network and abuse: requests convey IP address, path (potentially a share token), time and browser information. The application reads the original client IP for creation before hashing; the limiter stores a pseudonymous salted hash, window start and count, not the raw IP. No application analytics or full-URL request logging. Distinguish provider logging and telemetry, support email and minimal removal records; describe each purpose, recipients and retention. See src/challenges/create.ts, src/challenges/rate-limit.ts and src/db/index.ts.
- Indirect collection: free text may identify others or reveal health/allergy data. Ordinary names are not automatically sensitive. DRAFT-33 warns before submission and provides reporting; it is neither consent nor notice to an absent third party. Under [FADP 19(3)–(5) and 20](https://www.edoeb.admin.ch/en/duty-to-provide-information), also communicate categories to affected people within one month of receipt or by earlier disclosure. Assess whether disclosure already occurs at collection. If no reasonable contact is possible, document the facts, alternatives, safeguards and narrow impossibility or disproportionate-effort exception per case or justified class. Do not assume an exception, solicit extra identities by default or treat removal as retroactive notice. DRAFT-37 handles existing data, urgent restriction/removal and escalation before further disclosure. If consent is relied on for sensitive data it must be explicit under Art. 6(7)(a); assess lawful handling and contractual limits separately. No generic checkbox.
- Retention: ordinary user immutability and non-expiring links are product choices. Continued availability supports retention while useful, not blanket indefinite necessity. DRAFT-37 sets criteria, recurring checks and action when need ends, including pre-sharing records. Decision-1 permits exceptional operator removal, not public editing. Implementation is tracked in DRAFT-32. DRAFT-36 replaces currently unbounded lazy cleanup; 2h target and proposed 48h maximum are not guarantees. DRAFT-30 verifies deployment before publishing a bound. Account for residual copies and restoration.

### Provider evidence, not ready-made public copy

DRAFT-35 must verify each service, controller/processor role, actual recipients and subprocessors, processing and support countries, retention, contract scope and applicable transfer mechanism. Under FADP 19(4) identify the actual destination states or international bodies, applicable Art. 16(2) safeguards or Art. 17 exception. Verify applicable adequacy/certification, Swiss adaptations to SCCs and any UK instrument per flow; do not list all mechanisms by default. See [FDPIC outsourcing](https://www.edoeb.admin.ch/en/outsourcing-of-data-processing) and [transfers](https://www.edoeb.admin.ch/en/cross-border-transfer-of-personal-data).

- [Vercel terms](https://vercel.com/legal/terms) §11.1 incorporate the [DPA](https://vercel.com/legal/dpa), but §§1 and 4.1 expressly cover Pro/Enterprise processor services. Hobby coverage is not established. Distinguish provider-controlled System Data and Service-Generated Data (§4.2) from Customer Data. One hour of Hobby runtime-log visibility is not proof of deletion. Schedule 1 §6 prohibits sensitive Customer Data where applicable. Neither a warning, a Pro purchase nor PO risk acceptance resolves that limitation. Obtain written evidence or implement and verify suitable controls or a hosting change before reliance.
- Verify [Neon terms](https://neon.com/platform-terms), Databricks coverage for Free, region and subprocessor access. Distinguish Free history (up to 6h/1 GB of changes), [internal recovery copies](https://neon.com/docs/security/security-overview) (30 days), deleted-project recovery (verify 7 days) and [manual snapshots](https://neon.com/docs/guides/backup-restore) (no expiry unless set). Inventory actual branches and copies. Never imply deleting a row immediately erases all copies.

### Legal notice and safety

[Swiss UWG Art. 3(1)(s)](https://www.seco.admin.ch/de/onlinehandel) concerns electronic commerce. Confirm applicability to this free service and postal address needs with counsel. German-language availability alone does not establish a German imprint duty (MStV §§1(7), 18; DDG §§2–3). No residential publication without explicit PO approval; if required, resolve a compliant address before publication. No separate pages unless required.

[Swiss CO](https://www.fedlex.admin.ch/eli/cc/27/317_321_377/en) Art. 100 bars advance exclusion for own unlawful intent or gross negligence. Art. 101 separately addresses auxiliary persons and allows contractual limits subject to its conditions. Preserve mandatory liability; no blanket waiver. Describe availability and accuracy limits precisely. Explain safe food handling and allergy precautions. PO placement amendment, 17 Dec 2026 (TASK-43, formerly DRAFT-34): put the safety warning inside the existing “i” tooltip pattern on the creator, just-created and recipient screens. Keep the privacy reminder first on the creator. Point to the full safety section through the legal footer. Users create the challenges; ingredients and combinations are not checked. Safety, allergies and dietary restrictions override the game. Omit or safely replace unsafe or unsuitable ingredients or combinations, or stop.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
Engineering scope accepted explicitly by the Product Owner on 17 December 2026 (TASK-34), not legal advice or release clearance. PO supplies identity and mailbox privately, approves any address publication, confirms provider settings including AI training opt-out and Neon region/snapshots, and decides any costs. Counsel questions: address, EU/UK scope and representation, incidental sensitive/indirect data, retention necessity, unresolved provider coverage and final liability/safety wording. Do not claim prior notice for existing submissions. No bulk deletion, purchase, provider change or public release authorized.

DRAFT-35 and DRAFT-31 can be prepared first. DRAFT-32, DRAFT-36 and DRAFT-37 separate removal, rate-limit cleanup and privacy operations. DRAFT-29 publishes verified information; DRAFT-33 provides collection warnings. DRAFT-10 and DRAFT-34 cover sharing. DRAFT-30 verifies each deployed phase under doc-7 F3. Existing public exposure needs immediate attention, not a wait for sharing: propose restricted access or an accurate interim notice and contact route for PO authorization now.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
1. No document: rejected - the FADP Art. 19/DSV Art. 13 duty attaches to today's processing regardless of cookies, and production is already public.

2. Separate privacy, legal-notice and disclaimer pages: rejected - the Product Owner asked for one well-structured document; separate pages add navigation without a requirement.

3. Defer until the Vercel and Neon contract questions are settled: rejected - the duty exists today; the open items are recorded and answered in the document when resolved.
<!-- SECTION:ALTERNATIVES:END -->

