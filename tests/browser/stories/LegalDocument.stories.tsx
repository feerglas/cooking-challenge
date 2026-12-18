import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { LegalDocument } from "@/components/LegalDocument/LegalDocument";
import en from "../../../messages/legal/en.json";
import de from "../../../messages/legal/de.json";
import fr from "../../../messages/legal/fr.json";
import it from "../../../messages/legal/it.json";
import {
  expectNoOverflowAtEveryViewport,
  storyLocale,
} from "../../setup/storyAssertions";

const documents = { en, de, fr, it };
export default {
  title: "LegalDocument",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export const LocalDocument: StoryObj = {
  name: "Legal document",
  render: (_, { globals }) => (
    <main className="p-4">
      <LegalDocument copy={documents[storyLocale(globals)]} />
    </main>
  ),
  async play({ globals, canvasElement }) {
    const content = documents[storyLocale(globals)];
    const page = within(canvasElement);
    await expect(
      page.getByRole("heading", { name: content.title, level: 1 }),
    ).toBeVisible();
    await expect(page.getByText(content.draft)).toBeVisible();
    const links = within(
      page.getByRole("navigation", { name: content.contents }),
    );
    for (const anchor of [
      "privacy",
      "notice",
      "liability",
      "safety",
    ] as const) {
      const name = content[anchor].title;
      const region = within(page.getByRole("region", { name }));
      const heading = region.getByRole("heading", { name, level: 2 });
      await expect(links.getByRole("link", { name })).toHaveAttribute(
        "href",
        `#${anchor}`,
      );
      await expect(heading).toHaveAttribute("id", anchor);
      await expect(heading).toHaveAttribute("tabindex", "-1");
      if (anchor === "safety")
        await expect(region.getByText(content.safety.priority)).toBeVisible();
    }
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
