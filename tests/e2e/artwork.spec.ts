import { expect, test } from "@playwright/test";
import { drawings } from "./artwork";

test("character comparisons ignore size but detect different sprite cells and swatches", async ({
  page,
}) => {
  await page.setContent(`<article class="cc-menu-list">
    <div data-ingredient="tomato" style="width:100px;--swatch:red"></div>
    <div data-ingredient="tomato" style="width:200px;--swatch:red"></div>
    <div data-ingredient="tomato" style="background-position:20% 0;--swatch:red"></div>
    <div data-ingredient="tomato" style="--swatch:blue"></div>
  </article>`);
  const [reference, resized, moved, recolored] = await drawings(page);
  expect(reference).toBeTruthy();
  expect(resized).toBe(reference);
  expect(moved).not.toBe(reference);
  expect(recolored).not.toBe(reference);
});
