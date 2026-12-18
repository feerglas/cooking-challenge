import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy from "@/proxy";

const origin = "https://kitchen.example";
const languages = ["en", "de", "fr", "it"];
const share = `/c/${"B".repeat(26)}`;

function visit(path: string, headers: Record<string, string> = {}) {
  const request = new NextRequest(new URL(path, origin), { headers });
  const result = proxy(request);
  expect(result.headers.get("set-cookie")).toBeNull();
  return result;
}

function expectPrivate(headers: Headers) {
  expect(headers.get("cache-control")).toBe("private, no-store");
  expect(headers.get("referrer-policy")).toBe("no-referrer");
  expect(headers.get("x-robots-tag")).toBe("noindex");
  expect(headers.has("link")).toBe(false);
}

describe("the URL selects the language", () => {
  it.each([undefined, "NEXT_LOCALE=de", "NEXT_LOCALE=zz"])(
    "sends an unprefixed home request to English with cookie %s",
    (cookie) => {
      const response = visit("/", cookie ? { cookie } : undefined);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`${origin}/en`);
    },
  );

  it("ignores browser preferences without modifying them", () => {
    const preference = "de-DE,de;q=0.9";
    const request = new NextRequest(`${origin}/`, {
      headers: { "accept-language": preference },
    });
    const result = proxy(request);
    expect(result.status).toBe(307);
    expect(result.headers.get("location")).toBe(`${origin}/en`);
    expect(request.headers.get("accept-language")).toBe(preference);
    expect(result.headers.has("set-cookie")).toBe(false);
  });
});

describe.each([undefined, "NEXT_LOCALE=de"])("with cookie %s", (cookie) => {
  const session: Record<string, string> = cookie ? { cookie } : {};

  it.each(languages)(
    "forwards /%s despite competing language hints",
    (locale) => {
      const { status, headers } = visit(`/${locale}?view=demo`, {
        ...session,
        "accept-language": "fr",
        "x-vercel-ip-country": "IT",
      });
      expect(status).toBe(200);
      expect(headers.has("location")).toBe(false);
      expect(headers.get("x-middleware-request-x-next-intl-locale")).toBe(
        locale,
      );
      expect(headers.has("x-robots-tag")).toBe(false);
    },
  );

  it("protects the initial redirect without changing the token", () => {
    const { status, headers } = visit(share, session);
    expect(status).toBe(307);
    expect(headers.get("location")).toBe(`${origin}/en${share}`);
    expectPrivate(headers);
  });

  it.each(languages)("protects the localized /%s share", (locale) => {
    const { status, headers } = visit(`/${locale}${share}`, session);
    expect(status).toBe(200);
    expect(headers.has("location")).toBe(false);
    expectPrivate(headers);
  });
});

it.each([
  `/?from=${"A".repeat(26)}`,
  `/de?from=${"B".repeat(26)}`,
  "/fr?from=bad&from=another",
  "/c",
  "/fr/c",
  "/c/not.a.token",
  "/it/c/missing?created=1",
  "/zz/c/unknown",
])("protects %s even before the page resolves the challenge", (path) =>
  expectPrivate(visit(path).headers),
);
