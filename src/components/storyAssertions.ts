import { expect } from "storybook/test";

import de from "../../messages/de.json";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import it from "../../messages/it.json";
import type { Locale } from "../i18n/routing";

const catalogues = { de, en, fr, it } as const satisfies Record<
  Locale,
  unknown
>;

/**
 * The ui labels of one locale, straight from its catalogue file, so
 * play functions can assert the rendered labels for whichever locale
 * the run (or the toolbar) selected.
 */
export function uiLabelsFor(locale: Locale) {
  return catalogues[locale].ui;
}

/**
 * No horizontal overflow at the current width: the story document must
 * not scroll sideways wherever it is being judged.
 */
export async function expectNoHorizontalOverflow(canvasElement: HTMLElement) {
  const root = canvasElement.ownerDocument.documentElement;
  await expect(
    root.scrollWidth,
    `story overflows ${root.clientWidth}px horizontally`,
  ).toBeLessThanOrEqual(root.clientWidth);
}

// The five viewports of doc-4. The automated runs pin the browser
// instance to the base case (360 x 800); the four wider ones are
// applied by resizing the story's own iframe through the Vitest
// browser API, which keeps the true layout width while scaling the
// wrapper to fit the physical window.
const doc4Viewports = [
  { width: 360, height: 800 }, // small phone, the base case
  { width: 390, height: 844 }, // phone
  { width: 768, height: 1024 }, // tablet portrait
  { width: 1280, height: 800 }, // laptop
  { width: 1536, height: 960 }, // wide desktop
] as const;

/**
 * Resizes the story iframe to one doc-4 viewport. Outside the Vitest
 * browser runner - interactive Storybook, say - there is nothing to
 * resize: the reviewer flips the viewport presets by hand instead, and
 * this returns false so the caller falls back to judging the width
 * that is already on screen.
 */
async function resizeTesterViewport(width: number, height: number) {
  const environment = (
    import.meta as { env?: { VITEST?: boolean; MODE?: string } }
  ).env;
  // Storybook's test runner sets VITEST; the route browser project sets
  // MODE=test without VITEST. Interactive Storybook runs in development
  // or production mode, where there is no Vitest browser page to resize.
  if (environment?.VITEST !== true && environment?.MODE !== "test") {
    return false;
  }

  const { page } = await import("vitest/browser");
  await page.viewport(width, height);
  return true;
}

/**
 * Resizes the browser viewport to an arbitrary CSS size under the Vitest
 * browser runner; returns false in interactive Storybook, where the
 * caller should test whatever is on screen.
 */
export async function setTestViewport(width: number, height: number) {
  return resizeTesterViewport(width, height);
}

/**
 * Walks the five doc-4 viewports in order, running the callback at each.
 * Under the Vitest browser runner it resizes the browser viewport and
 * then restores the base case even when an assertion fails;
 * interactively it runs once at the current window size.
 */
export async function forEachDoc4Viewport(
  run: (viewport: { width: number; height: number }) => Promise<void> | void,
) {
  if (
    !(await resizeTesterViewport(
      doc4Viewports[0].width,
      doc4Viewports[0].height,
    ))
  ) {
    await run({ width: window.innerWidth, height: window.innerHeight });
    return;
  }

  try {
    for (const viewport of doc4Viewports) {
      await resizeTesterViewport(viewport.width, viewport.height);
      await run(viewport);
    }
  } finally {
    // Leave the iframe at the instance's base size for the next story.
    await resizeTesterViewport(doc4Viewports[0].width, doc4Viewports[0].height);
  }
}

/**
 * The acceptance criterion every component ticket carries: no story
 * overflows horizontally at any of the five doc-4 viewports. Under the
 * Vitest browser runner this walks the story through all five widths
 * and asserts the layout at each, then restores the base case for the
 * next story; interactively it asserts whatever preset is on screen.
 * Each locale project (en, de, fr, it) runs this, so the German and
 * French cases of the criterion are measured, not presumed.
 */
export async function expectNoOverflowAtEveryViewport(
  canvasElement: HTMLElement,
) {
  await forEachDoc4Viewport(async () => {
    await expectNoHorizontalOverflow(canvasElement);
  });
}
