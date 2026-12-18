import { createTranslator, NextIntlClientProvider } from "next-intl";
import { act, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { fireEvent, within } from "storybook/test";
import {
  afterAll,
  beforeAll,
  beforeEach,
  expect,
  onTestFinished,
  vi,
} from "vitest";
import Loading from "@/app/[locale]/(creator)/loading";
import CreatorPage from "@/app/[locale]/(creator)/page";
import { createChallengeAction } from "@/challenges/actions";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import { getCatalogue, getChallengeByShareToken } from "@/db";
import type { Locale } from "@/i18n/routing";
import { messages } from "../../.storybook/fixtures";
import catalogue from "../../data/ingredients.json";
import { uiLabelsFor } from "./storyAssertions";
import "@/app/globals.css";

vi.mock("@/db", () => ({
  getCatalogue: vi.fn(),
  getChallengeByShareToken: vi.fn(),
}));
vi.mock("@/challenges/actions", () => ({ createChallengeAction: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("next/navigation", () => ({
  notFound() {
    throw new Error("Unexpected 404 opening the creator");
  },
}));
vi.mock("next-intl/server", () => ({
  setRequestLocale: vi.fn(),
  async getTranslations({
    locale,
    namespace,
  }: {
    locale: Locale;
    namespace: "ui";
  }) {
    return createTranslator({ locale, namespace, messages: messages[locale] });
  },
}));
vi.mock("@/i18n/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
  Link({
    locale,
    href,
    ...props
  }: {
    locale: Locale;
    href: string;
    className?: string;
    children: ReactNode;
  }) {
    return <a {...props} href={`/${locale}${href === "/" ? "" : href}`} />;
  },
}));

export const loadCatalogue = vi.mocked(getCatalogue);
export const lookupChallenge = vi.mocked(getChallengeByShareToken);
export const create = vi.mocked(createChallengeAction);

beforeAll(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
});
afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  loadCatalogue.mockReset().mockResolvedValue({
    categories: catalogue.categories.filter(({ slug }) =>
      ["vegetables", "fruits"].includes(slug),
    ),
    ingredients: catalogue.ingredients.filter(({ slug }) =>
      ["tomato", "carrot", "apple"].includes(slug),
    ),
  });
  lookupChallenge.mockReset().mockResolvedValue(null);
  // Keep the page mounted at the point where a successful action would redirect.
  create.mockReset().mockResolvedValue({ status: "idle" });
});

export function rejectBlankCourse(locale: Locale) {
  const ui = uiLabelsFor(locale);
  create.mockResolvedValueOnce({
    status: "error",
    courseErrors: [
      {
        nameError: ui.courseNameError,
        ingredientError: ui.courseIngredientError,
      },
    ],
  });
}

export async function openCreator(
  locale: Locale = "en",
  options: { from?: string; loading?: boolean } = {},
) {
  // Resolve the server page before asking React DOM to render its client tree.
  const content = options.loading ? (
    <Loading />
  ) : (
    await CreatorPage({
      params: Promise.resolve({ locale }),
      searchParams: Promise.resolve({ from: options.from }),
    })
  );
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  async function close() {
    if (!container.isConnected) return;
    await act(async () => root.unmount());
    container.remove();
    window.scrollTo(0, 0);
  }
  onTestFinished(close);
  await act(async () => {
    root.render(
      <NextIntlClientProvider
        messages={messages[locale]}
        locale={locale}
        timeZone="UTC"
      >
        <SiteLayout>{content}</SiteLayout>
      </NextIntlClientProvider>,
    );
  });

  const ui = uiLabelsFor(locale);
  const screen = within(container);
  const button = (name: string) => screen.getByRole("button", { name });
  const cards = () => container.querySelectorAll("fieldset");
  function course(number = 1) {
    const card = screen.getByRole("group", {
      name: ui.courseLegend.replace("{n}", String(number)),
    });
    const fields = within(card);
    const control = (name: string) => fields.getByRole("button", { name });
    return {
      card,
      fields,
      control,
      name: fields.getByRole("textbox", { name: ui.courseName }),
      picker: control(ui.addIngredients),
      illustration: (selection = ui.illustrationAuto) =>
        control(`${ui.illustration} ${selection}`),
      chip: (name: string) =>
        control(ui.removeIngredient.replace("{name}", name)),
    };
  }
  return { container, ui, screen, button, cards, course, close };
}

export type Creator = Awaited<ReturnType<typeof openCreator>>;

// Driver clicks scroll their targets into view. Dispatch directly so that
// opening a menu cannot hide a page jump or change the intended fold.
export async function click(target: HTMLElement) {
  await act(async () => target.click());
}

export async function fill(target: HTMLElement, value: string) {
  await act(async () => {
    await fireEvent.input(target, { target: { value } });
  });
}

export async function escape() {
  await act(async () => {
    await fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });
  });
}

export async function pressOutside(target: HTMLElement) {
  await act(async () => {
    await fireEvent.pointerDown(target);
  });
}

export function expectBefore(first: Element, second: Element) {
  expect(
    first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
}
