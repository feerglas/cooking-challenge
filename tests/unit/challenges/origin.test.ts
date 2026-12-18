import { describe, expect, it } from "vitest";
import { isAllowedOrigin, requestOrigin } from "@/challenges/origin";
import { shareOrigin } from "@/challenges/sharing";

describe("destination of a submission", () => {
  it.each([
    ["localhost:3000", "http://localhost:3000"],
    ["127.0.0.1", "http://127.0.0.1"],
    ["[::1]:3030", "http://[::1]:3030"],
    ["test.vercel.app", "https://test.vercel.app"],
  ])("infers a scheme for %s", (host, origin) => {
    const request = new Headers({ host, origin });
    expect(requestOrigin(request)).toBe(origin);
    expect(isAllowedOrigin(request)).toBe(true);
  });

  it("compares the first proxy host and protocol, not the internal address", () => {
    const headers = new Headers({
      host: "localhost:3000",
      "x-forwarded-host": "pot.vercel.app, internal.example",
      "x-forwarded-proto": "HTTPS, http",
      origin: "https://pot.vercel.app",
    });
    expect(isAllowedOrigin(headers)).toBe(true);
    headers.set("x-forwarded-proto", "http");
    expect(isAllowedOrigin(headers)).toBe(false);
    headers.set("origin", "http://pot.vercel.app");
    expect(isAllowedOrigin(headers)).toBe(true);
  });

  it.each([
    "",
    ":",
    "user@site.example",
    "site.example/path",
    "site.example?p",
    "site.example#part",
  ])("cannot compare against a missing or invalid host (%s)", (host) => {
    const headers = new Headers({ origin: "https://site.example" });
    if (host) headers.set("host", host);
    expect(requestOrigin(headers)).toBeNull();
    expect(isAllowedOrigin(headers)).toBe(false);
  });

  it.each([
    "",
    "null",
    "not an origin",
    "https://site.example/",
    "https://site.example/run",
    "https://site.example?",
    "https://site.example#here",
    "https://me@site.example",
    "https://site.example:443",
    "http://site.example",
    "https://site.example:3001",
    "ftp://site.example",
    "https://other.example",
    "https://site.example.other.example",
  ])("requires the precise serialized origin, not %s", (origin) => {
    const headers = new Headers({ host: "site.example" });
    if (origin) headers.set("origin", origin);
    expect(isAllowedOrigin(headers)).toBe(false);
  });
});

describe("destination of a shared link", () => {
  const config = {
    SITE_URL: "https://soup.example/",
    VERCEL_URL: "fresh.vercel.app",
  };

  it("separates deployment links from the production site", () => {
    expect(shareOrigin({ ...config, VERCEL_ENV: "preview" })).toBe(
      "https://fresh.vercel.app",
    );
    expect(shareOrigin({ ...config, VERCEL_ENV: "production" })).toBe(
      "https://soup.example",
    );
  });

  it.each([
    undefined,
    "",
    "https://fresh.example",
    "fresh.example/path",
    "user@fresh.example",
    "fresh.example?x",
  ])(
    "does not substitute production for a bad preview domain: %s",
    (VERCEL_URL) => {
      expect(
        shareOrigin({ ...config, VERCEL_ENV: "preview", VERCEL_URL }),
      ).toBeNull();
    },
  );

  it.each([
    undefined,
    "http://soup.example",
    "http://localhost:3000",
    "https://soup.example/p",
    "https://SOUP.example",
  ])("rejects production site %s", (SITE_URL) => {
    expect(
      shareOrigin({ ...config, VERCEL_ENV: "production", SITE_URL }),
    ).toBeNull();
  });

  it.each(["localhost:3000", "[::1]", "127.0.0.1:4000"])(
    "permits local HTTP at %s only for development or CI",
    (host) => {
      const SITE_URL = `http://${host}`;
      for (const env of [{}, { CI: "true" }, { VERCEL_ENV: "development" }]) {
        expect(shareOrigin({ SITE_URL, ...env })).toBe(SITE_URL);
        expect(
          shareOrigin({ SITE_URL: `${SITE_URL}/page`, ...env }),
        ).toBeNull();
        expect(
          shareOrigin({ SITE_URL: "http://soup.example", ...env }),
        ).toBeNull();
      }
    },
  );
});
