import type { Meta, StoryObj } from "@storybook/react";
import { expect, within } from "storybook/test";
import { CourseIllustration } from "@/components/CourseIllustration/CourseIllustration";
import { type Locale, routing } from "@/i18n/routing";
import { CHARACTER_IDS, washFor } from "@/illustrations/roster";
import {
  expectNoOverflowAtEveryViewport as checkWidths,
  uiLabelsFor,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/CourseIllustration",
  component: CourseIllustration,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CourseIllustration>;
export default meta;

type Story = StoryObj<typeof meta>;
const tile =
  "flex flex-col gap-3 rounded-[var(--card)] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--lift)]";

export const Roster: Story = {
  args: { id: CHARACTER_IDS[0] },
  render(_, { globals }) {
    const locale = (globals.locale as Locale) ?? routing.defaultLocale;
    const names = uiLabelsFor(locale).characterNames;
    return (
      <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 xl:grid-cols-4">
        {CHARACTER_IDS.map((character) => (
          <figure className={tile} key={character}>
            <CourseIllustration id={character} />
            <figcaption className="text-center font-semibold">
              {names[character]}
            </figcaption>
          </figure>
        ))}
      </div>
    );
  },
  async play({ canvasElement }) {
    const cards = within(canvasElement).getAllByRole("figure");
    await expect(cards).toHaveLength(24);
    await expect(canvasElement.querySelectorAll("svg.cc-art")).toHaveLength(24);
    const backgrounds = cards.map((card) => {
      const scene = card.querySelector(".cc-scene");
      return [scene?.getAttribute("data-character"), scene?.className];
    });
    await expect(backgrounds).toEqual(
      CHARACTER_IDS.map((id) => [id, `cc-scene cc-wash-${washFor(id)}`]),
    );
    await checkWidths(canvasElement);
  },
};

export const Thumbnail: Story = {
  args: { size: "thumb", wash: "b", id: "toast" },
  async play({ canvasElement }) {
    const thumb = canvasElement.querySelector("svg.cc-art-thumb");
    await expect(thumb).toBeInTheDocument();
    await expect(thumb).toHaveClass("cc-art", "cc-wash-b");
    await expect(thumb).toHaveAttribute("viewBox", "0 0 160 100");
    await expect(thumb).toHaveAttribute("aria-hidden", "true");
    await expect(canvasElement.querySelector(".cc-scene")).toBeNull();
    await checkWidths(canvasElement);
  },
};

export const Scenes: Story = {
  args: { id: "mushroom", wash: "b" },
  render: (props) => (
    <div className="flex flex-wrap items-end gap-4 p-4">
      <CourseIllustration {...props} />
      <CourseIllustration size="panel" wash="a" id="melon" />
    </div>
  ),
  async play({ canvasElement }) {
    const drawings = canvasElement.querySelectorAll(".cc-scene .cc-art");
    await expect(drawings).toHaveLength(2);
    await expect(drawings[0]).not.toHaveClass("cc-art-panel");
    await expect(drawings[1]).toHaveClass("cc-art-panel");
    await checkWidths(canvasElement);
  },
};
