import { mkdir, mkdtemp, readFile, realpath } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { chromium } from "playwright";

// doc-4, in CSS pixels. A fresh directory keeps successive revisions separate.
const viewports = [
  [360, 800],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1536, 960],
];

export async function renderMockup(file, root = process.cwd()) {
  if (!file || !file.endsWith(".html")) {
    throw new Error("Expected docs/design/<name>.html");
  }
  const project = await realpath(root);
  const source = await realpath(resolve(project, file));
  if (
    !source.startsWith(join(project, "docs/design/")) ||
    !source.endsWith(".html")
  ) {
    throw new Error("Expected an HTML file inside docs/design/");
  }

  const html = await readFile(source, "utf8");
  const previews = join(project, ".design-previews");
  await mkdir(previews, { recursive: true });
  if ((await realpath(previews)) !== previews) {
    throw new Error("Expected a local .design-previews directory");
  }
  const directory = await mkdtemp(join(previews, "render-"));
  const browser = await chromium.launch();
  try {
    // Load the standalone markup in a blank document, not from a file URL.
    const page = await browser.newPage({
      javaScriptEnabled: false,
      offline: true,
    });
    await page.route("**/*", (route) => route.abort());
    await page.setContent(html);
    const paths = [];
    for (const [width, height] of viewports) {
      await page.setViewportSize({ width, height });
      const path = join(directory, `${width}.png`);
      await page.screenshot({ path, fullPage: true, animations: "disabled" });
      paths.push(relative(project, path));
    }
    return paths;
  } finally {
    await browser.close();
  }
}

if (import.meta.main) {
  const paths = await renderMockup(process.argv[2]);
  console.log("Rendered only; visual inspection pending.");
  console.log(paths.join("\n"));
}
