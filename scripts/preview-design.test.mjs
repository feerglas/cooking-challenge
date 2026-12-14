import assert from "node:assert/strict";
import {
  mkdir,
  mkdtempDisposable,
  readFile,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { renderMockup } from "./preview-design.mjs";

test("render a disposable HTML fixture at all five doc-4 viewports", async (t) => {
  const fixture = await mkdtempDisposable(join(tmpdir(), "designer-"));
  t.after(() => fixture.remove());
  const root = fixture.path;
  const file = "docs/design/sample.html";
  await mkdir(join(root, "docs/design"), { recursive: true });
  async function renderBackground(color) {
    await writeFile(
      join(root, file),
      `<!doctype html><style>body { background: ${color} }</style>`,
    );
    return renderMockup(file, root);
  }

  const paths = await renderBackground("navy");
  const revised = await renderBackground("white");
  const sizes = [];
  for (const [index, path] of paths.entries()) {
    const png = await readFile(join(root, path));
    assert.equal(png.toString("ascii", 1, 4), "PNG");
    const updated = await readFile(join(root, revised[index]));
    assert.ok(!png.equals(updated), `Background did not change for ${path}`);
    // The IHDR chunk carries the actual pixel dimensions.
    const width = png.readUInt32BE(16);
    assert.match(
      path,
      new RegExp(`^\\.design-previews/render-[^/]+/${width}\\.png$`),
    );
    sizes.push([width, png.readUInt32BE(20)]);
  }
  assert.deepEqual(sizes, [
    [360, 800],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1536, 960],
  ]);
});

test("the preview only takes HTML inside docs/design", async (t) => {
  const fixture = await mkdtempDisposable(join(tmpdir(), "designer-"));
  t.after(() => fixture.remove());
  const root = fixture.path;
  await mkdir(join(root, "docs/design"), { recursive: true });
  await writeFile(join(root, "outside.html"), "Not a mockup");
  await symlink("../../outside.html", join(root, "docs/design/link.html"));
  for (const path of [
    "outside.html",
    "docs/design/link.html",
    "docs/design/file.js",
  ]) {
    await assert.rejects(renderMockup(path, root), /Expected .*docs\/design/);
  }
});
