import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import type { LocalizedNames, StoredChallenge } from "@/db";
import { drawings } from "./artwork";
import { origin, screens } from "./environment";
import {
  checkLayout,
  languages,
  messages,
  switcher,
  type Language,
} from "./guidance";
import { removeSample } from "./removed-challenge";
import { checkSafety, snapshot } from "./share-safety";
import {
  createSample,
  customIngredient,
  protectedGet,
  titles,
} from "./shared-challenge";

const unknown = "C".repeat(26);
let removed: string;
let stored: StoredChallenge;
let ingredient: LocalizedNames;
let path: string;

test.use({ locale: "it-IT", reducedMotion: "reduce" });

// One creation per viewport, in a separate session from both recipients.
test.beforeAll(async ({ browser }, info) => {
  const creator = await browser.newPage({
    baseURL: origin,
    extraHTTPHeaders: info.project.use.extraHTTPHeaders,
    viewport: screens.phone,
    reducedMotion: "reduce",
  });
  try {
    stored = await createSample(creator, origin);
    path = `/c/${stored.shareToken}`;
    const { getCatalogue } = await import("@/db");
    const slug = stored.courses[0].ingredients[0].catalogueSlug;
    const item = (await getCatalogue()).ingredients.find(
      (entry) => entry.slug === slug,
    );
    if (!item) throw new Error("Expected a seeded catalogue ingredient");
    ingredient = item.names;
    removed = await removeSample(creator.request);
  } finally {
    await creator.close();
  }
});

test.afterAll(async () => {
  const { closeDatabase } = await import("@/db");
  await closeDatabase();
});

test("redirects, rendered pages and missing links all carry privacy headers", async ({
  request,
}) => {
  const redirect = await protectedGet(request, path, 307);
  await protectedGet(request, `/?from=${stored.shareToken}`, 307);
  await protectedGet(request, `/de?from=${stored.shareToken}`, 200);
  expect(new URL(redirect.headers().location, origin).href).toBe(
    `${origin}/en${path}`,
  );
  const html = await (await protectedGet(request, `/en${path}`, 200)).text();
  expect(html).toContain(titles[0]);
  expect(html).toContain(customIngredient);
  for (const token of [removed, unknown])
    await protectedGet(request, `/en/c/${token}`, 404);
});

async function monitorVisits(context: BrowserContext) {
  const initial = await context.cookies();
  const errors: string[] = [];
  const writes: Promise<string[]>[] = [];
  context.on("weberror", () => errors.push("uncaught exception"));
  context.on("request", (request) => {
    if (new URL(request.url()).origin !== origin)
      errors.push("off-site request");
    if (request.method() !== "GET") errors.push("non-GET request");
    if (request.headers().referer?.includes("/c/"))
      errors.push("link in referrer");
  });
  context.on("response", (response) =>
    writes.push(response.headerValues("set-cookie")),
  );
  return async () => {
    expect(errors).toEqual([]);
    expect((await Promise.all(writes)).flat()).toEqual([]);
    expect(await context.cookies()).toEqual(initial);
  };
}

async function checkMenu(
  page: Page,
  language: Language,
  artwork: string[],
  panel = false,
) {
  await expect(page).toHaveURL(`/${language}${path}`);
  await expect(page.locator(".cc-menu-list")).toBeVisible();
  await checkLayout(page, language);
  await expect(page.locator("h1")).toHaveText(
    panel
      ? messages[language].ui.shareHeading
      : messages[language].ui.challengeHeading,
  );
  await expect(page.locator(".cc-panel")).toHaveCount(panel ? 1 : 0);
  if (panel)
    await expect(page.locator(".cc-panel-url")).toHaveText(origin + path);
  await expect(page.locator("form, input, .cc-card button")).toHaveCount(0);
  expect(await page.locator(".cc-menu-list h2 bdi").allTextContents()).toEqual(
    titles,
  );
  expect(await page.locator(".cc-menu-list ul bdi").allTextContents()).toEqual([
    ingredient[language],
    customIngredient,
  ]);
  const characters = await page
    .locator(".cc-menu-list [data-ingredient]")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-ingredient")),
    );
  expect(characters).toEqual(
    stored.courses.flatMap((course) =>
      course.ingredients.map((item) => item.catalogueSlug ?? "custom"),
    ),
  );
  expect(await drawings(page)).toEqual(artwork);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}

