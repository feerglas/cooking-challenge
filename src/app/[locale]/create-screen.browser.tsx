import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import deMessages from "../../../messages/de.json";
import enMessages from "../../../messages/en.json";
import frMessages from "../../../messages/fr.json";
import itMessages from "../../../messages/it.json";
import {
  expectNoHorizontalOverflow,
  expectNoOverflowAtEveryViewport,
  forEachDoc4Viewport,
  setTestViewport,
  uiLabelsFor,
} from "@/components/storyAssertions";
import type { Locale } from "@/i18n/routing";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";

const mocks = vi.hoisted(() => {
  return {
    catalogueRows: {
      categories: [
        {
          slug: "vegetables",
          names: {
            en: "Vegetables",
            de: "Gemüse",
            fr: "Légumes",
            it: "Verdure",
          },
        },
        {
          slug: "fruits",
          names: { en: "Fruits", de: "Obst", fr: "Fruits", it: "Frutta" },
        },
      ],
      ingredients: [
        {
          slug: "tomato",
          categorySlug: "vegetables",
          names: {
            en: "Tomato",
            de: "Tomate",
            fr: "Tomate",
            it: "Pomodoro",
          },
        },
        {
          slug: "carrot",
          categorySlug: "vegetables",
          names: {
            en: "Carrot",
            de: "Karotte",
            fr: "Carotte",
            it: "Carota",
          },
        },
        {
          slug: "apple",
          categorySlug: "fruits",
          names: { en: "Apple", de: "Apfel", fr: "Pomme", it: "Mela" },
        },
      ],
    },
    actionHarness: {
      handler: async (
        previous: unknown,
        formData: FormData,
      ): Promise<unknown> => {
        void previous;
        void formData;
        return { status: "idle" };
      },
      captured: [] as Array<{ payload: unknown; locale: string }>,
      failWithRateLimit: false,
      hold: false,
      release: null as null | (() => void),
    },
    failCatalogue: false,
    sharedChallenge: null as null | {
      shareToken: string;
      createdAt: Date;
      courses: Array<{
        name: string;
        position: number;
        illustrationId: string;
        ingredients: Array<{
          position: number;
          catalogueSlug: string | null;
          name: string | null;
        }>;
      }>;
    },
  };
});

vi.mock("@/db", () => ({
  getCatalogue: async () => {
    if (mocks.failCatalogue) {
      throw new Error("catalogue unavailable");
    }
    return mocks.catalogueRows;
  },
  getChallengeByShareToken: async () => mocks.sharedChallenge,
}));

vi.mock("@/challenges/actions", () => ({
  createChallengeAction: (previous: unknown, formData: FormData) =>
    mocks.actionHarness.handler(previous, formData),
}));

vi.mock("next/server", () => ({
  connection: async () => undefined,
}));

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("not-found");
  },
}));

vi.mock("next-intl/server", async () => {
  const { createTranslator } = await import("next-intl");
  const messages = {
    en: (await import("../../../messages/en.json")).default,
    de: (await import("../../../messages/de.json")).default,
    fr: (await import("../../../messages/fr.json")).default,
    it: (await import("../../../messages/it.json")).default,
  };
  type LocaleKey = keyof typeof messages;
  return {
    setRequestLocale: () => {},
    getTranslations: async ({
      locale,
      namespace,
    }: {
      locale: LocaleKey;
      namespace: "ui";
    }) =>
      createTranslator({
        locale,
        messages: messages[locale],
        namespace,
      }),
  };
});

vi.mock("@/i18n/navigation", async () => {
  const React = await import("react");
  return {
    Link: ({
      href,
      locale,
      children,
      className,
    }: {
      href: string;
      locale?: string;
      children: React.ReactNode;
      className?: string;
    }) =>
      React.createElement(
        "a",
        {
          href: `/${locale ?? "en"}${href === "/" ? "" : href}`,
          className,
        },
        children,
      ),
    usePathname: () => "/",
    useRouter: () => ({ push: () => {} }),
    redirect: () => {},
  };
});

import LocalePage from "./(creator)/page";
import Loading from "./(creator)/loading";

import "../globals.css";

const messagesByLocale = {
  en: enMessages,
  de: deMessages,
  fr: frMessages,
  it: itMessages,
} as const;

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

type Mounted = { root: Root; container: HTMLDivElement };
let mounted: Mounted[] = [];

async function mount(element: ReactElement, locale: Locale) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <NextIntlClientProvider
        locale={locale}
        messages={messagesByLocale[locale]}
      >
        <SiteLayout>{element}</SiteLayout>
      </NextIntlClientProvider>,
    );
  });
  mounted.push({ root, container });
  return container;
}

async function unmountAll() {
  for (const { root, container } of mounted) {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  }
  mounted = [];
}

async function click(element: Element) {
  await act(async () => {
    (element as HTMLElement).click();
  });
}

