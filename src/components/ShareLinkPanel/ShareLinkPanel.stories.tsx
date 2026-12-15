import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { ShareLinkPanel } from "./ShareLinkPanel";

const meta = {
  component: ShareLinkPanel,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ShareLinkPanel>;

export default meta;

type Story = StoryObj<typeof meta>;

// The finished link arrives as a prop, never built here. The sample is
// the accepted mockup's own: a long token URL (doc-5), which must wrap
// and stay selectable rather than scroll the page sideways.
const link =
  "https://pantry.example/c/river7moon3violet9quince4gold6pear8sage2";

export const Ready: Story = {
  args: { link },
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);
    await expect(canvas.getByText(labels.shareHeading)).toBeVisible();
    await expect(canvas.getByText(labels.shareBody)).toBeVisible();
    await expect(canvas.getByText(link)).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: labels.copyLink }),
    ).toBeVisible();
    await expect(canvas.getByText(labels.shareKeep)).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The copy that worked: the button becomes Copied with its check, and
// the feedback line is a polite live region, so the change is announced
// rather than only shown (doc-5).
export const Copied: Story = {
  args: { link },
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    const writeText = fn(() => Promise.resolve());
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: writeText,
      configurable: true,
    });

    await userEvent.click(
      canvas.getByRole("button", { name: labels.copyLink }),
    );
    await expect(writeText).toHaveBeenCalledWith(link);
    const copied = canvas.getByRole("button", { name: labels.copied });
    await expect(copied).toBeVisible();
    await expect(copied.querySelector(".cc-check")).toBeInTheDocument();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The copy that failed: the localized message under the button, inside
// the same live region, and the link block above stays selectable for
// the manual way out (doc-5).
export const CopyFailed: Story = {
  args: { link },
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const labels = uiLabelsFor(locale);

    const writeText = fn(() => Promise.reject(new Error("denied")));
    Object.defineProperty(navigator.clipboard, "writeText", {
      value: writeText,
      configurable: true,
    });

    await userEvent.click(
      canvas.getByRole("button", { name: labels.copyLink }),
    );
    await expect(canvas.getByText(labels.copyFailed)).toBeVisible();
    // Ready again for the manual attempt: the link block selects all.
    const url = canvas.getByText(link);
    await expect(url).toHaveStyle({ "user-select": "all" });
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
