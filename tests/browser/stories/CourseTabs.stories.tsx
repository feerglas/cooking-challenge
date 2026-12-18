import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, within } from "storybook/test";
import { CourseTabs } from "@/components/CourseTabs/CourseTabs";
import {
  expectNoOverflowAtEveryViewport,
  storyLabels,
} from "../../setup/storyAssertions";

const meta = {
  title: "components/CourseTabs",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;

function AllCourses() {
  const [active, select] = useState(0);
  const courses = Array.from({ length: 10 }, (_, id) => ({
    id,
    invalid: id === 5,
    label: `${id + 1}. A very long course name`,
  }));
  return (
    <div className="cc-paper">
      <CourseTabs
        active={active}
        onSelect={select}
        full={true}
        onAdd={() => {}}
        courses={courses}
      />
      <div id="active-course" role="tabpanel" aria-labelledby={`tab-${active}`}>
        {courses[active].label}
      </div>
    </div>
  );
}

export const Keyboard: StoryObj = {
  render: () => <AllCourses />,
  async play({ canvasElement, userEvent, globals }) {
    const screen = within(canvasElement);
    const all = screen.getAllByRole("tab");
    await expect(all).toHaveLength(10);
    await expect(
      screen.getByRole("button", { name: storyLabels(globals).addCourse }),
    ).toBeDisabled();
    await userEvent.tab();
    for (const [key, index] of [
      ["ArrowLeft", 9],
      ["ArrowRight", 0],
      ["End", 9],
      ["Home", 0],
    ] as const) {
      await userEvent.keyboard(`{${key}}`);
      await expect(all[index]).toHaveFocus();
      await expect(all[index]).toHaveAttribute("aria-selected", "true");
      await expect(screen.getByRole("tabpanel")).toHaveAccessibleName(
        all[index].textContent!,
      );
    }
    await expectNoOverflowAtEveryViewport(canvasElement);
  },
};
