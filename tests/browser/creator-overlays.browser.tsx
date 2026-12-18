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
  const card = page.cards()[0];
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
  return within(page.screen.getByRole("banner")).getByRole("button");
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

function checkScrollRange(menu: HTMLElement) {
  const choices = within(menu).getAllByRole("radio");
  expect(choices).toHaveLength(25);
  expect(getComputedStyle(menu).overflowY).toBe("auto");
  expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
  menu.scrollTop = menu.scrollHeight;
  const last = bounds(choices[choices.length - 1]);
  expect(last.top).toBeGreaterThanOrEqual(bounds(menu).top - 1);
  expect(last.bottom).toBeLessThanOrEqual(bounds(menu).bottom + 1);
}

async function checkIllustrations(
  page: Creator,
  number: number,
  direction: "above" | "below",
) {
  const { card, illustration } = page.course(number);
  const trigger = illustration();
  const chooser = card.querySelector(".cc-chooser")!;
  const initialTop = bounds(trigger).top;
  const anchor = bounds(chooser);
  const unchanged = trackLayout(page);
  const menu = await openMenu(page, trigger, page.ui.illustration);
  const rect = bounds(menu);
  expect(bounds(trigger).top).toBeCloseTo(initialTop, 0);
  expect(bounds(chooser).height).toBeCloseTo(anchor.height, 0);
  expect(rect.left).toBeGreaterThanOrEqual(bounds(card).left - tolerance);
  expect(rect.right).toBeLessThanOrEqual(bounds(card).right + tolerance);
  if (direction === "above") {
    expect(rect.height).toBeGreaterThanOrEqual(128);
    expect(rect.bottom).toBeLessThanOrEqual(anchor.top + tolerance);
  } else {
    expect(rect.top).toBeCloseTo(anchor.bottom + gap, 0);
  }
  unchanged();
  checkScrollRange(menu);
  await dismiss(trigger, menu);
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

  it("scrolls the illustration choices independently below the field at every width", async () => {
    const page = await openCreator(locale);
    await forEachViewport(() => checkIllustrations(page, 1, "below"));
  });

  it("keeps both menus on screen after scrolling and at double zoom", async () => {
    const page = await openCreator(locale);
    const first = page.course();
    await atPhoneScales(async (zoom) => {
      if (zoom === 1) {
        const top = bounds(languageButton(page)).top;
        window.scrollTo(0, Math.min(48, Math.floor(top - gap)));
        expect(window.scrollY).toBeGreaterThan(0);
      }
      await checkLanguages(page);
      if (zoom === 1) {
        window.scrollTo(0, document.documentElement.scrollHeight);
      } else {
        const chooser = first.card.querySelector(".cc-chooser")!;
        window.scrollBy(0, Math.round(bounds(chooser).top - 16));
      }
      const trigger = bounds(first.illustration());
      expect(trigger.top).toBeGreaterThanOrEqual(0);
      expect(trigger.bottom).toBeLessThanOrEqual(window.innerHeight);
      await checkIllustrations(page, 1, "below");
    });
  });

  it("opens above a second course at the fold with room to reach the last option", async () => {
    const page = await openCreator(locale);
    await click(page.button(page.ui.addCourse));
    expect(page.cards()).toHaveLength(2);
    expect(
      page.container.querySelectorAll("fieldset .cc-chooser-trigger"),
    ).toHaveLength(2);
    const trigger = page.course(2).illustration();
    await atPhoneScales(async () => {
      const fold = window.innerHeight - gap;
      window.scrollBy(0, bounds(trigger).bottom - fold);
      expect(bounds(trigger).bottom).toBeCloseTo(fold, 0);
      expect(bounds(trigger).top).toBeGreaterThanOrEqual(0);
      await checkIllustrations(page, 2, "above");
    });
  });
});
