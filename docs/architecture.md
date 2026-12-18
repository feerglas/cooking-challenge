# How Cooking challenge works

The creator chooses the ingredients; the recipient decides how to cook with them. Safety and dietary needs override the challenge. The service does not verify recipes, ingredients or combinations.

## Create, share, reuse

1. `/` redirects to `/en`. `src/proxy.ts` and `src/i18n/` use explicit `/en`, `/de`, `/fr` or `/it` paths. A browser's language, location or old locale cookie never chooses the interface. The translations in `messages/` use informal address. Switching languages temporarily hands off the open form in memory; refresh loses unsaved edits. There is no persistent preference. [Why no cookie banner?](privacy.md#language-and-device-access)
2. The server reads the live catalogue at request time. The editor starts with one course or a copy of a saved menu. Give each of 1–10 courses a name and 1–5 different ingredients. The same ingredient can appear in another course. Custom text has no product-level character limit; transport limits still apply. Never ask users for personal or medical details.
3. The form sends course names, catalogue slugs or custom names, and illustration choices. It does not send internal editor IDs, translated labels or the source link. Client feedback is advisory. The server validates the payload, checks duplicates against localized names, resolves automatic drawings and persists the exact selection. A failed validation leaves edits intact.
4. Saving freezes the menu **before** anyone copies the link. `?created=1` only displays the copy panel on the saved page. Its removal from browser history makes a reload show the ordinary recipient view. A clipboard failure leaves the URL available for manual copying.
5. A copied `/c/<token>` URL opens in English by default. A localized URL renders directly. The recipient can read the challenge without waiting for client JavaScript. Language changes translate catalogue entries, not user text or illustrations. Starting from an existing challenge uses `?from=<token>`; invalid or unavailable sources fall back to a fresh form. Submitting a copy creates an independent challenge.

## Boundaries

- **One application.** Next.js App Router and TypeScript serve both the editor and recipient views. Server Components read data; a Server Action handles creation. Client Components handle editing, menus, clipboard and locale handoff. No separate API or identity service is needed.
- **One public database interface.** `src/db/index.ts` exports ordinary operations. The PostgreSQL driver and Drizzle stay in `src/db/`; operator routines are separate. The application uses a pooled connection with prepared statements disabled for transaction pooling. A function's filesystem and memory cannot hold durable challenges or shared quotas.
- **Stable references.** `data/ingredients.json` establishes canonical order and four-language names. Seeding validates and upserts by slug in one transaction; it never deletes old entries. Stored catalogue selections reference slugs, so a translation correction affects previously saved views. Custom names remain on the course ingredient rows. Do not recycle slugs or illustration IDs.
- **Integrity.** Challenge, ordered courses and ingredients commit together. Bound, unique positions, foreign keys, checks and migration-defined triggers protect the database too. The shared rate limiter reserves a slot in a separate transaction before the insert; a later storage failure can consume a slot. No public update or deletion path exists. Unknown and exceptionally removed links both produce a missing-page response.
- **Anonymous writes.** Require matching origin and destination. Hosting must supply trustworthy forwarding headers. A direct local development server can use loopback. A shared, salted IP digest plus UTC hour identifies the counter. Ten accepted reservations per hour deter abuse but can affect a shared network. This is pseudonymous processing, not anonymity.
- **Links are secrets.** Sixteen random bytes become 26 unpadded base32 characters. No login, intended-recipient check or routine expiry. Never log real URLs, tokens or `from` queries. Private/no-store, no-referrer and noindex headers and first-party assets limit accidental exposure, not forwarding. See [retention and exceptional removal](privacy-requests.md).

## Interface decisions

The design starts at phone width and uses two course columns from 768px. Keep tap targets at least 44px, focus visible and content readable at narrow widths. Language and illustration menus overlay nearby content without moving it; opening an ingredient picker expands its card. Keep only one ingredient picker open. Test dismissal, keyboard navigation, long names and both themes in context.

`src/app/globals.css` defines spacing, color, focus and motion tokens. Components own their CSS. The OS chooses the app theme; Storybook can select either. Motion respects reduced-motion preferences. The 24 drawings use inline SVG with shared rendering and a stable roster. No remote fonts or art requests are needed on a challenge page.

Use [creator](design/create.html), [ingredients](design/create-ingredients.html), [recipient](design/challenge.html) and [status](design/status.html) as visual references. The remaining [mockups](design/) show components and earlier alternatives. The [prototype gallery](../prototypes/cooking-challenge/index.html) is exploratory, not the shipped UI. Current behavior is exercised by the [tests](testing.md).
