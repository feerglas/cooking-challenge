import {
  mkdir,
  mkdtempDisposable,
  readFile,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { render } from "../../scripts/render.mjs";

test("standalone references render offline at five sizes without overwriting earlier captures", async ({
  onTestFinished,
}) => {
  const fixture = await mkdtempDisposable(join(tmpdir(), "render-"));
  onTestFinished(() => fixture.remove());
  const root = fixture.path;
  const folder = join(root, "docs/design");
  await mkdir(folder, { recursive: true });
  const sample = join(folder, "sample.html");
  for (const invalid of [
    "outside.html",
    "docs/design/link.html",
    "docs/design/sample.js",
  ]) {
    const file = join(root, invalid);
    if (invalid.endsWith("link.html"))
      await symlink("../../outside.html", file);
    else await writeFile(file, "");
    await expect(render(file, root)).rejects.toThrow("docs/design");
  }
  const draw = async (color) => {
    await writeFile(
      sample,
      `<!doctype html><style>body{background:${color}}</style>`,
    );
    return render(sample, root);
  };
  const a = await draw("olive");
  const b = await draw("tomato");
  expect(a).not.toBe(b);
  for (const [w, h] of [
    [360, 800],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1536, 960],
  ]) {
    const [before, after] = await Promise.all(
      [a, b].map((dir) => readFile(join(dir, `${w}.png`))),
    );
    expect(before.equals(after)).toBe(false);
    for (const png of [before, after]) {
      expect(png.toString("ascii", 1, 4)).toBe("PNG");
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([w, h]);
    }
  }
}, 20_000);
