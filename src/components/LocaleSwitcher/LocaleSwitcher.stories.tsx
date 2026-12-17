import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { getRouter } from "@storybook/nextjs-vite/navigation.mock";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  forEachDoc4Viewport,
  uiLabelsFor,
} from "../storyAssertions";

import { LocaleSwitcher } from "./LocaleSwitcher";

const meta = {
  component: LocaleSwitcher,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof LocaleSwitcher>;

export default meta;

type Story = StoryObj<typeof meta>;

// The four locale projects each render this story with their own locale
// active, so across one run of the suite each of the four options is the
// checked one once, and the unchecked three show around it (doc-5
// states: each option active and inactive).

export const Closed: Story = {
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
    </div>
  ),
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    // The disclosure names what it holds: the word for language in the
    // active catalogue, then the language in its own name.
    const disclosure = canvas.getByRole("button", {
      name: `${labels.language}: ${labels.languageNames[locale]}`,
    });
    await expect(disclosure).toBeVisible();
    await expect(disclosure).toHaveAttribute("aria-expanded", "false");
    await expect(getComputedStyle(disclosure).cursor).toBe("pointer");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The open menu keeps the existing design but is anchored absolutely to
// its trigger: at all five doc-4 viewports it sits 8 px below the
// trigger, aligned to its inline-end within the viewport, and opening
// or closing moves no neighbour and changes no layout height.
export const PositionedMenu: Story = {
  render: () => (
    <div className="min-h-screen p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="h-8 w-24" aria-hidden="true" />
        <LocaleSwitcher />
      </div>
      <div
        data-testid="below-menu"
        className="mt-8 h-48 rounded border border-[var(--line)] bg-[var(--surface)]"
        aria-hidden="true"
      />
      <div className="h-[80rem]" aria-hidden="true" />
    </div>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    const trigger = canvas.getByRole("button", {
      name: `${labels.language}: ${labels.languageNames[locale]}`,
    });
    const below = canvas.getByTestId("below-menu");
    const scene = canvasElement.querySelector<HTMLElement>(".min-h-screen")!;

    await forEachDoc4Viewport(async () => {
      if (trigger.getAttribute("aria-expanded") === "true") {
        await userEvent.keyboard("{Escape}");
      }
      const triggerBefore = trigger.getBoundingClientRect();
      const belowBefore = below.getBoundingClientRect();
      const heightBefore = scene.offsetHeight;

      await userEvent.click(trigger);
      const menu = canvas.getByRole("radiogroup", { name: labels.language });
      await expect(menu).toBeVisible();
      const style = getComputedStyle(menu);
      const menuRect = menu.getBoundingClientRect();
      const triggerAfter = trigger.getBoundingClientRect();
      const belowAfter = below.getBoundingClientRect();

      await expect(style.position).toBe("absolute");
      await expect(menuRect.top).toBeCloseTo(triggerBefore.bottom + 8, 0);
      await expect(menuRect.right).toBeCloseTo(triggerBefore.right, 0);
      await expect(menuRect.left).toBeGreaterThanOrEqual(0);
      await expect(menuRect.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      await expect(triggerAfter.top).toBeCloseTo(triggerBefore.top, 0);
      await expect(belowAfter.top).toBeCloseTo(belowBefore.top, 0);
      await expect(scene.offsetHeight).toBe(heightBefore);
      await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
        document.documentElement.clientWidth,
      );
      await expect(
        getComputedStyle(
          canvas.getByRole("radio", { name: labels.languageNames[locale] }),
        ).cursor,
      ).toBe("pointer");

      await userEvent.keyboard("{Escape}");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toHaveFocus();
      await expect(below.getBoundingClientRect().top).toBeCloseTo(
        belowBefore.top,
        0,
      );
    });
  },
};

// The expanded menu: a radiogroup of the four languages in their own
// names, the active one checked with the ink check; opening it lands
// focus on the checked option, and the arrows move between them.
export const Expanded: Story = {
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
      {/* Click target for the outside-tap assertion below. */}
      <div data-testid="outside" className="h-16" />
    </div>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    await userEvent.click(
      canvas.getByRole("button", {
        name: `${labels.language}: ${labels.languageNames[locale]}`,
      }),
    );

    const menu = canvas.getByRole("radiogroup", { name: labels.language });
    await expect(menu).toBeVisible();

    for (const option of routing.locales) {
      const radio = canvas.getByRole("radio", {
        name: labels.languageNames[option],
      });
      await expect(radio).toHaveAttribute(
        "aria-checked",
        String(option === locale),
      );
    }
    // The check mark rides on the checked option only, decorative as
    // ever: the checked state carries the meaning (doc-6).
    const active = canvas.getByRole("radio", {
      name: labels.languageNames[locale],
    });
    await expect(active.querySelector(".cc-check")).toBeInTheDocument();

    // Opening landed focus on the checked option; the arrows advance
    // the roving tab stop, and the check stays where it was.
    await expect(active).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const after =
      routing.locales[
        (routing.locales.indexOf(locale) + 1) % routing.locales.length
      ];
    await expect(
      canvas.getByRole("radio", { name: labels.languageNames[after] }),
    ).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    const afterTwo =
      routing.locales[
        (routing.locales.indexOf(locale) + 2) % routing.locales.length
      ];
    await expect(
      canvas.getByRole("radio", { name: labels.languageNames[afterTwo] }),
    ).toHaveFocus();
    await expect(active).toHaveAttribute("aria-checked", "true");

    // Escape closes the menu and hands focus back to the disclosure.
    await userEvent.keyboard("{Escape}");
    const disclosure = canvas.getByRole("button", {
      name: `${labels.language}: ${labels.languageNames[locale]}`,
    });
    await expect(disclosure).toHaveAttribute("aria-expanded", "false");
    await expect(disclosure).toHaveFocus();

    // A tap outside the switcher closes the menu as well.
    await userEvent.click(disclosure);
    await userEvent.click(canvas.getByTestId("outside"));
    await expect(disclosure).toHaveAttribute("aria-expanded", "false");

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The switch itself: choosing each option navigates through the
// next-intl router to that locale's path. The Storybook router is the
// framework's mock, so this asserts the target the switcher asks for;
// the real navigation is verified end to end by DRAFT-15 (doc-5).
export const Switches: Story = {
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
    </div>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    for (const option of routing.locales) {
      await userEvent.click(
        canvas.getByRole("button", {
          name: `${labels.language}: ${labels.languageNames[locale]}`,
        }),
      );
      await userEvent.click(
        canvas.getByRole("radio", { name: labels.languageNames[option] }),
      );
      await expect(getRouter().push).toHaveBeenLastCalledWith(
        `/${option}${window.location.search}${window.location.hash}`,
      );
      // The menu closes again over the header until it is wanted, and
      // the reader who switched stays on the disclosure, not the body.
      const disclosure = canvas.getByRole("button", {
        name: `${labels.language}: ${labels.languageNames[locale]}`,
      });
      await expect(disclosure).toHaveAttribute("aria-expanded", "false");
      await expect(disclosure).toHaveFocus();
    }

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The keyboard-entered focus-visible state of doc-5: tabbing reaches
// the disclosure, Enter opens it, focus lands on the checked option with
// the visible ring, and the arrows walk the roving tab stop around.
export const FocusVisible: Story = {
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
    </div>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    // Tab lands on the disclosure, Enter opens it: focus-visible.
    const disclosure = canvas.getByRole("button", {
      name: `${labels.language}: ${labels.languageNames[locale]}`,
    });
    await userEvent.tab();
    await expect(disclosure).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    const checked = canvas.getByRole("radio", {
      name: labels.languageNames[locale],
    });
    await expect(checked).toHaveFocus();
    await expect(checked).toHaveAttribute("aria-checked", "true");

    // The arrows walk the roving tab stop the full way around and back.
    for (let step = 1; step <= routing.locales.length; step += 1) {
      await userEvent.keyboard("{ArrowDown}");
      const expected =
        routing.locales[
          (routing.locales.indexOf(locale) + step) % routing.locales.length
        ];
      await expect(
        canvas.getByRole("radio", { name: labels.languageNames[expected] }),
      ).toHaveFocus();
    }
    await expect(checked).toHaveFocus();

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
