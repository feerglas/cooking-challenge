import { expect, test, type Page } from "@playwright/test";
import {
  inView,
  messages,
  openLegal,
  switcher,
  type Language,
} from "./guidance";

export async function snapshot(page: Page, stage: string, legacy: boolean) {
  const width = page.viewportSize()?.width;
  if (legacy || (width !== 390 && width !== 1280)) return;
  await test.info().attach(stage, {
    contentType: "image/png",
    body: await page.screenshot({
      fullPage: true,
      animations: "disabled",
      mask: [page.locator(".cc-panel-url")],
    }),
  });
}

export async function checkSafety(
  page: Page,
  language: Language,
  stage: "ready" | "copied" | "recipient",
  legacy: boolean,
) {
  const { ui } = messages[language];
  const originalURL = page.url();
  const button = page
    .locator("h1 + .cc-tooltip")
    .getByRole("button", { name: ui.safetyHelp });
  const tip = page.getByRole("tooltip", { includeHidden: true });
  await expect(tip).toHaveCount(1);
  await expect(tip).toBeHidden();
  const id = await tip.getAttribute("id");
  if (!id) throw new Error("Missing safety description ID");
  await expect(button).toHaveAttribute("aria-describedby", id);
  expect(await tip.textContent()).toBe(ui.safetyWarning);
  await expect(tip.locator("a, button")).toHaveCount(0);

  const geometry = () =>
    page
      .locator("h1, .cc-panel, .cc-challenge-grid")
      .evaluateAll((elements) =>
        elements.map((el) => el.getBoundingClientRect().toJSON()),
      );
  const initial = await geometry();
  await switcher(page).focus();
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await inView(tip);
  expect(await geometry()).toEqual(initial);
  expect(
    await tip
      .locator(":scope > span")
      .evaluate((el) => el.scrollHeight <= el.clientHeight),
  ).toBe(true);
  if (language === "en") await snapshot(page, `${stage}-safety`, legacy);
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await expect(button).toBeFocused();

  const width = page.viewportSize()?.width ?? 0;
  if (width < 768) {
    await button.tap();
    await expect(tip).toBeVisible();
    await page.locator("h1").tap();
  } else {
    await button.hover();
    await expect(tip).toBeVisible();
    await tip.hover();
    await page.mouse.move(0, 0);
  }
  await expect(tip).toBeHidden();
  expect(await geometry()).toEqual(initial);

  if (!legacy && width === 390 && stage !== "ready") {
    const legal = await openLegal(page, (link) => link.press("Enter"));
    await legal.locator('a[href="#safety"]').click();
    await expect(legal).toHaveURL(`/${language}/legal#safety`);
    await expect(legal.locator("#safety")).toBeVisible();
    expect(
      await legal.evaluate(() => window.opener === null && !document.referrer),
    ).toBe(true);
    await legal.close();
  }
  await expect(page).toHaveURL(originalURL);
}
