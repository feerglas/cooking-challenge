import { expect } from "storybook/test";
import type { Locale } from "@/i18n/routing";
import { devices, messages, storyLocale } from "../../.storybook/fixtures";

export { storyLocale };

export function uiLabelsFor(locale: Locale) {
  return messages[locale].ui;
}

export function storyLabels(globals: Record<string, unknown>) {
  return uiLabelsFor(storyLocale(globals));
}

export async function expectNoHorizontalOverflow(canvasElement: HTMLElement) {
  const { scrollWidth, clientWidth } =
    canvasElement.ownerDocument.documentElement;
  await expect(
    scrollWidth,
    `Content must fit the ${clientWidth}px viewport`,
  ).toBeLessThanOrEqual(clientWidth);
}

type Size = { width: number; height: number };
const env = (import.meta as { env?: { MODE?: string; VITEST?: boolean } }).env;
// Both Vitest browser projects support resizing. In the interactive preview
// the user controls the viewport, so never import the test driver there.
const automated = env?.MODE === "test" || env?.VITEST === true;

export async function setTestViewport(width: number, height: number) {
  if (!automated) return false;
  const browser = await import("vitest/browser");
  await browser.page.viewport(width, height);
  return true;
}

export async function forEachViewport(
  check: (size: Size) => void | Promise<void>,
) {
  if (!automated) {
    await check({ width: window.innerWidth, height: window.innerHeight });
    return;
  }

  try {
    for (const { width, height } of devices) {
      await setTestViewport(width, height);
      await check({ width, height });
    }
  } finally {
    const [initial] = devices;
    await setTestViewport(initial.width, initial.height);
  }
}

export async function expectNoOverflowAtEveryViewport(
  canvasElement: HTMLElement,
) {
  await forEachViewport(() => expectNoHorizontalOverflow(canvasElement));
}
