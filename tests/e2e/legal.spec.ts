import { spawn } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { expect, type APIRequestContext, type Page } from "@playwright/test";
import { databaseURL, origin } from "./environment";
import {
  capture,
  checkLayout,
  display,
  inView,
  languages,
  legal,
  messages,
  openLegal,
  switcher,
  test,
  viewports,
  type Language,
} from "./guidance";

async function checkDocuments(
  request: APIRequestContext,
  page: Page,
  server: string,
) {
  for (const language of languages) {
    const { ui } = messages[language];
    for (const suffix of ["", "/legal", "/unknown/example", "/c/invalid"]) {
      const path = `/${language}${suffix}`;
      const response = await request.get(server + path, { maxRedirects: 0 });
      const missing = suffix === "/unknown/example" || suffix === "/c/invalid";
      expect(response.status(), path).toBe(missing ? 404 : 200);
      const headers = response.headers();
      expect(headers["set-cookie"]).toBeUndefined();
      if (suffix === "/c/invalid") {
        expect(headers["x-robots-tag"]).toBe("noindex");
        expect(headers["referrer-policy"]).toBe("no-referrer");
      }

      // Read the actual markup, not the unused translations in Next's scripts.
      const html = await response.text();
      expect(html.includes(legal[language].draft), path).toBe(
        suffix === "/legal",
      );
      const markup = await page.evaluate((source) => {
        const doc = new DOMParser().parseFromString(source, "text/html");
        return {
          anchored: !!doc.querySelector(
            'a[href$="/legal#privacy"],a[href$="/legal#notice"]',
          ),
          footer: doc.querySelector("footer a")?.getAttribute("href"),
          notice: doc.querySelector(".cc-create-note")?.textContent,
          tooltip: !!doc.querySelector('[role="tooltip"]'),
          error: doc.querySelector('[role="alert"]')?.textContent,
        };
      }, html);
      expect(markup.anchored).toBe(false);
      expect(markup.tooltip).toBe(suffix === "" && server === origin);
      // The pre-stream 404 only has an error shell; check its footer after hydration.
      if (missing) expect(html).toContain("noindex");
      else expect(markup.footer).toBe(`/${language}/legal`);
      if (suffix === "") {
        if (server === origin)
          expect(markup.notice).toContain(ui.sharingNotice);
        else expect(markup.error).toContain(ui.catalogueLoadError);
      }
    }
  }
}

test("server responses isolate legal copy, creator warnings and private 404s", async ({
  request,
  page,
}) => {
  await checkDocuments(request, page, origin);
});

