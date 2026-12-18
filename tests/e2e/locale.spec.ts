import { expect, type Page } from "@playwright/test";
import catalogue from "../../data/ingredients.json" with { type: "json" };
import { origin, screens } from "./environment";
import {
  capture,
  checkLayout,
  languages,
  messages,
  switcher,
  test,
} from "./guidance";

const suffix = "?view=sample&view=second#courses";
const legacy = {
  name: "NEXT_LOCALE",
  value: "de",
  domain: new URL(origin).hostname,
  path: "/",
  expires: -1,
  secure: false,
  httpOnly: false,
  sameSite: "Lax",
} as const;

async function editDraft(page: Page) {
  const { ui } = messages.en;
  await page.getByRole("button", { name: ui.addCourse, exact: true }).click();
  const names = page.getByLabel(ui.courseName, { exact: true });
  await names.first().fill("Garden starter");
  await names.nth(1).fill("Orchard dessert");
  const course = page.locator("fieldset").first();
  await course
    .getByRole("button", { name: `${ui.illustration} ${ui.illustrationAuto}` })
    .click();
  await course.getByRole("radio").nth(1).click();
  await course.getByRole("button", { name: ui.addIngredients }).click();
  await course.locator("button[aria-pressed]").first().click();
  const custom = course.getByLabel(ui.addOwnIngredient);
  await custom.fill("Blue mint");
  await course.getByRole("button", { name: ui.add, exact: true }).click();
  await custom.fill("Unfinished text");
  const draft = await page.locator('[name="payload"]').inputValue();
  expect(JSON.parse(draft).courses).toMatchObject([
    {
      name: "Garden starter",
      illustration: "tomato",
      ingredients: [
        { kind: "catalogue", slug: "tomato" },
        { kind: "custom", name: "Blue mint" },
      ],
    },
    { name: "Orchard dessert" },
  ]);
  return draft;
}

async function removeTranslatedDuplicate(page: Page, original: string) {
  // After translation both chips read "Tomate". Removing the custom entry
  // must keep the catalogue selection and its original slug.
  await page.getByLabel(messages.en.ui.addOwnIngredient).fill("Tomate");
  await page
    .getByRole("button", { name: messages.en.ui.add, exact: true })
    .click();
  await switcher(page).click();
  await page.getByRole("radio", { name: "Deutsch" }).click();
  await expect(page).toHaveURL(`/de${suffix}`);
  const label = messages.de.ui.removeIngredient.replace("{name}", "Tomate");
  const chips = page.getByRole("button", { name: label, exact: true });
  await expect(chips).toHaveCount(2);
  await chips.last().click();
  await expect(page.locator('[name="payload"]')).toHaveValue(original);
}

for (const withLegacy of [false, true]) {
  test.describe(withLegacy ? "legacy locale cookie" : "fresh visit", () => {
    test.use({
      locale: "it-IT",
      reducedMotion: "reduce",
      storageState: { cookies: withLegacy ? [legacy] : [], origins: [] },
    });

    test("language comes from the path, not the cookie, region or browser", async ({
      request,
    }) => {
      for (const path of [
        "/",
        ...languages.map((language) => `/${language}`),
      ]) {
        const response = await request.get(path, {
          maxRedirects: 0,
          headers: {
            cookie: withLegacy ? "NEXT_LOCALE=de" : "",
            "accept-language": "it-IT",
            "x-vercel-ip-country": "FR",
          },
        });
        expect(response.headers()["set-cookie"]).toBeUndefined();
        if (path === "/") {
          expect(response.status()).toBe(307);
          expect(new URL(response.headers().location, origin).href).toBe(
            `${origin}/en`,
          );
        } else {
          expect(response.status()).toBe(200);
          expect(await response.text()).toContain(
            `<html lang="${path.slice(1)}"`,
          );
        }
      }
    });

    for (const [screen, viewport] of Object.entries(screens)) {
      test.describe(screen, () => {
        test.use({ viewport });
        test("switching keeps the URL and draft in memory only", async ({
          page,
          checkPrivacy,
        }) => {
          const cookies = await page.context().cookies(origin);
          expect(cookies.map(({ name, value }) => `${name}=${value}`)).toEqual(
            withLegacy ? ["NEXT_LOCALE=de"] : [],
          );
          await page.goto(`/${suffix}`);
          await expect(page).toHaveURL(`/en${suffix}`);
          await checkPrivacy(page);
          const draft = await editDraft(page);
          const heading = page.getByRole("heading", { level: 1 });
          const trigger = switcher(page);
          for (const language of ["de", "fr", "it", "en"] as const) {
            await trigger.focus();
            const position = await heading.boundingBox();
            if (language === "de") await capture(page, "draft");
            await trigger.press("Enter");
            const option = page
              .getByRole("radiogroup")
              .locator(`[lang="${language}"]`);
            await expect(option).toBeVisible();
            await expect(
              page.getByRole("radio", { checked: true }),
            ).toBeFocused();
            expect(await heading.boundingBox()).toEqual(position);
            await checkPrivacy(page);
            if (language === "de") await capture(page, "choose-language");
            if (withLegacy) await option.click();
            else {
              await page.keyboard.press("ArrowDown");
              await expect(option).toBeFocused();
              await page.keyboard.press("Enter");
            }
            await expect(page).toHaveURL(`/${language}${suffix}`);
            await checkLayout(page, language);
            await expect(page.locator('form [name="payload"]')).toHaveValue(
              draft,
            );
            await expect(
              page.getByLabel(messages[language].ui.addOwnIngredient),
            ).toHaveValue("Unfinished text");
            await expect(
              page.getByRole("button", { pressed: true }),
            ).toHaveText(catalogue.ingredients[0].names[language]);
            await checkPrivacy(page);
            if (language === "de") await capture(page, "translated-draft");
          }
          await removeTranslatedDuplicate(page, draft);
          for (const language of languages) {
            await page.goto(`/${language}`);
            await page.reload();
            await checkLayout(page, language);
            await expect(
              page
                .getByLabel(messages[language].ui.courseName, { exact: true })
                .first(),
            ).toHaveValue("");
            await page.getByRole("banner").getByRole("link").click();
            await expect(page).toHaveURL(`/${language}`);
            await checkPrivacy(page);
          }
          await page.goto("/");
          await expect(page).toHaveURL("/en");
          await checkPrivacy(page);
        });
      });
    }
  });
}
