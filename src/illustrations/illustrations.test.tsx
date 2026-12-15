import { readdirSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CHARACTER_IDS, washFor } from "./roster";
import { ILLUSTRATION_REGISTRY } from "./registry";

// The six characters doc-6 approved with the visual language, which the
// accepted roster must include (TASK-16 criterion 9).
const SIX_APPROVED = [
  "tomato",
  "mushroom",
  "pear",
  "basil",
  "pot",
  "lemon",
] as const;

const characterFiles = readdirSync(new URL(".", import.meta.url))
  .filter((file) => file.endsWith(".tsx") && file !== "illustrations.test.tsx")
  .map((file) => file.replace(".tsx", ""));

describe("the shipped character roster (TASK-16)", () => {
  it("holds exactly the twenty-four accepted ids, the six approved among them", () => {
    expect(CHARACTER_IDS).toHaveLength(24);
    for (const id of SIX_APPROVED) {
      expect(CHARACTER_IDS).toContain(id);
    }
  });

  it("matches the folder: one component file per roster id, nothing else", () => {
    expect([...characterFiles].sort()).toEqual([...CHARACTER_IDS].sort());
  });

  it("maps every roster id in the registry, and no id besides", () => {
    expect(Object.keys(ILLUSTRATION_REGISTRY).sort()).toEqual(
      [...CHARACTER_IDS].sort(),
    );
  });

  it("gives every roster position one of the three accepted washes", () => {
    for (const id of CHARACTER_IDS) {
      expect(["a", "b", "c"]).toContain(washFor(id));
    }
  });
});

describe("the artwork markup (TASK-16 criterion 10)", () => {
  it("renders each character inline as an svg, never an img or an external URL", () => {
    for (const id of CHARACTER_IDS) {
      const markup = renderToStaticMarkup(
        createElement(ILLUSTRATION_REGISTRY[id]),
      );
      expect(markup, id).toContain("<svg");
      expect(markup, id).not.toContain("<img");
      expect(markup, id).not.toMatch(/(?:src|href)="/);
      // No external CSS resources either: the artwork carries only
      // geometry and token references.
      expect(markup, id).not.toMatch(/url\(/);
    }
  });

  it("renders one character twice without a single element id, so nothing collides", () => {
    const twice = renderToStaticMarkup(
      createElement(
        "div",
        null,
        createElement(ILLUSTRATION_REGISTRY.toast),
        createElement(ILLUSTRATION_REGISTRY.toast),
      ),
    );
    expect(twice.match(/<svg/g)?.length).toBe(2);
    expect(twice).not.toContain('id="');
  });

  it("marks every character decorative, hidden from assistive technology", () => {
    for (const id of CHARACTER_IDS) {
      const markup = renderToStaticMarkup(
        createElement(ILLUSTRATION_REGISTRY[id]),
      );
      expect(markup, id).toContain('aria-hidden="true"');
    }
  });
});
