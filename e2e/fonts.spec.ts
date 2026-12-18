import { expect, test } from "@playwright/test";

const viewports = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1536, height: 960 },
] as const;

test("renders a proportional sans at the five doc-4 viewports", async ({
  page,
}) => {
  for (const viewport of viewports) {
    await page.setViewportSize({ ...viewport });
    await page.setContent(`<!doctype html>
      <html>
        <body style="margin: 0; font: 400 32px/40px system-ui, sans-serif">
          <p id="sample">WWW iii</p>
        </body>
      </html>`);
    const measured = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");
      if (!context) throw new Error("canvas is unavailable");
      const width = (family: string, sample: string) => {
        context.font = `400 32px ${family}`;
        return context.measureText(sample).width;
      };
      return {
        generic: width("system-ui, sans-serif", "WWW"),
        sans: width('"Liberation Sans"', "WWW"),
        mono: width('"Liberation Mono"', "WWW"),
        narrow: width("system-ui, sans-serif", "iii"),
      };
    });
    expect(measured.generic).toBe(measured.sans);
    expect(measured.generic).not.toBe(measured.mono);
    expect(measured.generic).toBeGreaterThan(measured.narrow);
  }
});
