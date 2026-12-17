// Run in the same environment as `npm run build`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";
import { checkCreatorNotice } from "./check-creator-notice.mjs";
import { checkSiteLayout } from "./check-site-layout.mjs";

const origin = "http://127.0.0.1:3189";
const locales = ["en", "de", "fr", "it"];
const db = new URL(process.env.DATABASE_URL);
assert.match(db.hostname, /^(db|task36-db)$/);

async function runServer(database, check) {
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      "3189",
    ],
    {
      env: { ...process.env, DATABASE_URL: database.href },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  const exit = once(server, "exit");
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error("Next start timed out")),
        30000,
      );
      timeout.unref();
      server.once("error", reject);
      server.once("exit", () => reject(new Error("Next exited early")));
      server.stdout.on("data", (chunk) => {
        if (chunk.toString().includes("Ready")) {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    await check();
  } finally {
    server.kill();
    await exit;
  }
}

async function checkRoutes(catalogueError = false) {
  for (const locale of locales) {
    const {
      default: { ui },
    } = await import(`../messages/${locale}.json`, { with: { type: "json" } });
    const { default: copy } = await import(`../messages/legal/${locale}.json`, {
      with: { type: "json" },
    });
    const sharedPath = "/c/invalid";
    for (const path of ["", "/unknown/example", "/legal", sharedPath]) {
      const response = await fetch(`${origin}/${locale}${path}`);
      const html = await response.text();
      assert.equal(
        response.status,
        path === "" || path === "/legal" ? 200 : 404,
        `${locale}${path}`,
      );
      assert.equal(response.headers.get("set-cookie"), null);
      assert.equal(html.includes(copy.draft), path === "/legal");
      const hasForm = path === "" && !catalogueError;
      assert.equal(html.includes('class="cc-tooltip"'), hasForm);
      if (path === sharedPath) {
        assert.equal(response.headers.get("x-robots-tag"), "noindex");
        assert.equal(response.headers.get("referrer-policy"), "no-referrer");
      }
      if (hasForm) {
        // The serialized translation catalogue includes unused strings too.
        const note = html.match(/<p class="cc-create-note">(.+?)<\/p>/s)?.[1];
        assert.ok(note?.includes(ui.sharingNotice));
      }
      assert.doesNotMatch(html, /href="[^"]*\/legal#(?:privacy|notice)"/);
      // Next's pre-stream 404 has an empty error shell. Check the real
      // localized footer on that route after hydration in checkBrowser.
      if (response.status === 404) assert.match(html, /noindex/);
      else
        assert.ok(
          html.includes('class="cc-legal-footer"'),
          `${locale}${path}: footer`,
        );
      if (path === "" && catalogueError)
        assert.ok(html.includes(ui.catalogueLoadError));
    }
  }
}

async function checkBrowser(browser, width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width <= 640,
    reducedMotion: "reduce",
    colorScheme: width === 360 || height < 500 ? "dark" : "light",
  });
  context.setDefaultTimeout(7000);
  const unexpected = [];
  context.on("weberror", (error) => unexpected.push(error.error().message));
  context.on("request", (request) => {
    if (
      new URL(request.url()).origin !== origin ||
      request.method() === "POST" ||
      request.url().includes("Garden")
    )
      unexpected.push(request.method());
  });
  const creator = await context.newPage();
  try {
    for (const [index, locale] of locales.entries()) {
      const home = `${origin}/${locale}`;
      await creator.goto(home);
      const field = creator.locator(".cc-card-row + input").first();
      await field.fill("Garden starter");
      await checkSiteLayout(creator, locale);
      const next = locales[(index + 1) % locales.length];
      await checkCreatorNotice(creator, locale, next);
      const link = creator.locator("footer a");
      await link.focus();
      const [legal] = await Promise.all([
        context.waitForEvent("page"),
        link.press("Enter"),
      ]);
      await legal.waitForURL(`${home}/legal`);
      await legal.locator("article").waitFor();
      await checkSiteLayout(legal, locale);
      assert.equal(
        await legal.evaluate(
          () => window.opener === null && !document.referrer,
        ),
        true,
      );
      assert.match(
        await legal
          .locator('meta[name="robots"]')
          .first()
          .getAttribute("content"),
        /noindex/,
      );
      const screenshot = async (stage) => {
        if (locale === "en" && [390, 1280].includes(width)) {
          await legal.screenshot({
            path: `.design-previews/task-39/${width}-${stage}.png`,
            animations: "disabled",
          });
        }
      };
      const inView = async (id) => {
        await legal.waitForFunction((id) => {
          const rect = document.getElementById(id)?.getBoundingClientRect();
          return rect && rect.top >= 0 && rect.bottom <= innerHeight;
        }, id);
        assert.ok(
          await legal.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      };
      const trigger = legal.locator(".cc-switch-button:visible");
      await trigger.focus();
      const contents = legal.locator("#contents");
      const nav = await contents.boundingBox();
      const text = await legal.locator("article section").first().boundingBox();
      assert.equal(nav.x, text.x);
      assert.equal(nav.width, text.width);
      assert.ok(nav.y + nav.height <= text.y);
      assert.equal(
        await contents.evaluate((el) => getComputedStyle(el).position),
        "static",
      );
      await screenshot("before");
      const geometry = () =>
        legal.evaluate(() => ({
          header: document.querySelector(".cc-create-header").offsetHeight,
          heading: document.querySelector("article h1").getBoundingClientRect()
            .top,
          scroll: window.scrollY,
          height: document.documentElement.scrollHeight,
        }));
      const before = await geometry();
      await trigger.press("Enter");
      await legal.locator('[role="radiogroup"]').waitFor();
      assert.deepEqual(await geometry(), before);
      await inView(
        await legal.locator('[role="radiogroup"]').getAttribute("id"),
      );
      await screenshot("open");
      await legal.keyboard.press("Escape");
      assert.deepEqual(await geometry(), before);
      assert.ok(await trigger.evaluate((el) => el === document.activeElement));
      if (locale === "en") console.log(width, "before/open/dismissed", before);
      const first = legal.locator('nav a[href="#privacy"]');
      if (width <= 640) await first.tap();
      else await first.click();
      await inView("privacy");
      assert.equal(await legal.locator('a[href="#contents"]').count(), 0);
      for (const id of ["privacy", "notice", "liability", "safety"]) {
        const anchor = legal.locator(`nav a[href="#${id}"]`);
        await legal.goto(`${home}/legal`);
        await legal.locator("#contents").scrollIntoViewIfNeeded();
        await inView("contents");
        await anchor.press("Enter");
        await legal.waitForURL(`${home}/legal#${id}`);
        await inView(id);
        assert.equal(await legal.evaluate(() => document.activeElement.id), id);
        if (id === "safety") await screenshot("safety");
        await legal.goto(`${home}/legal#${id}`);
        await legal.reload();
        await inView(id);
      }
      await trigger.press("Enter");
      await legal.locator(`.cc-switch-option[lang="${next}"]`).waitFor();
      await legal.keyboard.press("ArrowDown");
      await legal.keyboard.press("Enter");
      await legal.waitForURL(`${origin}/${next}/legal#safety`);
      await legal.locator(`html[lang="${next}"] article`).waitFor();
      await inView("safety");
      await screenshot("translated");
      await legal.evaluate(() => {
        document.body.style.zoom = "200%";
      });
      // At 200% the links may wrap into a group taller than the viewport.
      for (const link of await contents.getByRole("link").all()) {
        await link.scrollIntoViewIfNeeded();
        const box = await link.boundingBox();
        assert.ok(box.x >= 0 && box.x + box.width <= width);
        assert.ok(box.y >= 0 && box.y + box.height <= height);
      }
      assert.ok(
        await legal.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(
        await legal.evaluate(async () => [
          localStorage.length,
          sessionStorage.length,
          (await indexedDB.databases()).length,
        ]),
        [0, 0, 0],
      );
      await legal.close();
      assert.equal(await field.inputValue(), "Garden starter");
      const missing = await creator.goto(home + "/unknown/example");
      assert.equal(missing.status(), 404);
      await link.waitFor();
      await checkSiteLayout(creator, locale);
      assert.equal(await creator.locator("html").getAttribute("lang"), locale);
      assert.equal(await link.getAttribute("href"), `/${locale}/legal`);
      await link.focus();
      const [fromError] = await Promise.all([
        context.waitForEvent("page"),
        link.press("Enter"),
      ]);
      await fromError.locator("article").waitFor();
      assert.equal(fromError.url(), `${home}/legal`);
      await fromError.close();
      const switcher = creator.getByRole("banner").getByRole("button");
      await switcher.focus();
      const captureMissing = async (stage) => {
        if (locale === "en" && [390, 1280].includes(width)) {
          await creator.screenshot({
            path: `.design-previews/task-39/${width}-missing-${stage}.png`,
            fullPage: true,
            animations: "disabled",
          });
        }
      };
      await captureMissing("before");
      const position = await creator.locator("h1").boundingBox();
      await switcher.press("Enter");
      await creator.locator('[role="radiogroup"]').waitFor();
      assert.deepEqual(await creator.locator("h1").boundingBox(), position);
      await captureMissing("open");
      await creator.keyboard.press("ArrowDown");
      await creator.keyboard.press("Enter");
      await creator.waitForURL(`${origin}/${next}/unknown/example`);
      await creator.locator(`html[lang="${next}"] .cc-create-retry`).waitFor();
      await checkSiteLayout(creator, next);
      await creator.getByRole("banner").getByRole("link").press("Enter");
      await creator.waitForURL(`${origin}/${next}`);
      await creator.locator("form").waitFor();
      assert.deepEqual(await context.cookies(), []);
      assert.deepEqual(unexpected, []);
    }
    console.log(
      `${width}×${height}: four locales, anchors, keyboard, storage and creator state passed`,
    );
  } finally {
    await context.close();
  }
}

await runServer(db, async () => {
  await checkRoutes();
  const browser = await chromium.launch();
  try {
    for (const [width, height] of [
      [390, 844],
      [360, 800],
      [768, 1024],
      [1280, 800],
      [1536, 960],
      [640, 360],
    ]) {
      await checkBrowser(browser, width, height);
    }
  } finally {
    await browser.close();
  }
});
await runServer(new URL("/missing_test_catalogue", db), () =>
  checkRoutes(true),
);
console.log("Localized catalogue failure navigation passed");
