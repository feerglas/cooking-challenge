import { globSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { ILLUSTRATION_REGISTRY } from "@/illustrations/registry";
import {
  CHARACTER_IDS,
  CHARACTER_WASHES,
  washFor,
} from "@/illustrations/roster";

it("keeps the chooser order and background of each saved character", () => {
  const rows = [
    ["tomato mushroom pear basil pot lemon", "abcabc"],
    ["toast carrot peas egg berry dumpling", "bcabca"],
    ["cherries pancakes avocado kettle croissant broccoli", "cabcab"],
    ["melon bowl garlic taco apple cupcake", "abcabc"],
  ];
  expect(CHARACTER_IDS).toEqual(rows.flatMap(([ids]) => ids.split(" ")));
  expect(CHARACTER_WASHES).toEqual(rows.flatMap(([, wash]) => wash.split("")));
  expect(CHARACTER_IDS.map(washFor)).toEqual(CHARACTER_WASHES);
});

it("ships one module and one distinct drawing for every ID", () => {
  const files = globSync("*.tsx", {
    cwd: new URL("../../../src/illustrations/", import.meta.url),
    exclude: ["*.test.tsx"],
  });
  const ids = CHARACTER_IDS.toSorted();
  expect(files.sort()).toEqual(ids.map((id) => `${id}.tsx`));
  expect(Object.keys(ILLUSTRATION_REGISTRY).sort()).toEqual(ids);

  const drawings = Object.values(ILLUSTRATION_REGISTRY).map((Drawing) =>
    renderToStaticMarkup(<Drawing />),
  );
  expect(new Set(drawings).size).toBe(ids.length);
});

it.each(CHARACTER_IDS)("renders %s as repeatable decorative SVG", (id) => {
  const Drawing = ILLUSTRATION_REGISTRY[id];
  const markup = renderToStaticMarkup(
    <>
      <Drawing />
      <Drawing className="cc-art-thumb cc-wash-b" />
    </>,
  );

  const roots = markup.match(/<svg\b[^>]*>/g) ?? [];
  expect(roots).toHaveLength(2);
  expect(roots[0]).toContain('class="cc-art"');
  expect(roots[1]).toContain('class="cc-art cc-art-thumb cc-wash-b"');
  for (const root of roots) {
    expect(root).toContain('viewBox="0 0 160 100"');
    expect(root).toContain('aria-hidden="true"');
    expect(root).toContain('focusable="false"');
  }
  expect(markup).toContain("<path ");
  expect(markup).not.toMatch(
    /<(?:img|image|use)\b|\b(?:id|href|src)=|url\s*\(/i,
  );
});
