import { expect, test, type Page } from "@playwright/test";
import { messages, openLegal, type Language } from "./guidance";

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
  const button = page.locator(".cc-safety summary");
  const text = page.locator(".cc-safety p");
  await expect(button).toHaveText(ui.safetyHelp);
  await expect(text).toBeHidden();
  await button.press("Enter");
  await expect(button).toBeFocused();
  await expect(text).toBeVisible();
  await expect(text).toHaveText(ui.safetyWarning);
  await expect(text.locator("a, button")).toHaveCount(0);
  expect(
    await text.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  if (language === "en") await snapshot(page, `${stage}-safety`, legacy);
  const width = page.viewportSize()?.width ?? 0;
  if (width < 768) await button.tap();
  else await button.click();
  await expect(text).toBeHidden();
  await page.evaluate(() => window.scrollTo(0, 0));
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
