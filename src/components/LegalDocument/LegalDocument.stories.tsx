import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import type { Locale } from "../../i18n/routing";
import { expectNoOverflowAtEveryViewport } from "../storyAssertions";
import { LegalDocument } from "./LegalDocument";

const meta = {
  title: "LegalDocument",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;

export const LocalDocument: StoryObj = {
  name: "Legal document",
  loaders: [
    async ({ globals }) => {
      const locale = (globals.locale ?? "en") as Locale;
      return {
        copy: (await import(`../../../messages/legal/${locale}.json`)).default,
      };
    },
  ],
  render: (_, { loaded }) => (
    <main className="p-4">
      <LegalDocument copy={loaded.copy} />
    </main>
  ),
  async play({ canvasElement, loaded }) {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(loaded.copy.draft)).toBeVisible();
    await expect(
      canvas.getByRole("heading", { level: 1, name: loaded.copy.title }),
    ).toBeVisible();
    const nav = canvas.getByRole("navigation", { name: loaded.copy.contents });
    for (const id of ["privacy", "notice", "liability", "safety"]) {
      const name = loaded.copy[id].title;
      await expect(within(nav).getByRole("link", { name })).toHaveAttribute(
        "href",
        `#${id}`,
      );
      await expect(
        canvas.getByRole("heading", { name, level: 2 }),
      ).toHaveAttribute("id", id);
    }
    const safety = canvas.getByRole("region", {
      name: loaded.copy.safety.title,
    });
    await expect(
      within(safety).getByText(loaded.copy.safety.priority),
    ).toBeVisible();
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
