import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import proxy from "./proxy";

const ORIGIN = "http://localhost:3000";

function request(path: string, cookie?: string): NextRequest {
  const headers = new Headers();
  if (cookie) {
    headers.set("cookie", cookie);
  }
  return new NextRequest(`${ORIGIN}${path}`, { headers });
}

// Decisions 1 and 5: the URL alone selects the language.
describe("challenge links", () => {
  it.each(["", "NEXT_LOCALE=de"])(
    "protects redirects and localized routes (%s)",
    (cookie) => {
      const token = "B".repeat(26);
      for (const prefix of ["", "/en", "/de", "/fr", "/it"]) {
        const response = proxy(request(`${prefix}/c/${token}`, cookie));
        expect(response.status).toBe(prefix ? 200 : 307);
        expect(response.headers.get("location")).toBe(
          prefix ? null : `${ORIGIN}/en/c/${token}`,
        );
        expect(response.headers.get("referrer-policy")).toBe("no-referrer");
        expect(response.headers.get("x-robots-tag")).toBe("noindex");
        expect(response.headers.get("cache-control")).toContain("no-store");
        expect(response.headers.has("set-cookie")).toBe(false);
        expect(response.headers.has("link")).toBe(false);
      }
    },
  );
});

describe("the bare-visit redirect", () => {
  it("redirects / to the default locale en", () => {
    const response = proxy(request("/"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
  });

  it("ignores a valid legacy cookie without rewriting it", () => {
    const response = proxy(request("/", "NEXT_LOCALE=de"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it("falls back to en when the cookie holds an unknown locale", () => {
    const response = proxy(request("/", "NEXT_LOCALE=zz"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
  });

  it("never lets the browser Accept-Language pick the locale", () => {
    const headers = new Headers({ "accept-language": "de-DE,de;q=0.9" });
    const incoming = new NextRequest(`${ORIGIN}/`, { headers });
    const response = proxy(incoming);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
    expect(incoming.headers.get("accept-language")).toBe("de-DE,de;q=0.9");
  });

  it.each(["en", "de", "fr", "it"])(
    "keeps /%s without setting cookies in fresh and legacy sessions",
    (locale) => {
      for (const cookie of [undefined, "NEXT_LOCALE=de"]) {
        const incoming = request(`/${locale}?view=demo`, cookie);
        incoming.headers.set("accept-language", "fr");
        incoming.headers.set("x-vercel-ip-country", "IT");
        const response = proxy(incoming);
        expect(response.status).toBe(200);
        expect(response.headers.get("location")).toBeNull();
        expect(response.headers.get("set-cookie")).toBeNull();
        expect(
          response.headers.get("x-middleware-request-x-next-intl-locale"),
        ).toBe(locale);
      }
    },
  );
});
