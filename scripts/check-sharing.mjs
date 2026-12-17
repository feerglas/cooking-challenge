// Run only via check-sharing.sh. Never use a hosted or personal database.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import { checkSiteLayout } from "./check-site-layout.mjs";
import {
  closeDatabase,
  getChallengeByShareToken,
  getCatalogue,
} from "../src/db/index.ts";

const origin = "http://127.0.0.1:3190";
assert.equal(new URL(process.env.DATABASE_URL).host, "privacy-test-db:5432");
assert.equal(process.env.SITE_URL, origin);
const locales = ["en", "de", "fr", "it"];
const sizes = [
  [390, 844],
  [360, 800],
  [768, 1024],
  [1280, 800],
  [1536, 960],
];
const copy = {};
for (const locale of locales) {
  copy[locale] = (
    await import(`../messages/${locale}.json`, { with: { type: "json" } })
  ).default.ui;
}
const removed = "A".repeat(26); // removed by maintenance.fixture.ts
const unknown = "C".repeat(26);

// The panel and recipient use different sizes on the outer SVG. Compare the
// drawing inside it, including child order, geometry, text and inline styles.
// SSR and client rendering can serialize equivalent attributes differently.
function readArtwork(page) {
  return page.locator(".cc-card svg").evaluateAll((svgs) => {
    function describe(node) {
      if (!(node instanceof Element)) return [node.nodeType, node.nodeValue];
      const attributes = Object.fromEntries(
        Array.from(node.attributes, ({ name, value }) => [
          name,
          name === "style" ? node.style.cssText : value,
        ]),
      );
      return [node.tagName, attributes, Array.from(node.childNodes, describe)];
    }
    return svgs.map((svg) => Array.from(svg.childNodes, describe));
  });
}

async function checkArtworkComparison(browser) {
  const page = await browser.newPage();
  try {
    await page.setContent(`<div class="cc-card">
      <svg><path style="fill:var(--pen)" d="M0 0h8"/></svg>
      <svg><path d="M0 0h8" style="fill: var(--pen);"/></svg>
      <svg><path d="M0 0h9" style="fill: var(--pen);"/></svg>
      <svg><path d="M0 0h8" style="fill: var(--cream);"/></svg>
    </div>`);
    const [original, formatted, differentPath, differentColor] =
      await readArtwork(page);
    assert.deepEqual(original, formatted);
    assert.notDeepEqual(original, differentPath);
    assert.notDeepEqual(original, differentColor);
  } finally {
    await page.close();
  }
}

async function protectedResponse(path, status) {
  const response = await fetch(origin + path, { redirect: "manual" });
  assert.equal(response.status, status);
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.equal(response.headers.get("referrer-policy"), "no-referrer");
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal(response.headers.get("set-cookie"), null);
  return response;
}

async function create(browser, linkOrigin) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    extraHTTPHeaders: { "x-forwarded-for": "192.0.2.41" },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  await page.goto(`${origin}/de`);
  await page.locator("form > button[type=button]").click();
  const cards = page.locator("fieldset.cc-card");
  await cards.first().locator(".cc-card-row + input").fill("Garden starter");
  await cards.last().locator(".cc-card-row + input").fill("Orchard dessert");
  await cards.first().locator(".cc-chooser-trigger").click();
  await page.locator(".cc-chooser-option").nth(1).click();
  await cards.first().locator(".cc-card-toggle").click();
  await page.locator(".cc-picker-option").first().click();
  await cards.last().locator(".cc-card-toggle").click();
  await page.locator(".cc-picker-custom input").fill("Blue mint");
  await page.locator(".cc-picker-custom button").click();
  const payload = JSON.parse(await page.locator("[name=payload]").inputValue());
  assert.equal(payload.courses[1].illustration, "auto");
  assert.ok(
    (await page.locator(".cc-create-note").innerText()).includes(
      copy.de.sharingNotice,
    ),
  );
  await page.locator("button[type=submit]").click();
  await page.locator(".cc-panel-url, .cc-create-form-error").waitFor();
  assert.equal(await page.locator(".cc-create-form-error").count(), 0);
  const token = new URL(page.url()).pathname.split("/").at(-1);
  assert.match(token, /^[A-Z2-7]{26}$/);
  await page.waitForURL(`${origin}/de/c/${token}`);
  assert.ok(
    (await page.locator(".cc-panel-url").innerText()) ===
      `${linkOrigin}/c/${token}`,
  );
  const stored = await getChallengeByShareToken(token);
  assert.equal(stored.courses.length, 2);
  assert.equal(
    stored.courses[0].illustrationId,
    payload.courses[0].illustration,
  );
  await page.close();
  return stored;
}

