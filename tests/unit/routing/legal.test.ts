import { afterEach, describe, expect, it, vi } from "vitest";
import { setRequestLocale } from "next-intl/server";
import LegalPage, { generateMetadata } from "@/app/[locale]/legal/page";
import { LegalDocument } from "@/components/LegalDocument/LegalDocument";
import en from "../../../messages/legal/en.json";
import de from "../../../messages/legal/de.json";
import fr from "../../../messages/legal/fr.json";
import itCopy from "../../../messages/legal/it.json";

vi.mock("next-intl/server", () => ({ setRequestLocale: vi.fn() }));

const copies = { en, de, fr, it: itCopy };
const route = (locale: string) => ({ params: Promise.resolve({ locale }) });

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

function textFields(value: unknown, path = ""): string[] {
  if (value !== null && typeof value === "object") {
    const fields = Object.entries(value);
    expect(fields.length, path).toBeGreaterThan(0);
    return fields
      .flatMap(([key, child]) => textFields(child, `${path}.${key}`))
      .sort();
  }
  expect(value, path).toMatch(/\S/);
  return [path];
}

describe.each(Object.entries(copies))("legal page in %s", (locale, copy) => {
  it("renders the complete localized document", async () => {
    const element = await LegalPage(route(locale));
    expect(setRequestLocale).toHaveBeenCalledWith(locale);
    expect(element.type).toBe(LegalDocument);
    expect(element.props.copy).toEqual(copy);
    expect(textFields(copy)).toEqual(textFields(en));
  });

  it.each([
    ["development", undefined, undefined, undefined],
    ["CI", undefined, undefined, "true"],
    ["Vercel", "1", undefined, undefined],
    ["preview", "1", "preview", "1"],
    ["production", "1", "production", "1"],
  ] as const)(
    "serves the title without indexing on %s",
    async (_, vercel, target, ci) => {
      vi.stubEnv("VERCEL", vercel);
      vi.stubEnv("VERCEL_ENV", target);
      vi.stubEnv("VERCEL_URL", undefined);
      vi.stubEnv("CI", ci);
      await expect(generateMetadata(route(locale))).resolves.toEqual({
        title: copy.title,
        robots: { follow: false, index: false },
      });
    },
  );
});

it("rejects unknown languages before selecting a document", async () => {
  await expect(generateMetadata(route("unknown"))).rejects.toThrow(/404/);
  await expect(LegalPage(route("unknown"))).rejects.toThrow(/404/);
  expect(setRequestLocale).not.toHaveBeenCalled();
});
