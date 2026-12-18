import { expect, test } from "@playwright/test";
import { drawings } from "./artwork";

test("the illustration comparison ignores formatting but detects geometry and color changes", async ({
  page,
}) => {
  await page.setContent(`<article class="cc-card">
    <svg width="100"><path d="M1 2h4" style="fill:var(--pen)" /></svg>
    <svg width="200"><path style="fill: var(--pen);" d="M1 2h4" /></svg>
    <svg><path d="M1 2h5" style="fill:var(--pen)" /></svg>
    <svg><path d="M1 2h4" style="fill:var(--cream)" /></svg>
  </article>`);
  const [reference, formatted, moved, recolored] = await drawings(page);
  expect(reference).toBeTruthy();
  expect(formatted).toBe(reference);
  expect(moved).not.toBe(reference);
  expect(recolored).not.toBe(reference);
});
