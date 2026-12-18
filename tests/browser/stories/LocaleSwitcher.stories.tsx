import { getRouter } from "@storybook/nextjs-vite/navigation.mock";
import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { LocaleSwitcher } from "@/components/LocaleSwitcher/LocaleSwitcher";
import { routing, type Locale } from "@/i18n/routing";
import {
  expectNoHorizontalOverflow,
  expectNoOverflowAtEveryViewport,
  forEachViewport,
  storyLocale,
  uiLabelsFor,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/LocaleSwitcher",
  component: LocaleSwitcher,
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
    </div>
  ),
} satisfies Meta<typeof LocaleSwitcher>;
export default meta;
type Story = StoryObj<typeof meta>;

const locales = routing.locales;

function controls(root: HTMLElement, globals: Record<string, unknown>) {
  const screen = within(root);
  const current = storyLocale(globals);
  const { language, languageNames } = uiLabelsFor(current);
  const name = `${language}: ${languageNames[current]}`;
  const button = screen.getByRole("button", { name });
  return {
    current,
    button,
    menu: () => screen.getByRole("radiogroup", { name: language }),
    option: (code: Locale) =>
      screen.getByRole("radio", { name: languageNames[code] }),
    async checkClosed() {
      await expect(button).toHaveAttribute("aria-expanded", "false");
      await expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    },
  };
}

export const Closed: Story = {
  async play({ globals, canvasElement }) {
    const { button, checkClosed } = controls(canvasElement, globals);
    await expect(button).toBeVisible();
    await checkClosed();
    await expect(getComputedStyle(button).cursor).toBe("pointer");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const PositionedMenu: Story = {
  render: () => (
    <div className="min-h-screen p-4" data-testid="page">
      <div className="flex items-center justify-between gap-2">
        <span aria-hidden="true" className="h-8 w-24" />
        <LocaleSwitcher />
      </div>
      <div
        aria-hidden="true"
        data-testid="below-menu"
        className="mt-8 h-48 rounded border border-[var(--line)] bg-[var(--surface)]"
      />
      <div aria-hidden="true" className="h-[80rem]" />
    </div>
  ),
  async play({ canvasElement, globals, userEvent }) {
    const { button, current, option, menu, checkClosed } = controls(
      canvasElement,
      globals,
    );
    const screen = within(canvasElement);
    const page = screen.getByTestId("page");
    const below = screen.getByTestId("below-menu");
    await forEachViewport(async () => {
      const anchor = button.getBoundingClientRect();
      const baseline = below.getBoundingClientRect().top;
      const height = page.offsetHeight;
      async function checkLayout() {
        await expect(page.offsetHeight).toBe(height);
        await expect(button.getBoundingClientRect().top).toBeCloseTo(
          anchor.top,
          0,
        );
        await expect(below.getBoundingClientRect().top).toBeCloseTo(
          baseline,
          0,
        );
      }
      await userEvent.click(button);
      const panel = menu();
      await expect(panel).toBeVisible();
      await expect(getComputedStyle(panel).position).toBe("absolute");
      const bounds = panel.getBoundingClientRect();
      await expect(bounds.top).toBeCloseTo(anchor.bottom + 8, 0);
      await expect(bounds.right).toBeCloseTo(anchor.right, 0);
      await expect(bounds.left).toBeGreaterThanOrEqual(0);
      await expect(bounds.right).toBeLessThanOrEqual(window.innerWidth + 0.5);
      await expect(getComputedStyle(option(current)).cursor).toBe("pointer");
      await checkLayout();
      await expectNoHorizontalOverflow(canvasElement);
      await userEvent.keyboard("{Escape}");
      await checkClosed();
      await expect(button).toHaveFocus();
      await checkLayout();
    });
  },
};

export const Expanded: Story = {
  render: () => (
    <div className="p-4">
      <LocaleSwitcher />
      <div className="h-16" data-testid="outside" />
    </div>
  ),
  async play({ globals, canvasElement, userEvent }) {
    const { button, current, menu, option, checkClosed } = controls(
      canvasElement,
      globals,
    );
    await userEvent.click(button);
    await expect(menu()).toBeVisible();
    await expect(button).toHaveAttribute("aria-controls", menu().id);
    for (const code of locales) {
      const radio = option(code);
      await expect(radio).toHaveAttribute("lang", code);
      await expect(radio).toHaveAttribute(
        "aria-checked",
        String(code === current),
      );
      await expect(radio).toHaveAttribute(
        "tabindex",
        code === current ? "0" : "-1",
      );
    }
    const selected = option(current);
    await expect(selected.querySelector(".cc-check")).toBeInTheDocument();
    await expect(selected).toHaveFocus();
    for (const offset of [1, 2]) {
      await userEvent.keyboard("{ArrowDown}");
      const index = (locales.indexOf(current) + offset) % locales.length;
      await expect(option(locales[index])).toHaveFocus();
    }
    await expect(selected).toHaveAttribute("aria-checked", "true");
    await userEvent.keyboard("{Escape}");
    await checkClosed();
    await expect(button).toHaveFocus();
    await userEvent.click(button);
    await userEvent.click(within(canvasElement).getByTestId("outside"));
    await checkClosed();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const Switches: Story = {
  async play({ globals, canvasElement, userEvent }) {
    const { option, button, checkClosed } = controls(canvasElement, globals);
    for (const code of locales) {
      await userEvent.click(button);
      await userEvent.click(option(code));
      const { search, hash } = window.location;
      await expect(getRouter().push).toHaveBeenLastCalledWith(
        `/${code}${search}${hash}`,
      );
      await checkClosed();
      await expect(button).toHaveFocus();
    }
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const FocusVisible: Story = {
  async play({ globals, canvasElement, userEvent }) {
    const { button, option, current } = controls(canvasElement, globals);
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect(option(current)).toHaveFocus();
    await expect(option(current)).toHaveAttribute("aria-checked", "true");

    const start = locales.indexOf(current) + 1;
    const cycle = [...locales.slice(start), ...locales.slice(0, start)];
    for (const code of cycle) {
      await userEvent.keyboard("{ArrowDown}");
      await expect(option(code)).toHaveFocus();
    }
    await expect(option(current)).toHaveFocus();
    await userEvent.keyboard("{Home}");
    await expect(option(locales[0])).toHaveFocus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(option(locales[locales.length - 1])).toHaveFocus();
    await userEvent.keyboard("{Home}{End}");
    await expect(option(locales[locales.length - 1])).toHaveFocus();
    await userEvent.keyboard("{Home}");
    for (let i = 0; i < locales.indexOf(current); i++)
      await userEvent.keyboard("{ArrowDown}");
    await expect(option(current)).toHaveFocus();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
