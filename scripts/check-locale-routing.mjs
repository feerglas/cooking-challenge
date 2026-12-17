// Run after `npm run build` with a seeded local Compose database.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "playwright";
import catalogue from "../data/ingredients.json" with { type: "json" };

const origin = "http://127.0.0.1:3186";
const locales = ["en", "de", "fr", "it"];
const viewports = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1536, 960],
];
const suffix = "?view=sample&view=second#courses";
const legacy = { name: "NEXT_LOCALE", value: "de", url: origin };

async function checkHttp() {
  for (const cookie of ["", "NEXT_LOCALE=de"]) {
    for (const path of ["/", ...locales.map((locale) => `/${locale}`)]) {
      const response = await fetch(origin + path, {
        redirect: "manual",
        headers: {
          cookie,
          "accept-language": "it-IT",
          "x-vercel-ip-country": "FR",
        },
      });
      assert.equal(response.headers.get("set-cookie"), null);
      if (path === "/") {
        assert.equal(response.status, 307);
        assert.equal(
          new URL(response.headers.get("location"), origin).pathname,
          "/en",
        );
      } else {
        assert.equal(response.status, 200);
        assert.ok(
          (await response.text()).includes(`<html lang="${path.slice(1)}"`),
        );
      }
    }
  }
}

async function checkBrowser(browser, width, height, withLegacy) {
  const context = await browser.newContext({
    viewport: { width, height },
    locale: "it-IT",
    reducedMotion: "reduce",
  });
  if (withLegacy) await context.addCookies([legacy]);
  const baseline = await context.cookies();
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  const unexpected = [];
  const cookieChecks = [];
  page.on("pageerror", (error) => unexpected.push(error.message));
  page.on("request", (request) => {
    if (
      request.method() === "POST" ||
      new URL(request.url()).origin !== origin
    ) {
      unexpected.push(request.method());
    }
  });
  page.on("response", (response) => {
    cookieChecks.push(response.headerValues("set-cookie"));
  });
  const checkState = async () => {
    assert.deepEqual((await Promise.all(cookieChecks.splice(0))).flat(), []);
    assert.deepEqual(await context.cookies(), baseline);
    assert.deepEqual(
      await page.evaluate(async () => [
        localStorage.length,
        sessionStorage.length,
        (await indexedDB.databases()).length,
        document.documentElement.scrollWidth > innerWidth,
      ]),
      [0, 0, 0, false],
    );
    assert.deepEqual(unexpected, []);
  };
  const screenshot = async (stage) => {
    if (!withLegacy && width === 390) {
      await page.screenshot({
        path: `.design-previews/task-36/${stage}.png`,
        animations: "disabled",
      });
    }
  };

  try {
    await page.goto(origin + "/" + suffix);
    assert.equal(page.url(), origin + "/en" + suffix);
    await checkState();
    const form = page.locator("form");
    const names = page.locator(".cc-card-row + input");
    const custom = page.locator(".cc-picker-custom input");
    const payload = () => page.locator('[name="payload"]').inputValue();
    await form.locator(":scope > button").first().click();
    await names.first().fill("Garden starter");
    await names.nth(1).fill("Orchard dessert");
    await page.locator(".cc-chooser-trigger").first().click();
    await page.locator(".cc-chooser-option").nth(1).click();
    await page.locator(".cc-card-toggle").first().click();
    await page.locator(".cc-picker-option").first().click();
    await custom.fill("Blue mint");
    await page.locator(".cc-picker-custom button").click();
    await custom.fill("Unfinished text");
    const before = await payload();
    const [first, second] = JSON.parse(before).courses;
    assert.equal(first.name, "Garden starter");
    assert.equal(second.name, "Orchard dessert");
    assert.notEqual(first.illustration, "auto");
    assert.equal(first.ingredients[0].slug, "tomato");
    assert.equal(first.ingredients[1].name, "Blue mint");
    // The shared header sits outside the loading boundary.
    const brand = page.locator(".cc-create-brand");
    const trigger = page.locator(".cc-switch-button");
    const heading = page.locator("h1");
    for (const lang of ["de", "fr", "it", "en"]) {
      await trigger.focus();
      const position = await heading.boundingBox();
      if (lang === "de") await screenshot("before");
      await trigger.press("Enter");
      const option = page.locator(`.cc-switch-option[lang="${lang}"]`);
      await option.waitFor();
      assert.deepEqual(await heading.boundingBox(), position);
      assert.ok(
        await page
          .locator('.cc-switch-option[aria-checked="true"]')
          .evaluate((el) => el === document.activeElement),
      );
      await checkState();
      if (lang === "de") await screenshot("open");
      if (withLegacy) await option.click();
      else {
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
      }
      await page.waitForURL(origin + `/${lang}` + suffix);
      await page.locator(`html[lang="${lang}"] form`).waitFor();
      assert.equal(await payload(), before);
      assert.equal(await custom.inputValue(), "Unfinished text");
      assert.equal(
        await page
          .locator('.cc-picker-option[aria-pressed="true"]')
          .innerText(),
        catalogue.ingredients[0].names[lang],
      );
      assert.equal(await brand.getAttribute("href"), `/${lang}`);
      await checkState();
      if (lang === "de") await screenshot("after");
    }
    // In German this custom name coincides with the translated catalogue chip.
    await custom.fill("Tomate");
    await page.locator(".cc-picker-custom button").click();
    await trigger.click();
    await page.locator('.cc-switch-option[lang="de"]').click();
    await page.locator('html[lang="de"] form').waitFor();
    const matching = page
      .locator(".cc-chip--remove")
      .filter({ hasText: "Tomate" });
    assert.equal(await matching.count(), 2);
    await matching.last().click();
    assert.equal(await payload(), before);
    for (const lang of locales) {
      await page.goto(`${origin}/${lang}`);
      await page.reload();
      assert.equal(await page.locator("html").getAttribute("lang"), lang);
      assert.equal(await names.first().inputValue(), "");
      await form.waitFor();
      await brand.click();
      assert.equal(page.url(), `${origin}/${lang}`);
      await checkState();
    }
    await page.goto(origin);
    assert.equal(page.url(), origin + "/en");
    await checkState();
    console.log(
      `${width}px, ${withLegacy ? "legacy" : "fresh"}: four locales passed`,
    );
  } finally {
    await context.close();
  }
}

assert.match(new URL(process.env.DATABASE_URL).hostname, /^(db|task36-db)$/);
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3186"],
  {
    stdio: ["ignore", "pipe", "inherit"],
  },
);
try {
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(
      () => reject(new Error("Next failed to start")),
      30_000,
    );
    timeout.unref();
    server.on("error", reject);
    server.on("exit", () => reject(new Error("Local Next server exited")));
    server.stdout.on("data", (chunk) => {
      if (chunk.toString().includes("Ready")) {
        clearTimeout(timeout);
        resolve();
      }
    });
  });
  await checkHttp();
  const browser = await chromium.launch();
  try {
    for (const [width, height] of viewports) {
      for (const legacySession of [false, true]) {
        await checkBrowser(browser, width, height, legacySession);
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  server.kill();
}