async function check(browser, stored, names, width, height, legacy) {
  const context = await browser.newContext({
    viewport: { width, height },
    locale: "it-IT",
    reducedMotion: "reduce",
    hasTouch: width < 768,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  try {
    if (legacy)
      await context.addCookies([
        { name: "NEXT_LOCALE", value: "de", url: origin },
      ]);
    const baseline = await context.cookies();
    const page = await context.newPage();
    page.setDefaultTimeout(6000);
    const unexpected = [];
    const writes = [];
    context.on("weberror", () => unexpected.push("page error"));
    context.on("request", (request) => {
      if (
        new URL(request.url()).origin !== origin ||
        request.method() !== "GET" ||
        request.headers().referer?.includes("/c/")
      )
        unexpected.push("unexpected request");
    });
    context.on("response", (response) =>
      writes.push(response.headerValues("set-cookie")),
    );
    const path = `/c/${stored.shareToken}`;
    const capture = async (stage) => {
      if (legacy || ![390, 1280].includes(width)) return;
      await page.screenshot({
        path: `.design-previews/task-42/${width}-${stage}.png`,
        fullPage: true,
        mask: [page.locator(".cc-panel-url")],
        animations: "disabled",
      });
    };
    const checkSafety = async (locale, stage) => {
      const info = page.locator("h1 + .cc-tooltip").getByRole("button", {
        name: copy[locale].safetyHelp,
      });
      const tip = page.locator('[role="tooltip"]');
      assert.equal(await tip.count(), 1);
      assert.equal(await tip.isVisible(), false);
      assert.equal(
        await info.getAttribute("aria-describedby"),
        await tip.getAttribute("id"),
      );
      assert.equal(await tip.textContent(), copy[locale].safetyWarning);
      assert.equal(await tip.locator("a,button").count(), 0);
      const geometry = () =>
        page
          .locator("h1,.cc-panel,.cc-challenge-grid")
          .evaluateAll((nodes) =>
            nodes.map((el) => el.getBoundingClientRect().toJSON()),
          );
      const before = await geometry();
      const url = page.url();
      await page.locator(".cc-switch-button").focus();
      await page.keyboard.press("Tab");
      await tip.waitFor();
      assert.deepEqual(await geometry(), before);
      assert.ok(
        await tip.evaluate((el) => {
          const box = el.getBoundingClientRect();
          const body = el.firstElementChild;
          return (
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top >= 0 &&
            box.bottom <= innerHeight &&
            body.scrollHeight <= body.clientHeight
          );
        }),
      );
      if (locale === "en") await capture(`${stage}-safety`);
      await page.keyboard.press("Escape");
      await tip.waitFor({ state: "hidden" });
      assert.ok(await info.evaluate((el) => el === document.activeElement));
      if (width < 768) await info.tap();
      else await info.hover();
      await tip.waitFor();
      if (width < 768) await page.locator("h1").tap();
      else {
        await tip.hover();
        await page.mouse.move(0, 0);
      }
      await tip.waitFor({ state: "hidden" });
      assert.deepEqual(await geometry(), before);
      if (width === 390 && !legacy && stage !== "ready") {
        const [legal] = await Promise.all([
          context.waitForEvent("page"),
          page.locator("footer a").press("Enter"),
        ]);
        legal.setDefaultTimeout(6000);
        await legal.locator('a[href="#safety"]').click();
        await legal.waitForURL(`${origin}/${locale}/legal#safety`);
        assert.ok(await legal.locator("#safety").isVisible());
        assert.ok(
          await legal.evaluate(
            () => window.opener === null && !document.referrer,
          ),
        );
        await legal.close();
      }
      assert.ok(page.url() === url);
    };
    const verify = async (locale, created = false) => {
      await page.locator(`html[lang="${locale}"] .cc-challenge-grid`).waitFor();
      await page.waitForURL(`${origin}/${locale}${path}`);
      assert.equal(
        await page.locator("h1").innerText(),
        copy[locale].challengeHeading,
      );
      assert.equal(await page.locator(".cc-panel").count(), Number(created));
      await checkSiteLayout(page, locale);
      assert.equal(
        await page.locator("form, input, .cc-card button").count(),
        0,
      );
      assert.deepEqual(await page.locator(".cc-card-title").allTextContents(), [
        "Garden starter",
        "Orchard dessert",
      ]);
      assert.deepEqual(await page.locator(".cc-chip").allTextContents(), [
        names[locale],
        "Blue mint",
      ]);
      assert.deepEqual(
        await page
          .locator(".cc-scene")
          .evaluateAll((nodes) => nodes.map((el) => el.dataset.character)),
        stored.courses.map((course) => course.illustrationId),
      );
      assert.deepEqual(await readArtwork(page), artwork);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    await page.goto(`${origin}/en${path}?created=1`);
    await page.locator(".cc-panel-url").waitFor();
    const artwork = await readArtwork(page);
    assert.equal(artwork.length, 2);
    await verify("en", true);
    await capture("ready");
    await checkSafety("en", "ready");
    const panel = page.locator(".cc-panel");
    const position = await page.locator(".cc-challenge-grid").boundingBox();
    await panel.locator("button").press("Enter");
    await panel.getByText(copy.en.copied).waitFor();
    assert.ok(
      (await page.evaluate(() => navigator.clipboard.readText())) ===
        origin + path,
    );
    const after = await page.locator(".cc-challenge-grid").boundingBox();
    assert.equal(after.y + (await page.evaluate(() => scrollY)), position.y);
    await capture("copied");
    await page.evaluate(() => window.scrollTo(0, 0));
    await checkSafety("en", "copied");
    assert.ok(await panel.getByText(copy.en.copied).isVisible());
    await page.reload();
    await verify("en");
    for (const locale of locales.slice(1)) {
      await page.goto(`${origin}/${locale}${path}?created=1`);
      await verify(locale, true);
      await checkSafety(locale, "ready");
      assert.ok(
        (await page.locator(".cc-panel-url").innerText()) === origin + path,
      );
    }
    await page.goto(origin + path);
    await verify("en");
    await capture("recipient");
    for (const [index, locale] of locales.entries()) {
      await page.goto(`${origin}/${locale}${path}`);
      await verify(locale);
      await checkSafety(locale, "recipient");
      await page.reload();
      await verify(locale);
      const next = locales[(index + 1) % locales.length];
      const trigger = page.locator(".cc-switch-button:visible");
      await trigger.press("Enter");
      await page.locator(`.cc-switch-option[lang="${next}"]`).waitFor();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await verify(next);
    }
    await page.locator(".cc-create-brand").click();
    await page.locator("form").waitFor();
    assert.equal(page.url(), `${origin}/en`);
    const cards = page.locator("fieldset.cc-card");
    assert.equal(await cards.count(), 1);
    assert.equal(await cards.locator(".cc-card-row + input").inputValue(), "");
    for (const locale of locales) {
      let missing;
      for (const token of [removed, unknown]) {
        const res = await page.goto(`${origin}/${locale}/c/${token}`);
        assert.equal(res.status(), 404);
        await page
          .getByRole("heading", { name: copy[locale].challengeMissing })
          .waitFor();
        assert.equal(
          await page.locator(".cc-create-retry").getAttribute("href"),
          `/${locale}`,
        );
        await checkSiteLayout(page, locale);
        assert.equal(await page.locator(".cc-tooltip").count(), 0);
        const text = await page.locator("main").innerText();
        if (missing) assert.equal(text, missing);
        missing = text;
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      if (locale === "en") await capture("missing");
    }
    assert.deepEqual(unexpected, []);
    assert.deepEqual((await Promise.all(writes)).flat(), []);
    assert.deepEqual(await context.cookies(), baseline);
    assert.deepEqual(
      await page.evaluate(async () => [
        localStorage.length,
        sessionStorage.length,
        (await indexedDB.databases()).length,
      ]),
      [0, 0, 0],
    );
    console.log(width, legacy ? "legacy" : "fresh", "four languages passed");
  } finally {
    await context.close();
  }
}

async function withServer(env, checkServer) {
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3190",
    ],
    { env: { ...process.env, ...env }, stdio: ["ignore", "pipe", "inherit"] },
  );
  const exit = once(server, "exit");
  try {
    await new Promise((resolve, reject) => {
      setTimeout(() => reject(new Error("Next did not start")), 30000).unref();
      server.once("exit", () => reject(new Error("Next exited early")));
      server.stdout.on("data", (line) => {
        if (line.toString().includes("Ready")) resolve();
      });
    });
    await checkServer();
  } finally {
    server.kill();
    await exit;
  }
}

const browser = await chromium.launch();
try {
  await checkArtworkComparison(browser);
  // Only the text of the copy target varies. All requests stay on loopback.
  for (const environment of ["preview", "production"]) {
    const env = {
      VERCEL: "1",
      VERCEL_ENV: environment,
      CI: "1",
      VERCEL_URL: "deployment.example",
      SITE_URL: "https://site.example",
    };
    await withServer(env, async () => {
      const expected =
        environment === "preview" ? "https://deployment.example" : env.SITE_URL;
      const stored = await create(browser, expected);
      await protectedResponse(`/en/c/${stored.shareToken}`, 200);
      console.log(
        environment,
        "simulation: redirect, link origin and read passed",
      );
    });
  }
  await withServer({}, async () => {
    const stored = await create(browser, origin);
    const path = `/c/${stored.shareToken}`;
    const redirect = await protectedResponse(path, 307);
    assert.ok(
      new URL(redirect.headers.get("location"), origin).href ===
        origin + "/en" + path,
    );
    const html = await (await protectedResponse("/en" + path, 200)).text();
    assert.ok(html.includes("Garden starter") && html.includes("Blue mint"));
    await protectedResponse(`/en/c/${removed}`, 404);
    await protectedResponse(`/en/c/${unknown}`, 404);
    const names = (await getCatalogue()).ingredients.find(
      (entry) => entry.slug === stored.courses[0].ingredients[0].catalogueSlug,
    ).names;
    for (const [width, height] of sizes) {
      for (const legacy of [false, true])
        await check(browser, stored, names, width, height, legacy);
    }
    assert.deepEqual(await getChallengeByShareToken(stored.shareToken), stored);
  });
} finally {
  await browser.close();
  await closeDatabase();
}