async function typeInto(input: HTMLInputElement, value: string) {
  await act(async () => {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function pressKey(key: string) {
  await act(async () => {
    const target =
      (document.activeElement as HTMLElement | null) ?? document.body;
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  });
}

async function pointerDown(target: Element) {
  await act(async () => {
    target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  });
}

function layoutSnapshot(container: HTMLElement) {
  const header = container.querySelector("header")!;
  const heading = container.querySelector("h1")!;
  const card = container.querySelector("fieldset.cc-card")!;
  const headerRect = header.getBoundingClientRect();
  const headingRect = heading.getBoundingClientRect();
  const cardRect = card.getBoundingClientRect();
  return {
    headerHeight: headerRect.height,
    headerBottom: headerRect.bottom,
    headingTop: headingRect.top,
    cardTop: cardRect.top,
    cardHeight: cardRect.height,
    scrollHeight: document.documentElement.scrollHeight,
    scrollY: window.scrollY,
  };
}

function expectSameLayout(
  before: ReturnType<typeof layoutSnapshot>,
  after: ReturnType<typeof layoutSnapshot>,
) {
  expect(after.headerHeight).toBeCloseTo(before.headerHeight, 0);
  expect(after.headerBottom).toBeCloseTo(before.headerBottom, 0);
  expect(after.headingTop).toBeCloseTo(before.headingTop, 0);
  expect(after.cardTop).toBeCloseTo(before.cardTop, 0);
  expect(after.cardHeight).toBeCloseTo(before.cardHeight, 0);
  expect(after.scrollHeight).toBe(before.scrollHeight);
  expect(after.scrollY).toBe(before.scrollY);
}

async function waitFor(check: () => void) {
  const deadline = Date.now() + 2000;
  for (;;) {
    try {
      check();
      return;
    } catch (error) {
      if (Date.now() > deadline) {
        throw error;
      }
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 10));
      });
    }
  }
}

function buttonByText(root: ParentNode, text: string): HTMLButtonElement {
  const match = [...root.querySelectorAll<HTMLButtonElement>("button")].find(
    (button) => button.textContent?.replace(/\s+/g, " ").trim() === text,
  );
  if (!match) {
    throw new Error(`button "${text}" not found`);
  }
  return match;
}

function buttonStartingWith(root: ParentNode, text: string): HTMLButtonElement {
  const match = [...root.querySelectorAll<HTMLButtonElement>("button")].find(
    (button) => button.textContent?.trim().startsWith(text),
  );
  if (!match) {
    throw new Error(`button starting with "${text}" not found`);
  }
  return match;
}

function installActionMock() {
  mocks.actionHarness.handler = async (
    _previous: unknown,
    formData: FormData,
  ) => {
    const payload = JSON.parse(String(formData.get("payload"))) as {
      courses: Array<{
        name: string;
        illustration: string;
        ingredients: Array<{
          kind: "catalogue" | "custom";
          slug?: string;
          name?: string;
        }>;
      }>;
    };
    const locale = String(formData.get("locale")) as Locale;
    mocks.actionHarness.captured.push({ payload, locale });
    const ui = messagesByLocale[locale].ui;
    if (mocks.actionHarness.hold) {
      return await new Promise((resolve) => {
        mocks.actionHarness.release = () =>
          resolve({ status: "error", formError: ui.rateLimitError });
      });
    }
    if (mocks.actionHarness.failWithRateLimit) {
      return { status: "error", formError: ui.rateLimitError };
    }
    if (payload.courses.length === 0) {
      return { status: "error", formError: ui.addAtLeastOneCourse };
    }
    const courseErrors = payload.courses.map((course) => {
      const errors: { nameError?: string; ingredientError?: string } = {};
      if (course.name.trim() === "") {
        errors.nameError = ui.courseNameError;
      }
      if (course.ingredients.length === 0) {
        errors.ingredientError = ui.courseIngredientError;
      }
      return errors;
    });
    if (
      courseErrors.some((errors) => errors.nameError || errors.ingredientError)
    ) {
      return { status: "error", courseErrors };
    }
    // The real action navigates away (actions.test.ts and check-sharing.mjs).
    // Leave this form mounted to check the submitted data before navigation.
    return { status: "idle" };
  };
}

beforeEach(() => {
  mocks.actionHarness.captured = [];
  mocks.actionHarness.failWithRateLimit = false;
  mocks.actionHarness.hold = false;
  mocks.actionHarness.release = null;
  mocks.failCatalogue = false;
  installActionMock();
});

afterEach(async () => {
  await unmountAll();
});

describe("creator privacy instructions (TASK-41)", () => {
  it("keeps guidance beside the heading and a reminder by submit, including validation and empty states", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const container = await mount(
        await LocalePage({ params: Promise.resolve({ locale }) }),
        locale,
      );
      const check = async () => {
        const info = container.querySelector<HTMLButtonElement>(
          "h1 + .cc-tooltip button",
        )!;
        expect(info.getAttribute("aria-label")).toBe(labels.creatorHelp);
        const warning = container.querySelectorAll<HTMLElement>(
          ".cc-tooltip [role=tooltip]",
        );
        expect(warning).toHaveLength(1);
        expect(warning[0].textContent).toBe(
          `${labels.entryWarning}\n\n${labels.safetyWarning}`,
        );
        expect(info.getAttribute("aria-describedby")).toBe(warning[0].id);
        expect(warning[0].hidden).toBe(true);
        await click(info);
        expect(warning[0].hidden).toBe(false);
        await pressKey("Escape");
        expect(warning[0].hidden).toBe(true);
        expect(container.querySelector('form a[href*="/legal"]')).toBeNull();
        expect(
          warning[0].compareDocumentPosition(container.querySelector("form")!) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        const note = container.querySelector(".cc-create-note")!;
        expect(note.textContent).toBe(
          `${labels.freezeNote} ${labels.sharingNotice}`,
        );
        expect(
          note.compareDocumentPosition(buttonByText(container, labels.create)) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
          container.querySelector(
            'input[type="checkbox"], dialog, [role="dialog"]',
          ),
        ).toBeNull();
        await expectNoOverflowAtEveryViewport(container);
      };
      await check();
      await click(buttonByText(container, labels.create));
      await waitFor(() =>
        expect(container.textContent).toContain(labels.courseNameError),
      );
      await check();
      await click(buttonByText(container, labels.removeCourse));
      expect(container.textContent).toContain(labels.noCourses);
      await check();
      await click(buttonByText(container, labels.addCourse));
      await click(buttonByText(container, labels.addCourse));
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(2);
      await check();
      await unmountAll();
    }
  });
});

