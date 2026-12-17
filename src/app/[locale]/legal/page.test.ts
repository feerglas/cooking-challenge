import { afterEach, expect, it, vi } from "vitest";
import en from "../../../../messages/legal/en.json";
import de from "../../../../messages/legal/de.json";
import fr from "../../../../messages/legal/fr.json";
import italian from "../../../../messages/legal/it.json";
import { generateMetadata } from "./page";

afterEach(() => vi.unstubAllEnvs());

it.each([
  ["local", undefined, undefined, undefined],
  ["CI", undefined, undefined, "true"],
  ["Vercel", "1", undefined, undefined],
  ["Preview", "1", "preview", "1"],
  ["Production", "1", "production", "1"],
])("serves every legal document on %s", async (_, vercel, env, ci) => {
  vi.stubEnv("VERCEL", vercel);
  vi.stubEnv("VERCEL_ENV", env);
  vi.stubEnv("CI", ci);
  vi.stubEnv("VERCEL_URL", undefined);
  for (const [locale, copy] of Object.entries({ en, de, fr, it: italian })) {
    const params = Promise.resolve({ locale });
    expect(await generateMetadata({ params })).toEqual({
      title: copy.title,
      robots: { index: false, follow: false },
    });
  }
});

it("still rejects an unsupported locale", async () => {
  const params = Promise.resolve({ locale: "unknown" });
  await expect(generateMetadata({ params })).rejects.toThrow(/404/);
});

it("has the same nonempty document fields in each language", () => {
  const documents: (typeof en)[] = [en, de, fr, italian];
  function shape(value: unknown): unknown {
    if (typeof value === "object" && value) {
      return Object.fromEntries(
        Object.entries(value).map(([key, child]) => [key, shape(child)]),
      );
    }
    expect(value).toMatch(/\S/);
    return "text";
  }
  for (const copy of documents) expect(shape(copy)).toEqual(shape(en));
});
