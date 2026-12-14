import { useId, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { useTranslations } from "next-intl";
import { expect, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { TextField } from "./TextField";

const meta = {
  component: TextField,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof TextField>;

export default meta;

type Story = StoryObj<typeof meta>;

// The atom never stands alone in the interface: every input is named by
// the label of the control it belongs to. This story shows exactly that
// pairing, with the card's own field label as the sample, and lets the
// reviewer compare the doc-6 skin against docs/design/create.html.
function NamedField({ invalid }: { invalid?: boolean }) {
  const t = useTranslations("ui");
  const id = useId();
  const errorId = useId();
  const [value, setValue] = useState("");

  return (
    <div className="flex flex-col gap-2 p-4">
      <label htmlFor={id} className="font-semibold">
        {t("courseName")}
      </label>
      <TextField
        id={id}
        value={value}
        placeholder={t("courseNamePlaceholder")}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        onChange={(event) => setValue(event.target.value)}
      />
      {invalid && (
        <ErrorMessage id={errorId}>{t("courseNameError")}</ErrorMessage>
      )}
    </div>
  );
}

export const Default: Story = {
  render: () => <NamedField />,
  async play({ canvasElement, userEvent }) {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("textbox");
    await expect(field).toBeVisible();
    // Presentational wiring: whatever the creator types flows back
    // through the value the consumer controls.
    await userEvent.type(field, "abc");
    await expect(canvas.getByRole("textbox")).toHaveValue("abc");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The invalid field of doc-5: the error edge under aria-invalid, the
// localized message tied to the input through aria-describedby.
export const Invalid: Story = {
  render: () => <NamedField invalid />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const field = canvas.getByRole("textbox");
    await expect(field).toHaveAttribute("aria-invalid", "true");
    await expect(field).toHaveAccessibleDescription(labels.courseNameError);
    await expect(canvas.getByText(labels.courseNameError)).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
