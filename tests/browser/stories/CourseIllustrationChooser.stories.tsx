import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import {
  CourseIllustrationChooser,
  type IllustrationChoice,
} from "@/components/CourseIllustrationChooser/CourseIllustrationChooser";
import { type Locale, routing } from "@/i18n/routing";
import { CHARACTER_IDS } from "@/illustrations/roster";
import {
  expectNoHorizontalOverflow,
  expectNoOverflowAtEveryViewport as checkWidths,
  forEachViewport,
  uiLabelsFor,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/CourseIllustrationChooser",
  component: CourseIllustrationChooser,
  parameters: { layout: "fullscreen" },
  args: { roster: CHARACTER_IDS, value: "auto", onPick: fn() },
} satisfies Meta<typeof CourseIllustrationChooser>;
export default meta;

type Story = StoryObj<typeof meta>;

function disclosure(
  container: HTMLElement,
  choice: IllustrationChoice,
  locale: Locale = routing.defaultLocale,
) {
  const ui = uiLabelsFor(locale);
  const screen = within(container);
  const caption = (item: IllustrationChoice) =>
    item === "auto" ? ui.illustrationAuto : ui.characterNames[item];
  const trigger = screen.getByRole("button", {
    name: `${ui.illustration} ${caption(choice)}`,
  });
  return {
    screen,
    trigger,
    group: () => screen.getByRole("radiogroup", { name: ui.illustration }),
    radio: (id: IllustrationChoice) =>
      screen.getByRole("radio", { name: caption(id) }),
  };
}

function collapsed(value: IllustrationChoice): Story {
  return {
    args: { value },
    async play({ canvasElement, globals }) {
      const { trigger } = disclosure(canvasElement, value, globals.locale);
      await expect(trigger).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).not.toHaveAttribute("aria-describedby");
      await expect(
        canvasElement.querySelector(".cc-chooser-helper"),
      ).toBeNull();
      await expect(getComputedStyle(trigger).cursor).toBe("pointer");
      const art = trigger.querySelector(".cc-art");
      if (value === "auto") await expect(art).toBeNull();
      else await expect(art).toBeInTheDocument();
      await checkWidths(canvasElement);
    },
  };
}

export const AutoClosed = collapsed("auto");
export const PickedClosed = collapsed("toast");

export const AutoExpanded: Story = {
  render: (props) => (
    <div className="p-4">
      <CourseIllustrationChooser {...props} />
      <div className="h-16" data-testid="chooser-outside" />
    </div>
  ),
  async play({ userEvent, args, globals, canvasElement }) {
    const { trigger, screen, group } = disclosure(
      canvasElement,
      "auto",
      globals.locale,
    );
    await userEvent.click(trigger);
    const menu = group();
    await expect(trigger).toHaveAttribute("aria-controls", menu.id);
    const options = within(menu).getAllByRole("radio");
    await expect(options).toHaveLength(25);
    await expect(options[0]).toHaveAttribute("aria-checked", "true");
    await expect(options[0]).toHaveFocus();
    await expect(options[0].querySelector(".cc-art")).toBeNull();
    await expect(menu.querySelectorAll(".cc-art")).toHaveLength(24);

    for (const [key, index, picked] of [
      ["ArrowRight", 1, "tomato"],
      ["ArrowDown", 2, "mushroom"],
      ["End", 24, "cupcake"],
      ["ArrowDown", 0, null],
      ["ArrowLeft", 24, "cupcake"],
      ["ArrowUp", 23, "apple"],
      ["Home", 0, null],
    ] as const) {
      await userEvent.keyboard(`{${key}}`);
      await expect(options[index]).toHaveFocus();
      await expect(options[index]).toHaveAttribute("tabindex", "0");
      if (picked) await expect(args.onPick).toHaveBeenLastCalledWith(picked);
    }
    await checkWidths(canvasElement);
    await userEvent.keyboard("{Escape}");
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByTestId("chooser-outside"));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(screen.queryByRole("radiogroup")).toBeNull();
    await checkWidths(canvasElement);
  },
};

export const PickedExpanded: Story = {
  args: { value: "toast" },
  async play({ userEvent, canvasElement, args, globals }) {
    const { trigger, radio } = disclosure(
      canvasElement,
      "toast",
      globals.locale,
    );
    await userEvent.click(trigger);
    const current = radio("toast");
    await expect(current).toHaveFocus();
    await expect(current).toHaveAttribute("aria-checked", "true");
    await expect(current.querySelector(".cc-check")).toBeInTheDocument();
    await checkWidths(canvasElement);
    await userEvent.click(radio("melon"));
    await expect(args.onPick).toHaveBeenCalledWith("melon");
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await checkWidths(canvasElement);
  },
};