async function checkPanel(page: Page, legacy: boolean) {
  await page.goto(`/en${path}?created=1`);
  await expect(page.locator(".cc-panel-url")).toBeVisible();
  const artwork = await drawings(page);
  expect(artwork).toHaveLength(2);
  await checkMenu(page, "en", artwork, true);
  await snapshot(page, "ready", legacy);
  await checkSafety(page, "en", "ready", legacy);

  const top = () =>
    page
      .locator(".cc-menu-list")
      .evaluate((grid) => grid.getBoundingClientRect().top + scrollY);
  const before = await top();
  const copy = page.locator(".cc-panel").getByRole("button");
  await copy.press("Enter");
  await expect(copy).toHaveAccessibleName(messages.en.ui.copied);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    origin + path,
  );
  expect(await top()).toBe(before);
  await snapshot(page, "copied", legacy);
  await page.evaluate(() => window.scrollTo(0, 0));
  await checkSafety(page, "en", "copied", legacy);
  await expect(
    page.locator(".cc-panel").getByText(messages.en.ui.copied),
  ).toBeVisible();
  await page.reload();
  await checkMenu(page, "en", artwork);
  for (const language of languages.slice(1)) {
    await page.goto(`/${language}${path}?created=1`);
    await checkMenu(page, language, artwork, true);
    await checkSafety(page, language, "ready", legacy);
  }
  return artwork;
}

async function checkRecipient(page: Page, legacy: boolean, artwork: string[]) {
  await page.goto(path);
  await checkMenu(page, "en", artwork);
  await snapshot(page, "recipient", legacy);
  for (const [index, language] of languages.entries()) {
    await page.goto(`/${language}${path}`);
    await checkMenu(page, language, artwork);
    await checkSafety(page, language, "recipient", legacy);
    await page.reload();
    await checkMenu(page, language, artwork);

    const next = languages[(index + 1) % languages.length];
    await switcher(page).press("Enter");
    const option = page.locator(`[role="radio"][lang="${next}"]`);
    await expect(option).toBeVisible();
    await page.keyboard.press("ArrowDown");
    await expect(option).toBeFocused();
    await page.keyboard.press("Enter");
    await checkMenu(page, next, artwork);
  }
  await page.getByRole("banner").getByRole("link").click();
  await expect(page).toHaveURL("/en");
  await expect(page.locator("form fieldset.cc-card")).toHaveCount(1);
  await expect(page.getByLabel(messages.en.ui.courseName)).toHaveValue("");
}

async function checkMissing(page: Page, legacy: boolean) {
  for (const language of languages) {
    const bodies = [];
    for (const token of [removed, unknown]) {
      const response = await page.goto(`/${language}/c/${token}`);
      expect(response?.status()).toBe(404);
      await expect(
        page.getByRole("heading", {
          name: messages[language].ui.challengeMissing,
        }),
      ).toBeVisible();
      await expect(page.locator(".cc-create-retry")).toHaveAttribute(
        "href",
        `/${language}`,
      );
      await checkLayout(page, language);
      await expect(page.locator(".cc-tooltip")).toHaveCount(0);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      bodies.push(await page.getByRole("main").innerText());
    }
    expect(bodies[0]).toBe(bodies[1]);
    if (language === "en") await snapshot(page, "missing", legacy);
  }
}

for (const legacy of [false, true]) {
  test(`read-only sharing in four languages ${legacy ? "with an old language cookie" : "in a fresh session"}`, async ({
    context,
    page,
  }) => {
    if (legacy)
      await context.addCookies([
        { url: origin, name: "NEXT_LOCALE", value: "de" },
      ]);
    const checkNetwork = await monitorVisits(context);
    const artwork =
      await test.step("Copy the link without moving the courses", () =>
        checkPanel(page, legacy));
    await test.step("Reload and switch languages without changing the drawing", () =>
      checkRecipient(page, legacy, artwork));
    await test.step("Removed links look like unknown links", () =>
      checkMissing(page, legacy));
    await checkNetwork();
    expect(
      await page.evaluate(async () => [
        localStorage.length,
        sessionStorage.length,
        (await indexedDB.databases()).length,
      ]),
    ).toEqual([0, 0, 0]);
    const { getChallengeByShareToken } = await import("@/db");
    expect(await getChallengeByShareToken(stored.shareToken)).toEqual(stored);
  });
}
