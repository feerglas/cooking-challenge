import type { Meta, StoryObj } from "@storybook/react";
import { useId } from "react";
import { useTranslations } from "next-intl";
import { expect, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import { TextField } from "../TextField/TextField";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { ErrorMessage } from "./ErrorMessage";

const meta = {
  component: ErrorMessage,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof ErrorMessage>;

export default meta;

type Story = StoryObj<typeof meta>;

// The atom never stands alone in the interface: it is the message a
// refused field shows under itself. This story shows exactly that
// pairing, with the card's own refusal copy as the sample, tied to the
// input through aria-describedby the way every consumer ties it.
function RefusedField() {
  const t = useTranslations("ui");
  const id = useId();
  const errorId = useId();

  return (
    <div className="flex flex-col gap-2 p-4">
      <label htmlFor={id} className="font-semibold">
        {t("courseName")}
      </label>
      <TextField id={id} aria-invalid aria-describedby={errorId} />
      <ErrorMessage id={errorId}>{t("courseNameError")}</ErrorMessage>
    </div>
  );
}

export const BesideRefusedField: Story = {
  render: () => <RefusedField />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(canvas.getByText(labels.courseNameError)).toBeVisible();
    await expect(
      canvas.getByRole("textbox", { name: labels.courseName }),
    ).toHaveAccessibleDescription(labels.courseNameError);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
