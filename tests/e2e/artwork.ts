import type { Page } from "@playwright/test";

// The panel resizes the SVG root. Compare the drawing beneath it, keeping
// paint order and text but not attribute ordering or CSS serialization.
export function drawings(page: Page) {
  return page.locator(".cc-card svg").evaluateAll((roots) => {
    function shape(node: Node): unknown {
      if (!(node instanceof Element)) return [node.nodeType, node.nodeValue];
      const attributes = node
        .getAttributeNames()
        .sort()
        .map((name) => {
          const style =
            name === "style" &&
            (node instanceof SVGElement || node instanceof HTMLElement);
          return [name, style ? node.style.cssText : node.getAttribute(name)];
        });
      return [node.tagName, attributes, Array.from(node.childNodes, shape)];
    }
    return roots.map((root) =>
      JSON.stringify(Array.from(root.childNodes, shape)),
    );
  });
}
