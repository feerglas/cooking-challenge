# Interaction design

Use familiar behaviour for familiar controls. A person opening a language dropdown should not lose their place in the form underneath it. An accordion, by contrast, deliberately makes room for more content. Design the transition, not just the two endpoints.

## Choose a pattern

`ux` starts with the user's goal: navigate, select a value, reveal content or run an action? Prefer native controls or a proven project component when they fit. Check the actual behaviour of reused components in their new surroundings.

For a new or changed pattern, compare a relevant established design system with the matching [W3C accessibility pattern](https://www.w3.org/WAI/ARIA/apg/patterns/). Link both in the UX spec and say which behaviour each informed. For example, [Carbon's dropdown guidance](https://carbondesignsystem.com/components/dropdown/usage/#universal-behaviors) covers placement and scrolling; [disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) describes showing and hiding, not placement. For language navigation, consider [a disclosure with links](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/) rather than assuming every dropdown is a menu or radio group.

Other starting points: [Material](https://m3.material.io/components), [Apple](https://developer.apple.com/design/human-interface-guidelines/) for platform conventions, [GOV.UK](https://design-system.service.gov.uk/components/) for forms and [NN/g](https://www.nngroup.com/articles/ten-usability-heuristics/) for usability. Research the relevant pattern, not every library. Keep our visual identity. Document departures with the alternative, concrete user benefit, trade-off and test. Surface conflicts with approved work to the PO before changing it.

## Defaults

- **Dropdowns and autocomplete:** anchor a temporary panel above the page content. Opening and closing must not move neighbours or scroll the page. Keep it inside the viewport, flip or constrain it near edges and scroll long results internally. Support dismissal without committing a choice. Distinguish navigating suggestions from accepting one.
- **Accordions and inline editors:** expand in flow when the revealed content is part of the task. Keep the trigger predictable and the user's input intact.
- **Tooltips:** overlay without displacement, work on focus as well as hover, and dismiss with Escape. Never hide essential instructions behind hover.
- **Modal dialogs:** use only for a task that requires interruption. Move focus inside, keep background controls inactive, provide a clear exit and restore focus to a logical destination.
- **Forms and feedback:** preserve valid input on errors, associate messages with fields and make recovery obvious. Reserve space for loading where practical, announce progress and prevent accidental duplicate submissions.
- **Actions:** distinguish buttons, links, selected and disabled states. Provide visible keyboard focus, pointer and touch feedback; never rely on cursor or colour alone. Offer undo or proportionate confirmation for destructive changes.

## Specify the interaction

For each changed interaction, include a short **Interaction behaviour** section in the UX design. Link unchanged rules instead of copying them. Describe the trigger, visible result and what must stay still; selection versus cancellation; keyboard, focus and touch; scrolling, edge collisions, long translations, zoom and failure recovery as relevant. Give a measurable example for the developer to turn into an acceptance criterion.

When mockups are required, show the same screen before and during the interaction with the same surroundings, content and scale. Include the narrow, long-label and edge cases that could change the outcome. Separate static states are fine. Show what sits behind an overlay; an isolated expanded control cannot demonstrate page stability.

## Verify in the browser

Use a real page or a composed story with realistic neighbours, not just the isolated control. Exercise the changed transition with the project's browser tests across the five doc-4 widths and four locales. Check keyboard and pointer paths, touch, focus, clipping, reachability and recovery as applicable. Include a short viewport, a scrolled page and 200% zoom for placement-sensitive controls; record manual checks separately.

**Regression example — language dropdown:**

1. With fonts and layout stable, measure the closed header height, following heading's position, page scroll offset and document height. Use `getBoundingClientRect()` in the browser or [Playwright bounding boxes](https://playwright.dev/docs/api/class-locator#locator-bounding-box).
2. Open the dropdown. While it is visibly open, assert those measurements are unchanged, the panel is reachable above surrounding content and no horizontal overflow appears. Check the last option near a viewport edge. Testing overflow only after closing misses the defect.
3. Dismiss with Escape and verify focus returns to the trigger, selection is unchanged and geometry still matches. Repeat with outside interaction, respecting the clicked target's focus. Separately verify choosing a language works; translated text may legitimately reflow.

Record the revision, page or story, steps, test name, matrix and results in the ticket, including actual before/open/after measurements for layout claims. Capture representative [viewport screenshots](https://playwright.dev/docs/screenshots) in matching pairs under `.design-previews/` using fictional data only. Never send private inputs, share links or credentials. Keep PNGs out of Git; record reproducible results, not just ephemeral paths.

`ux` independently reports **conformity** and **usability** in one review. Look for surprising movement, hidden actions, unnecessary steps, lost context and inconsistent controls even when the build matches the approved reference. State what was measured and what was actually seen. If image input is unavailable, use browser evidence for objective claims and request PO inspection for unresolved visual questions. Never infer a visual pass. Record recurring failures as `Lesson:` comments and propose the missing default and regression check at retrospective.
