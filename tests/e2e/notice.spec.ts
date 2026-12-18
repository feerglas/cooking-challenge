import { expect, type Locator, type Page } from "@playwright/test";
import {
  capture,
  display,
  footerLink,
  inView,
  languages,
  legal,
  messages,
  openLegal,
  switcher,
  test,
  viewports,
  type Language,
} from "./guidance";

type Activate = (target: Locator) => Promise<void>;

async function checkContrast(page: Page, preview = false) {
  const samples = page.locator(
    preview
      ? ".cc-create-note"
      : 'h1 + span button, [role="tooltip"] > span, footer a, .cc-course-tally strong',
  );
  await expect(samples).toHaveCount(preview ? 1 : 4);
  const ratios = await samples.evaluateAll((elements) => {
    function luminance(color: string) {
      const channels = color.match(/\d+/g);
      if (!channels || channels.length < 3)
        throw new Error(`Expected RGB, got ${color}`);
      const [r, g, b] = channels.map((channel) => {
        const fraction = Number(channel) / 255;
        return fraction <= 0.04045
          ? fraction / 12.92
          : ((fraction + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }
    return elements.map((element) => {
      let surface = element;
      while (
        surface.parentElement &&
        getComputedStyle(surface).backgroundColor === "rgba(0, 0, 0, 0)"
      ) {
        surface = surface.parentElement;
      }
      const ink = luminance(getComputedStyle(element).color);
      const paper = luminance(getComputedStyle(surface).backgroundColor);
      return (Math.max(ink, paper) + 0.05) / (Math.min(ink, paper) + 0.05);
    });
  });
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5);
}

async function checkFocus(target: Locator) {
  await expect(target).toBeFocused();
  await expect(target).not.toHaveCSS("outline-style", "none");
  expect((await target.boundingBox())?.height).toBeGreaterThanOrEqual(44);
}

async function describedBy(trigger: Locator, description: Locator) {
  const id = await description.getAttribute("id");
  if (!id) throw new Error("Missing description ID");
  await expect(trigger).toHaveAttribute("aria-describedby", id);
}

async function checkWarning(
  page: Page,
  language: Language,
  touch: boolean,
  activate: Activate,
) {
  const { ui } = messages[language];
  const help = page.locator("h1 + .cc-tooltip");
  const info = help.getByRole("button", { name: ui.creatorHelp, exact: true });
  const panel = help.getByRole("tooltip", { includeHidden: true });
  const text = panel.locator("span");
  const form = page.locator("form");
  const tall = (page.viewportSize()?.height ?? 0) >= 800;
  expect(await panel.textContent()).toBe(
    `${ui.entryWarning}\n\n${ui.safetyWarning}`,
  );
  await expect(panel.locator("a, button")).toHaveCount(0);
  await expect(panel).toBeHidden();
  await describedBy(info, panel);
  await page.locator(".cc-picker-option").first().click();
  await page.getByRole("button", { name: ui.preview }).click();
  expect(await form.locator(".cc-create-note").innerText()).toBe(
    `${ui.freezeNote} ${ui.sharingNotice}`,
  );
  await checkContrast(page, true);
  await page.keyboard.press("Escape");
  await page.locator(".cc-picker-option").first().click();
  await page.evaluate(() => window.scrollTo(0, 0));
  const original = await form.boundingBox();
  const box = await help.boundingBox();
  if (!original || !box)
    throw new Error("Creator notice and form must be visible");
  expect(box.y + box.height).toBeLessThanOrEqual(original.y);
  await capture(page, "closed");

  await switcher(page).focus();
  await page.keyboard.press("Tab");
  await checkFocus(info);
  await inView(panel);
  expect(await form.boundingBox()).toEqual(original);
  if (tall)
    expect(
      await text.evaluate((node) => node.scrollHeight <= node.clientHeight),
    ).toBe(true);
  await checkContrast(page);
  await capture(page, "warning");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(info).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(panel).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 0));

  if (!touch) {
    await info.hover();
    await panel.hover();
    await expect(panel).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(panel).toBeHidden();
    await info.hover();
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  }
  await activate(info);
  await expect(panel).toBeVisible();
  await activate(info);
  await expect(panel).toBeHidden();
  await activate(info);
  await expect(panel).toBeVisible();
  await activate(page.getByRole("heading", { level: 1 }));
  await expect(panel).toBeHidden();
  expect(await form.boundingBox()).toEqual(original);

  if (tall) {
    await info.evaluate((node) => {
      document.body.style.zoom = "200%";
      node.scrollIntoView({ block: "center" });
    });
    await activate(info);
    await expect(panel).toBeInViewport({ ratio: 1 });
    if (await text.evaluate((node) => node.scrollHeight > node.clientHeight)) {
      await info.press("PageDown");
      expect(await text.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
      await info.press("PageUp");
      expect(await text.evaluate((node) => node.scrollTop)).toBe(0);
      await expect(info).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await page.evaluate(() => {
      document.body.style.zoom = "";
    });
  }
}

async function checkFooter(page: Page, language: Language) {
  const { ui } = messages[language];
  const link = footerLink(page);
  const hint = page
    .getByRole("contentinfo")
    .getByText(ui.newTabHint, { exact: true });
  await expect(page.locator('a[href*="/legal"]')).toHaveCount(1);
  await expect(link).toHaveAccessibleName(ui.legalLink);
  expect(await link.innerText()).toBe(legal[language].title);
  await describedBy(link, hint);
  await expect(link).toHaveAccessibleDescription(ui.newTabHint);
  expect(
    await hint.evaluate((node) => {
      if (!(node instanceof HTMLElement)) throw new Error("Expected HTML hint");
      const style = getComputedStyle(node);
      return [
        node.offsetWidth,
        node.offsetHeight,
        style.position,
        style.clipPath,
        style.overflow,
      ];
    }),
  ).toEqual([1, 1, "absolute", "inset(50%)", "hidden"]);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator("form button").last().focus();
  await page.keyboard.press("Tab");
  await checkFocus(link);
  await link.scrollIntoViewIfNeeded();
}

async function readNotice(page: Page, language: Language, activate: Activate) {
  const copy = legal[language];
  const tab = await openLegal(page, activate);
  await expect(tab.locator('a[href^="mailto:"], form')).toHaveCount(0);
  await expect(tab.locator("#privacy + h3")).toHaveCount(1);
  await expect(tab.locator('section[aria-labelledby="privacy"]')).toContainText(
    copy.privacy.sharing,
  );
  for (const topic of ["privacy", "notice"]) {
    await activate(tab.locator(`nav a[href="#${topic}"]`));
    await expect(tab).toHaveURL(`/${language}/legal#${topic}`);
    await inView(tab.locator(`#${topic}`));
  }
  const notice = tab.locator('section[aria-labelledby="notice"]');
  await expect(notice.locator("h3")).toHaveText(copy.notice.report);
  await expect(notice).toContainText(copy.notice.instructions);
  await expect(notice).toContainText(copy.notice.email);
  await capture(tab, "report");
  await tab.close();
}

for (const viewport of viewports) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    const options = display(viewport);
    test.use(options);
    const pointer: Activate = (target) =>
      options.hasTouch ? target.tap() : target.click();
    const keyboard: Activate = (target) => target.press("Enter");
    for (const [index, language] of languages.entries()) {
      test(`${language}: safety help and reporting preserve the draft`, async ({
        page,
        checkPrivacy,
      }) => {
        await page.goto(`/${language}`);
        await page
          .getByLabel(messages[language].ui.courseName, { exact: true })
          .first()
          .fill("Garden starter");
        const payload = page.locator('[name="payload"]');
        const draft = await payload.inputValue();
        expect(JSON.parse(draft).courses[0].name).toBe("Garden starter");
        await checkWarning(page, language, options.hasTouch, pointer);
        await expect(payload).toHaveValue(draft);
        await checkFooter(page, language);
        const footer = page.getByRole("contentinfo");
        const before = await footer.boundingBox();
        await capture(page, "footer");
        for (const activate of [keyboard, pointer]) {
          await readNotice(page, language, activate);
          await expect(page).toHaveURL(`/${language}`);
          await expect(payload).toHaveValue(draft);
          expect(await footer.boundingBox()).toEqual(before);
        }
        await capture(page, "returned");
        const next = languages[(index + 1) % languages.length];
        await switcher(page).click();
        await page.getByRole("radiogroup").locator(`[lang="${next}"]`).click();
        await expect(page).toHaveURL(`/${next}`);
        await expect(page.locator(`html[lang="${next}"] form`)).toBeVisible();
        await expect(payload).toHaveValue(draft);
        await expect(footerLink(page)).toHaveAttribute(
          "href",
          `/${next}/legal`,
        );
        await checkPrivacy(page);
      });
    }
  });
}
