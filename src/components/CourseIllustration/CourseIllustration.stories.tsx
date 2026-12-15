import type { Meta, StoryObj } from "@storybook/react";
import { useTranslations } from "next-intl";
import { expect, within } from "storybook/test";

import { CHARACTER_IDS } from "../../illustrations/roster";
import { expectNoOverflowAtEveryViewport } from "../storyAssertions";

import { CourseIllustration } from "./CourseIllustration";

const meta = {
  component: CourseIllustration,
  // Fullscreen so a viewport preset judges the story at its true width:
  // the centered layout would pad the 360 px base case to 328 px.
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof CourseIllustration>;

export default meta;

type Story = StoryObj<typeof meta>;

// The character sheet of the accepted design, rendered from the roster
// so what the Product Owner compares against
// docs/design/course-illustrations.html is exactly what ships: every
// character once on its own wash, in the sheet's own card chrome, under
// its catalogue name.
function RosterSheet() {
  const tName = useTranslations("ui.characterNames");

  return (
    <div className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 xl:grid-cols-4">
      {CHARACTER_IDS.map((id) => (
        <figure
          key={id}
          className="flex flex-col gap-3 rounded-[var(--card)] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--lift)]"
        >
          <CourseIllustration id={id} />
          <figcaption className="text-center font-semibold">
            {tName(id)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export const Roster: Story = {
  // The render walks the whole roster; the arg only satisfies the type.
  args: { id: "tomato" },
  render: () => <RosterSheet />,
  async play({ canvasElement }) {
    const canvas = within(canvasElement);
    // Twenty-four decorative characters, each one an inline svg, each
    // named once for the reviewer reading the sheet.
    await expect(canvas.getAllByRole("figure")).toHaveLength(24);
    await expect(canvasElement.querySelectorAll(".cc-art")).toHaveLength(24);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The chooser's thumbnail: 64 px on the roster's wash, pill-rounded.
export const Thumbnail: Story = {
  args: { id: "toast", wash: "b", size: "thumb" },
  async play({ canvasElement }) {
    const art = canvasElement.querySelector(".cc-art");
    await expect(art).toBeInTheDocument();
    await expect(art).toHaveAttribute("aria-hidden", "true");
    await expect(art).toHaveAttribute("viewBox", "0 0 160 100");
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};

// The challenge view's sketch: the full size on the accepted scene
// radius, and the smaller sketch the just-created panel sits beside.
function SceneRow() {
  return (
    <div className="flex flex-wrap items-end gap-4 p-4">
      <CourseIllustration id="mushroom" wash="b" />
      <CourseIllustration id="melon" wash="a" size="panel" />
    </div>
  );
}

export const Scenes: Story = {
  // The render draws both sizes; the arg only satisfies the type.
  args: { id: "mushroom" },
  render: () => <SceneRow />,
  async play({ canvasElement }) {
    await expect(canvasElement.querySelectorAll(".cc-art")).toHaveLength(2);
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