describe("the create route at the five doc-4 viewports in four locales (TASK-25 AC #7)", () => {
  it("renders the composed screen and the expanded chooser without overflow", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      expect(container.querySelector("h1")?.textContent).toBe(
        labels.createHeading,
      );
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(1);
      const chooser = container.querySelector("fieldset .cc-chooser-trigger");
      expect(chooser).not.toBeNull();
      await expectNoOverflowAtEveryViewport(container);

      await click(chooser!);
      await waitFor(() => {
        expect(container.querySelectorAll(".cc-chooser-option").length).toBe(
          25,
        );
      });
      await expectNoOverflowAtEveryViewport(container);
      await unmountAll();
    }
  });

  it("renders the loading skeleton per doc-5/status.html without overflow in four locales", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const container = await mount(createElement(Loading), locale);
      const main = container.querySelector("main");
      expect(main?.getAttribute("aria-busy")).toBeNull();
      const busy = container.querySelector('[aria-busy="true"]');
      expect(busy).not.toBeNull();
      expect(
        container.querySelector("header")?.closest('[aria-busy="true"]'),
      ).toBeNull();
      expect(container.querySelector(".cc-skeleton-intro")).toBeNull();
      expect(container.querySelectorAll(".cc-skeleton-card")).toHaveLength(3);
      expect(container.textContent).toContain(labels.loading);
      await expectNoOverflowAtEveryViewport(container);
      await unmountAll();
    }
  });

  it("renders the localized catalogue load failure with its retry link and no form", async () => {
    mocks.failCatalogue = true;
    try {
      for (const locale of ["en", "de", "fr", "it"] as const) {
        const labels = uiLabelsFor(locale);
        const element = await LocalePage({
          params: Promise.resolve({ locale }),
        });
        const container = await mount(element, locale);
        expect(container.textContent).toContain(labels.catalogueLoadError);
        expect(container.querySelector("form")).toBeNull();
        const retry =
          container.querySelector<HTMLAnchorElement>(".cc-create-retry");
        expect(retry?.textContent).toBe(labels.retry);
        expect(retry?.getAttribute("href")).toBe(`/${locale}`);
        await expectNoOverflowAtEveryViewport(container);
        await unmountAll();
      }
    } finally {
      mocks.failCatalogue = false;
    }
  });
});

