import type { Meta, StoryObj } from "@storybook/react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { expect, within } from "storybook/test";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { TextField } from "@/components/TextField/TextField";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

function CourseName({ showError }: { showError: boolean }) {
  const name = useId();
  const message = `${name}-error`;
  const [course, changeCourse] = useState("");
  const ui = useTranslations("ui");
  return (
    <div className="flex flex-col gap-2 p-4">
      <label className="font-semibold" htmlFor={name}>
        {ui("courseName")}
      </label>
      <TextField
        id={name}
        value={course}
        onChange={({ currentTarget }) => changeCourse(currentTarget.value)}
        placeholder={ui("courseNamePlaceholder")}
        aria-describedby={showError ? message : undefined}
        aria-invalid={showError || undefined}
      />
      {showError && (
        <ErrorMessage id={message}>{ui("courseNameError")}</ErrorMessage>
      )}
    </div>
  );
}

const meta = {
  title: "components/TextField",
  component: TextField,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof TextField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <CourseName showError={false} />,
  async play({ globals, canvasElement, userEvent }) {
    const { courseName, courseNamePlaceholder } = storyLabels(globals);
    const input = within(canvasElement).getByRole("textbox", {
      name: courseName,
    });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("placeholder", courseNamePlaceholder);
    await userEvent.type(input, "abc");
    await expect(input).toHaveValue("abc");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

export const Invalid: Story = {
  render: () => <CourseName showError />,
  async play({ globals, canvasElement }) {
    const { courseName, courseNameError } = storyLabels(globals);
    const screen = within(canvasElement);
    const input = screen.getByRole("textbox", { name: courseName });
    await expect(screen.getByText(courseNameError)).toBeVisible();
    await expect(input).toHaveAccessibleDescription(courseNameError);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