export const ReducedRoster: Story = {
  args: { roster: ["tomato", "melon", "cupcake"] },
  async play({ userEvent, canvasElement, globals }) {
    const { trigger, screen, radio } = disclosure(
      canvasElement,
      "auto",
      globals.locale,
    );
    await userEvent.click(trigger);
    const options = screen.getAllByRole("radio");
    await expect(options).toHaveLength(4);
    await expect(radio("melon")).toBeVisible();
    const ui = uiLabelsFor((globals.locale as Locale) ?? routing.defaultLocale);
    const omitted = screen.queryByRole("radio", {
      name: ui.characterNames.toast,
    });
    await expect(omitted).toBeNull();
    await checkWidths(canvasElement);
  },
};

async function visibleInMenu(option: HTMLElement, menu: HTMLElement) {
  const { top, bottom } = menu.getBoundingClientRect();
  const rect = option.getBoundingClientRect();
  await expect(rect.top).toBeGreaterThanOrEqual(top - 1);
  await expect(rect.bottom).toBeLessThanOrEqual(bottom + 1);
}

// Exercise the same surroundings for both a fresh menu and a selection
// far enough down the list to require scrolling on every screen size.
function overlay(deep: boolean): Story {
  const value = deep ? "cupcake" : "auto";
  const siblingId = deep ? "deep-below" : "chooser-below";
  return {
    args: { value },
    render: (props) => (
      <div className="min-h-screen p-4" data-testid="scene">
        {deep && <div aria-hidden="true" className="h-[24rem]" />}
        <CourseIllustrationChooser {...props} />
        <p className="mt-4" data-testid={siblingId}>
          Following content
        </p>
        <div aria-hidden="true" className="h-[80rem]" />
      </div>
    ),
    async play({ canvasElement, globals, userEvent }) {
      const { screen, trigger, group, radio } = disclosure(
        canvasElement,
        value,
        globals.locale,
      );
      const scene = screen.getByTestId("scene");
      const sibling = screen.getByTestId(siblingId);
      const field = trigger.closest<HTMLElement>(".cc-chooser")!;

      async function openAndDismiss() {
        const scroll = window.scrollY;
        const height = scene.offsetHeight;
        const below = sibling.getBoundingClientRect().top;
        const control = trigger.getBoundingClientRect();
        const anchor = field.getBoundingClientRect();
        const stable = async () => {
          const after = trigger.getBoundingClientRect();
          await expect(window.scrollY).toBe(scroll);
          await expect(scene.offsetHeight).toBe(height);
          await expect(sibling.getBoundingClientRect().top).toBeCloseTo(
            below,
            0,
          );
          await expect(field.getBoundingClientRect().height).toBeCloseTo(
            anchor.height,
            0,
          );
          await expect(after.top).toBeCloseTo(control.top, 0);
          await expect(after.width).toBeCloseTo(control.width, 0);
          await expect(after.height).toBeCloseTo(control.height, 0);
        };

        await userEvent.click(trigger);
        const menu = group();
        const current = radio(value);
        await expect(menu).toBeVisible();
        await expect(current).toHaveAttribute("aria-checked", "true");
        await expect(current).toHaveFocus();
        await visibleInMenu(current, menu);
        await stable();
        await expectNoHorizontalOverflow(canvasElement);

        if (!deep) {
          const style = getComputedStyle(menu);
          const bounds = menu.getBoundingClientRect();
          await expect(style.position).toBe("absolute");
          await expect(style.overflowY).toBe("auto");
          await expect(bounds.top).toBeCloseTo(anchor.bottom + 8, 0);
          await expect(bounds.bottom).toBeLessThanOrEqual(
            window.innerHeight + 0.5,
          );
          await expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);
          menu.scrollTop = menu.scrollHeight;
          const last = radio("cupcake");
          await visibleInMenu(last, menu);
          await expect(getComputedStyle(last).cursor).toBe("pointer");
        }

        await userEvent.keyboard("{Escape}");
        await expect(trigger).toHaveAttribute("aria-expanded", "false");
        await expect(trigger).toHaveFocus();
        await stable();
      }

      await forEachViewport(async () => {
        window.scrollTo(0, 0);
        await openAndDismiss();
        if (deep) await openAndDismiss();
      });
    },
  };
}

export const PositionedList = overlay(false);
export const PickedDeepReopen = overlay(true);
