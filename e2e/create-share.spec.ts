import { expect, test, type Browser, type Page } from "@playwright/test";

const forwarded = { "x-forwarded-for": "203.0.113.10" };

const openAndDismiss = async (page: Page, name: string, text: string) => {
  await page.getByRole("button", { name }).click();
  const tooltip = page.getByRole("tooltip");
  await expect(tooltip).toContainText(text);
  await page.keyboard.press("Escape");
  await expect(tooltip).toBeHidden();
};

const storageIsEmpty = async (page: Page) => {
  const counts = await page.evaluate(() => [
    localStorage.length,
    sessionStorage.length,
  ]);
  expect(counts).toEqual([0, 0]);
};

test("creates a challenge, shares it, switches language, and prefills a new one", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/?$/);
  await expect(
    page.getByRole("heading", { name: "Create a challenge" }),
  ).toBeVisible();
  expect(await page.context().cookies()).toEqual([]);
  await storageIsEmpty(page);

  await openAndDismiss(
    page,
    "Privacy and food safety",
    "personal or sensitive",
  );
  await expect(
    page.getByText("edit the challenge after you create it"),
  ).toBeVisible();
  await expect(
    page.getByText("Anyone with the link can read your challenge"),
  ).toBeVisible();

  const legalPopup = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Privacy & legal information" }).click();
  const legal = await legalPopup;
  await expect(legal).toHaveURL(/\/en\/legal$/);
  await expect(
    legal.getByRole("heading", { name: "Food safety & allergies" }),
  ).toBeVisible();
  await expect(legal.locator("#safety")).toBeVisible();
  await legal.close();

  await page.getByLabel("Course name").fill("Garden starter");
  await page.getByRole("button", { name: "Add ingredients" }).click();
  await page.getByRole("button", { name: "Tomato", exact: true }).click();
  await page.getByLabel("Add your own ingredient").fill("smoked salt");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByRole("button", { name: "Illustration Auto" }).click();
  await page.getByRole("radio", { name: "Bowing tomato" }).click();
  await page.getByRole("button", { name: "Create challenge" }).click();

  await expect(
    page.getByRole("heading", { name: "Your challenge is ready." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Start from this challenge" }),
  ).toHaveCount(0);
  await openAndDismiss(
    page,
    "Food safety and allergies",
    "Players create challenges",
  );

  const link = (await page.locator(".cc-panel-url").textContent())?.trim();
  if (!link) throw new Error("the share panel has no link");
  const token = new URL(link).pathname.split("/").pop();
  expect(new URL(link).pathname).toBe(`/c/${token}`);
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  expect(await page.context().cookies()).toEqual([]);
  await storageIsEmpty(page);

  const recipient = await openRecipient(browser, page, link);
  await expect(recipient).toHaveURL(new RegExp(`/en/c/${token}$`));
  await expect(
    recipient.getByRole("heading", { name: "Your cooking challenge" }),
  ).toBeVisible();
  await expect(
    recipient.getByRole("heading", { name: "Garden starter" }),
  ).toBeVisible();
  await expect(recipient.getByText("Tomato", { exact: true })).toBeVisible();
  await expect(
    recipient.getByText("smoked salt", { exact: true }),
  ).toBeVisible();
  await expect(recipient.getByLabel("Course name")).toHaveCount(0);
  await expect(
    recipient.getByRole("link", { name: "Start from this challenge" }),
  ).toBeVisible();
  await openAndDismiss(
    recipient,
    "Food safety and allergies",
    "Players create challenges",
  );
  expect(await recipient.context().cookies()).toEqual([]);
  await storageIsEmpty(recipient);

  await recipient.getByRole("button", { name: "Language: English" }).click();
  await recipient.getByRole("radio", { name: "Deutsch" }).click();
  await expect(recipient).toHaveURL(new RegExp(`/de/c/${token}$`));
  await expect(
    recipient.getByRole("heading", { name: "Deine Koch-Challenge" }),
  ).toBeVisible();
  await expect(
    recipient.getByRole("heading", { name: "Garden starter" }),
  ).toBeVisible();
  await expect(recipient.getByText("Tomate", { exact: true })).toBeVisible();
  await recipient.reload();
  await expect(recipient).toHaveURL(new RegExp(`/de/c/${token}$`));
  await expect(
    recipient.getByRole("heading", { name: "Deine Koch-Challenge" }),
  ).toBeVisible();

  const legacy = await browser.newContext({
    extraHTTPHeaders: forwarded,
    viewport: page.viewportSize() ?? undefined,
  });
  await legacy.addCookies([
    { name: "NEXT_LOCALE", value: "de", url: "http://127.0.0.1:3000" },
  ]);
  const legacyPage = await legacy.newPage();
  await legacyPage.goto(link);
  await expect(legacyPage).toHaveURL(new RegExp(`/en/c/${token}$`));
  await expect(
    legacyPage.getByRole("heading", { name: "Your cooking challenge" }),
  ).toBeVisible();
  const cookieNames = (await legacy.cookies()).map((cookie) => cookie.name);
  expect(cookieNames).toEqual(["NEXT_LOCALE"]);
  await storageIsEmpty(legacyPage);
  await legacy.close();

  await recipient
    .getByRole("link", { name: "Starte mit dieser Challenge" })
    .click();
  await expect(recipient).toHaveURL(new RegExp(`/de\\?from=${token}$`));
  await expect(recipient.getByLabel("Gangname")).toHaveValue("Garden starter");
  await expect(
    recipient.getByRole("button", { name: "Tomate entfernen" }),
  ).toBeVisible();
  await expect(
    recipient.getByRole("button", { name: "smoked salt entfernen" }),
  ).toBeVisible();
  await expect(recipient.getByText("Sich verbeugende Tomate")).toBeVisible();

  await recipient.getByLabel("Gangname").fill("Revised garden");
  await recipient.getByRole("button", { name: "Sprache: Deutsch" }).click();
  await recipient.getByRole("radio", { name: "English" }).click();
  await expect(recipient).toHaveURL(new RegExp(`/en\\?from=${token}$`));
  await expect(recipient.getByLabel("Course name")).toHaveValue(
    "Revised garden",
  );
  await expect(
    recipient.getByRole("button", { name: "Remove Tomato" }),
  ).toBeVisible();
  await expect(recipient.getByText("Bowing tomato")).toBeVisible();
  await recipient.reload();
  await expect(recipient).toHaveURL(new RegExp(`/en\\?from=${token}$`));
  await expect(recipient.getByLabel("Course name")).toHaveValue(
    "Garden starter",
  );

  await recipient.getByLabel("Course name").fill("Second garden");
  await recipient.getByRole("button", { name: "Create challenge" }).click();
  await expect(
    recipient.getByRole("heading", { name: "Your challenge is ready." }),
  ).toBeVisible();
  const second = (
    await recipient.locator(".cc-panel-url").textContent()
  )?.trim();
  expect(second).toBeTruthy();
  expect(second).not.toContain(token);
  await expect(
    recipient.getByRole("link", { name: "Start from this challenge" }),
  ).toHaveCount(0);

  const original = await recipient.context().newPage();
  await original.goto(link);
  await expect(
    original.getByRole("heading", { name: "Garden starter" }),
  ).toBeVisible();
  await expect(
    original.getByRole("heading", { name: "Second garden" }),
  ).toHaveCount(0);
  await recipient.context().close();
});

const openRecipient = async (browser: Browser, page: Page, link: string) => {
  const context = await browser.newContext({
    extraHTTPHeaders: forwarded,
    viewport: page.viewportSize() ?? undefined,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const recipient = await context.newPage();
  await recipient.goto(link);
  return recipient;
};
