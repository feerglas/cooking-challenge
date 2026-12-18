import type { Page } from "@playwright/test";

// The receipt and viewer scale the same sprite to different sizes.
export function drawings(page: Page) {
  return page.locator(".cc-menu-list [data-ingredient]").evaluateAll((nodes) =>
    nodes.map((node) => {
      const css = getComputedStyle(node);
      return [
        node.getAttribute("data-ingredient"),
        css.backgroundImage,
        css.backgroundPosition,
        css.getPropertyValue("--swatch"),
      ].join("|");
    }),
  );
}
