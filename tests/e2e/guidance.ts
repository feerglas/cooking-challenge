import {
  expect,
  test as base,
  type Locator,
  type Page,
} from "@playwright/test";
import en from "../../messages/en.json" with { type: "json" };
import de from "../../messages/de.json" with { type: "json" };
import fr from "../../messages/fr.json" with { type: "json" };
import it from "../../messages/it.json" with { type: "json" };
import legalEn from "../../messages/legal/en.json" with { type: "json" };
import legalDe from "../../messages/legal/de.json" with { type: "json" };
import legalFr from "../../messages/legal/fr.json" with { type: "json" };
import legalIt from "../../messages/legal/it.json" with { type: "json" };
import { origin, screens } from "./environment";

export const languages = ["en", "de", "fr", "it"] as const;
export type Language = (typeof languages)[number];
export const messages = { en, de, fr, it };
export const legal = { en: legalEn, de: legalDe, fr: legalFr, it: legalIt };
export const viewports = [
  ...Object.values(screens),
  { width: 640, height: 360 },
];

export function display(viewport: (typeof viewports)[number]) {
  return {
    viewport,
    hasTouch: viewport.width <= 640,
    reducedMotion: "reduce",
    colorScheme:
      viewport.width === 360 || viewport.height < 500 ? "dark" : "light",
  } as const;
}

// These journeys never submit. Include popups, redirects and transient cookie
// writes, even when the final document has no cookies of its own.
export const test = base.extend<{
  checkPrivacy: (page: Page) => Promise<void>;
}>({
  checkPrivacy: [
    async ({ baseURL, context }, use) => {
      expect(baseURL).toBe(origin);
      const baseline = await context.cookies();
      const errors: string[] = [];
      const cookieWrites: Promise<number>[] = [];
      context.on("weberror", (event) => errors.push(event.error().name));
      context.on("response", (response) => {
        cookieWrites.push(
          response.headerValues("set-cookie").then((values) => values.length),
        );
      });
      context.on("request", (request) => {
        const url = new URL(request.url());
        if (url.origin !== origin) errors.push("off-site request");
        if (request.method() === "POST") errors.push("unexpected submission");
        if (/Garden|Orchard|Blue(?:%20|\+)mint|Unfinished/i.test(url.href))
          errors.push("draft in URL");
      });

      async function checkContext() {
        const writes = await Promise.all(cookieWrites.splice(0));
        expect(writes.some(Boolean), "Set-Cookie header").toBe(false);
        expect(await context.cookies()).toEqual(baseline);
        expect(errors).toEqual([]);
      }

      await use(async (page) => {
        const state = await page.evaluate(async () => ({
          local: localStorage.length,
          session: sessionStorage.length,
          databases: (await indexedDB.databases()).length,
          overflow: document.documentElement.scrollWidth > innerWidth,
        }));
        expect(state).toEqual({
          local: 0,
          session: 0,
          databases: 0,
          overflow: false,
        });
        await checkContext();
      });
      await checkContext();
    },
    { auto: true },
  ],
});

export function switcher(page: Page) {
  return page.getByRole("banner").locator("button[aria-expanded]");
}

export function footerLink(page: Page) {
  return page.getByRole("contentinfo").getByRole("link");
}

export async function checkLayout(page: Page, language: Language) {
  const brand = page.getByRole("banner").getByRole("link");
  const link = footerLink(page);
  await expect(page.locator("html")).toHaveAttribute("lang", language);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(switcher(page)).toBeVisible();
  await expect(brand).toBeVisible();
  await expect(brand).toHaveAttribute("href", `/${language}`);
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", `/${language}/legal`);
  await expect(link).toHaveCSS("font-weight", "400");
  await expect(link).toHaveCSS("font-size", "14px");
  expect(
    await link.evaluate((node) => node.getBoundingClientRect().height),
  ).toBeGreaterThanOrEqual(44);
}

export async function inView(target: Locator) {
  await expect(target).toBeVisible();
  await expect
    .poll(() =>
      target.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return (
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= innerHeight &&
          rect.right <= innerWidth &&
          document.documentElement.scrollWidth <= innerWidth
        );
      }),
    )
    .toBe(true);
}

export async function openLegal(
  page: Page,
  activate: (link: Locator) => Promise<void>,
) {
  const link = footerLink(page);
  const destination = `/${await page.locator("html").getAttribute("lang")}/legal`;
  await expect(link).toHaveAttribute("href", destination);
  const [tab] = await Promise.all([
    page.context().waitForEvent("page"),
    activate(link),
  ]);
  await expect(tab).toHaveURL(destination);
  await expect(tab.getByRole("article")).toBeVisible();
  expect(
    await tab.evaluate(() => window.opener === null && !document.referrer),
  ).toBe(true);
  return tab;
}

export async function capture(page: Page, stage: string) {
  if (
    !process.env.E2E_CAPTURE ||
    ![390, 1280].includes(page.viewportSize()?.width ?? 0)
  )
    return;
  await test.info().attach(stage, {
    contentType: "image/png",
    body: await page.screenshot({
      animations: "disabled",
      mask: [page.locator("input:visible, textarea:visible")],
    }),
  });
}
