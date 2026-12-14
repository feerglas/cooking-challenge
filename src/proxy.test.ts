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

// decision-1: a bare visit redirects to English, and only a locale chosen
// earlier (the NEXT_LOCALE cookie) changes that.
describe("the bare-visit redirect", () => {
  it("redirects / to the default locale en", () => {
    const response = proxy(request("/"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
  });

  it("honours the NEXT_LOCALE cookie on a bare visit", () => {
    const response = proxy(request("/", "NEXT_LOCALE=de"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/de`);
  });

  it("falls back to en when the cookie holds an unknown locale", () => {
    const response = proxy(request("/", "NEXT_LOCALE=zz"));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
  });

  it("never lets the browser Accept-Language pick the locale", () => {
    const headers = new Headers({ "accept-language": "de-DE,de;q=0.9" });
    const response = proxy(new NextRequest(`${ORIGIN}/`, { headers }));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${ORIGIN}/en`);
  });

  it("sets the NEXT_LOCALE cookie when a locale page is visited", () => {
    const response = proxy(request("/de"));

    expect(response.headers.get("set-cookie")).toContain("NEXT_LOCALE=de");
  });
});
