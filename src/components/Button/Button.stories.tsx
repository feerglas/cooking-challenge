import type { Meta, StoryObj } from "@storybook/react";
import { useTranslations } from "next-intl";
import { expect, fn, within } from "storybook/test";

import { routing, type Locale } from "../../i18n/routing";
import {
  expectNoOverflowAtEveryViewport,
  uiLabelsFor,
} from "../storyAssertions";

import { Button } from "./Button";

const meta = {
  component: Button,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

// One row per state, the way docs/design/components.html shows the
// button families. Labels come from the active catalogue (doc-5), so
// the locale toolbar re-renders the story in any of the four languages.
function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 p-4">{children}</div>
  );
}

// The neutral default: the secondary outline, primary text and edge on
// the surface (doc-6). Pressing it hands the action to the page, so
// the story proves the handler wiring.
const defaultClick = fn();

function DefaultRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="secondary" onClick={defaultClick}>
        {t("addCourse")}
      </Button>
    </Row>
  );
}

export const Default: Story = {
  render: () => <DefaultRow />,
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const button = canvas.getByRole("button", { name: labels.addCourse });
    await expect(button).toBeVisible();
    await expect(getComputedStyle(button).cursor).toBe("pointer");
    await userEvent.click(button);
    await expect(defaultClick).toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

function PrimaryRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="primary">{t("create")}</Button>
    </Row>
  );
}

export const Primary: Story = {
  render: () => <PrimaryRow />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("button", { name: labels.create }),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Full width on the phone viewports, inline again from the tablet width
// up (doc-5, create screen viewport rules).
function FullWidthRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="primary" fullWidth="phones">
        {t("createOwn")}
      </Button>
    </Row>
  );
}

export const FullWidth: Story = {
  render: () => <FullWidthRow />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("button", { name: labels.createOwn }),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

function DangerRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="danger">{t("removeCourse")}</Button>
    </Row>
  );
}

export const Danger: Story = {
  render: () => <DangerRow />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("button", { name: labels.removeCourse }),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The share family (doc-6): success text and edge, full width inside the
// panel; ShareLinkPanel (TASK-15) composes this variant.
function ShareRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="share" fullWidth>
        {t("copyLink")}
      </Button>
    </Row>
  );
}

export const Share: Story = {
  render: () => <ShareRow />,
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await expect(
      canvas.getByRole("button", { name: labels.copyLink }),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Add course at the ten-course limit (doc-5 states): disabled with the
// limit note beneath it, and pressing it does nothing.
const disabledClick = fn();

function DisabledRow() {
  const t = useTranslations("ui");
  return (
    <div className="flex flex-col gap-2 p-4">
      <Button
        variant="secondary"
        fullWidth="phones"
        disabled
        onClick={disabledClick}
      >
        {t("addCourse")}
      </Button>
      <p className="max-w-[var(--measure)] text-[var(--muted)]">
        {t("courseLimitNote")}
      </p>
    </div>
  );
}

export const Disabled: Story = {
  render: () => <DisabledRow />,
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const button = canvas.getByRole("button", { name: labels.addCourse });
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
    await expect(getComputedStyle(button).cursor).not.toBe("pointer");
    await expect(canvas.getByText(labels.courseLimitNote)).toBeVisible();
    await userEvent.click(button);
    await expect(disabledClick).not.toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Create challenge in flight (doc-5 states): the label the page swaps
// to, the disabled treatment, aria-busy, and no action while in flight.
const inFlightClick = fn();

function InFlightRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="primary" busy onClick={inFlightClick}>
        {t("creating")}
      </Button>
    </Row>
  );
}

export const InFlight: Story = {
  render: () => <InFlightRow />,
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    const button = canvas.getByRole("button", { name: labels.creating });
    await expect(button).toBeVisible();
    await expect(button).toBeDisabled();
    await expect(button).toHaveAttribute("aria-busy", "true");
    await userEvent.click(button);
    await expect(inFlightClick).not.toHaveBeenCalled();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// Focus is always visible (doc-6): tabbing into the row rings each
// button in turn with the 2 px primary offset ring.
function FocusVisibleRow() {
  const t = useTranslations("ui");
  return (
    <Row>
      <Button variant="primary">{t("create")}</Button>
      <Button variant="secondary">{t("add")}</Button>
      <Button variant="danger">{t("removeCourse")}</Button>
      <Button variant="share">{t("copyLink")}</Button>
    </Row>
  );
}

export const FocusVisible: Story = {
  render: () => <FocusVisibleRow />,
  async play({ canvasElement, globals, userEvent }) {
    const canvas = within(canvasElement);
    const labels = uiLabelsFor(
      (globals.locale as Locale) ?? routing.defaultLocale,
    );
    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: labels.create }),
    ).toHaveFocus();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
