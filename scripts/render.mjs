import { mkdir, mkdtemp, readFile, realpath } from "node:fs/promises";
import { join, resolve, sep } from "node:path";
import { chromium } from "playwright";

export async function render(file, root = process.cwd()) {
  const project = await realpath(root);
  const source = await realpath(resolve(project, file));
  if (
    !source.startsWith(join(project, "docs/design") + sep) ||
    !source.endsWith(".html")
  ) {
    throw new Error("Choose an HTML reference inside docs/design");
  }
  const output = join(project, ".design-previews");
  await mkdir(output, { recursive: true });
  if ((await realpath(output)) !== output)
    throw new Error("Refusing a linked output folder");
  const directory = await mkdtemp(join(output, "render-"));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      offline: true,
      javaScriptEnabled: false,
    });
    await page.route("**/*", (route) => route.abort());
    await page.setContent(await readFile(source, "utf8"));
    for (const [width, height] of [
      [360, 800],
      [390, 844],
      [768, 1024],
      [1280, 800],
      [1536, 960],
    ]) {
      await page.setViewportSize({ width, height });
      await page.screenshot({
        path: join(directory, `${width}.png`),
        fullPage: true,
        animations: "disabled",
      });
    }
    return directory;
  } finally {
    await browser.close();
  }
}

if (import.meta.main) console.log(await render(process.argv[2]));
