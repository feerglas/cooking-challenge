import assert from "node:assert/strict";

// Called from check-legal.mjs against the real creator, never a hosted route.
export async function checkCreatorNotice(creator, locale, next) {
  const {
    default: { ui },
  } = await import(`../messages/${locale}.json`, { with: { type: "json" } });
  const { default: copy } = await import(`../messages/legal/${locale}.json`, {
    with: { type: "json" },
  });
  const home = creator.url();
  const { width } = creator.viewportSize();
  const notice = creator.locator("h1 + .cc-tooltip");
  const info = notice.getByRole("button", { name: ui.creatorHelp });
  const tip = notice.locator('[role="tooltip"]');
  const footer = creator.locator(".cc-legal-footer");
  const link = footer.getByRole("link", { name: ui.legalLink, exact: true });
  assert.equal(await creator.locator('a[href*="/legal"]').count(), 1);
  assert.equal(await link.innerText(), copy.title);
  const payload = () => creator.locator('[name="payload"]').inputValue();
  const before = await payload();
  assert.equal(JSON.parse(before).courses[0].name, "Garden starter");
  assert.equal(
    await tip.textContent(),
    `${ui.entryWarning}\n\n${ui.safetyWarning}`,
  );
  assert.equal(await tip.locator("a,button").count(), 0);
  assert.equal(
    await info.getAttribute("aria-describedby"),
    await tip.getAttribute("id"),
  );
  assert.equal(await tip.isVisible(), false);
  assert.ok((await info.boundingBox()).height >= 44);
  const hint = footer.getByText(ui.newTabHint, { exact: true });
  assert.equal(
    await link.getAttribute("aria-describedby"),
    await hint.getAttribute("id"),
  );
  assert.ok(
    await hint.evaluate((el) => {
      const style = getComputedStyle(el);
      return (
        el.offsetWidth === 1 &&
        el.offsetHeight === 1 &&
        style.position === "absolute" &&
        style.clipPath === "inset(50%)" &&
        style.overflow === "hidden"
      );
    }),
  );
  assert.equal(
    await creator.locator(".cc-create-note").innerText(),
    `${ui.freezeNote} ${ui.sharingNotice}`,
  );
  assert.ok(
    await notice.evaluate(
      (el) =>
        el.getBoundingClientRect().bottom <=
        document.querySelector("form").getBoundingClientRect().top,
    ),
  );

  const capture = async (page, stage) => {
    if (locale === "en" && [390, 1280].includes(width)) {
      await page.screenshot({
        path: `.design-previews/task-41/${width}-${stage}.png`,
        animations: "disabled",
      });
    }
  };
  await creator.evaluate(() => window.scrollTo(0, 0));
  const geometry = () => creator.locator("form").boundingBox();
  const original = await geometry();
  await capture(creator, "closed");
  await creator.locator(".cc-switch-button:visible").focus();
  await creator.keyboard.press("Tab");
  await tip.waitFor();
  assert.ok(
    await info.evaluate(
      (el) =>
        document.activeElement === el &&
        getComputedStyle(el).outlineStyle !== "none",
    ),
  );
  assert.deepEqual(await geometry(), original);
  const checkTip = async () => {
    const box = await tip.boundingBox();
    assert.ok(
      box &&
        box.x >= 0 &&
        box.x + box.width <= width &&
        box.y >= 0 &&
        box.y + box.height <= creator.viewportSize().height,
      `${locale}/${width} tooltip ${JSON.stringify(box)}`,
    );
  };
  await checkTip();
  if (creator.viewportSize().height >= 800) {
    assert.ok(
      await tip
        .locator("span")
        .evaluate((el) => el.scrollHeight <= el.clientHeight),
    );
  }
  await capture(creator, "warning");
  // Measure the button, tooltip, links and reminder against their respective
  // backgrounds, including the dark theme in the phone runs.
  const ratios = await creator.evaluate(() => {
    function luminance(rgb) {
      const [r, g, b] = rgb.match(/\d+/g).map((channel) => {
        const v = Number(channel) / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return r * 0.2126 + g * 0.7152 + b * 0.0722;
    }
    const body = getComputedStyle(document.body).backgroundColor;
    return [
      ...document.querySelectorAll(
        ".cc-tooltip button, .cc-tooltip-panel > span, .cc-legal-footer a, .cc-create-note",
      ),
    ].map((el) => {
      const fg = luminance(getComputedStyle(el).color);
      const background = getComputedStyle(el).backgroundColor;
      const bg = luminance(
        background === "rgba(0, 0, 0, 0)" ? body : background,
      );
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    });
  });
  assert.equal(ratios.length, 4);
  assert.ok(Math.min(...ratios) >= 4.5);
  const closed = () => tip.waitFor({ state: "hidden" });
  await creator.keyboard.press("Escape");
  await closed();
  assert.ok(await info.evaluate((el) => document.activeElement === el));
  await creator.keyboard.press("Enter");
  await tip.waitFor();
  await creator.keyboard.press("Tab");
  await closed();
  await creator.evaluate(() => window.scrollTo(0, 0));
  if (width > 640) {
    await info.hover();
    await tip.waitFor();
    await tip.hover();
    assert.ok(await tip.isVisible());
    await creator.mouse.move(0, 0);
    await closed();
    await info.hover();
    await creator.keyboard.press("Escape");
    await closed();
  }
  const activateInfo = () => (width <= 640 ? info.tap() : info.click());
  await activateInfo();
  await tip.waitFor();
  await activateInfo();
  await closed();
  await activateInfo();
  await tip.waitFor();
  const heading = creator.locator("h1");
  if (width <= 640) await heading.tap();
  else await heading.click();
  await closed();
  assert.deepEqual(await geometry(), original);
  assert.equal(await payload(), before);
  if (creator.viewportSize().height >= 800) {
    await creator.evaluate(() => {
      document.body.style.zoom = "200%";
    });
    await info.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await activateInfo();
    await tip.waitFor();
    await checkTip();
    const body = tip.locator("span");
    if (await body.evaluate((el) => el.scrollHeight > el.clientHeight)) {
      await info.press("PageDown");
      assert.ok(await body.evaluate((el) => el.scrollTop > 0));
      await info.press("PageUp");
      assert.equal(await body.evaluate((el) => el.scrollTop), 0);
      assert.ok(await info.evaluate((el) => document.activeElement === el));
    }
    await creator.keyboard.press("Escape");
    await closed();
    await creator.evaluate(() => {
      document.body.style.zoom = "";
    });
  }
  await creator.evaluate(() => window.scrollTo(0, 0));
  await creator.locator("form > button[type=submit]").focus();
  await creator.keyboard.press("Tab");
  assert.ok(
    await link.evaluate(
      (el) =>
        el === document.activeElement &&
        getComputedStyle(el).outlineStyle !== "none",
    ),
  );
  assert.ok((await link.boundingBox()).height >= 44);
  const target = `${home}/legal`;
  assert.equal(await link.evaluate((el) => el.href), target);
  await link.scrollIntoViewIfNeeded();
  const footerBefore = await footer.boundingBox();
  await capture(creator, "before");
  for (const activate of [
    (el) => el.press("Enter"),
    (el) => (width <= 640 ? el.tap() : el.click()),
  ]) {
    const [tab] = await Promise.all([
      creator.context().waitForEvent("page"),
      activate(link),
    ]);
    await tab.waitForURL(target);
    await tab.locator("article").waitFor();
    assert.ok((await tab.locator("#privacy + h3").count()) === 1);
    assert.ok(
      (
        await tab.locator('section[aria-labelledby="privacy"]').innerText()
      ).includes(copy.privacy.sharing),
    );
    assert.ok(await tab.evaluate(() => !document.referrer && !window.opener));
    assert.equal(await tab.locator('a[href^="mailto:"],form').count(), 0);
    for (const fragment of ["privacy", "notice"]) {
      await activate(tab.locator(`nav a[href="#${fragment}"]`));
      await tab.waitForURL(`${target}#${fragment}`);
      await tab.waitForFunction((id) => {
        const rect = document.getElementById(id)?.getBoundingClientRect();
        return rect && rect.top >= 0 && rect.bottom <= innerHeight;
      }, fragment);
      if (fragment === "notice") {
        const section = tab.locator('section[aria-labelledby="notice"]');
        assert.equal(
          await section.locator("h3").innerText(),
          copy.notice.report,
        );
        assert.ok(
          (await section.innerText()).includes(copy.notice.instructions),
        );
        assert.ok((await section.innerText()).includes(copy.notice.email));
        await capture(tab, "report");
      }
    }
    await tab.close();
    assert.equal(await payload(), before);
    assert.equal(creator.url(), home);
    assert.deepEqual(await footer.boundingBox(), footerBefore);
  }
  await capture(creator, "returned");
  if (locale === "en")
    console.log(
      width,
      "creator minimum contrast",
      Math.min(...ratios).toFixed(2),
      "footer",
      footerBefore,
    );
  await creator.locator(".cc-switch-button:visible").click();
  await creator.locator(`.cc-switch-option[lang="${next}"]`).click();
  await creator.locator(`html[lang="${next}"] form`).waitFor();
  assert.equal(await payload(), before);
  assert.equal(
    await footer.locator("a").getAttribute("href"),
    `/${next}/legal`,
  );
  await creator.goto(home);
  await creator.locator(".cc-card-row + input").first().fill("Garden starter");
}
