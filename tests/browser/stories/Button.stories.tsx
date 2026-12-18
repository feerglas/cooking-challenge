import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn, within } from "storybook/test";
import { Button, type ButtonProps } from "@/components/Button/Button";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/Button",
  component: Button,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;
type Caption =
  | "create"
  | "createOwn"
  | "addCourse"
  | "creating"
  | "copyLink"
  | "removeCourse";
const row = "flex flex-wrap items-center gap-2 p-4";

function example(caption: Caption, props: ButtonProps): Story {
  const onClick = fn();
  return {
    render: (_, { globals }) => {
      const labels = storyLabels(globals);
      return (
        <div className={props.disabled ? "flex flex-col gap-2 p-4" : row}>
          <Button {...props} onClick={onClick}>
            {labels[caption]}
          </Button>
          {props.disabled && (
            <p className="max-w-[var(--measure)] text-[var(--muted)]">
              {labels.courseLimitNote}
            </p>
          )}
        </div>
      );
    },
    async play({ canvasElement, globals, userEvent }) {
      const screen = within(canvasElement);
      const labels = storyLabels(globals);
      const action = screen.getByRole("button", { name: labels[caption] });
      await expect(action).toBeVisible();
      await expect(action).toHaveClass(
        `cc-btn--${props.variant ?? "secondary"}`,
      );
      if (props.disabled || props.busy) {
        await expect(action).toBeDisabled();
        await expect(getComputedStyle(action).cursor).not.toBe("pointer");
        if (props.busy)
          await expect(action).toHaveAttribute("aria-busy", "true");
        if (props.disabled)
          await expect(screen.getByText(labels.courseLimitNote)).toBeVisible();
        await userEvent.click(action);
        await expect(onClick).not.toHaveBeenCalled();
      } else {
        await expect(action).toBeEnabled();
        await expect(getComputedStyle(action).cursor).toBe("pointer");
        if (caption === "addCourse") {
          await userEvent.click(action);
          await expect(onClick).toHaveBeenCalled();
        }
      }
      await expectNoOverflowAtEveryViewport(canvasElement);
    },
  };
}

export const Default = example("addCourse", {});
export const Primary = example("create", { variant: "primary" });
export const FullWidth = example("createOwn", {
  variant: "primary",
  fullWidth: "phones",
});
export const Danger = example("removeCourse", { variant: "danger" });
export const Share = example("copyLink", { variant: "share", fullWidth: true });
export const Disabled = example("addCourse", {
  fullWidth: "phones",
  disabled: true,
});
export const InFlight = example("creating", { variant: "primary", busy: true });

export const FocusVisible: Story = {
  render: (_, { globals }) => {
    const labels = storyLabels(globals);
    return (
      <div className={row}>
        <Button variant="primary">{labels.create}</Button>
        <Button>{labels.add}</Button>
        <Button variant="danger">{labels.removeCourse}</Button>
        <Button variant="share">{labels.copyLink}</Button>
      </div>
    );
  },
  async play({ canvasElement, globals, userEvent }) {
    const first = within(canvasElement).getByRole("button", {
      name: storyLabels(globals).create,
    });
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
