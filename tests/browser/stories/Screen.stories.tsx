import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { Screen } from "@/app/[locale]/screen";
import { MenuList } from "@/components/MenuList/MenuList";
import { SiteLayout } from "@/components/SiteLayout/SiteLayout";
import catalogue from "../../../data/ingredients.json";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
  storyLocale,
} from "../../setup/storyAssertions";

const meta = {
  title: "screens/Recipient",
  parameters: { layout: "fullscreen" },
  render: (_, { globals }) => {
    const ui = storyLabels(globals);
    const locale = storyLocale(globals);
    function ingredient(slug: string) {
      const row = catalogue.ingredients.find((item) => item.slug === slug)!;
      return { slug, name: row.names[locale] };
    }
    return (
      <SiteLayout>
        <Screen
          mode="viewer"
          heading={ui.challengeHeading}
          intro={ui.challengeIntro}
        >
          <MenuList
            courses={[
              {
                name: "Garden party",
                ingredients: [
                  ingredient("tomato"),
                  ingredient("mozzarella"),
                  ingredient("basil"),
                  { name: "Smoked salt" },
                ],
              },
              {
                name: "A little sunshine",
                ingredients: [
                  "salmon",
                  "lemon",
                  "olive-oil",
                  "rice",
                  "broccoli",
                ].map(ingredient),
              },
            ]}
          />
        </Screen>
      </SiteLayout>
    );
  },
  async play({ canvasElement, globals }) {
    const screen = within(canvasElement);
    await expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      storyLabels(globals).challengeHeading,
    );
    await expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
    await expect(
      canvasElement.querySelectorAll("li [data-ingredient]"),
    ).toHaveLength(9);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
} satisfies Meta;
export default meta;

export const Day: StoryObj = { globals: { theme: "light" } };
export const Night: StoryObj = { globals: { theme: "dark" } };
