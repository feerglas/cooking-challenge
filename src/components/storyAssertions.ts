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
 * The acceptance criterion every component ticket carries: no story
 * overflows horizontally at the 360 px base viewport (doc-4). The
 * storybook Vitest projects pin the browser iframe to 360 x 800, so
 * calling this from a play function measures the criterion in each
 * locale project (en, de, fr, it) instead of presuming it.
 */
export async function expectNoHorizontalOverflow(canvasElement: HTMLElement) {
  const root = canvasElement.ownerDocument.documentElement;
  await expect(
    root.scrollWidth,
    `story overflows ${root.clientWidth}px horizontally`,
  ).toBeLessThanOrEqual(root.clientWidth);
}
