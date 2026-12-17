import assert from "node:assert/strict";

export async function checkSiteLayout(page, locale) {
  const header = page.getByRole("banner");
  const brand = header.getByRole("link");
  const language = header.getByRole("button");
  const legal = page.getByRole("contentinfo").getByRole("link");
  await brand.waitFor();
  await language.waitFor();
  await legal.waitFor();
  assert.equal(await page.getByRole("main").count(), 1);
  assert.equal(await brand.getAttribute("href"), `/${locale}`);
  assert.equal(await legal.getAttribute("href"), `/${locale}/legal`);
  assert.deepEqual(
    await legal.evaluate((el) => {
      const style = getComputedStyle(el);
      return [style.fontWeight, style.fontSize, el.offsetHeight >= 44];
    }),
    ["400", "14px", true],
  );
}
