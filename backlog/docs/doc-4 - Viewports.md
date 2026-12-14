---
id: doc-4
title: Viewports
type: guide
created_date: '2026-12-13T07:25:13Z'
updated_date: '2026-12-13T07:25:13Z'
---
A viewport is a width at which the interface is designed, reviewed and tested. cooking-challenge is **mobile-first**: the narrowest viewport is the base case and every wider one is an enhancement, never a different, thinner product. "Works on a phone" must not mean "acceptable on a desktop"; every viewport below has to be usable and look intentional.

These five viewports are the definition. Whenever a ticket, a review or a Storybook preset says "every viewport", it means these.

| Name | Size (CSS pixels) | Why it is in the set |
| --- | --- | --- |
| Small phone | 360 × 800 | Common entry-level Android; the narrowest width worth supporting. |
| Phone | 390 × 844 | iPhone 14/15 logical size and the most likely recipient device. The reference for touch targets and type size. |
| Tablet portrait | 768 × 1024 | iPad in portrait; the width where two-column layouts may begin. |
| Laptop | 1280 × 800 | The most common desktop browser window. |
| Wide desktop | 1536 × 960 | The upper end; content must not stretch into unreadable line lengths. |

Heights are indicative: they describe the shape of the screen, not a rule. What matters is width, and whether the content still reads well when it is tall or short.

## Rules

- **Mobile-first CSS.** Base styles target the small phone; wider layouts are added with `min-width` breakpoints. Never start from a desktop layout and hide parts of it on small screens.
- **No horizontal scrolling** at any viewport, in any of the four languages. German and French labels are longer than English ones, so the narrow viewports are checked in every locale, not just in English.
- **Touch targets of at least 44 × 44 CSS pixels**, with adequate spacing, at every viewport. Nothing important depends on hover.
- **Body text of at least 16 pixels on phones**, so mobile browsers do not zoom on focus.
- **Readable measure on wide screens.** Text and forms stop growing and centre once the column would exceed about 65 characters.
- **Zoom to 200 % stays usable** (WCAG 1.4.4): no content is lost and nothing overlaps.
- **Layout is not the only difference.** A viewport may change the number of columns, not what the interface offers: every action available on a laptop is available on a phone.

## How this is enforced

- **Storybook** carries one preset per viewport above, named as in the table, and the Definition of Done (doc-2) requires every new or changed component to be rendered at all five.
- **Playwright** runs the create-and-share flow at the phone and laptop viewports at least.
- **Reviews** check the five viewports, not the reviewer's own window. A UX review that only saw one width is incomplete.

## Relation to Tailwind breakpoints

Tailwind's default breakpoints are 640, 768, 1024, 1280 and 1536 pixels. The viewport set deliberately samples below and above them: 360 and 390 sit under the first breakpoint, 768 and 1280 sit exactly on one, and 1536 sits on the last. That way both sides of every change are seen.
