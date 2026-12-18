import { expect, test, type Page } from "@playwright/test";
import { origin } from "./environment";

async function checkStorage(page: Page, expectedCookies: string[] = []) {
  const cookies = await page.context().cookies();
  expect(cookies.map(({ name }) => name)).toEqual(expectedCookies);
  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
}

async function readTip(page: Page, label: string, excerpt: string) {
  await page.getByRole("button", { name: label }).click();
  const tip = page.getByRole("tooltip");
  await expect(tip).toBeVisible();
  await expect(tip).toContainText(excerpt);
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
}

async function checkCreator(page: Page) {
  await page.goto("/");
  await expect(page).toHaveURL("/en");
  await expect(page.getByRole("heading", { name: "Your menu" })).toBeVisible();
  await checkStorage(page);
  await readTip(page, "Privacy and food safety", "personal or sensitive");
  const opened = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Privacy & legal information" }).click();
  const legal = await opened;
  await expect(legal).toHaveURL("/en/legal");
  await expect(
    legal.getByRole("heading", { name: "Food safety & allergies" }),
  ).toBeVisible();
  await expect(legal.locator("#safety")).toBeVisible();
  await legal.close();
}

async function publish(page: Page) {
  await page.getByRole("button", { name: "Preview" }).click();
  await expect(
    page.getByText("edit the challenge after you create it"),
  ).toBeVisible();
  await expect(
    page.getByText("Anyone with the link can read your challenge"),
  ).toBeVisible();

  await page.getByRole("button", { name: "Create challenge" }).click();
  await expect(
    page.getByRole("heading", { name: "Challenge ready!" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Start from this challenge" }),
  ).toHaveCount(0);
  const link = await page.locator(".cc-panel-url").innerText();
  const token = new URL(link).pathname.split("/").at(-1);
  expect(token).toMatch(/^[A-Z2-7]{26}$/);
  expect(link).toBe(`${origin}/c/${token}`);
  return { link, token };
}

async function switchLanguage(page: Page, trigger: string, language: string) {
  await page.getByRole("button", { name: trigger }).click();
  await page.getByRole("radio", { name: language }).click();
}

test("keeps ingredient search in reach across consecutive additions", async ({
  page,
}) => {
  await page.goto("/en");
  const search = page.getByRole("searchbox");
  await search.fill("foo");
  // Leave just enough room for the field, as with a phone keyboard open.
  await page.setViewportSize({
    width: page.viewportSize()!.width,
    height: 320,
  });
  await search.evaluate((input) => input.scrollIntoView({ block: "end" }));
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("button", { name: "Remove foo" })).toBeVisible();
  await expect(search).toBeInViewport({ ratio: 1, timeout: 2000 });
  await expect(search).toBeFocused();
  await page.keyboard.type("tom");
  await page.getByRole("button", { name: "Tomato", exact: true }).click();
  await expect(search).toBeFocused();
  await page.keyboard.type("bar");
  await page.keyboard.press("Enter");
  for (const name of ["foo", "Tomato", "bar"]) {
    await expect(
      page.getByRole("button", { name: `Remove ${name}` }),
    ).toBeVisible();
  }
});

test("a recipient can translate, edit and publish a copy without changing the original", async ({
  page,
  browser,
  viewport,
  extraHTTPHeaders,
  permissions,
}) => {
  await checkCreator(page);
  await page.getByLabel("Course name").fill("Garden starter");
  await page.getByRole("button", { name: "Dark mode" }).click();
  await page.getByRole("button", { name: "Tomato", exact: true }).click();
  await page.getByRole("searchbox").fill("smoked salt");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const { link, token } = await publish(page);
  await expect(page.locator(".cc-site")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Copy link" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.getByRole("link", { name: "View as recipient" }).click();
  await expect(
    page.getByRole("heading", { name: "You’re up, chef!" }),
  ).toBeVisible();
  await checkStorage(page);
  const guestOptions = {
    viewport,
    extraHTTPHeaders,
    permissions,
    baseURL: origin,
  };
  const guest = await browser.newContext(guestOptions);
  try {
    const recipient = await guest.newPage();
    await recipient.goto(link);
    await expect(recipient).toHaveURL(`/en/c/${token}`);
    await expect(
      recipient.getByRole("heading", { name: "You’re up, chef!" }),
    ).toBeVisible();
    await expect(
      recipient.getByRole("heading", { name: "Garden starter" }),
    ).toBeVisible();
    for (const name of ["Tomato", "smoked salt"]) {
      await expect(recipient.getByText(name, { exact: true })).toBeVisible();
    }
    await expect(recipient.getByLabel("Course name")).toHaveCount(0);
    await expect(
      recipient.getByRole("link", { name: "Start from this challenge" }),
    ).toBeVisible();
    await recipient.locator("summary").click();
    await expect(
      recipient.getByText("Players create challenges", { exact: false }),
    ).toBeVisible();
    await checkStorage(recipient);

    await switchLanguage(recipient, "Language: English", "Deutsch");
    const germanHeading = recipient.getByRole("heading", {
      name: "Du bist dran!",
    });
    await expect(recipient).toHaveURL(`/de/c/${token}`);
    await expect(germanHeading).toBeVisible();
    await expect(
      recipient.getByRole("heading", { name: "Garden starter" }),
    ).toBeVisible();
    await expect(recipient.getByText("Tomate", { exact: true })).toBeVisible();
    await recipient.reload();
    await expect(recipient).toHaveURL(`/de/c/${token}`);
    await expect(germanHeading).toBeVisible();

    await test.step("the same link ignores an old language cookie", async () => {
      const legacy = await browser.newPage(guestOptions);
      try {
        await legacy
          .context()
          .addCookies([{ url: origin, name: "NEXT_LOCALE", value: "de" }]);
        await legacy.goto(link);
        await expect(legacy).toHaveURL(`/en/c/${token}`);
        await expect(
          legacy.getByRole("heading", { name: "You’re up, chef!" }),
        ).toBeVisible();
        await checkStorage(legacy, ["NEXT_LOCALE"]);
      } finally {
        await legacy.close();
      }
    });

    await recipient
      .getByRole("link", { name: "Starte mit dieser Challenge" })
      .click();
    await expect(recipient).toHaveURL(`/de?from=${token}`);
    const name = recipient.getByLabel("Gangname");
    await expect(name).toHaveValue("Garden starter");
    for (const ingredient of ["Tomate", "smoked salt"]) {
      await expect(
        recipient.getByRole("button", { name: `${ingredient} entfernen` }),
      ).toBeVisible();
    }
    await expect(
      recipient.locator('.cc-card-chips [data-ingredient="tomato"]'),
    ).toBeVisible();

    await name.fill("Revised garden");
    await switchLanguage(recipient, "Sprache: Deutsch", "English");
    const englishName = recipient.getByLabel("Course name");
    await expect(recipient).toHaveURL(`/en?from=${token}`);
    await expect(englishName).toHaveValue("Revised garden");
    await expect(
      recipient.getByRole("button", { name: "Remove Tomato" }),
    ).toBeVisible();
    await expect(
      recipient.locator('.cc-card-chips [data-ingredient="tomato"]'),
    ).toBeVisible();
    await recipient.reload();
    await expect(recipient).toHaveURL(`/en?from=${token}`);
    await expect(englishName).toHaveValue("Garden starter");

    await englishName.fill("Second garden");
    const second = await publish(recipient);
    expect(second.token).not.toBe(token);
    const original = await guest.newPage();
    await original.goto(link);
    await expect(
      original.getByRole("heading", { name: "Garden starter" }),
    ).toBeVisible();
    await expect(
      original.getByRole("heading", { name: "Second garden" }),
    ).toHaveCount(0);
  } finally {
    await guest.close();
  }
});
