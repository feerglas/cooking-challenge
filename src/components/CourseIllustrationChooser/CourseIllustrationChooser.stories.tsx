import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";

import { CHARACTER_IDS } from "../../illustrations/roster";
import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { CourseIllustrationChooser } from "./CourseIllustrationChooser";

const meta = {
  component: CourseIllustrationChooser,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CourseIllustrationChooser>;

export default meta;

type Story = StoryObj<typeof meta>;

// The stories hand the chooser the single source roster
// (src/illustrations/roster.ts): the component pulls no list of its
// own, so the caller decides what it offers.

// The Auto default of the accepted design, closed: no thumbnail on the
// trigger, because the pick happens at the creation write.
export const AutoClosed: Story = {
  args: { roster: CHARACTER_IDS, value: "auto", onPick: fn() },
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    const trigger = canvas.getByRole("button", {
      name: `${labels.illustration} ${labels.illustrationAuto}`,
    });
    await expect(trigger).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).not.toContainElement(
      canvasElement.querySelector(".cc-art"),
    );
    await expect(trigger).toHaveAccessibleDescription(
      labels.illustrationHelper,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The expanded roster: Auto plus the twenty-four characters, each a
// 44 px radio with its thumbnail on the roster's wash; the arrows walk
// the roving tab stop, Escape closes onto the disclosure, and a tap
// outside closes the menu.
export const AutoExpanded: Story = {
  args: { roster: CHARACTER_IDS, value: "auto", onPick: fn() },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    await userEvent.click(
      canvas.getByRole("button", {
        name: `${labels.illustration} ${labels.illustrationAuto}`,
      }),
    );
    const options = canvas.getAllByRole("radio");
    await expect(options).toHaveLength(25);
    await expect(options[0]).toHaveAttribute("aria-checked", "true");
    // Auto carries no thumbnail; every character carries exactly one.
    await expect(options[0].querySelector(".cc-art")).toBeNull();
    await expect(
      canvasElement.querySelectorAll(".cc-chooser-options .cc-art"),
    ).toHaveLength(24);

    // The roving tab stop walks and wraps, selecting the radio it moves
    // onto (APG radio group pattern).
    await expect(options[0]).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(options[1]).toHaveFocus();
    await expect(args.onPick).toHaveBeenCalledWith("tomato");
    await userEvent.keyboard("{ArrowDown}");
    await expect(options[2]).toHaveFocus();
    await userEvent.keyboard("{End}");
    await expect(options[24]).toHaveFocus();
    await expect(args.onPick).toHaveBeenCalledWith("cupcake");
    await userEvent.keyboard("{ArrowDown}");
    await expect(options[0]).toHaveFocus();

    // The state acceptance criterion 4 was written for: the full
    // twenty-five-option menu with the longest German and French names,
    // measured while it is open.
    await expectNoOverflowAtEveryViewport(canvasElement);

    // Escape closes the menu back onto the disclosure.
    await userEvent.keyboard("{Escape}");
    const trigger = canvas.getByRole("button", {
      name: `${labels.illustration} ${labels.illustrationAuto}`,
    });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();

    // A tap outside the chooser closes it too.
    await userEvent.click(trigger);
    await userEvent.click(canvas.getByTestId("chooser-outside"));
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
  render: (args) => (
    <div className="p-4">
      <CourseIllustrationChooser
        roster={args.roster}
        value={args.value}
        onPick={args.onPick}
      />
      {/* Click target for the outside-tap assertion above. */}
      <div data-testid="chooser-outside" className="h-16" />
    </div>
  ),
};

// The roster contract, proven: the chooser offers exactly the roster it
// receives - here three characters instead of twenty-four - because it
// pulls no list of its own.
export const ReducedRoster: Story = {
  args: {
    roster: ["tomato", "melon", "cupcake"],
    value: "auto",
    onPick: fn(),
  },
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    await userEvent.click(
      canvas.getByRole("button", {
        name: `${labels.illustration} ${labels.illustrationAuto}`,
      }),
    );
    const options = canvas.getAllByRole("radio");
    await expect(options).toHaveLength(4);
    await expect(
      canvas.getByRole("radio", { name: labels.characterNames.melon }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("radio", { name: labels.characterNames.toast }),
    ).toBeNull();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// A picked character on the closed trigger: its thumbnail on the
// roster's wash and its catalogue name.
export const PickedClosed: Story = {
  args: { roster: CHARACTER_IDS, value: "toast", onPick: fn() },
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    const trigger = canvas.getByRole("button", {
      name: `${labels.illustration} ${labels.characterNames.toast}`,
    });
    await expect(trigger).toBeVisible();
    await expect(trigger.querySelector(".cc-art")).toBeInTheDocument();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The picked state expanded: the character checked with the ink check;
// choosing another option hands it to the course and closes the menu
// with focus back on the disclosure.
export const PickedExpanded: Story = {
  args: { roster: CHARACTER_IDS, value: "toast", onPick: fn() },
  async play({ canvasElement, args, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    await userEvent.click(
      canvas.getByRole("button", {
        name: `${labels.illustration} ${labels.characterNames.toast}`,
      }),
    );
    const picked = canvas.getByRole("radio", {
      name: labels.characterNames.toast,
    });
    await expect(picked).toHaveAttribute("aria-checked", "true");
    await expect(picked.querySelector(".cc-check")).toBeInTheDocument();

    // Overflow judged while the menu is open, the widest state.
    await expectNoOverflowAtEveryViewport(canvasElement);

    await userEvent.click(
      canvas.getByRole("radio", { name: labels.characterNames.melon }),
    );
    await expect(args.onPick).toHaveBeenCalledWith("melon");
    const trigger = canvas.getByRole("button", {
      name: `${labels.illustration} ${labels.characterNames.toast}`,
    });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toHaveFocus();

    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
