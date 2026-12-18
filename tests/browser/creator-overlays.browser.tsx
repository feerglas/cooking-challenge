import { within } from "storybook/test";
import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import {
  click,
  escape,
  openCreator,
  pressOutside,
  type Creator,
} from "../setup/creator";
import {
  expectNoHorizontalOverflow,
  forEachViewport,
  setTestViewport,
} from "../setup/storyAssertions";

const gap = 8;
const tolerance = 0.5;
const bounds = (element: Element) => element.getBoundingClientRect();

function trackLayout(page: Creator) {
  const header = page.screen.getByRole("banner");
  const title = page.screen.getByRole("heading", { level: 1 });
  const card = page.course().card;
  const start = {
    header: bounds(header),
    title: bounds(title),
    card: bounds(card),
    height: document.documentElement.scrollHeight,
    scroll: window.scrollY,
  };
  return () => {
    expect(bounds(header).height).toBeCloseTo(start.header.height, 0);
    expect(bounds(header).bottom).toBeCloseTo(start.header.bottom, 0);
    expect(bounds(title).top).toBeCloseTo(start.title.top, 0);
    expect(bounds(card).top).toBeCloseTo(start.card.top, 0);
    expect(bounds(card).height).toBeCloseTo(start.card.height, 0);
    expect(document.documentElement.scrollHeight).toBe(start.height);
    expect(window.scrollY).toBe(start.scroll);
  };
}

async function openMenu(page: Creator, trigger: HTMLElement, name: string) {
  await click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  const menu = page.screen.getByRole("radiogroup", { name });
  expect(getComputedStyle(menu).position).toBe("absolute");
  const rect = bounds(menu);
  expect(rect.top).toBeGreaterThanOrEqual(-tolerance);
  expect(rect.left).toBeGreaterThanOrEqual(-tolerance);
  expect(rect.right).toBeLessThanOrEqual(window.innerWidth + tolerance);
  expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight + tolerance);
  await expectNoHorizontalOverflow(page.container);
  return menu;
}

async function dismiss(trigger: HTMLElement, menu: HTMLElement) {
  await escape();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(menu).not.toBeInTheDocument();
  expect(trigger).toHaveFocus();
}

function languageButton(page: Creator) {
  return within(page.screen.getByRole("banner")).getByRole("button", {
    name: new RegExp("^" + page.ui.language + ":"),
  });
}

async function checkLanguages(page: Creator) {
  const trigger = languageButton(page);
  const unchanged = trackLayout(page);
  const menu = await openMenu(page, trigger, page.ui.language);
  expect(bounds(menu).top).toBeCloseTo(bounds(trigger).bottom + gap, 0);
  expect(bounds(menu).right).toBeCloseTo(bounds(trigger).right, 0);
  expect(within(menu).getAllByRole("radio")).toHaveLength(4);
  expect(menu.contains(document.activeElement)).toBe(true);
  unchanged();
  await dismiss(trigger, menu);
  unchanged();

  const reopened = await openMenu(page, trigger, page.ui.language);
  await pressOutside(page.screen.getByRole("heading", { level: 1 }));
  expect(reopened).not.toBeInTheDocument();
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  unchanged();
}

// At 200% zoom a 360 x 800 device has half as many CSS pixels on each axis.
async function atPhoneScales(check: (zoom: number) => Promise<void>) {
  try {
    for (const zoom of [1, 2]) {
      expect(await setTestViewport(360 / zoom, 800 / zoom)).toBe(true);
      window.scrollTo(0, 0);
      await check(zoom);
    }
  } finally {
    window.scrollTo(0, 0);
    await setTestViewport(360, 800);
  }
}

describe.each(routing.locales)("Creator overlays (%s)", (locale) => {
  it("anchors languages to the header through Escape and outside dismissal at every width", async () => {
    const page = await openCreator(locale);
    await forEachViewport(() => checkLanguages(page));
  });

  it("keeps languages and the removal confirmation usable at double zoom", async () => {
    const page = await openCreator(locale);
    await atPhoneScales(async () => {
      await checkLanguages(page);
      await click(page.button(page.ui.removeCourse));
      const modal = page.screen.getByRole("dialog");
      expect(modal.contains(document.activeElement)).toBe(true);
      expect(bounds(modal).right).toBeLessThanOrEqual(window.innerWidth);
      expect(bounds(modal).bottom).toBeLessThanOrEqual(window.innerHeight);
      await click(page.button(page.ui.cancel));
      expect(modal).not.toBeInTheDocument();
      expect(page.cards()).toHaveLength(1);
    });
  });
});
