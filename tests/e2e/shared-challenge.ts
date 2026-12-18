import { expect, type APIRequestContext, type Page } from "@playwright/test";
import type { ChallengeInput } from "@/challenges/payload";
import { messages } from "./guidance";

export const titles = ["Garden starter", "Orchard dessert"];
export const customIngredient = "Blue mint";

export async function createSample(page: Page, linkOrigin: string) {
  const { ui } = messages.de;
  await page.goto("/de");
  const card = page.locator("fieldset.cc-card");
  await card.getByLabel(ui.courseName).fill(titles[0]);
  await card
    .locator('.cc-picker-option:has([data-ingredient="tomato"])')
    .click();
  await page.getByRole("button", { name: ui.addCourse }).click();
  await expect(page.getByRole("tab")).toHaveCount(2);
  await card.getByLabel(ui.courseName).fill(titles[1]);
  await card.getByRole("searchbox").fill(customIngredient);
  await card.getByRole("searchbox").press("Enter");
  const payload: ChallengeInput = JSON.parse(
    await page.locator('[name="payload"]').inputValue(),
  );
  expect(payload.courses.map((course) => course.illustration)).toEqual([
    "auto",
    "auto",
  ]);
  await page.getByRole("button", { name: ui.preview }).click();
  await expect(page.locator(".cc-create-note")).toContainText(ui.sharingNotice);
  await page.getByRole("button", { name: ui.create, exact: true }).click();
  const panel = page.locator(".cc-panel-url");
  const failure = page.locator(".cc-create-form-error");
  await expect(panel.or(failure)).toBeVisible();
  await expect(failure).toHaveCount(0);
  await expect(page).toHaveURL(/\/de\/c\/[A-Z2-7]{26}$/);
  const token = new URL(page.url()).pathname.slice("/de/c/".length);
  await expect(page).toHaveURL(`/de/c/${token}`);
  await expect(panel).toHaveText(`${linkOrigin}/c/${token}`);

  const { getChallengeByShareToken } = await import("@/db");
  const stored = await getChallengeByShareToken(token);
  if (!stored) throw new Error("Created challenge was not persisted");
  expect(stored.courses).toHaveLength(2);
  expect(stored.courses[0].illustrationId).toBeTruthy();
  expect(stored.courses[0].ingredients[0].catalogueSlug).toBe("tomato");
  return stored;
}

export async function protectedGet(
  request: APIRequestContext,
  path: string,
  status: number,
) {
  const response = await request.get(path, { maxRedirects: 0 });
  expect(response.status()).toBe(status);
  const headers = response.headers();
  expect(headers["x-robots-tag"]).toBe("noindex");
  expect(headers["referrer-policy"]).toBe("no-referrer");
  expect(headers["cache-control"]).toContain("no-store");
  expect(headers).not.toHaveProperty("set-cookie");
  return response;
}