test("navigation and localized errors survive a catalogue outage", async ({
  request,
  page,
}) => {
  // Point an isolated copy of the production build at a nonexistent database.
  // Never interrupt or modify the seeded database used by the other journeys.
  const server = "http://127.0.0.1:3189";
  const child = spawn(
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
      cwd: fileURLToPath(new URL("../../", import.meta.url)),
      env: {
        ...process.env,
        SITE_URL: server,
        DATABASE_URL: new URL("/missing_test_catalogue", databaseURL()).href,
      },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  const stopped = once(child, "exit");
  let ready = false;
  child.stdout.on("data", (chunk) => {
    ready ||= chunk.toString().includes("Ready");
  });
  try {
    await expect.poll(() => ready, { timeout: 30_000 }).toBe(true);
    await checkDocuments(request, page, server);
  } finally {
    child.kill();
    await stopped;
  }
});

async function checkMenu(page: Page) {
  const trigger = switcher(page);
  await trigger.focus();
  const geometry = () =>
    page.evaluate(() => ({
      header: document.querySelector("header")!.offsetHeight,
      title: document.querySelector("article h1")!.getBoundingClientRect().top,
      scroll: scrollY,
      height: document.documentElement.scrollHeight,
    }));
  const before = await geometry();
  await capture(page, "document");
  await trigger.press("Enter");
  const menu = page.getByRole("radiogroup");
  await inView(menu);
  expect(await geometry()).toEqual(before);
  await capture(page, "languages");
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(await geometry()).toEqual(before);
}

async function checkContents(page: Page, language: Language, touch: boolean) {
  const contents = page.locator("#contents");
  const first = page.locator("article section").first();
  await expect(contents).toHaveCSS("position", "static");
  const nav = await contents.boundingBox();
  const section = await first.boundingBox();
  if (!nav || !section)
    throw new Error("Missing document contents or first section");
  expect(nav.x).toBe(section.x);
  expect(nav.width).toBe(section.width);
  expect(nav.y + nav.height).toBeLessThanOrEqual(section.y);
  const privacy = contents.locator('a[href="#privacy"]');
  if (touch) await privacy.tap();
  else await privacy.click();
  await inView(page.locator("#privacy"));
  await expect(page.locator('a[href="#contents"]')).toHaveCount(0);

  const path = `/${language}/legal`;
  for (const topic of ["privacy", "notice", "liability", "safety"] as const) {
    await page.goto(path);
    await contents.scrollIntoViewIfNeeded();
    await inView(contents);
    const link = contents.getByRole("link", {
      name: legal[language][topic].title,
      exact: true,
    });
    await expect(link).toHaveAttribute("href", `#${topic}`);
    await link.press("Enter");
    await expect(page).toHaveURL(`${path}#${topic}`);
    const title = page.locator(`#${topic}`);
    await inView(title);
    await expect(title).toBeFocused();
    await page.reload();
    await inView(title);
  }
  await capture(page, "safety");
}

async function translateSafety(page: Page, next: Language) {
  await switcher(page).press("Enter");
  await expect(page.getByRole("radio", { checked: true })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`/${next}/legal#safety`);
  await checkLayout(page, next);
  await expect(page.locator("#safety")).toHaveText(legal[next].safety.title);
  await inView(page.locator("#safety"));
  await capture(page, "translated");
  await page.evaluate(() => {
    document.body.style.zoom = "200%";
  });
  const links = page.getByRole("navigation").getByRole("link");
  await expect(links).toHaveCount(4);
  for (const link of await links.all()) {
    await link.scrollIntoViewIfNeeded();
    await inView(link);
  }
}

for (const viewport of viewports) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    const options = display(viewport);
    test.use(options);
    for (const [index, language] of languages.entries()) {
      const next = languages[(index + 1) % languages.length];
      test(`${language}: legal keyboard navigation keeps the creator intact`, async ({
        page,
        checkPrivacy,
      }) => {
        await page.goto(`/${language}`);
        const name = page
          .getByLabel(messages[language].ui.courseName, { exact: true })
          .first();
        await name.fill("Garden starter");
        await checkLayout(page, language);
        const tab = await openLegal(page, (link) => link.press("Enter"));
        await checkLayout(tab, language);
        await expect(
          tab.locator('meta[name="robots"]').first(),
        ).toHaveAttribute("content", /noindex/);
        await checkMenu(tab);
        await checkContents(tab, language, options.hasTouch);
        await translateSafety(tab, next);
        await checkPrivacy(tab);
        await tab.close();
        await expect(name).toHaveValue("Garden starter");
        await checkPrivacy(page);
      });

      test(`${language}: missing pages retain legal and language navigation`, async ({
        page,
        checkPrivacy,
      }) => {
        const response = await page.goto(`/${language}/unknown/example`);
        expect(response?.status()).toBe(404);
        await checkLayout(page, language);
        const tab = await openLegal(page, (link) => link.press("Enter"));
        await tab.close();
        const heading = page.getByRole("heading", { level: 1 });
        await expect(heading).toHaveText(messages[language].ui.missingPage);
        const trigger = switcher(page);
        await trigger.focus();
        const position = await heading.boundingBox();
        await capture(page, "missing");
        await trigger.press("Enter");
        await expect(page.getByRole("radio", { checked: true })).toBeFocused();
        expect(await heading.boundingBox()).toEqual(position);
        await capture(page, "missing-languages");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(`/${next}/unknown/example`);
        await expect(
          page
            .getByRole("main")
            .getByRole("link", { name: messages[next].ui.createOwn }),
        ).toBeVisible();
        await checkLayout(page, next);
        await page.getByRole("banner").getByRole("link").press("Enter");
        await expect(page).toHaveURL(`/${next}`);
        await expect(page.locator("form")).toBeVisible();
        await checkPrivacy(page);
      });
    }
  });
}
