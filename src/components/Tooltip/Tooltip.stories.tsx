import type { Meta, StoryObj } from "@storybook/react";
import { expect, userEvent, within } from "storybook/test";
import type { Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";
import { Tooltip } from "./Tooltip";

const meta = {
  component: Tooltip,
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Information: Story = {
  render: (_, { globals }) => {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    return (
      <Tooltip
        label={labels.creatorHelp}
        text={`${labels.entryWarning}\n\n${labels.safetyWarning}`}
      />
    );
  },
  async play({ canvasElement, globals }) {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    const canvas = within(canvasElement);
    const info = canvas.getByRole("button", { name: labels.creatorHelp });
    const description = `${labels.entryWarning} ${labels.safetyWarning}`;
    await expect(info).toHaveAccessibleDescription(description);
    await expect(canvas.getByText(description)).not.toBeVisible();
    await userEvent.click(info);
    await expect(canvas.getByRole("tooltip")).toHaveTextContent(description);
    await expect(canvas.queryByRole("link")).not.toBeInTheDocument();
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.keyboard("{Escape}");
    await expect(info).toHaveFocus();
    await expect(canvas.getByText(description)).not.toBeVisible();
  },
};

export const FoodSafety: Story = {
  render: (_, { globals }) => {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    return <Tooltip label={labels.safetyHelp} text={labels.safetyWarning} />;
  },
  async play({ canvasElement, globals }) {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    const canvas = within(canvasElement);
    const info = canvas.getByRole("button", { name: labels.safetyHelp });
    await expect(info).toHaveAccessibleDescription(labels.safetyWarning);
    await userEvent.click(info);
    await expect(canvas.getByRole("tooltip")).toHaveTextContent(
      labels.safetyWarning,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.keyboard("{Escape}");
    await expect(info).toHaveFocus();
    await expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();
  },
};

export const Multiple: Story = {
  render: (_, { globals }) => {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    return (
      <>
        <Tooltip label={labels.safetyHelp} text={labels.safetyWarning} />
        <Tooltip label={labels.create} text={labels.freezeNote} />
      </>
    );
  },
  async play({ canvasElement, globals }) {
    const labels = uiLabelsFor((globals.locale ?? "en") as Locale);
    const canvas = within(canvasElement);
    const first = canvas.getByRole("button", { name: labels.safetyHelp });
    const second = canvas.getByRole("button", { name: labels.create });
    await expect(first).toHaveAccessibleDescription(labels.safetyWarning);
    await expect(second).toHaveAccessibleDescription(labels.freezeNote);
    await userEvent.click(first);
    await expect(canvas.getByRole("tooltip")).toHaveTextContent(
      labels.safetyWarning,
    );
    await userEvent.click(second);
    await expect(canvas.getByRole("tooltip")).toHaveTextContent(
      labels.freezeNote,
    );
    await expectNoOverflowAtEveryViewport(canvasElement);
    await userEvent.click(second);
    await expect(canvas.queryByRole("tooltip")).not.toBeInTheDocument();
  },
};
