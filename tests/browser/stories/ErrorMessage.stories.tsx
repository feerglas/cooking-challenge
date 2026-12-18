import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { TextField } from "@/components/TextField/TextField";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/ErrorMessage",
  component: ErrorMessage,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ErrorMessage>;
export default meta;

export const BesideRefusedField: StoryObj<typeof meta> = {
  render: (_, { globals, id }) => {
    const { courseName, courseNameError } = storyLabels(globals);
    const error = `${id}-error`;
    return (
      <div className="flex flex-col gap-2 p-4">
        <label htmlFor={id} className="font-semibold">
          {courseName}
        </label>
        <TextField id={id} aria-describedby={error} aria-invalid />
        <ErrorMessage id={error}>{courseNameError}</ErrorMessage>
      </div>
    );
  },
  async play({ globals, canvasElement }) {
    const { courseName, courseNameError } = storyLabels(globals);
    const screen = within(canvasElement);
    const input = screen.getByRole("textbox", { name: courseName });
    const message = screen.getByText(courseNameError);
    await expect(message).toBeVisible();
    await expect(input).toHaveAttribute("aria-describedby", message.id);
    await expect(input).toHaveAccessibleDescription(courseNameError);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
