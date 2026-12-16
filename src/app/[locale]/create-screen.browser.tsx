import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import deMessages from "../../../messages/de.json";
import enMessages from "../../../messages/en.json";
import frMessages from "../../../messages/fr.json";
import itMessages from "../../../messages/it.json";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "@/components/storyAssertions";
import type { Locale } from "@/i18n/routing";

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
  };
});

vi.mock("@/db", () => ({
  getCatalogue: async () => {
    if (mocks.failCatalogue) {
      throw new Error("catalogue unavailable");
    }
    return mocks.catalogueRows;
  },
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

import LocalePage from "./page";
import Loading from "./loading";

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
        {element}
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
          resolve({ status: "success", message: ui.challengeCreated });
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
    return { status: "success", message: ui.challengeCreated };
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
        expect(container.textContent).toContain(labels.challengeCreated);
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

    // Submit succeeds, resets the form and sends both courses in the
    // localized payload shape.
    await click(buttonByText(container, labels.create));
    await waitFor(() => {
      expect(container.textContent).toContain(labels.challengeCreated);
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
