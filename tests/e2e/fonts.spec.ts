import { expect, test } from "@playwright/test";
import { screens } from "./environment";

for (const [name, viewport] of Object.entries(screens)) {
  test(`system text uses proportional Liberation Sans on ${name}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.setContent(
      '<p style="font: 400 32px/40px system-ui, sans-serif">WWW iii</p>',
    );
    const widths = await page.locator("p").evaluate((sample) => {
      const ctx = document.createElement("canvas").getContext("2d");
      if (!ctx) throw new Error("Font measurement needs a 2D canvas");
      const { fontSize, fontWeight, fontFamily } = getComputedStyle(sample);
      const measure = (family: string, text = "WWW") => {
        ctx.font = `${fontWeight} ${fontSize} ${family}`;
        return ctx.measureText(text).width;
      };
      return {
        wide: measure(fontFamily),
        narrow: measure(fontFamily, "iii"),
        proportional: measure('"Liberation Sans"'),
        monospace: measure('"Liberation Mono"'),
      };
    });
    expect(widths.wide).toEqual(widths.proportional);
    expect(widths.wide).not.toEqual(widths.monospace);
    expect(widths.wide).toBeGreaterThan(widths.narrow);
  });
}