describe("creator view overlay menus and reworked picker (TASK-33)", () => {
  it("positions the language menu absolutely without shifting layout at five viewports in four locales", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      const disclosure =
        container.querySelector<HTMLButtonElement>(".cc-switch-button")!;
      expect(disclosure).not.toBeNull();

      await forEachDoc4Viewport(async () => {
        if (disclosure.getAttribute("aria-expanded") === "true") {
          await pressKey("Escape");
        }
        const before = layoutSnapshot(container);
        await click(disclosure);
        await waitFor(() => {
          expect(disclosure.getAttribute("aria-expanded")).toBe("true");
          expect(container.querySelector(".cc-switch-menu")).not.toBeNull();
        });
        const menu = container.querySelector<HTMLElement>(".cc-switch-menu")!;
        expect(getComputedStyle(menu).position).toBe("absolute");
        const menuRect = menu.getBoundingClientRect();
        const triggerRect = disclosure.getBoundingClientRect();
        expect(menuRect.top).toBeCloseTo(triggerRect.bottom + 8, 0);
        expect(menuRect.right).toBeCloseTo(triggerRect.right, 0);
        expect(menuRect.left).toBeGreaterThanOrEqual(-0.5);
        expect(menuRect.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
        expect(menuRect.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
          document.documentElement.clientWidth,
        );
        expect(menu.querySelectorAll(".cc-switch-option")).toHaveLength(4);
        await waitFor(() => {
          expect(menu.contains(document.activeElement)).toBe(true);
        });
        expectSameLayout(before, layoutSnapshot(container));

        await pressKey("Escape");
        await waitFor(() => {
          expect(disclosure.getAttribute("aria-expanded")).toBe("false");
        });
        expect(container.querySelector(".cc-switch-menu")).toBeNull();
        expect(document.activeElement).toBe(disclosure);
        expectSameLayout(before, layoutSnapshot(container));

        // Outside tap still dismisses without moving anything.
        await click(disclosure);
        await waitFor(() => {
          expect(container.querySelector(".cc-switch-menu")).not.toBeNull();
        });
        await pointerDown(container.querySelector("h1")!);
        await waitFor(() => {
          expect(container.querySelector(".cc-switch-menu")).toBeNull();
        });
        expect(disclosure.getAttribute("aria-expanded")).toBe("false");
        expectSameLayout(before, layoutSnapshot(container));
      });
      await unmountAll();
    }
  });

  it("positions and scroll-caps the illustration list without shift at five viewports in four locales", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      const trigger = container.querySelector<HTMLButtonElement>(
        "fieldset .cc-chooser-trigger",
      )!;
      const chooser = container.querySelector<HTMLElement>(".cc-chooser")!;
      const card = container.querySelector<HTMLElement>("fieldset.cc-card")!;
      expect(trigger).not.toBeNull();

      await forEachDoc4Viewport(async () => {
        if (trigger.getAttribute("aria-expanded") === "true") {
          await pressKey("Escape");
        }
        const before = layoutSnapshot(container);
        const triggerBefore = trigger.getBoundingClientRect();
        const chooserBefore = chooser.getBoundingClientRect();
        await click(trigger);
        await waitFor(() => {
          expect(container.querySelectorAll(".cc-chooser-option")).toHaveLength(
            25,
          );
        });
        const list = container.querySelector<HTMLElement>(
          ".cc-chooser-options",
        )!;
        const style = getComputedStyle(list);
        expect(style.position).toBe("absolute");
        expect(style.overflowY).toBe("auto");
        const triggerAfter = trigger.getBoundingClientRect();
        const chooserAfter = chooser.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        expect(triggerAfter.top).toBeCloseTo(triggerBefore.top, 0);
        expect(chooserAfter.height).toBeCloseTo(chooserBefore.height, 0);
        expect(listRect.top).toBeCloseTo(chooserBefore.bottom + 8, 0);
        expect(listRect.left).toBeGreaterThanOrEqual(cardRect.left - 0.5);
        expect(listRect.right).toBeLessThanOrEqual(cardRect.right + 0.5);
        expect(listRect.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
          document.documentElement.clientWidth,
        );
        expectSameLayout(before, layoutSnapshot(container));

        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
        list.scrollTop = list.scrollHeight;
        const options = [
          ...container.querySelectorAll<HTMLButtonElement>(
            ".cc-chooser-option",
          ),
        ];
        const lastRect = options[options.length - 1].getBoundingClientRect();
        const scrolledRect = list.getBoundingClientRect();
        expect(lastRect.top).toBeGreaterThanOrEqual(scrolledRect.top - 1);
        expect(lastRect.bottom).toBeLessThanOrEqual(scrolledRect.bottom + 1);

        await pressKey("Escape");
        await waitFor(() => {
          expect(trigger.getAttribute("aria-expanded")).toBe("false");
        });
        expect(container.querySelector(".cc-chooser-options")).toBeNull();
        expect(document.activeElement).toBe(trigger);
        expectSameLayout(before, layoutSnapshot(container));
      });
      await unmountAll();
    }
  });

  it("renders the reworked ingredient chooser with pointer controls at five viewports in four locales", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      await click(buttonStartingWith(container, labels.addIngredients));
      await waitFor(() => {
        expect(container.querySelector(".cc-picker")).not.toBeNull();
      });
      const picker = container.querySelector<HTMLElement>(".cc-picker")!;
      expect(picker.textContent).toContain(labels.pickerHint);
      const search = picker.querySelector<HTMLInputElement>(
        'input[type="search"]',
      )!;
      const hint = picker.querySelector<HTMLElement>(".cc-picker-hint")!;
      const ownLabel = picker.querySelector<HTMLElement>(".cc-picker-own")!;
      const custom = picker.querySelector<HTMLElement>(".cc-picker-custom")!;
      const group = picker.querySelector<HTMLElement>(".cc-picker-group")!;
      const follows = (first: Node, second: Node) =>
        Boolean(
          first.compareDocumentPosition(second) &
          Node.DOCUMENT_POSITION_FOLLOWING,
        );
      expect(follows(search, hint)).toBe(true);
      expect(follows(hint, ownLabel)).toBe(true);
      expect(follows(ownLabel, custom)).toBe(true);
      expect(follows(custom, group)).toBe(true);
      const tiles = [
        ...picker.querySelectorAll<HTMLButtonElement>(
          "button.cc-picker-option",
        ),
      ];
      expect(tiles).toHaveLength(3);
      for (const tile of tiles) {
        expect(tile.getAttribute("aria-pressed")).toBe("false");
      }

      const interactive = [
        ...container.querySelectorAll<HTMLElement>(
          'button:not(:disabled):not([aria-disabled="true"]), a[href]',
        ),
      ];
      expect(interactive.length).toBeGreaterThan(0);
      for (const control of interactive) {
        expect(getComputedStyle(control).cursor).toBe("pointer");
      }
      const customInput = custom.querySelector<HTMLInputElement>("input")!;
      expect(getComputedStyle(customInput).cursor).not.toBe("pointer");
      const addButton = custom.querySelector<HTMLButtonElement>("button")!;
      expect(addButton.disabled).toBe(true);
      expect(getComputedStyle(addButton).cursor).not.toBe("pointer");

      await forEachDoc4Viewport(async () => {
        await expectNoHorizontalOverflow(container);
      });
      await unmountAll();
    }
  });

  it("keeps both overlays within the viewport on a scrolled page and at 200% zoom", async () => {
    const expectLanguageOverlay = async (
      container: HTMLElement,
      disclosure: HTMLButtonElement,
    ) => {
      if (disclosure.getAttribute("aria-expanded") === "true") {
        await pressKey("Escape");
      }
      const before = layoutSnapshot(container);
      await click(disclosure);
      await waitFor(() => {
        expect(container.querySelector(".cc-switch-menu")).not.toBeNull();
      });
      const menu = container.querySelector<HTMLElement>(".cc-switch-menu")!;
      const menuRect = menu.getBoundingClientRect();
      const triggerRect = disclosure.getBoundingClientRect();
      expect(getComputedStyle(menu).position).toBe("absolute");
      expect(menuRect.top).toBeCloseTo(triggerRect.bottom + 8, 0);
      expect(menuRect.right).toBeCloseTo(triggerRect.right, 0);
      expect(menuRect.left).toBeGreaterThanOrEqual(-0.5);
      expect(menuRect.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      expect(menuRect.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
        document.documentElement.clientWidth,
      );
      expectSameLayout(before, layoutSnapshot(container));
      await pressKey("Escape");
      await waitFor(() => {
        expect(disclosure.getAttribute("aria-expanded")).toBe("false");
      });
      expectSameLayout(before, layoutSnapshot(container));
    };

    const expectIllustrationOverlay = async (
      container: HTMLElement,
      trigger: HTMLButtonElement,
      chooser: HTMLElement,
      card: HTMLElement,
    ) => {
      if (trigger.getAttribute("aria-expanded") === "true") {
        await pressKey("Escape");
      }
      const before = layoutSnapshot(container);
      const chooserBefore = chooser.getBoundingClientRect();
      const triggerBefore = trigger.getBoundingClientRect();
      await click(trigger);
      await waitFor(() => {
        expect(container.querySelectorAll(".cc-chooser-option")).toHaveLength(
          25,
        );
      });
      const list = container.querySelector<HTMLElement>(".cc-chooser-options")!;
      const listRect = list.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      expect(getComputedStyle(list).position).toBe("absolute");
      expect(getComputedStyle(list).overflowY).toBe("auto");
      expect(chooser.getBoundingClientRect().height).toBeCloseTo(
        chooserBefore.height,
        0,
      );
      expect(trigger.getBoundingClientRect().top).toBeCloseTo(
        triggerBefore.top,
        0,
      );
      expect(listRect.top).toBeCloseTo(chooserBefore.bottom + 8, 0);
      expect(listRect.left).toBeGreaterThanOrEqual(cardRect.left - 0.5);
      expect(listRect.right).toBeLessThanOrEqual(cardRect.right + 0.5);
      expect(listRect.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
        document.documentElement.clientWidth,
      );
      expectSameLayout(before, layoutSnapshot(container));
      expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
      list.scrollTop = list.scrollHeight;
      const options = [
        ...container.querySelectorAll<HTMLButtonElement>(".cc-chooser-option"),
      ];
      const lastRect = options[options.length - 1].getBoundingClientRect();
      const scrolledRect = list.getBoundingClientRect();
      expect(lastRect.top).toBeGreaterThanOrEqual(scrolledRect.top - 1);
      expect(lastRect.bottom).toBeLessThanOrEqual(scrolledRect.bottom + 1);
      await pressKey("Escape");
      await waitFor(() => {
        expect(trigger.getAttribute("aria-expanded")).toBe("false");
      });
      expect(document.activeElement).toBe(trigger);
      expectSameLayout(before, layoutSnapshot(container));
    };

    for (const locale of ["en", "de", "fr", "it"] as const) {
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      const disclosure =
        container.querySelector<HTMLButtonElement>(".cc-switch-button")!;
      const trigger = container.querySelector<HTMLButtonElement>(
        "fieldset .cc-chooser-trigger",
      )!;
      const chooser = container.querySelector<HTMLElement>(".cc-chooser")!;
      const card = container.querySelector<HTMLElement>("fieldset.cc-card")!;

      // Scrolled page at the short doc-4 viewport: header trigger stays
      // visible while the chooser moves up under the viewport top.
      await setTestViewport(360, 800);
      window.scrollTo(0, 0);
      const baseTriggerTop = disclosure.getBoundingClientRect().top;
      window.scrollTo(
        0,
        Math.min(48, Math.max(0, Math.floor(baseTriggerTop - 8))),
      );
      expect(window.scrollY).toBeGreaterThan(0);
      await expectLanguageOverlay(container, disclosure);
      window.scrollTo(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      await waitFor(() => {
        expect(trigger.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
        expect(trigger.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          window.innerHeight,
        );
      });
      await expectIllustrationOverlay(container, trigger, chooser, card);
      window.scrollTo(0, 0);

      // 200% zoom equivalent of 360x800: a 180x400 CSS viewport. The
      // language menu wraps at the top; the illustration list is checked
      // after scrolling the chooser into view.
      try {
        expect(await setTestViewport(180, 400)).toBe(true);
        window.scrollTo(0, 0);
        await expectLanguageOverlay(container, disclosure);
        const chooserTop = chooser.getBoundingClientRect().top + window.scrollY;
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(
          0,
          Math.min(maxScroll, Math.max(0, Math.round(chooserTop - 16))),
        );
        await waitFor(() => {
          expect(trigger.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
          expect(trigger.getBoundingClientRect().bottom).toBeLessThanOrEqual(
            window.innerHeight,
          );
        });
        await expectIllustrationOverlay(container, trigger, chooser, card);
        window.scrollTo(0, 0);
      } finally {
        await setTestViewport(360, 800);
      }
      await unmountAll();
    }
  });

  it("opens the illustration list upward with usable height when its trigger sits at the fold", async () => {
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      await click(buttonByText(container, labels.addCourse));
      await waitFor(() => {
        expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(2);
      });
      const triggers = [
        ...container.querySelectorAll<HTMLButtonElement>(
          "fieldset .cc-chooser-trigger",
        ),
      ];
      expect(triggers).toHaveLength(2);
      const trigger = triggers[1];
      const choosers = [
        ...container.querySelectorAll<HTMLElement>(".cc-chooser"),
      ];
      const chooser = choosers[1];

      const checkAtFold = async () => {
        if (trigger.getAttribute("aria-expanded") === "true") {
          await pressKey("Escape");
        }
        window.scrollTo(0, 0);
        const absoluteBottom =
          trigger.getBoundingClientRect().bottom + window.scrollY;
        const targetScroll = absoluteBottom - (window.innerHeight - 8);
        const maxScroll =
          document.documentElement.scrollHeight - window.innerHeight;
        window.scrollTo(0, Math.min(Math.max(0, targetScroll), maxScroll));
        await waitFor(() => {
          expect(trigger.getBoundingClientRect().bottom).toBeCloseTo(
            window.innerHeight - 8,
            0,
          );
          expect(trigger.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
        });
        const before = layoutSnapshot(container);
        const scrollBefore = window.scrollY;
        const chooserBefore = chooser.getBoundingClientRect();
        await click(trigger);
        await waitFor(() => {
          expect(container.querySelectorAll(".cc-chooser-option")).toHaveLength(
            25,
          );
        });
        const list = container.querySelector<HTMLElement>(
          ".cc-chooser-options",
        )!;
        const listRect = list.getBoundingClientRect();
        expect(getComputedStyle(list).position).toBe("absolute");
        expect(listRect.height).toBeGreaterThanOrEqual(128);
        expect(listRect.top).toBeGreaterThanOrEqual(-0.5);
        expect(listRect.bottom).toBeLessThanOrEqual(window.innerHeight + 0.5);
        expect(listRect.bottom).toBeLessThanOrEqual(chooserBefore.top + 0.5);
        expect(window.scrollY).toBe(scrollBefore);
        expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
          document.documentElement.clientWidth,
        );
        expect(list.scrollHeight).toBeGreaterThan(list.clientHeight);
        list.scrollTop = list.scrollHeight;
        const options = [
          ...list.querySelectorAll<HTMLButtonElement>(".cc-chooser-option"),
        ];
        const lastRect = options[options.length - 1].getBoundingClientRect();
        const scrolledRect = list.getBoundingClientRect();
        expect(lastRect.top).toBeGreaterThanOrEqual(scrolledRect.top - 1);
        expect(lastRect.bottom).toBeLessThanOrEqual(scrolledRect.bottom + 1);
        await pressKey("Escape");
        await waitFor(() => {
          expect(trigger.getAttribute("aria-expanded")).toBe("false");
        });
        expect(document.activeElement).toBe(trigger);
        expect(window.scrollY).toBe(scrollBefore);
        expectSameLayout(before, layoutSnapshot(container));
      };

      try {
        await setTestViewport(360, 800);
        await checkAtFold();
        expect(await setTestViewport(180, 400)).toBe(true);
        await checkAtFold();
      } finally {
        await setTestViewport(360, 800);
      }
      await unmountAll();
    }
  });

  it("selects, adds custom ingredients and enforces duplicate and five-ingredient limits in the reworked picker", async () => {
    const locale: Locale = "en";
    const labels = uiLabelsFor(locale);
    const element = await LocalePage({ params: Promise.resolve({ locale }) });
    const container = await mount(element, locale);
    await click(buttonStartingWith(container, labels.addIngredients));
    await waitFor(() => {
      expect(container.querySelector(".cc-picker")).not.toBeNull();
    });
    const picker = container.querySelector<HTMLElement>(".cc-picker")!;
    const customInput = picker.querySelector<HTMLInputElement>(
      ".cc-picker-custom input",
    )!;
    const addButton = picker.querySelector<HTMLButtonElement>(
      ".cc-picker-custom button",
    )!;

    // A toggle tile selects and shows the removable chip above the picker.
    await click(buttonByText(picker, "Tomato"));
    await waitFor(() => {
      expect(
        container.querySelector(
          `button[aria-label="${labels.removeIngredient.replace("{name}", "Tomato")}"]`,
        ),
      ).not.toBeNull();
    });
    expect(buttonByText(picker, "Tomato").getAttribute("aria-pressed")).toBe(
      "true",
    );

    // A duplicate custom ingredient, whatever its spelling, is refused in
    // place and adds no chip.
    await typeInto(customInput, "tomato");
    await waitFor(() => {
      expect(picker.textContent).toContain(labels.duplicateIngredient);
    });
    expect(customInput.getAttribute("aria-invalid")).toBe("true");
    await click(addButton);
    expect(
      container.querySelectorAll(
        `button[aria-label="${labels.removeIngredient.replace("{name}", "Tomato")}"]`,
      ),
    ).toHaveLength(1);

    // New custom ingredients are trimmed, added as chips and clear the input.
    for (const name of ["smoked salt", "lemon zest", "mint", "basil"]) {
      await typeInto(customInput, ` ${name} `);
      await click(addButton);
      await waitFor(() => {
        expect(
          container.querySelector(
            `button[aria-label="${labels.removeIngredient.replace("{name}", name)}"]`,
          ),
        ).not.toBeNull();
      });
    }
    await waitFor(() => {
      expect(container.textContent).toContain(labels.count.replace("{n}", "5"));
      expect(picker.textContent).toContain(labels.pickerLimitNote);
    });

    // At five, unselected tiles are blocked and the custom Add is disabled.
    const blockedTile = buttonByText(picker, "Carrot");
    expect(blockedTile.getAttribute("aria-disabled")).toBe("true");
    expect(getComputedStyle(blockedTile).cursor).not.toBe("pointer");
    await click(blockedTile);
    expect(blockedTile.getAttribute("aria-pressed")).toBe("false");
    await typeInto(customInput, "pepper");
    expect(addButton.disabled).toBe(true);

    // Deselecting still works; it restores the unselected tiles and removes
    // the limit note.
    const selectedTile = buttonByText(picker, "Tomato");
    expect(getComputedStyle(selectedTile).cursor).toBe("pointer");
    await click(selectedTile);
    await waitFor(() => {
      expect(container.textContent).toContain(labels.count.replace("{n}", "4"));
      expect(picker.textContent).not.toContain(labels.pickerLimitNote);
    });
    expect(
      buttonByText(picker, "Carrot").getAttribute("aria-disabled"),
    ).toBeNull();
  });
});

describe("the create form rate-limit refusal (TASK-28 AC #5)", () => {
  it("shows the translated refusal above the submit button and keeps what was typed", async () => {
    mocks.actionHarness.failWithRateLimit = true;
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      const nameInput =
        container.querySelector<HTMLInputElement>('input[type="text"]')!;
      await typeInto(nameInput, "Garden starter");
      await click(buttonByText(container, labels.create));
      await waitFor(() => {
        expect(container.textContent).toContain(labels.rateLimitError);
      });

      const error = container.querySelector(".cc-create-form-error");
      const submit = buttonByText(container, labels.create);
      expect(error?.textContent).toBe(labels.rateLimitError);
      expect(error).not.toBeNull();
      expect(
        error!.compareDocumentPosition(submit) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(
        container.querySelector<HTMLInputElement>('input[type="text"]')?.value,
      ).toBe("Garden starter");
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(1);
      await expectNoOverflowAtEveryViewport(container);
      await unmountAll();
    }
  });
});

describe("the create form in-flight state (docs-5 Create route states)", () => {
  it("shows the localized Creating... busy button and keeps typed content in four locales", async () => {
    mocks.actionHarness.hold = true;
    for (const locale of ["en", "de", "fr", "it"] as const) {
      const labels = uiLabelsFor(locale);
      const element = await LocalePage({
        params: Promise.resolve({ locale }),
      });
      const container = await mount(element, locale);
      const nameInput =
        container.querySelector<HTMLInputElement>('input[type="text"]')!;
      await typeInto(nameInput, "Garden starter");
      await click(buttonByText(container, labels.create));
      await waitFor(() => {
        const busy = [
          ...container.querySelectorAll<HTMLButtonElement>("button"),
        ].find((button) => button.textContent?.trim() === labels.creating);
        expect(busy).toBeDefined();
        expect(busy?.disabled).toBe(true);
        expect(busy?.getAttribute("aria-busy")).toBe("true");
      });
      expect(
        container.querySelector<HTMLInputElement>('input[type="text"]')?.value,
      ).toBe("Garden starter");
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(1);
      await expectNoOverflowAtEveryViewport(container);
      await act(async () => {
        mocks.actionHarness.release?.();
      });
      await waitFor(() => {
        expect(container.textContent).toContain(labels.rateLimitError);
        expect(nameInput.value).toBe("Garden starter");
        expect(buttonByText(container, labels.create).disabled).toBe(false);
      });
      await unmountAll();
    }
  });
});

describe("the create form state wiring (TASK-25 AC #1, #3, #4, #9, #12)", () => {
  it("validates, focuses after errors render, edits courses, picks illustration and submits", async () => {
    const locale: Locale = "en";
    const labels = uiLabelsFor(locale);
    const element = await LocalePage({ params: Promise.resolve({ locale }) });
    const container = await mount(element, locale);

    // Empty submit: both field errors render and focus lands on the
    // already-described name input.
    await click(buttonByText(container, labels.create));
    await waitFor(() => {
      expect(container.textContent).toContain(labels.courseNameError);
      expect(container.textContent).toContain(labels.courseIngredientError);
    });
    const nameInput =
      container.querySelector<HTMLInputElement>('input[type="text"]')!;
    expect(document.activeElement).toBe(nameInput);
    expect(nameInput.getAttribute("aria-invalid")).toBe("true");
    const describedBy = nameInput.getAttribute("aria-describedby");
    expect(describedBy).toBeTruthy();
    expect(
      container.querySelector(`#${CSS.escape(describedBy!)}`)?.textContent,
    ).toBe(labels.courseNameError);

    // Editing clears the field error; the chooser sits inside the fieldset.
    await typeInto(nameInput, "Garden starter");
    await waitFor(() => {
      expect(container.textContent).not.toContain(labels.courseNameError);
    });
    expect(container.querySelector("fieldset .cc-chooser")).not.toBeNull();

    // The picker opens, selects a catalogue chip, adds a custom ingredient.
    await click(buttonStartingWith(container, labels.addIngredients));
    await waitFor(() => {
      expect(container.querySelector(".cc-picker")).not.toBeNull();
    });
    expect(container.textContent).toContain(labels.courseIngredientError);
    const picker = container.querySelector(".cc-picker")!;
    await click(buttonByText(picker, "Tomato"));
    await waitFor(() => {
      expect(container.textContent).not.toContain(labels.courseIngredientError);
    });
    const customInput = picker.querySelector<HTMLInputElement>(
      'input[placeholder="e.g. smoked salt"]',
    )!;
    await typeInto(customInput, "smoked salt");
    await click(
      picker.querySelector<HTMLButtonElement>(".cc-picker-custom button")!,
    );
    await waitFor(() => {
      expect(
        container.querySelector(
          `button[aria-label="${labels.removeIngredient.replace("{name}", "smoked salt")}"]`,
        ),
      ).not.toBeNull();
    });

    // Illustration chooser: pick a character, then the trigger shows it.
    const trigger = container.querySelector<HTMLButtonElement>(
      "fieldset .cc-chooser-trigger",
    )!;
    await click(trigger);
    await waitFor(() => {
      expect(container.querySelectorAll(".cc-chooser-option")).toHaveLength(25);
    });
    const toastOption = [
      ...container.querySelectorAll<HTMLButtonElement>(".cc-chooser-option"),
    ].find((option) =>
      option.textContent?.includes(labels.characterNames.toast),
    )!;
    await click(toastOption);
    await waitFor(() => {
      const current = container.querySelector("fieldset .cc-chooser-trigger");
      expect(current?.textContent).toContain(labels.characterNames.toast);
      expect(current?.querySelector(".cc-art")).not.toBeNull();
    });

    // Add a second course: only one picker stays open at a time and the
    // same ingredient can be chosen again in the other course.
    await click(buttonByText(container, labels.addCourse));
    await waitFor(() => {
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(2);
    });
    const secondCard = container.querySelectorAll("fieldset.cc-card")[1]!;
    const secondNameInput =
      secondCard.querySelector<HTMLInputElement>('input[type="text"]')!;
    await typeInto(secondNameInput, "Second course");
    await waitFor(() => {
      expect(secondNameInput.value).toBe("Second course");
    });
    const toggles = container.querySelectorAll<HTMLButtonElement>(
      "button.cc-card-toggle",
    );
    expect(toggles[0]?.getAttribute("aria-expanded")).toBe("true");
    await click(toggles[1]!);
    await waitFor(() => {
      expect(toggles[0]?.getAttribute("aria-expanded")).toBe("false");
      expect(toggles[1]?.getAttribute("aria-expanded")).toBe("true");
    });
    await click(
      buttonByText(secondCard.querySelector(".cc-picker")!, "Tomato"),
    );
    await waitFor(() => {
      expect(
        secondCard.querySelector(
          `button[aria-label="${labels.removeIngredient.replace("{name}", "Tomato")}"]`,
        ),
      ).not.toBeNull();
    });

    // Both courses remain intact until the server redirects.
    await click(buttonByText(container, labels.create));
    await waitFor(() => {
      expect(mocks.actionHarness.captured).toHaveLength(2);
    });
    const last = mocks.actionHarness.captured.at(-1);
    expect(last?.locale).toBe("en");
    expect(last?.payload).toEqual({
      courses: [
        {
          name: "Garden starter",
          illustration: "toast",
          ingredients: [
            { kind: "catalogue", slug: "tomato" },
            { kind: "custom", name: "smoked salt" },
          ],
        },
        {
          name: "Second course",
          illustration: "auto",
          ingredients: [{ kind: "catalogue", slug: "tomato" }],
        },
      ],
    });
    expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(2);
    expect(nameInput.value).toBe("Garden starter");
    expect(secondNameInput.value).toBe("Second course");
    await unmountAll();
  });

  it("starts fresh on returning to the creator and enforces both course limits", async () => {
    const locale = "en";
    const labels = uiLabelsFor(locale);
    const element = await LocalePage({ params: Promise.resolve({ locale }) });
    const container = await mount(element, locale);
    expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(1);
    expect(
      container.querySelector<HTMLInputElement>('input[type="text"]')?.value,
    ).toBe("");

    // Remove the last card: zero courses shows the empty copy and the
    // submit is refused with the form-level message.
    await click(buttonByText(container, labels.removeCourse));
    await waitFor(() => {
      expect(container.textContent).toContain(labels.noCourses);
    });
    await click(buttonByText(container, labels.create));
    await waitFor(() => {
      expect(container.textContent).toContain(labels.addAtLeastOneCourse);
    });

    // Add course from zero works; adding up to ten disables the button
    // and shows the limit note.
    await click(buttonByText(container, labels.addCourse));
    await waitFor(() => {
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(1);
    });
    for (let index = 1; index < 10; index += 1) {
      await click(buttonByText(container, labels.addCourse));
    }
    await waitFor(() => {
      expect(container.querySelectorAll("fieldset.cc-card")).toHaveLength(10);
    });
    const addButton = buttonByText(container, labels.addCourse);
    expect(addButton.disabled).toBe(true);
    expect(container.textContent).toContain(labels.courseLimitNote);
  });
});

describe("prefill from a shared challenge", () => {
  afterEach(() => {
    mocks.sharedChallenge = null;
  });

  it("fills names, ingredients and the stored illustration, and stays empty for an unknown token", async () => {
    const token = "B".repeat(26);
    const empty = await LocalePage({
      params: Promise.resolve({ locale: "en" }),
      searchParams: Promise.resolve({ from: token }),
    });
    const emptyContainer = await mount(empty, "en");
    expect(
      emptyContainer.querySelector<HTMLInputElement>("fieldset input")?.value,
    ).toBe("");
    await unmountAll();

    mocks.sharedChallenge = {
      shareToken: token,
      createdAt: new Date(),
      courses: [
        {
          name: "Garden starter",
          position: 1,
          illustrationId: "tomato",
          ingredients: [
            { position: 1, catalogueSlug: "tomato", name: null },
            { position: 2, catalogueSlug: null, name: "smoked salt" },
          ],
        },
      ],
    };
    const element = await LocalePage({
      params: Promise.resolve({ locale: "en" }),
      searchParams: Promise.resolve({ from: token }),
    });
    const container = await mount(element, "en");
    expect(
      container.querySelector<HTMLInputElement>("fieldset input")?.value,
    ).toBe("Garden starter");
    expect(container.textContent).toContain("Tomato");
    expect(container.textContent).toContain("smoked salt");
    expect(container.textContent).toContain("Bowing tomato");
    await unmountAll();
  });
});
