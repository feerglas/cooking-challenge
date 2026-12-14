import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";

import de from "../../../messages/de.json";
import en from "../../../messages/en.json";
import fr from "../../../messages/fr.json";
import it from "../../../messages/it.json";
import { routing, type Locale } from "../../i18n/routing";

import { Example } from "./Example";

const meta = {
  component: Example,
  // Fullscreen so a preset judges the story at its true width: the centered
  // layout pads the root 1rem per side, which would turn the 360px base
  // case into 328px. The component carries its own measure and padding.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof Example>;

export default meta;

type Story = StoryObj<typeof meta>;

// The heading each catalogue gives the fixture, so the play function can
// assert the rendered text against the catalogue for whichever locale the
// run (or the toolbar) selected.
const headings: Record<Locale, string> = {
  de: de.Example.heading,
  en: en.Example.heading,
  fr: fr.Example.heading,
  it: it.Example.heading,
};

// Renders translated text from the catalogue, and usePathname/useParams
// through the framework's mocked next/navigation. Switch the locale in the
// toolbar and the viewport preset above the canvas to review it in any of
// the four languages at any of the five viewports in doc-4.
export const Default: Story = {
  async play({ canvasElement, globals }) {
    const canvas = within(canvasElement);
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;

    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent(
      headings[locale],
    );
    await expect(canvas.getByTestId("example-pathname")).toHaveTextContent(
      `/${locale}`,
    );
    await expect(canvas.getByTestId("example-locale")).toHaveTextContent(
      locale,
    );
  },
};
