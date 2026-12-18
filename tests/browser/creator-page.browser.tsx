import { describe, expect, it } from "vitest";
import { routing } from "@/i18n/routing";
import {
  click,
  escape,
  expectBefore,
  loadCatalogue,
  lookupChallenge,
  openCreator,
  rejectBlankCourse,
  type Creator,
} from "../setup/creator";
import {
  expectNoHorizontalOverflow,
  expectNoOverflowAtEveryViewport,
  forEachViewport,
} from "../setup/storyAssertions";

async function checkGuidance({ container, screen, button, ui }: Creator) {
  const help = button(ui.creatorHelp);
  expect(help).toBe(container.querySelector("h1 + .cc-tooltip button"));
  expect(help).toHaveAttribute("aria-label", ui.creatorHelp);
  const warning = screen.getByRole("tooltip", { hidden: true });
  expect(warning.textContent).toBe(
    [ui.entryWarning, ui.safetyWarning].join("\n\n"),
  );
  expect(help).toHaveAttribute("aria-describedby", warning.id);
  expect(warning.hidden).toBe(true);
  await click(help);
  expect(warning.hidden).toBe(false);
  await escape();
  expect(warning.hidden).toBe(true);

  const form = container.querySelector("form")!;
  expectBefore(warning, form);
  expect(form.querySelector('a[href*="/legal"]')).toBeNull();
  expect(
    container.querySelector('input[type="checkbox"], dialog, [role="dialog"]'),
  ).toBeNull();
  const note = form.querySelector(".cc-create-note")!;
  expect(note.textContent).toBe(`${ui.freezeNote} ${ui.sharingNotice}`);
  expectBefore(note, button(ui.create));
  await expectNoOverflowAtEveryViewport(container);
}

describe.each(routing.locales)("Creator page (%s)", (locale) => {
  it("keeps privacy help and the sharing reminder through errors, removal and new courses", async () => {
    const page = await openCreator(locale);
    const { ui, button, cards, screen } = page;
    await checkGuidance(page);

    rejectBlankCourse(locale);
    await click(button(ui.create));
    expect(await screen.findByText(ui.courseNameError)).toBeVisible();
    await checkGuidance(page);

    await click(button(ui.removeCourse));
    expect(screen.getByText(ui.noCourses)).toBeVisible();
    await checkGuidance(page);

    await click(button(ui.addCourse));
    await click(button(ui.addCourse));
    expect(cards()).toHaveLength(2);
    await checkGuidance(page);
  });

  it("fits the initial course and its expanded illustration choices at every width", async () => {
    const { screen, ui, cards, course, container } = await openCreator(locale);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      ui.createHeading,
    );
    expect(cards()).toHaveLength(1);
    const first = course();
    const trigger = first.illustration();
    await expectNoOverflowAtEveryViewport(container);
    await click(trigger);
    expect(first.fields.getAllByRole("radio")).toHaveLength(25);
    await expectNoOverflowAtEveryViewport(container);
  });

  it("limits the busy state to the three-card loading preview inside main", async () => {
    const { container, ui, screen } = await openCreator(locale, {
      loading: true,
    });
    const main = screen.getByRole("main");
    expect(main).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("banner").closest('[aria-busy="true"]')).toBeNull();
    const loading = main.querySelector('[aria-busy="true"]')!;
    expect(loading).toHaveTextContent(ui.loading);
    expect(main.querySelector(".cc-skeleton-intro")).toBeNull();
    expect(loading.querySelectorAll(".cc-skeleton-card")).toHaveLength(3);
    await expectNoOverflowAtEveryViewport(container);
  });

  it("replaces the form with a localized retry link when the catalogue fails", async () => {
    loadCatalogue.mockRejectedValueOnce(
      new Error("Failed to read the catalogue"),
    );
    const { container, screen, ui } = await openCreator(locale);
    expect(screen.getByRole("alert").textContent).toBe(ui.catalogueLoadError);
    expect(container.querySelector("form")).toBeNull();
    const retry = screen.getByRole("link", { name: ui.retry });
    expect(retry.textContent).toBe(ui.retry);
    expect(retry).toHaveAttribute("href", `/${locale}`);
    await expectNoOverflowAtEveryViewport(container);
  });

  it("orders the picker controls and uses pointer cursors only for actionable buttons and links", async () => {
    const { course, container, ui } = await openCreator(locale);
    const { fields, picker, card, control } = course();
    await click(picker);
    const panel = card.querySelector(".cc-picker")!;
    const search = fields.getByRole("searchbox", {
      name: ui.searchIngredients,
    });
    const hint = fields.getByText(ui.pickerHint);
    const label = fields.getByText(ui.addOwnIngredient);
    const input = fields.getByRole("textbox", { name: ui.addOwnIngredient });
    const custom = panel.querySelector(".cc-picker-custom")!;
    const add = control(ui.add);
    expectBefore(search, hint);
    expectBefore(hint, label);
    expectBefore(label, custom);
    expectBefore(custom, panel.querySelector(".cc-picker-group")!);
    expect(custom).toContainElement(input);
    expect(custom).toContainElement(add);
    const tiles = panel.querySelectorAll("button[aria-pressed]");
    expect(tiles).toHaveLength(3);
    for (const tile of tiles)
      expect(tile).toHaveAttribute("aria-pressed", "false");
    expect(add).toBeDisabled();

    await forEachViewport(async () => {
      const actions = container.querySelectorAll(
        'button:enabled:not([aria-disabled="true"]), a[href]',
      );
      expect(actions.length).toBeGreaterThan(0);
      for (const action of actions)
        expect(getComputedStyle(action).cursor).toBe("pointer");
      expect(getComputedStyle(input).cursor).not.toBe("pointer");
      expect(getComputedStyle(add).cursor).not.toBe("pointer");
      await expectNoHorizontalOverflow(container);
    });
  });
});

it("starts blank for an unknown source and copies the stored name, ingredients and illustration for a known one", async () => {
  const from = "B".repeat(26);
  const blank = await openCreator("en", { from });
  expect(lookupChallenge).toHaveBeenCalledWith(from);
  expect(blank.course().name).toHaveValue("");
  await blank.close();

  lookupChallenge.mockResolvedValueOnce({
    shareToken: from,
    createdAt: new Date("2026-01-01T00:00Z"),
    courses: [
      {
        position: 1,
        name: "Garden starter",
        illustrationId: "tomato",
        ingredients: [
          { position: 1, name: null, catalogueSlug: "tomato" },
          { position: 2, name: "smoked salt", catalogueSlug: null },
        ],
      },
    ],
  });
  const copy = await openCreator("en", { from });
  const first = copy.course();
  expect(first.name).toHaveValue("Garden starter");
  expect(first.chip("Tomato")).toHaveTextContent("Tomato");
  expect(first.chip("smoked salt")).toHaveTextContent("smoked salt");
  expect(first.illustration("Bowing tomato")).toHaveTextContent(
    "Bowing tomato",
  );
});
